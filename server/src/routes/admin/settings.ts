import { Router } from "express";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import { PricingConfig } from "../../models/PricingConfig";
import { Settings } from "../../models/Settings";
import { Media } from "../../models/Media";
import { asyncHandler, pick } from "../../utils";
import { ApiError } from "../../errors";
import { getPricing } from "../../services/estimate";

export const settingsRouter = Router();

// ----------------------------- Pricing -----------------------------

const PRICING_KEYS = [
  "currency",
  "taxPercent",
  "cameraTypes",
  "resolutions",
  "recorders",
  "storage",
  "addons",
  "installation",
  "customStoragePerGB",
];

settingsRouter.get(
  "/pricing",
  asyncHandler(async (_req, res) => {
    res.json(await getPricing());
  })
);

settingsRouter.put(
  "/pricing",
  asyncHandler(async (req, res) => {
    const update = pick(req.body || {}, PRICING_KEYS);
    const pricing = await PricingConfig.findOneAndUpdate(
      { key: "pricing" },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(pricing);
  })
);

// ----------------------------- Business settings -----------------------------

const SETTINGS_KEYS = [
  "businessName",
  "tagline",
  "phone",
  "whatsapp",
  "email",
  "address",
  "mapEmbedUrl",
  "workingHours",
  "heroHeading",
  "heroSubheading",
  "heroImage",
  "quotationValidityDays",
  "terms",
  "socialLinks",
  "footerText",
];

settingsRouter.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const settings = await Settings.findOneAndUpdate(
      { key: "settings" },
      { $setOnInsert: { key: "settings" } },
      { new: true, upsert: true }
    );
    res.json(settings);
  })
);

settingsRouter.put(
  "/settings",
  asyncHandler(async (req, res) => {
    const update = pick(req.body || {}, SETTINGS_KEYS);
    const settings = await Settings.findOneAndUpdate(
      { key: "settings" },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(settings);
  })
);

// ----------------------------- Image upload -----------------------------

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedTypes.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
      return;
    }
    cb(null, true);
  },
});

settingsRouter.post("/upload", (req, res, next) => {
  upload.single("image")(req, res, async (err: unknown) => {
    if (err) {
      next(new ApiError(400, err instanceof Error ? err.message : "Image upload failed."));
      return;
    }
    if (!req.file) {
      next(new ApiError(400, "No image was uploaded."));
      return;
    }
    try {
      const ext = path.extname(req.file.originalname).toLowerCase() || ".jpg";
      const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
      await Media.create({
        filename,
        contentType: req.file.mimetype,
        size: req.file.size,
        data: req.file.buffer,
      });
      res.status(201).json({ url: `/uploads/${filename}` });
    } catch (error) {
      next(error);
    }
  });
});
