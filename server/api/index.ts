import mongoose from "mongoose";
import type { Request, Response } from "express";
import { createApp } from "../src/app";
import { config } from "../src/config";
import { runSeed } from "../src/seed";

const expressApp = createApp();

let connectionPromise: Promise<typeof mongoose> | null = null;
let seeded = false;

async function ensureDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  if (!connectionPromise) {
    if (!config.mongoUri) throw new Error("MONGODB_URI is not configured.");
    connectionPromise = mongoose.connect(config.mongoUri);
  }

  try {
    await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    throw error;
  }

  if (!seeded && config.seedOnStart) {
    await runSeed();
    seeded = true;
  }
}

export default async function handler(req: Request, res: Response): Promise<void> {
  await ensureDatabase();
  expressApp(req, res);
}
