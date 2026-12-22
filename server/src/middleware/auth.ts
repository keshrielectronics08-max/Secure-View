import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { Admin } from "../models/Admin";

export interface AuthRequest extends Request {
  admin?: { id: string; name: string; email: string; role: string; avatar: string };
}

export function signToken(adminId: string): string {
  return jwt.sign({ sub: adminId }, config.jwtSecret, {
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
    if (!payload.sub) {
      res.status(401).json({ message: "Invalid session." });
      return;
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
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}
