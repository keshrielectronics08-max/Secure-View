import { createApp } from "./app";
import { connectDB, disconnectDB } from "./db";
import { config } from "./config";
import { runSeed } from "./seed";
import fs from "fs";

async function main(): Promise<void> {
  await connectDB();
  fs.mkdirSync(config.uploadDir, { recursive: true });

  if (config.seedOnStart) {
    await runSeed();
  }

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`SecureView API running at http://localhost:${config.port}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received, shutting down...`);
    server.close();
    await disconnectDB();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
