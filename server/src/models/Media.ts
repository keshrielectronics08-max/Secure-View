import mongoose, { Schema, model, type Document } from "mongoose";

export interface IMedia extends Document {
  filename: string;
  contentType: string;
  size: number;
  data: Buffer;
}

const mediaSchema = new Schema<IMedia>(
  {
    filename: { type: String, required: true, unique: true, index: true },
    contentType: { type: String, required: true },
    size: { type: Number, default: 0 },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const Media = mongoose.models.Media || model<IMedia>("Media", mediaSchema);
