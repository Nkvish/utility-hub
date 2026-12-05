import React, { Suspense } from "react";
import { ToolDirectory } from "@/components/dashboard/ToolDirectory";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-500">
          Loading UtilityHub directory...
        </div>
      }
    >
      <ToolDirectory />
    </Suspense>
  );
}
