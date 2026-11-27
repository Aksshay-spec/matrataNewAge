// server/server.ts
import app from "./app";
import { prisma } from "./config/db";
import { env } from "./config/env";
import { logger } from "./shared/logger/logger";
import { SYSTEM_EVENTS } from "./shared/logger/events/system.events";

function serializeError(error: unknown) {
  return error instanceof Error
    ? { message: error.message, stack: error.stack }
    : error;
}

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log("✅ Database Connected");

    await logger.logSystem({
      module: "SYSTEM",
      event: SYSTEM_EVENTS.DATABASE_CONNECTED,
      message: "Database connected successfully.",
      metadata: { database: "PostgreSQL" },
    });

    app.listen(env.PORT, "0.0.0.0", async () => {
      console.log(`🚀 Server running on port ${env.PORT}`);

      await logger.logSystem({
        module: "SYSTEM",
        event: SYSTEM_EVENTS.SERVER_STARTED,
        message: "Server started successfully.",
        metadata: {
          port: env.PORT,
          nodeVersion: process.version,
          environment: env.NODE_ENV,
          pid: process.pid,
          loggerPath: logger.getLoggerPath(),
          sessionId: logger.getSessionId(),
        },
      });
    });
  } catch (error) {
    console.error("❌ Failed to start server", error);

    await logger.logFailed({
      module: "SYSTEM",
      event: SYSTEM_EVENTS.INTERNAL_ERROR,
      message: "Server bootstrap failed.",
      metadata: { error: serializeError(error) },
    });

    process.exit(1);
  }
}

process.on("unhandledRejection", async (reason) => {
  console.error("Unhandled Promise Rejection:", reason);

  await logger.logFailed({
    module: "SYSTEM",
    event: SYSTEM_EVENTS.INTERNAL_ERROR,
    message: "Unhandled Promise Rejection",
    metadata: { reason },
  });
});

process.on("uncaughtException", async (error) => {
  console.error("Uncaught Exception:", error);

  await logger.logFailed({
    module: "SYSTEM",
    event: SYSTEM_EVENTS.INTERNAL_ERROR,
    message: "Uncaught Exception",
    metadata: serializeError(error) as Record<string, unknown>,
  });

  process.exit(1);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await logger.logSystem({
      module: "SYSTEM",
      event: SYSTEM_EVENTS.SERVER_STOPPED,
      message: `Server stopped (${signal}).`,
    });
    process.exit(0);
  });
}

bootstrap();
