import mongoose, { Schema, model, type Document } from "mongoose";

export interface IService extends Document {
  title: string;
  slug: string;
  kind: "solution" | "service";
  icon: string;
  image: string;
  shortDescription: string;
  description: string;
  features: string[];
  published: boolean;
  order: number;
}

const serviceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    kind: { type: String, enum: ["solution", "service"], default: "solution" },
    icon: { type: String, default: "ShieldCheck" },
    image: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    features: [{ type: String }],
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

serviceSchema.index({ kind: 1, published: 1, order: 1 });

export const Service = mongoose.models.Service || model<IService>("Service", serviceSchema);
