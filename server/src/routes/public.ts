import { Router } from "express";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { Project, ProjectCategory } from "../models/Project";
import { Service } from "../models/Service";
import { Package } from "../models/Package";
import { Testimonial, Banner } from "../models/Testimonial";
import { Settings } from "../models/Settings";
import { Quotation } from "../models/Quotation";
import { Lead } from "../models/Lead";
import { ContactMessage } from "../models/ContactMessage";
import { Product } from "../models/Product";
import { VisitEvent } from "../models/VisitEvent";
import { config } from "../config";
import { asyncHandler, escapeRegex } from "../utils";
import { ApiError } from "../errors";
import { calculateEstimate, getPricing, summarizeConfig } from "../services/estimate";
import { buildQuotationPdf } from "../services/pdf";

const router = Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again in a few minutes." },
});

const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many tracking events." },
});

/** Vercel geo headers are URL-encoded (e.g. "New%20Delhi"). */
function decodeGeoHeader(value: unknown): string {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).slice(0, 80);
  } catch {
    return raw.slice(0, 80);
  }
}

const trackSchema = z.object({
  type: z.enum(["pageview", "estimate_attempt"]),
  visitorId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{8,64}$/, "Invalid visitor id."),
  path: z.string().trim().max(200).optional().default("/"),
  referrer: z.string().trim().max(500).optional().default(""),
  details: z.string().trim().max(500).optional().default(""),
  amount: z.coerce.number().min(0).max(100000000).optional().default(0),
});

const estimateSchema = z.object({
  location: z.string().trim().min(1, "Select an installation location.").max(80),
  cameraLines: z
    .array(
      z.object({
        cameraTypeId: z.string().min(1, "Select a camera type."),
        qty: z.coerce.number().int().min(1, "Each camera type needs at least one camera.").max(256),
      })
    )
    .min(1, "Add at least one camera.")
    .max(12),
  resolutionId: z.string().min(1, "Select a resolution."),
  recorderId: z.string().min(1, "Select a recorder."),
  storageId: z.string().min(1, "Select a storage option."),
  customStorageGB: z.coerce.number().min(100).max(100000).optional(),
  addonIds: z.array(z.string()).max(30).default([]),
});

const customerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,18}$/, "Please enter a valid mobile number."),
  email: z.string().trim().email("Please enter a valid email.").optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

function searchRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value), "i");
}

