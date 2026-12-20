"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import type { Testimonial } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "name", label: "Customer name", placeholder: "Ananya Rao" },
  { key: "projectType", label: "Project type", placeholder: "Home CCTV · Whitefield" },
  { key: "rating", label: "Rating (1-5)", type: "number" },
  { key: "order", label: "Display order", type: "number" },
  { key: "avatar", label: "Profile image", type: "image", span: 2 },
  { key: "review", label: "Review", type: "textarea", span: 2 },
  { key: "published", label: "Published", type: "checkbox" },
];

const columns: ColumnDef<Testimonial>[] = [
  { key: "name", label: "Customer" },
  { key: "rating", label: "Rating", render: (testimonial) => `${testimonial.rating} / 5` },
  { key: "projectType", label: "Project" },
  {
    key: "published",
    label: "Status",
    render: (testimonial) => (
      <Badge tone={testimonial.published ? "green" : "slate"}>
        {testimonial.published ? "Published" : "Hidden"}
      </Badge>
    ),
  },
];

export default function AdminTestimonialsPage() {
  return (
    <ResourceManager<Testimonial>
      title="Testimonials"
      singular="Testimonial"
      description="Customer reviews shown on the homepage. Only published entries are visible."
      endpoint="/admin/testimonials"
      fields={fields}
      columns={columns}
      defaults={{
        name: "",
        projectType: "",
        rating: 5,
        avatar: "",
        review: "",
        published: true,
        order: 0,
      }}
    />
  );
}
