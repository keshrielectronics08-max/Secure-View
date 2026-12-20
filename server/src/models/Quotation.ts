import mongoose, { Schema, model, type Document } from "mongoose";

export interface IQuotationItem {
  label: string;
  detail: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export interface IQuotationCustomer {
  name: string;
  mobile: string;
  email: string;
  address: string;
  notes: string;
}

export interface IQuotationConfig {
  location: string;
  cameraQty: number;
  cameraLines: { cameraTypeId: string; cameraTypeName: string; qty: number }[];
  cameraTypeId: string;
  cameraTypeName: string;
  resolutionId: string;
  resolutionName: string;
  recorderId: string;
  recorderName: string;
  storageId: string;
  storageName: string;
  addonIds: string[];
  addonNames: string[];
}

export interface IQuotation extends Document {
  quotationNo: string;
  accessToken: string;
  customer: IQuotationCustomer;
  config: IQuotationConfig;
  items: IQuotationItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  taxIncluded: boolean;
  currency: string;
  validityDays: number;
  validUntil: Date;
  status: "generated" | "sent" | "accepted" | "expired";
  createdAt: Date;
}

const quotationSchema = new Schema<IQuotation>(
  {
    quotationNo: { type: String, required: true, unique: true },
    accessToken: { type: String, required: true },
    customer: {
      name: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, trim: true },
      email: { type: String, default: "", trim: true },
      address: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    config: {
      location: String,
      cameraQty: Number,
      cameraLines: [
        {
          _id: false,
          cameraTypeId: String,
          cameraTypeName: String,
          qty: Number,
        },
      ],
      cameraTypeId: String,
      cameraTypeName: String,
      resolutionId: String,
      resolutionName: String,
      recorderId: String,
      recorderName: String,
      storageId: String,
      storageName: String,
      addonIds: [String],
      addonNames: [String],
    },
    items: [
      {
        _id: false,
        label: String,
        detail: String,
        qty: Number,
        unitPrice: Number,
        amount: Number,
      },
    ],
    subtotal: { type: Number, required: true },
    taxPercent: { type: Number, default: 18 },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    taxIncluded: { type: Boolean, default: false },
    currency: { type: String, default: "INR" },
    validityDays: { type: Number, default: 15 },
    validUntil: { type: Date },
    status: {
      type: String,
      enum: ["generated", "sent", "accepted", "expired"],
      default: "generated",
    },
  },
  { timestamps: true }
);

quotationSchema.index({ createdAt: -1 });
quotationSchema.index({ "customer.mobile": 1 });

export const Quotation = mongoose.models.Quotation || model<IQuotation>("Quotation", quotationSchema);
