// server/modules/auth/services/auth.service.ts
import type { User } from "@prisma/client";
import { prisma } from "../../../config/db";
import { logger } from "../../../shared/logger/logger";
import { AUTH_EVENTS } from "../../../shared/logger/events/auth.events";
import type {
  AuthResponse,
  AuthUserDto,
  LoginInput,
} from "../types/auth.types";
import { AuthError, authErrors } from "../utils/authErrors";
import {
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { verifyPassword } from "../utils/password";

/** The only user fields that are ever sent to the client. */
function toAuthUser(user: User): AuthUserDto {
  return {
    id: user.id,
    displayCode: user.displayCode,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
  };
}

/** Logs a failed login attempt, then throws the given error. */
async function failLogin(
  requestId: string | undefined,
  reason: string,
  error: AuthError,
  metadata: Record<string, unknown>,
): Promise<never> {
  await logger.logFailed({
    module: "AUTH",
    event: AUTH_EVENTS.LOGIN_FAILED,
    message: `Login Failed — ${reason}`,
    requestId,
    metadata,
  });
  throw error;
}

/**
 * Centers must be approved by an admin before they can sign in, and
 * suspended / inactive centers are blocked.
 */
async function assertCenterCanLogin(
  user: User,
  requestId: string | undefined,
): Promise<void> {
  const center = await prisma.center.findUnique({ where: { userId: user.id } });
  if (!center) return;

  if (center.status === "PENDING") {
    await failLogin(requestId, "Center pending approval", authErrors.accountPending(), {
      userId: user.id,
      centerId: center.id,
    });
  }

  if (center.status === "SUSPENDED" || center.status === "INACTIVE") {
    await failLogin(requestId, "Center suspended/inactive", authErrors.accountInactive(), {
      userId: user.id,
      centerId: center.id,
    });
  }
}

class AuthService {
  /** Login — works for ADMIN, AGENT, SUB_AGENT and CENTER accounts. */
  async login(payload: LoginInput, requestId?: string): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (!user || !user.passwordHash) {
      return failLogin(requestId, "User not found", authErrors.invalidCredentials(), {
        email: payload.email,
      });
    }

    // Bank accounts are records only — they never get a login. Same generic
    // error as a wrong password so we don't reveal that the account exists.
    if (user.role === "BANK") {
      return failLogin(
        requestId,
        "Bank accounts cannot log in",
        authErrors.invalidCredentials(),
        { userId: user.id },
      );
    }

    if (!user.isActive) {
      return failLogin(requestId, "Account inactive", authErrors.accountInactive(), {
        userId: user.id,
      });
    }

    if (!(await verifyPassword(payload.password, user.passwordHash))) {
      return failLogin(requestId, "Wrong password", authErrors.invalidCredentials(), {
        userId: user.id,
      });
    }

    if (user.role === "CENTER") {
      await assertCenterCanLogin(user, requestId);
    }

    // Only reached once every check above has passed.
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokenPayload = { userId: user.id, role: user.role };
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    await logger.logSuccess({
      module: "AUTH",
      event: AUTH_EVENTS.LOGIN_SUCCESS,
      message: "User Logged In Successfully",
      requestId,
      metadata: { userId: user.id, role: user.role },
    });

    return { user: toAuthUser(user), accessToken, refreshToken };
  }

  /** Exchanges a valid refresh token for a new access token. */
  async refreshAccessToken(
    token: string,
    requestId?: string,
  ): Promise<{ accessToken: string }> {
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      throw authErrors.invalidRefreshToken();
    }

    const stored = await prisma.refreshToken.findFirst({
      where: {
        token,
        userId: decoded.userId,
        expiresAt: { gt: new Date() },
      },
    });

    if (!stored) throw authErrors.invalidRefreshToken();

    const accessToken = signAccessToken({
      userId: decoded.userId,
      role: decoded.role,
    });

    await logger.logSuccess({
      module: "AUTH",
      event: AUTH_EVENTS.REFRESH_TOKEN,
      message: "Access Token Refreshed",
      requestId,
      metadata: { userId: decoded.userId },
    });

    return { accessToken };
  }

  /** Logout — deletes the refresh token from the DB. */
  async logout(token: string, requestId?: string): Promise<void> {
    const deleted = await prisma.refreshToken.deleteMany({ where: { token } });

    await logger.logAudit({
      module: "AUTH",
      event: AUTH_EVENTS.LOGOUT,
      message: "User Logged Out",
      requestId,
      metadata: { deletedTokens: deleted.count },
    });
  }

  /** Current user by id. */
  async getMe(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        displayCode: true,
        name: true,
        email: true,
        phoneNumber: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
  }
}

export const authService = new AuthService();
