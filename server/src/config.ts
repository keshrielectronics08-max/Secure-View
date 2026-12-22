import dotenv from "dotenv";
import path from "path";

dotenv.config();

function required(name: string, fallback: string): string {
  const value = process.env[name] || fallback;
  return value;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: required("JWT_SECRET", "dev-only-secret-change-me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "365d",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean),
  adminEmail: process.env.ADMIN_EMAIL || "admin@secureview.in",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@12345",
  seedOnStart:
    process.env.SEED_ON_START !== undefined
      ? process.env.SEED_ON_START === "true"
      : process.env.NODE_ENV !== "production",
  uploadDir: path.resolve(process.cwd(), "uploads"),
  memoryMongoDbPath: path.resolve(process.cwd(), ".mongo-data"),
};
