// server/middleware/errorHandler.ts
import type { Request, Response, NextFunction } from "express";
import { errorLogger } from "../shared/logger/middleware/errorLogger";

export async function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  // Express identifies error handlers by their 4 arguments, so `_next` must stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
) {
  await errorLogger({ error, requestId: req.requestId });

  res.status(500).json({
    success: false,
    message: error.message,
    requestId: req.requestId,
  });
}
