import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { serverGet } from "@/lib/server-api";
import type { Service } from "@/lib/types";
import { ServiceDetail } from "@/components/site/ServiceDetail";

const getService = cache((slug: string) => serverGet<Service>(`/public/services/${slug}`));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Solution" };
  return { title: service.title, description: service.shortDescription };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const all = (await serverGet<Service[]>("/public/services?kind=solution")) ?? [];
  const related = all.filter((item) => item.slug !== service.slug).slice(0, 3);

  return <ServiceDetail service={service} related={related} basePath="solutions" label="Solutions" />;
}
