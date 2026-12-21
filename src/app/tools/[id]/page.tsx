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

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://utilityhub.vercel.app";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: `${siteUrl}${tool.route}`,
    applicationCategory:
      tool.category === "games" ? "GameApplication" : "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageClient toolId={tool.id} />
    </>
  );
}
