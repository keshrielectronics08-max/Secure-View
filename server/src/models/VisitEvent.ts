import mongoose, { Schema, model, type Document } from "mongoose";

export type VisitType = "pageview" | "estimate_attempt";

export interface IVisitEvent extends Document {
  type: VisitType;
  visitorId: string;
  path: string;
  referrer: string;
  city: string;
  region: string;
  country: string;
  device: string;
  details: string;
  amount: number;
  ipHash: string;
  createdAt: Date;
}

const visitEventSchema = new Schema<IVisitEvent>(
  {
    type: { type: String, enum: ["pageview", "estimate_attempt"], required: true, index: true },
    visitorId: { type: String, required: true, index: true },
    path: { type: String, default: "" },
    referrer: { type: String, default: "" },
    city: { type: String, default: "" },
    region: { type: String, default: "" },
    country: { type: String, default: "" },
    device: { type: String, default: "unknown" },
    details: { type: String, default: "" },
    amount: { type: Number, default: 0 },
    ipHash: { type: String, default: "" },
  },
  { timestamps: true }
);

visitEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });
visitEventSchema.index({ type: 1, createdAt: -1 });

export const VisitEvent =
  mongoose.models.VisitEvent || model<IVisitEvent>("VisitEvent", visitEventSchema);
