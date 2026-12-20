import { Router } from "express";
import { z } from "zod";
import { Quotation } from "../../models/Quotation";
import { Lead, LEAD_STATUSES } from "../../models/Lead";
import { ContactMessage } from "../../models/ContactMessage";
import { Project } from "../../models/Project";
import { Package } from "../../models/Package";
import { Service } from "../../models/Service";
import { Testimonial } from "../../models/Testimonial";
import { Settings } from "../../models/Settings";
import { asyncHandler, escapeRegex } from "../../utils";
import { ApiError } from "../../errors";
import { buildQuotationPdf } from "../../services/pdf";

export const recordsRouter = Router();

// ----------------------------- Dashboard -----------------------------

recordsRouter.get(
  "/dashboard",
  asyncHandler(async (_req, res) => {
    const [
      projects,
      services,
      packages,
      testimonials,
      quotations,
      leads,
      newLeads,
      unreadMessages,
      quotationAgg,
      convertedLeads,
      recentLeads,
      recentQuotations,
      leadsByStatus,
    ] = await Promise.all([
      Project.countDocuments(),
      Service.countDocuments(),
      Package.countDocuments(),
      Testimonial.countDocuments(),
      Quotation.countDocuments(),
      Lead.countDocuments(),
      Lead.countDocuments({ status: "New" }),
      ContactMessage.countDocuments({ read: false }),
      Quotation.aggregate([{ $group: { _id: null, total: { $sum: "$total" } } }]),
      Lead.countDocuments({ status: "Converted" }),
      Lead.find().sort({ createdAt: -1 }).limit(5).lean(),
      Quotation.find().sort({ createdAt: -1 }).limit(5).lean(),
      Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ]);

    res.json({
      counts: { projects, services, packages, testimonials, quotations, leads, newLeads, unreadMessages },
      quotationValue: quotationAgg[0]?.total || 0,
      convertedLeads,
      recentLeads,
      recentQuotations,
      leadsByStatus,
    });
  })
);

// ----------------------------- Quotations -----------------------------

recordsRouter.get(
  "/quotations",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 20);
    const filter: Record<string, unknown> = {};
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(String(req.query.q)), "i");
      filter.$or = [{ quotationNo: rx }, { "customer.name": rx }, { "customer.mobile": rx }];
    }
    if (req.query.status) filter.status = String(req.query.status);

    const [items, total] = await Promise.all([
      Quotation.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Quotation.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

recordsRouter.get(
  "/quotations/:id/pdf",
  asyncHandler(async (req, res) => {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) throw new ApiError(404, "Quotation not found.");
    const settings = await Settings.findOne({ key: "settings" });
    if (!settings) throw new ApiError(503, "Business settings are not configured.");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${quotation.quotationNo}.pdf"`);
    const pdf = buildQuotationPdf(quotation, settings);
    pdf.pipe(res);
    pdf.end();
  })
);

recordsRouter.get(
  "/quotations/:id",
  asyncHandler(async (req, res) => {
    const quotation = await Quotation.findById(req.params.id).lean();
    if (!quotation) throw new ApiError(404, "Quotation not found.");
    res.json(quotation);
  })
);

recordsRouter.patch(
  "/quotations/:id",
  asyncHandler(async (req, res) => {
    const { status } = z
      .object({ status: z.enum(["generated", "sent", "accepted", "expired"]) })
      .parse(req.body);
    const quotation = await Quotation.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!quotation) throw new ApiError(404, "Quotation not found.");
    res.json(quotation);
  })
);

recordsRouter.delete(
  "/quotations/:id",
  asyncHandler(async (req, res) => {
    const quotation = await Quotation.findByIdAndDelete(req.params.id);
    if (!quotation) throw new ApiError(404, "Quotation not found.");
    res.json({ message: "Quotation deleted." });
  })
);

// ----------------------------- Leads -----------------------------

recordsRouter.get(
  "/leads/export.csv",
  asyncHandler(async (_req, res) => {
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const header = ["Name", "Mobile", "Email", "Source", "Status", "Estimated Amount", "Quotation No", "Date", "Notes"];
    const rows = leads.map((lead) =>
      [
        lead.name,
        lead.mobile,
        lead.email,
        lead.source,
        lead.status,
        lead.estimatedAmount,
        lead.quotationNo,
        lead.createdAt.toISOString(),
        lead.notes,
      ]
        .map(escape)
        .join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="secureview-leads.csv"');
    res.send([header.join(","), ...rows].join("\r\n"));
  })
);

recordsRouter.get(
  "/leads",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 20);
    const filter: Record<string, unknown> = {};
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(String(req.query.q)), "i");
      filter.$or = [{ name: rx }, { mobile: rx }, { quotationNo: rx }];
    }
    if (req.query.status) filter.status = String(req.query.status);

    const [items, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1, statuses: LEAD_STATUSES });
  })
);

recordsRouter.patch(
  "/leads/:id",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      status: z
        .string()
        .refine((value) => (LEAD_STATUSES as readonly string[]).includes(value), "Invalid status")
        .optional(),
      notes: z.string().max(3000).optional(),
    });
    const updates = schema.parse(req.body);
    const lead = await Lead.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!lead) throw new ApiError(404, "Lead not found.");
    res.json(lead);
  })
);

recordsRouter.delete(
  "/leads/:id",
  asyncHandler(async (req, res) => {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) throw new ApiError(404, "Lead not found.");
    res.json({ message: "Lead deleted." });
  })
);

// ----------------------------- Contact messages -----------------------------

recordsRouter.get(
  "/messages",
  asyncHandler(async (_req, res) => {
    res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(500).lean());
  })
);

recordsRouter.patch(
  "/messages/:id",
  asyncHandler(async (req, res) => {
    const { read } = z.object({ read: z.boolean() }).parse(req.body);
    const message = await ContactMessage.findByIdAndUpdate(req.params.id, { read }, { new: true });
    if (!message) throw new ApiError(404, "Message not found.");
    res.json(message);
  })
);

recordsRouter.delete(
  "/messages/:id",
  asyncHandler(async (req, res) => {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) throw new ApiError(404, "Message not found.");
    res.json({ message: "Message deleted." });
  })
);

// ----------------------------- Reports -----------------------------

recordsRouter.get(
  "/reports",
  asyncHandler(async (_req, res) => {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [quotationMonthly, leadsByStatus, topCameras, totals] = await Promise.all([
      Quotation.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
            count: { $sum: 1 },
            value: { $sum: "$total" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Quotation.aggregate([
        {
          $group: {
            _id: "$config.cameraTypeName",
            count: { $sum: 1 },
            value: { $sum: "$total" },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Quotation.aggregate([
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            value: { $sum: "$total" },
            average: { $avg: "$total" },
          },
        },
      ]),
    ]);

    res.json({
      quotationMonthly,
      leadsByStatus,
      topCameras,
      totals: totals[0] || { count: 0, value: 0, average: 0 },
    });
  })
);
