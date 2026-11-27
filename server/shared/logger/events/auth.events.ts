//server/shared/logger/events/auth.events.ts
export const AUTH_EVENTS = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILED: "LOGIN_FAILED",
  LOGOUT: "LOGOUT",
  REFRESH_TOKEN: "REFRESH_TOKEN",
  PASSWORD_CHANGED: "PASSWORD_CHANGED",
} as const;