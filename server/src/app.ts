import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import fs from "fs";
import path from "path";
import { config } from "./config";
import { Media } from "./models/Media";
import publicRoutes from "./routes/public";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";
import { errorHandler, notFound } from "./middleware/error";

export function createApp(): express.Express {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.clientUrls.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 500,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { message: "Too many requests. Please slow down." },
    })
  );

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "SecureView API", time: new Date().toISOString() });
  });

  // Uploaded media lives in MongoDB so it survives redeploys on free hosts.
  // A disk fallback keeps older local uploads working.
  app.get("/uploads/:filename", async (req, res, next) => {
    try {
      const filename = req.params.filename;
      if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
        res.status(404).json({ message: "Image not found." });
        return;
      }
      const media = await Media.findOne({ filename });
      if (media) {
        res.setHeader("Content-Type", media.contentType);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.send(media.data);
        return;
      }
      const diskPath = path.join(config.uploadDir, filename);
      if (fs.existsSync(diskPath)) {
        res.sendFile(diskPath);
        return;
      }
      res.status(404).json({ message: "Image not found." });
    } catch (error) {
      next(error);
    }
  });
  app.use("/api/public", publicRoutes);
  app.use("/api/admin/auth", authRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
