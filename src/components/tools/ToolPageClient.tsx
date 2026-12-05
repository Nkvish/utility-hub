"use client";

import React from "react";
import { getToolById } from "@/config/toolsRegistry";
import { ToolShell } from "@/components/tools/ToolShell";

export function ToolPageClient({ toolId }: { toolId: string }) {
  const tool = getToolById(toolId);
  if (!tool) return null;
  const ToolComponent = tool.component;

  return (
    <ToolShell tool={tool}>
      <ToolComponent />
    </ToolShell>
  );
}
