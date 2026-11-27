// server/app.ts
import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/routes/auth.routes";

import { requestId } from "./middleware/requestId";
import { requestLogger } from "./shared/logger/middleware/requestLogger";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import { serveReactApp } from "./shared/utils/serveReactApp";

const app = express();

app.use(cors());
app.use(express.json());

app.use(requestId);
app.use(requestLogger);

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Matrata API Running" });
});

// ── API routes ──────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// ── React app (production build) ────────────────────────────────────────────
serveReactApp(app);

// ── Must stay last ──────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
