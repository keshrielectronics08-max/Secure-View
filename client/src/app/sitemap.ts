import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/server-api";
import type { Project } from "@/lib/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const routes = [
    "",
    "/projects",
    "/solutions",
    "/services",
    "/support",
    "/contact",
    "/estimator",
    "/cameras",
    "/cameras/indoor",
    "/cameras/outdoor",
    "/cameras/ptz",
  ];

  const projects = (await serverGet<Project[]>("/public/projects")) ?? [];

  return [
    ...routes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: (route === "" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: route === "" ? 1 : 0.7,
    })),
    ...projects.map((project) => ({
      url: `${base}/projects/${project.slug}`,
      lastModified: project.createdAt ? new Date(project.createdAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
