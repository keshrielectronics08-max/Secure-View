"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import type { Service } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "title", label: "Title", placeholder: "Home Security" },
  {
    key: "kind",
    label: "Type",
    type: "select",
    options: [
      { label: "Solution (CCTV solutions grid)", value: "solution" },
      { label: "Service (services page)", value: "service" },
    ],
  },
  {
    key: "icon",
    label: "Icon name",
    placeholder: "House",
    help: "House, Building2, Store, GraduationCap, HeartPulse, Factory, Warehouse, Building, Wrench, ShieldCheck, Smartphone, ClipboardCheck",
  },
  { key: "order", label: "Display order", type: "number" },
  { key: "image", label: "Image", type: "image", span: 2 },
  { key: "shortDescription", label: "Short description", type: "textarea", span: 2 },
  { key: "description", label: "Full description", type: "textarea", span: 2 },
  { key: "features", label: "Features", type: "lines", span: 2, help: "One feature per line." },
  { key: "published", label: "Published", type: "checkbox" },
];

const columns: ColumnDef<Service>[] = [
  {
    key: "title",
    label: "Title",
    render: (service) => (
      <div>
        <p className="font-semibold text-slate-800">{service.title}</p>
        <p className="text-[10px] text-slate-400">{service.slug}</p>
      </div>
    ),
  },
  {
    key: "kind",
    label: "Type",
    render: (service) => (
      <Badge tone={service.kind === "solution" ? "blue" : "navy"}>{service.kind}</Badge>
    ),
  },
  { key: "icon", label: "Icon" },
  { key: "order", label: "Order" },
  {
    key: "published",
    label: "Status",
    render: (service) => (
      <Badge tone={service.published ? "green" : "slate"}>
        {service.published ? "Published" : "Draft"}
      </Badge>
    ),
  },
];

export default function AdminServicesPage() {
  return (
    <ResourceManager<Service>
      title="Solutions & Services"
      singular="Entry"
      description="Manage the CCTV solution categories and the services shown on the website."
      endpoint="/admin/services"
      fields={fields}
      columns={columns}
      defaults={{
        title: "",
        kind: "solution",
        icon: "ShieldCheck",
        image: "",
        shortDescription: "",
        description: "",
        features: "",
        published: true,
        order: 0,
      }}
    />
  );
}
