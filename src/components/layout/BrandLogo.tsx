import React from "react";

export function BrandLogo({
  size = 36,
  showText = false,
}: {
  size?: number;
  showText?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className="relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0071e3] via-[#0ea5e9] to-[#22d3ee] p-1.5 shadow-sm dark:shadow-[0_0_18px_rgba(34,211,238,0.45)]"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          {/* Outer geometric bento/prism frame */}
          <rect
            x="3.5"
            y="3.5"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.95"
          />
          <rect
            x="18"
            y="3.5"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.45"
          />
          <rect
            x="3.5"
            y="18"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.45"
          />
          {/* High-speed spark/bolt tile */}
          <path
            d="M23.5 17.5L18.5 23.5H23L22 29L27.5 22.5H23L23.5 17.5Z"
            fill="white"
          />
        </svg>
      </div>

      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              UtilityHub
            </span>
            <span className="rounded-md bg-brand-600/10 px-1.5 py-0.5 text-[10px] font-bold text-brand-600 dark:bg-cyan-400/15 dark:text-cyan-300">
              PRO
            </span>
          </div>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Client-Side Studio
          </span>
        </div>
      )}
    </div>
  );
}
