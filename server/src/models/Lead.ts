import mongoose, { Schema, model, type Document } from "mongoose";

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Follow-up",
  "Site Visit Scheduled",
  "Quotation Sent",
  "Converted",
  "Closed",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface ILead extends Document {
  name: string;
  mobile: string;
  email: string;
  address: string;
  source: "estimator" | "contact" | "site-visit" | "whatsapp" | "package";
  message: string;
  configSummary: string;
  estimatedAmount: number;
  quotationNo: string;
  status: LeadStatus;
  notes: string;
  createdAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    address: { type: String, default: "" },
    source: {
      type: String,
      enum: ["estimator", "contact", "site-visit", "whatsapp", "package"],
      default: "estimator",
    },
    message: { type: String, default: "" },
    configSummary: { type: String, default: "" },
    estimatedAmount: { type: Number, default: 0 },
    quotationNo: { type: String, default: "" },
    status: { type: String, enum: LEAD_STATUSES, default: "New" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

leadSchema.index({ status: 1, createdAt: -1 });

export const Lead = mongoose.models.Lead || model<ILead>("Lead", leadSchema);
