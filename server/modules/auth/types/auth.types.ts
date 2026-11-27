// server/modules/auth/types/auth.types.ts
import type { UserRole } from "@prisma/client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  userId: string;
  role: UserRole;
}

export interface AuthUserDto {
  id: string;
  displayCode: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
}

export interface AuthResponse {
  user: AuthUserDto;
  accessToken: string;
  refreshToken: string;
}
