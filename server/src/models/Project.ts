import mongoose, { Schema, model, type Document } from "mongoose";

export interface IProject extends Document {
  title: string;
  slug: string;
  category: string;
  location: string;
  coverImage: string;
  gallery: string[];
  cameraCount: number;
  cameraTypes: string[];
  installationDetails: string;
  description: string;
  highlights: string[];
  featured: boolean;
  published: boolean;
  order: number;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, default: "General", trim: true },
    location: { type: String, default: "", trim: true },
    coverImage: { type: String, default: "" },
    gallery: [{ type: String }],
    cameraCount: { type: Number, default: 0, min: 0 },
    cameraTypes: [{ type: String }],
    installationDetails: { type: String, default: "" },
    description: { type: String, default: "" },
    highlights: [{ type: String }],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ published: 1, order: 1 });

export const Project = mongoose.models.Project || model<IProject>("Project", projectSchema);

export interface IProjectCategory extends Document {
  name: string;
  slug: string;
  description: string;
  order: number;
}

const projectCategorySchema = new Schema<IProjectCategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ProjectCategory =
  mongoose.models.ProjectCategory || model<IProjectCategory>("ProjectCategory", projectCategorySchema);
