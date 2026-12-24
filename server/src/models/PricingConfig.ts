import mongoose, { Schema, model, type Document } from "mongoose";

export type CameraTechType = "analog" | "ip";

export interface ICameraType {
  id: string;
  name: string;
  price: number;
  /** Analog HD cameras use a DVR; IP cameras use an NVR. */
  tech: CameraTechType;
}

export interface IResolution {
  id: string;
  name: string;
  priceAdd: number;
}

export interface IRecorder {
  id: string;
  name: string;
  type: "DVR" | "NVR";
  channels: number;
  price: number;
}

export interface IStorageOption {
  id: string;
  label: string;
  sizeGB: number;
  price: number;
}

export interface IAddon {
  id: string;
  key: string;
  name: string;
  price: number;
  unit: "perCamera" | "fixed" | "per8Cameras";
  required: boolean;
  autoGroup: string;
  maxCameras: number;
  tech: "all" | "analog" | "ip";
}

export interface IPricingConfig extends Document {
  key: string;
  currency: string;
  taxPercent: number;
  cameraTypes: ICameraType[];
  resolutions: IResolution[];
  recorders: IRecorder[];
  storage: IStorageOption[];
  addons: IAddon[];
  installation: { baseFee: number; perCamera: number };
  customStoragePerGB: number;
}

const cameraTypeSchema = new Schema<ICameraType>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, default: 0, min: 0 },
    tech: { type: String, enum: ["analog", "ip"] },
  },
  { _id: false }
);
const resolutionSchema = new Schema<IResolution>(
  { id: { type: String, required: true }, name: { type: String, required: true }, priceAdd: { type: Number, default: 0 } },
  { _id: false }
);
const recorderSchema = new Schema<IRecorder>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["DVR", "NVR"], required: true },
    channels: { type: Number, default: 4, min: 1 },
    price: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);
const storageSchema = new Schema<IStorageOption>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    sizeGB: { type: Number, default: 500 },
    price: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);
const addonSchema = new Schema<IAddon>(
  {
    id: { type: String, required: true },
    key: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, default: 0, min: 0 },
    unit: {
      type: String,
      enum: ["perCamera", "fixed", "per8Cameras"],
      default: "fixed",
    },
    required: { type: Boolean, default: false },
    autoGroup: { type: String, default: "" },
    maxCameras: { type: Number, default: 0, min: 0 },
    tech: { type: String, enum: ["all", "analog", "ip"], default: "all" },
  },
  { _id: false }
);

const pricingSchema = new Schema<IPricingConfig>(
  {
    key: { type: String, default: "pricing", unique: true },
    currency: { type: String, default: "INR" },
    taxPercent: { type: Number, default: 18, min: 0 },
    cameraTypes: [cameraTypeSchema],
    resolutions: [resolutionSchema],
    recorders: [recorderSchema],
    storage: [storageSchema],
    addons: [addonSchema],
    installation: {
      baseFee: { type: Number, default: 0 },
      perCamera: { type: Number, default: 0 },
    },
    customStoragePerGB: { type: Number, default: 8 },
  },
  { timestamps: true }
);

export const PricingConfig =
  mongoose.models.PricingConfig || model<IPricingConfig>("PricingConfig", pricingSchema);
