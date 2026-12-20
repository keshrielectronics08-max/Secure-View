import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin";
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

    const token = signToken(admin.id);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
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

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Signed out." });
});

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
    res.json({ message: "Password updated successfully." });
  })
);

export default router;
