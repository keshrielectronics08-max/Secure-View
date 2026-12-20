"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import type { Banner } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "title", label: "Title", placeholder: "Smarter Security. Safer Spaces." },
  { key: "link", label: "Button / link URL", placeholder: "/projects" },
  {
    key: "placement",
    label: "Placement",
    type: "select",
    options: [
      { label: "Hero", value: "hero" },
      { label: "Promo", value: "promo" },
      { label: "Estimator", value: "estimator" },
    ],
  },
  { key: "order", label: "Display order", type: "number" },
  { key: "subtitle", label: "Subtitle", type: "textarea", span: 2 },
  { key: "image", label: "Image", type: "image", span: 2 },
  { key: "active", label: "Active", type: "checkbox" },
];

const columns: ColumnDef<Banner>[] = [
  {
    key: "title",
    label: "Banner",
    render: (banner) => (
      <div>
        <p className="font-semibold text-slate-800">{banner.title}</p>
        <p className="line-clamp-1 text-[10px] text-slate-400">{banner.subtitle}</p>
      </div>
    ),
  },
  {
    key: "placement",
    label: "Placement",
    render: (banner) => <Badge tone="blue">{banner.placement}</Badge>,
  },
  { key: "order", label: "Order" },
  {
    key: "active",
    label: "Status",
    render: (banner) => (
      <Badge tone={banner.active ? "green" : "slate"}>{banner.active ? "Active" : "Inactive"}</Badge>
    ),
  },
];

export default function AdminBannersPage() {
  return (
    <ResourceManager<Banner>
      title="Website Banners"
      singular="Banner"
      description="Hero and promotional banners used across the website."
      endpoint="/admin/banners"
      fields={fields}
      columns={columns}
      defaults={{
        title: "",
        subtitle: "",
        image: "",
        link: "",
        placement: "hero",
        active: true,
        order: 0,
      }}
    />
  );
}
