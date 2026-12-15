import React from "react";
import { cn } from "@/lib/utils";
import { TrackoraMark } from "@/components/ui/TrackoraMark";

export const PRODUCT_NAME = "Trackora";
export const PRODUCT_TAGLINE = "An eye on everything";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  // true = the logo sits on a dark background (the sidebar), so "Track" is drawn in white
  onDark?: boolean;
  // true = also show "An eye on everything" under the name
  tagline?: boolean;
  // kept so older call sites keep working; the logo now switches by itself for dark mode
  light?: boolean;
  variant?: "default" | "black";
}

const SIZES = {
  sm: { mark: "h-9", name: "text-xl", line: "text-[8px]" },
  md: { mark: "h-12", name: "text-3xl", line: "text-[10px]" },
  lg: { mark: "h-20", name: "text-5xl", line: "text-xs" },
};

export function Logo({ className, size = "md", onDark = false, tagline = false, variant }: LogoProps) {
  const s = SIZES[size];
  // Login pages follow the theme (black on white, white on dark); the sidebar is always dark
  const trackColour = onDark ? "text-white" : "text-[#121212] dark:text-white";
  return (
    <div className={cn("flex flex-col items-center justify-center p-2", className)} data-logo={variant ?? "brand"}>
      <div className="flex items-center gap-3">
        <TrackoraMark className={cn(s.mark, "w-auto")} />
        {/* the tagline sits in a column with the name, so it lines up under "Trackora" and not under the icon */}
        <div className="flex flex-col items-start">
          <span className={cn("font-bold leading-none tracking-tight", s.name, trackColour)}>
            Track<span className="text-[#f2470f] dark:text-[#ff7b3a]">ora</span>
          </span>
          {tagline && (
            <span className={cn("mt-1.5 whitespace-nowrap font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400", s.line, onDark && "text-slate-400")}>
              {PRODUCT_TAGLINE}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
