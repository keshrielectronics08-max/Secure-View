import mongoose, { Schema, model, type Document } from "mongoose";

export interface ITestimonial extends Document {
  name: string;
  avatar: string;
  rating: number;
  review: string;
  projectType: string;
  published: boolean;
  order: number;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true, trim: true },
    avatar: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    review: { type: String, required: true },
    projectType: { type: String, default: "" },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial =
  mongoose.models.Testimonial || model<ITestimonial>("Testimonial", testimonialSchema);

export interface IBanner extends Document {
  title: string;
  subtitle: string;
  image: string;
  link: string;
  placement: "hero" | "promo" | "estimator";
  active: boolean;
  order: number;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    image: { type: String, default: "" },
    link: { type: String, default: "" },
    placement: { type: String, enum: ["hero", "promo", "estimator"], default: "hero" },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Banner = mongoose.models.Banner || model<IBanner>("Banner", bannerSchema);
