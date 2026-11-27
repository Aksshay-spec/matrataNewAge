// server/modules/auth/controllers/auth.controller.ts
import type { Request, Response } from "express";
import { z } from "zod";
import { loginSchema, refreshTokenSchema } from "../validators/auth.validator";
import { authService } from "../services/auth.service";
import { AuthError } from "../utils/authErrors";

/** Maps any thrown error to a consistent JSON error response. */
function sendError(res: Response, error: unknown) {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0]?.message ?? "Invalid request.",
    });
  }

  if (error instanceof AuthError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: error instanceof Error ? error.message : "Something went wrong.",
  });
}

export const authController = {
  async login(req: Request, res: Response) {
    try {
      const payload = loginSchema.parse(req.body);
      const data = await authService.login(payload, req.requestId);
      return res
        .status(200)
        .json({ success: true, message: "Login successful.", data });
    } catch (error) {
      return sendError(res, error);
    }
  },

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = refreshTokenSchema.parse(req.body);
      const data = await authService.refreshAccessToken(
        refreshToken,
        req.requestId,
      );
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return sendError(res, error);
    }
  },

  async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = refreshTokenSchema.parse(req.body);
      await authService.logout(refreshToken, req.requestId);
      return res
        .status(200)
        .json({ success: true, message: "Logged out successfully." });
    } catch (error) {
      return sendError(res, error);
    }
  },

  async getMe(req: Request, res: Response) {
    try {
      const user = await authService.getMe(req.user!.userId);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found." });
      }
      return res.status(200).json({ success: true, data: user });
    } catch (error) {
      return sendError(res, error);
    }
  },
};