async function generateQuotationNo(): Promise<string> {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `SV-${year}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const exists = await Quotation.exists({ quotationNo: candidate });
    if (!exists) return candidate;
  }
  throw new ApiError(500, "Could not generate a quotation number. Please retry.");
}

// ----------------------------- Content -----------------------------

router.get(
  "/home",
  asyncHandler(async (_req, res) => {
    const [settings, banners, projects, solutions, services, packages, testimonials, categories, products] =
      await Promise.all([
        Settings.findOne({ key: "settings" }),
        Banner.find({ active: true }).sort({ order: 1 }).lean(),
        Project.find({ published: true, featured: true }).sort({ order: 1 }).limit(4).lean(),
        Service.find({ kind: "solution", published: true }).sort({ order: 1 }).lean(),
        Service.find({ kind: "service", published: true }).sort({ order: 1 }).lean(),
        Package.find({ published: true }).sort({ order: 1 }).lean(),
        Testimonial.find({ published: true }).sort({ order: 1 }).lean(),
        ProjectCategory.find().sort({ order: 1 }).lean(),
        Product.find({ published: true }).sort({ order: 1 }).limit(8).lean(),
      ]);
    res.json({ settings, banners, projects, solutions, services, packages, testimonials, categories, products });
  })
);

router.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    res.json(await Settings.findOne({ key: "settings" }));
  })
);

router.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    res.json(await ProjectCategory.find().sort({ order: 1 }).lean());
  })
);

router.get(
  "/projects",
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { published: true };
    if (req.query.category) filter.category = String(req.query.category);
    if (req.query.q) {
      const rx = searchRegex(String(req.query.q));
      filter.$or = [{ title: rx }, { location: rx }, { description: rx }];
    }
    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    res.json(projects);
  })
);

router.get(
  "/projects/:slug",
  asyncHandler(async (req, res) => {
    const project = (await Project.findOne({ slug: req.params.slug, published: true }).lean()) as
      | { _id: unknown; category: string }
      | null;
    if (!project) throw new ApiError(404, "Project not found.");
    const related = await Project.find({
      published: true,
      _id: { $ne: project._id },
      category: project.category,
    })
      .limit(3)
      .lean();
    res.json({ project, related });
  })
);

router.get(
  "/products",
  asyncHandler(async (_req, res) => {
    res.json(await Product.find({ published: true }).sort({ order: 1 }).lean());
  })
);

router.get(
  "/products/:slug",
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, published: true }).lean();
    if (!product) throw new ApiError(404, "Product not found.");
    const related = await Product.find({
      published: true,
      _id: { $ne: (product as { _id: unknown })._id },
    })
      .sort({ order: 1 })
      .limit(4)
      .lean();
    res.json({ product, related });
  })
);

router.get(
  "/services",
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { published: true };
    if (req.query.kind) filter.kind = String(req.query.kind);
    res.json(await Service.find(filter).sort({ order: 1 }).lean());
  })
);

router.get(
  "/services/:slug",
  asyncHandler(async (req, res) => {
    const service = await Service.findOne({ slug: req.params.slug, published: true }).lean();
    if (!service) throw new ApiError(404, "Solution not found.");
    res.json(service);
  })
);

router.get(
  "/packages",
  asyncHandler(async (_req, res) => {
    res.json(await Package.find({ published: true }).sort({ order: 1 }).lean());
  })
);

router.get(
  "/testimonials",
  asyncHandler(async (_req, res) => {
    res.json(await Testimonial.find({ published: true }).sort({ order: 1 }).lean());
  })
);

router.get(
  "/search",
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || "").trim();
    if (q.length < 2) {
      res.json({ projects: [], services: [], packages: [] });
      return;
    }
    const rx = searchRegex(q);
    const [projects, services, packages] = await Promise.all([
      Project.find({ published: true, $or: [{ title: rx }, { location: rx }] })
        .limit(5)
        .lean(),
      Service.find({ published: true, $or: [{ title: rx }, { shortDescription: rx }] })
        .limit(5)
        .lean(),
      Package.find({ published: true, name: rx }).limit(5).lean(),
    ]);
    res.json({ projects, services, packages });
  })
);

// ----------------------------- Estimator -----------------------------

router.get(
  "/estimator-config",
  asyncHandler(async (_req, res) => {
    const [pricing, settings] = await Promise.all([
      getPricing(),
      Settings.findOne({ key: "settings" }).lean(),
    ]);
    res.json({ pricing, settings });
  })
);

router.post(
  "/estimate",
  submitLimiter,
  asyncHandler(async (req, res) => {
    const input = estimateSchema.parse(req.body);
    res.json(await calculateEstimate(input));
  })
);

router.post(
  "/quotations",
  submitLimiter,
  asyncHandler(async (req, res) => {
    const payload = z
      .object({ customer: customerSchema, estimate: estimateSchema })
      .parse(req.body);

    const settings = await Settings.findOne({ key: "settings" });
    if (!settings) throw new ApiError(503, "Quotation service is not configured yet.");

    const estimate = await calculateEstimate(payload.estimate);
    const quotationNo = await generateQuotationNo();
    const accessToken = crypto.randomBytes(24).toString("hex");
    const validityDays = settings.quotationValidityDays || 15;
    const validUntil = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000);

    const quotation = await Quotation.create({
      quotationNo,
      accessToken,
      customer: {
        name: payload.customer.name,
        mobile: payload.customer.mobile,
        email: payload.customer.email || "",
        address: payload.customer.address,
        notes: payload.customer.notes,
      },
      config: estimate.config,
      items: estimate.items,
      subtotal: estimate.subtotal,
      taxPercent: estimate.taxPercent,
      taxAmount: estimate.taxAmount,
      total: estimate.total,
      taxIncluded: estimate.taxIncluded,
      currency: estimate.currency,
      validityDays,
      validUntil,
      status: "generated",
    });

    await Lead.create({
      name: payload.customer.name,
      mobile: payload.customer.mobile,
      email: payload.customer.email || "",
      address: payload.customer.address,
      source: "estimator",
      message: payload.customer.notes,
      configSummary: summarizeConfig(estimate.config),
      estimatedAmount: estimate.total,
      quotationNo,
      status: "New",
    });

    res.status(201).json({
      quotation,
      pdfUrl: `/api/public/quotations/${quotationNo}/pdf?token=${accessToken}`,
      whatsappMessage: `Hello ${settings.businessName}, I received quotation ${quotationNo} for approx. INR ${Math.round(
        estimate.total
      ).toLocaleString("en-IN")}. Please contact me regarding installation.`,
    });
  })
);

router.get(
  "/quotations/:quotationNo/pdf",
  asyncHandler(async (req, res) => {
    const token = String(req.query.token || "");
    const quotation = await Quotation.findOne({ quotationNo: req.params.quotationNo });
    if (!quotation || !token || quotation.accessToken !== token) {
      throw new ApiError(404, "Quotation not found.");
    }
    const settings = await Settings.findOne({ key: "settings" });
    if (!settings) throw new ApiError(503, "Quotation service is not configured yet.");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${quotation.quotationNo}.pdf"`
    );
    const pdf = buildQuotationPdf(quotation, settings);
    pdf.pipe(res);
    pdf.end();
  })
);

