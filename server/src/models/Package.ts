import mongoose, { Schema, model, type Document } from "mongoose";

export interface IPackage extends Document {
  name: string;
  slug: string;
  recommendedFor: string;
  cameraQty: number;
  resolution: string;
  storage: string;
  features: string[];
  startingPrice: number;
  popular: boolean;
  published: boolean;
  order: number;
}

const packageSchema = new Schema<IPackage>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    recommendedFor: { type: String, default: "" },
    cameraQty: { type: Number, default: 4, min: 0 },
    resolution: { type: String, default: "4MP" },
    storage: { type: String, default: "1TB" },
    features: [{ type: String }],
    startingPrice: { type: Number, default: 0, min: 0 },
    popular: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Package = mongoose.models.Package || model<IPackage>("Package", packageSchema);
