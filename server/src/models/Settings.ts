import mongoose, { Schema, model, type Document } from "mongoose";

export interface ISettings extends Document {
  key: string;
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapEmbedUrl: string;
  workingHours: string;
  heroHeading: string;
  heroSubheading: string;
  heroImage: string;
  quotationValidityDays: number;
  terms: string[];
  socialLinks: { facebook: string; instagram: string; youtube: string; linkedin: string };
  footerText: string;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, default: "settings", unique: true },
    businessName: { type: String, default: "SecureView" },
    tagline: { type: String, default: "Smart CCTV & Security Solutions" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    mapEmbedUrl: { type: String, default: "" },
    workingHours: { type: String, default: "Mon - Sat, 9:00 AM - 7:00 PM" },
    heroHeading: { type: String, default: "Smarter Security. Safer Spaces." },
    heroSubheading: {
      type: String,
      default:
        "Professional CCTV camera installation and smart security solutions for homes, businesses and industries.",
    },
    heroImage: { type: String, default: "" },
    quotationValidityDays: { type: Number, default: 15 },
    terms: [{ type: String }],
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      linkedin: { type: String, default: "" },
    },
    footerText: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Settings = mongoose.models.Settings || model<ISettings>("Settings", settingsSchema);