// ----------------------------- Visitor analytics -----------------------------

router.post(
  "/track",
  trackLimiter,
  asyncHandler(async (req, res) => {
    const payload = trackSchema.parse(req.body);
    const path = payload.path.startsWith("/") ? payload.path.split("?")[0] : `/${payload.path}`;
    // Never record admin-panel activity or obvious bots.
    const userAgent = String(req.headers["user-agent"] || "");
    if (path.startsWith("/admin") || /bot|crawler|spider|slurp/i.test(userAgent)) {
      res.status(204).end();
      return;
    }

    const forwarded = String(req.headers["x-forwarded-for"] || "")
      .split(",")[0]
      .trim();
    const clientIp = forwarded || req.ip || "unknown";
    const ipHash = crypto
      .createHash("sha256")
      .update(`${clientIp}|${userAgent}|${config.jwtSecret}`)
      .digest("hex")
      .slice(0, 32);
    const device = /ipad|tablet/i.test(userAgent)
      ? "tablet"
      : /mobile|android|iphone/i.test(userAgent)
        ? "mobile"
        : "desktop";

    await VisitEvent.create({
      type: payload.type,
      visitorId: payload.visitorId,
      path,
      referrer: payload.referrer.slice(0, 500),
      city: decodeGeoHeader(req.headers["x-vercel-ip-city"]),
      region: decodeGeoHeader(req.headers["x-vercel-ip-country-region"]),
      country: decodeGeoHeader(req.headers["x-vercel-ip-country"]),
      device,
      details: payload.details.slice(0, 500),
      amount: payload.amount,
      ipHash,
    });

    res.status(204).end();
  })
);

// ----------------------------- Enquiries -----------------------------

router.post(
  "/contact",
  submitLimiter,
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().trim().min(2, "Please enter your name.").max(100),
        email: z.string().trim().email("Please enter a valid email.").optional().or(z.literal("")),
        phone: z.string().trim().min(7, "Please enter a valid phone number.").max(20),
        subject: z.string().trim().max(150).optional().default("General enquiry"),
        message: z.string().trim().min(5, "Please tell us how we can help.").max(2000),
      })
      .parse(req.body);

    await ContactMessage.create(data);
    await Lead.create({
      name: data.name,
      mobile: data.phone,
      email: data.email || "",
      source: "contact",
      message: `${data.subject}: ${data.message}`.slice(0, 1000),
      status: "New",
    });

    res.status(201).json({ message: "Thank you! Our team will get back to you shortly." });
  })
);

router.post(
  "/leads",
  submitLimiter,
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().trim().min(2, "Please enter your name.").max(100),
        mobile: z
          .string()
          .trim()
          .regex(/^[0-9+\-\s()]{7,18}$/, "Please enter a valid mobile number."),
        email: z.string().trim().email().optional().or(z.literal("")),
        address: z.string().trim().max(500).optional().default(""),
        message: z.string().trim().max(1000).optional().default(""),
        source: z.enum(["site-visit", "whatsapp", "package"]).default("site-visit"),
        packageName: z.string().trim().max(100).optional(),
      })
      .parse(req.body);

    const lead = await Lead.create({
      name: data.name,
      mobile: data.mobile,
      email: data.email || "",
      address: data.address,
      source: data.source,
      message: data.packageName ? `Interested in ${data.packageName}. ${data.message}` : data.message,
      status: "New",
    });

    res.status(201).json({ message: "Request received. Our team will contact you soon.", id: lead.id });
  })
);

export default router;
