import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import type { MongoMemoryServer } from "mongodb-memory-server";
import { config } from "./config";

let memoryServer: MongoMemoryServer | null = null;

/**
 * Connects to MongoDB.
 *
 * - If MONGODB_URI is set, that database is used (Atlas / self hosted).
 * - In development without MONGODB_URI, a project-local MongoDB runtime is
 *   started automatically (mongodb-memory-server with a persistent data
 *   folder), so the app runs with no external database installation.
 */
export async function connectDB(): Promise<void> {
  let uri = config.mongoUri;

  if (!uri) {
    if (config.isProd) {
      throw new Error("MONGODB_URI must be set in production.");
    }
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    fs.mkdirSync(config.memoryMongoDbPath, { recursive: true });
    try {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: "secureview",
          dbPath: config.memoryMongoDbPath,
          storageEngine: "wiredTiger",
        },
      });
    } catch (error) {
      console.error(
        "\nCould not start the local MongoDB runtime. Install MongoDB or set MONGODB_URI in server/.env.\n",
        error
      );
      throw error;
    }
    uri = memoryServer.getUri();
    if (uri.endsWith("/")) uri = `${uri}secureview`;
    console.log("Local MongoDB runtime started (data folder: .mongo-data)");
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
