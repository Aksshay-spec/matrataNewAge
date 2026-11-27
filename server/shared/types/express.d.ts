// server/shared/types/express.d.ts
// Single place where Express' Request type is extended.
import type { AuthTokenPayload } from "../../modules/auth/types/auth.types";

declare module "express-serve-static-core" {
  interface Request {
    requestId?: string;
    user?: AuthTokenPayload;
  }
}
