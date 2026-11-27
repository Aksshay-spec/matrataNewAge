// server/shared/utils/serveReactApp.ts
//
// Serves the built React app (dist/) from Express: static assets plus an
// index.html fallback for client-side routes such as /dashboard.
//
// index.html is read with fs (not res.sendFile) on purpose — the production
// host throws NotFoundError from sendFile() on direct React routes.
import express, { type Express } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// The server can be started from different places:
//   local dev:   project/server/...        -> project/dist
//   bundled:     project/build/server.js   -> project/dist
const DIST_CANDIDATES = [
  ...new Set([
    path.resolve(process.cwd(), "dist"),
    path.resolve(here, "..", "..", "..", "dist"),
    path.resolve(here, "..", "..", "dist"),
    path.resolve(here, "..", "dist"),
  ]),
];

function findDist(): string | null {
  return (
    DIST_CANDIDATES.find((dir) => fs.existsSync(path.join(dir, "index.html"))) ??
    null
  );
}

function readIndexHtml(distPath: string): string | null {
  try {
    return fs.readFileSync(path.join(distPath, "index.html"), "utf8");
  } catch (error) {
    console.error("❌ Could not read React index.html:", error);
    return null;
  }
}

export function serveReactApp(app: Express): void {
  let distPath = findDist();
  let indexHtml = distPath ? readIndexHtml(distPath) : null;

  if (distPath) {
    console.log("✅ Serving React from:", distPath);
    app.use(express.static(distPath));
  } else {
    console.warn("⚠️  React dist/index.html not found. Looked in:", DIST_CANDIDATES);
  }

  // Everything that isn't /api/... gets the React app.
  app.get(/^(?!\/api(?:\/|$)).*/, (_req, res, next) => {
    // The deployment may place dist/ after the process started — retry lazily.
    if (!indexHtml) {
      distPath = distPath ?? findDist();
      indexHtml = distPath ? readIndexHtml(distPath) : null;
    }

    if (!indexHtml) return next();
    res.status(200).type("html").send(indexHtml);
  });
}
