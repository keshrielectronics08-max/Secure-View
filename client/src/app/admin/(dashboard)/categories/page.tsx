"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import type { ProjectCategory } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "name", label: "Category name", placeholder: "Residential" },
  { key: "order", label: "Display order", type: "number" },
  { key: "description", label: "Description", type: "textarea", span: 2 },
];

const columns: ColumnDef<ProjectCategory>[] = [
  { key: "name", label: "Category" },
  { key: "slug", label: "Slug" },
  { key: "order", label: "Order" },
];

export default function AdminCategoriesPage() {
  return (
    <ResourceManager<ProjectCategory>
      title="Project Categories"
      singular="Category"
      description="Group projects by property type. Categories appear as filters on the projects page."
      endpoint="/admin/categories"
      fields={fields}
      columns={columns}
      defaults={{ name: "", description: "", order: 0 }}
    />
  );
}
