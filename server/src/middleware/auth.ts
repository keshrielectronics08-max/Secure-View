import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { Admin } from "../models/Admin";
import { AdminSession } from "../models/AdminSession";

export interface AuthRequest extends Request {
  admin?: { id: string; name: string; email: string; role: string; avatar: string };
  sessionJti?: string;
}

export function signToken(adminId: string, jti: string): string {
  return jwt.sign({ sub: adminId, jti }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization;
    const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    const token = bearer || req.cookies?.token;

    if (!token) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }

    const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
    if (!payload.sub || !payload.jti) {
      res.status(401).json({ message: "Invalid session." });
      return;
    }

    const session = await AdminSession.findOne({ jti: payload.jti, admin: payload.sub });
    if (!session) {
      res.status(401).json({ message: "Session expired. Please sign in again." });
      return;
    }

    // Sliding session: keep it alive while the app is used (one write per hour max).
    if (Date.now() - new Date(session.lastUsedAt).getTime() > 60 * 60 * 1000) {
      session.lastUsedAt = new Date();
      await session.save();
    }

    const admin = await Admin.findById(payload.sub).select("name email role avatar");
    if (!admin) {
      res.status(401).json({ message: "Session is no longer valid." });
      return;
    }

    (req as AuthRequest).admin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatar: admin.avatar || "",
    };
    (req as AuthRequest).sessionJti = String(payload.jti);
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}
