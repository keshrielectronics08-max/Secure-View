"use client";

import { ResourceManager, type ColumnDef, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/admin/ui";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Project } from "@/lib/types";

const fields: FieldDef[] = [
  { key: "title", label: "Project title", placeholder: "Home CCTV Installation" },
  { key: "category", label: "Category", placeholder: "Residential", help: "Matches a project category name." },
  { key: "location", label: "Location", placeholder: "Whitefield, Bengaluru" },
  { key: "coverImage", label: "Cover image", type: "image", span: 2 },
  { key: "cameraCount", label: "Cameras installed", type: "number" },
  { key: "cameraTypes", label: "Camera types", type: "tags", placeholder: "Outdoor Bullet, Indoor Dome" },
  { key: "installationDetails", label: "Installation details", type: "textarea", span: 2 },
  { key: "description", label: "Description", type: "textarea", span: 2 },
  { key: "highlights", label: "Highlights", type: "lines", span: 2 },
  { key: "gallery", label: "Gallery images", type: "lines", span: 2, help: "One image URL per line." },
  { key: "featured", label: "Featured on homepage", type: "checkbox" },
  { key: "published", label: "Published", type: "checkbox" },
  { key: "order", label: "Display order", type: "number" },
];

const columns: ColumnDef<Project>[] = [
  {
    key: "coverImage",
    label: "Cover",
    render: (project) => (
      <SmartImage
        src={project.coverImage}
        alt={project.title}
        width={64}
        height={44}
        className="h-11 w-16 rounded-md object-cover"
      />
    ),
  },
  {
    key: "title",
    label: "Project",
    render: (project) => (
      <div>
        <p className="font-semibold text-slate-800">{project.title}</p>
        <p className="text-[10px] text-slate-400">{project.slug}</p>
      </div>
    ),
  },
  { key: "category", label: "Category" },
  { key: "cameraCount", label: "Cameras" },
  {
    key: "published",
    label: "Status",
    render: (project) => (
      <Badge tone={project.published ? "green" : "slate"}>
        {project.published ? "Published" : "Draft"}
      </Badge>
    ),
  },
];

export default function AdminProjectsPage() {
  return (
    <ResourceManager<Project>
      title="Projects"
      singular="Project"
      description="Manage the CCTV installation projects shown on the website."
      endpoint="/admin/projects"
      fields={fields}
      columns={columns}
      defaults={{
        title: "",
        category: "Residential",
        location: "",
        coverImage: "",
        cameraCount: 4,
        cameraTypes: "",
        installationDetails: "",
        description: "",
        highlights: "",
        gallery: "",
        featured: false,
        published: true,
        order: 0,
      }}
    />
  );
}
