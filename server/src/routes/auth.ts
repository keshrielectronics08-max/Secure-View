import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin";
import { AdminSession } from "../models/AdminSession";
import { config } from "../config";
import { asyncHandler } from "../utils";
import { ApiError } from "../errors";
import { requireAuth, signToken, type AuthRequest } from "../middleware/auth";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in 15 minutes." },
});

router.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = z
      .object({ email: z.string().trim().email("Enter a valid email."), password: z.string().min(1, "Password is required.") })
      .parse(req.body);

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin || !(await admin.comparePassword(password))) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const jti = crypto.randomBytes(16).toString("hex");
    await AdminSession.create({
      admin: admin._id,
      jti,
      userAgent: req.headers["user-agent"] || "",
    });
    const token = signToken(admin.id, jti);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        avatar: admin.avatar || "",
      },
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ admin: (req as AuthRequest).admin });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const header = req.headers.authorization;
    const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    const token = bearer || req.cookies?.token;
    if (token) {
      try {
        const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
        if (payload.jti) await AdminSession.deleteOne({ jti: payload.jti });
      } catch {
        // Expired or invalid token: nothing left to revoke.
      }
    }
    res.clearCookie("token");
    res.json({ message: "Signed out." });
  })
);

router.patch(
  "/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100).optional(),
        email: z.string().trim().email("Enter a valid email.").max(150).optional(),
        avatar: z.string().trim().max(500).optional(),
      })
      .parse(req.body);

    const admin = await Admin.findById((req as AuthRequest).admin?.id);
    if (!admin) throw new ApiError(401, "Session is no longer valid.");

    if (data.email && data.email.toLowerCase() !== admin.email) {
      const exists = await Admin.findOne({
        email: data.email.toLowerCase(),
        _id: { $ne: admin._id },
      });
      if (exists) throw new ApiError(409, "This email is already in use.");
      admin.email = data.email.toLowerCase();
    }
    if (data.name !== undefined) admin.name = data.name;
    if (data.avatar !== undefined) admin.avatar = data.avatar;
    await admin.save();

    res.json({
      message: "Profile updated.",
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        avatar: admin.avatar || "",
      },
    });
  })
);

router.post(
  "/change-password",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8, "New password must be at least 8 characters."),
      })
      .parse(req.body);

    const admin = await Admin.findById((req as AuthRequest).admin?.id);
    if (!admin || !(await admin.comparePassword(currentPassword))) {
      throw new ApiError(400, "Current password is incorrect.");
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    await admin.save();
    await AdminSession.deleteMany({
      admin: admin._id,
      jti: { $ne: (req as AuthRequest).sessionJti },
    });
    res.json({ message: "Password updated successfully." });
  })
);

export default router;
