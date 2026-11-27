// server/modules/auth/utils/authErrors.ts
// One error type that already knows its HTTP status, so the controller
// doesn't need a chain of `if (error.message === "...")` checks.

export class AuthError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export const authErrors = {
  invalidCredentials: () => new AuthError(401, "Invalid email or password."),
  accountInactive: () => new AuthError(403, "Your account has been deactivated."),
  accountPending: () =>
    new AuthError(
      403,
      "Your account is not activated yet. Please wait for admin approval.",
    ),
  invalidRefreshToken: () =>
    new AuthError(401, "Invalid or expired refresh token."),
};
