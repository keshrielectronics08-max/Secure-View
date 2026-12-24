"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Product } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "name", label: "Product name", placeholder: "4MP Indoor Dome Camera" },
  {
    key: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "Camera", value: "Camera" },
      { label: "NVR", value: "NVR" },
      { label: "DVR", value: "DVR" },
      { label: "Accessory", value: "Accessory" },
      { label: "Other", value: "Other" },
    ],
  },
  { key: "brand", label: "Brand", placeholder: "SecureView" },
  {
    key: "tech",
    label: "Recorder compatibility",
    type: "select",
    options: [
      { label: "Not specified / Accessory", value: "" },
      { label: "Analog HD — works with DVR", value: "analog" },
      { label: "IP — works with NVR", value: "ip" },
    ],
    help: "Shown as a badge on the product page. For the estimator's DVR/NVR and accessory selection, edit Pricing & Configuration → Cameras and set each camera type's Technology.",
  },
  { key: "order", label: "Display order", type: "number" },
  { key: "coverImage", label: "Cover image", type: "image", span: 2 },
  {
    key: "spinImages",
    label: "360° images",
    type: "images",
    span: 2,
    help: "Upload 4-12 frames from different angles for a true turntable. A single image also gets an automatic 12-frame 3D 360 spin on the detail page.",
  },
  { key: "gallery", label: "Gallery images", type: "images", span: 2 },
  { key: "shortDescription", label: "Short description", type: "textarea", span: 2 },
  { key: "description", label: "Full description", type: "textarea", span: 2 },
  {
    key: "specs",
    label: "Specifications",
    type: "lines",
    span: 2,
    help: "One per line, e.g. Resolution: 4MP",
  },
  { key: "features", label: "Features", type: "lines", span: 2 },
  { key: "published", label: "Published", type: "checkbox" },
];

const columns: ColumnDef<Product>[] = [
  {
    key: "coverImage",
    label: "Image",
    render: (product) => (
      <SmartImage
        src={product.coverImage}
        alt={product.name}
        width={64}
        height={44}
        className="h-11 w-16 rounded-md object-contain"
      />
    ),
  },
  {
    key: "name",
    label: "Product",
    render: (product) => (
      <div>
        <p className="font-semibold text-slate-800">{product.name}</p>
        <p className="text-[10px] text-slate-400">{product.slug}</p>
      </div>
    ),
  },
  { key: "category", label: "Category" },
  { key: "brand", label: "Brand" },
  {
    key: "tech",
    label: "Recorder",
    render: (product) =>
      product.tech === "analog" ? (
        <Badge tone="amber">Analog · DVR</Badge>
      ) : product.tech === "ip" ? (
        <Badge tone="blue">IP · NVR</Badge>
      ) : (
        <span className="text-slate-300">—</span>
      ),
  },
  {
    key: "spinImages",
    label: "360°",
    render: (product) =>
      (product.spinImages?.length || 0) > 1 ? (
        <Badge tone="blue">{product.spinImages.length} frames</Badge>
      ) : product.spinImages?.length === 1 ? (
        <Badge tone="slate">Auto</Badge>
      ) : (
        <span className="text-slate-300">—</span>
      ),
  },
  {
    key: "published",
    label: "Status",
    render: (product) => (
      <Badge tone={product.published ? "green" : "slate"}>
        {product.published ? "Published" : "Draft"}
      </Badge>
    ),
  },
];

export default function AdminProductsPage() {
  return (
    <ResourceManager<Product>
      title="Products"
      singular="Product"
      description="Cameras, NVRs, DVRs and accessories shown on the home page. No prices are displayed."
      endpoint="/admin/products"
      fields={fields}
      columns={columns}
      defaults={{
        name: "",
        category: "Camera",
        brand: "",
        tech: "",
        coverImage: "",
        spinImages: [],
        gallery: [],
        shortDescription: "",
        description: "",
        specs: "",
        features: "",
        published: true,
        order: 0,
      }}
    />
  );
}
