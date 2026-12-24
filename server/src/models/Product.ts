import mongoose, { Schema, model, type Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: string;
  brand: string;
  /** Recorder compatibility shown on the product page: analog → DVR, ip → NVR. */
  tech: "" | "analog" | "ip";
  coverImage: string;
  spinImages: string[];
  gallery: string[];
  shortDescription: string;
  description: string;
  specs: string[];
  features: string[];
  published: boolean;
  order: number;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, default: "Camera", trim: true },
    brand: { type: String, default: "", trim: true },
    tech: { type: String, enum: ["", "analog", "ip"], default: "" },
    coverImage: { type: String, default: "" },
    spinImages: [{ type: String }],
    gallery: [{ type: String }],
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    specs: [{ type: String }],
    features: [{ type: String }],
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ published: 1, order: 1 });

export const Product = mongoose.models.Product || model<IProduct>("Product", productSchema);
