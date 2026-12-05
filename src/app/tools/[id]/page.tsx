import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolById, TOOLS_REGISTRY } from "@/config/toolsRegistry";
import { ToolPageClient } from "@/components/tools/ToolPageClient";

interface ToolPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({ id: tool.id }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { id } = await params;
  const tool = getToolById(id);
  if (!tool) return { title: "Tool Not Found — UtilityHub" };
  return {
    title: `${tool.name} — UtilityHub`,
    description: tool.description,
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { id } = await params;
  const tool = getToolById(id);

  if (!tool) {
    notFound();
  }

  return <ToolPageClient toolId={tool.id} />;
}
