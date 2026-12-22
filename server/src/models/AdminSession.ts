import mongoose, { Schema, model, type Document } from "mongoose";

export interface IAdminSession extends Document {
  admin: mongoose.Types.ObjectId;
  jti: string;
  lastUsedAt: Date;
  userAgent: string;
}

const adminSessionSchema = new Schema<IAdminSession>(
  {
    admin: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    jti: { type: String, required: true, unique: true, index: true },
    lastUsedAt: { type: Date, default: Date.now },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

// MongoDB automatically deletes sessions 3 days after their last use.
adminSessionSchema.index({ lastUsedAt: 1 }, { expireAfterSeconds: 3 * 24 * 60 * 60 });

export const AdminSession =
  mongoose.models.AdminSession || model<IAdminSession>("AdminSession", adminSessionSchema);
