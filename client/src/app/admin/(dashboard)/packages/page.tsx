"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import { formatINR } from "@/lib/format";
import type { Package } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "name", label: "Package name", placeholder: "Standard CCTV Setup" },
  { key: "recommendedFor", label: "Recommended for", placeholder: "3 BHK homes, offices & retail" },
  { key: "cameraQty", label: "Camera quantity", type: "number" },
  {
    key: "resolution",
    label: "Resolution",
    type: "select",
    options: ["2MP", "4MP", "5MP", "8MP / 4K"].map((value) => ({ label: value, value })),
  },
  {
    key: "storage",
    label: "Storage",
    type: "select",
    options: ["500GB", "1TB", "2TB", "4TB"].map((value) => ({ label: value, value })),
  },
  { key: "startingPrice", label: "Starting price (INR)", type: "number" },
  { key: "order", label: "Display order", type: "number" },
  { key: "features", label: "Features", type: "lines", span: 2, help: "One feature per line." },
  { key: "popular", label: "Mark as most popular", type: "checkbox" },
  { key: "published", label: "Published", type: "checkbox" },
];

const columns: ColumnDef<Package>[] = [
  {
    key: "name",
    label: "Package",
    render: (pkg) => (
      <div>
        <p className="font-semibold text-slate-800">{pkg.name}</p>
        <p className="text-[10px] text-slate-400">{pkg.recommendedFor}</p>
      </div>
    ),
  },
  { key: "cameraQty", label: "Cameras" },
  { key: "resolution", label: "Resolution" },
  { key: "startingPrice", label: "From", render: (pkg) => formatINR(pkg.startingPrice) },
  {
    key: "popular",
    label: "Popular",
    render: (pkg) =>
      pkg.popular ? <Badge tone="blue">Popular</Badge> : <span className="text-slate-300">—</span>,
  },
];

export default function AdminPackagesPage() {
  return (
    <ResourceManager<Package>
      title="CCTV Packages"
      singular="Package"
      description="Pre-built setups shown on the homepage. Pricing here is independent from the estimator."
      endpoint="/admin/packages"
      fields={fields}
      columns={columns}
      defaults={{
        name: "",
        recommendedFor: "",
        cameraQty: 4,
        resolution: "2MP",
        storage: "500GB",
        startingPrice: 0,
        features: "",
        popular: false,
        published: true,
        order: 0,
      }}
    />
  );
}
