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
  sm: { mark: "h-11", name: "text-3xl", line: "text-[8px]" },
  md: { mark: "h-16 sm:h-20", name: "text-4xl sm:text-5xl", line: "text-[10px] sm:text-[12px]" },
  lg: { mark: "h-28", name: "text-7xl", line: "text-[17px]" },
};

// The tagline, spread so it is exactly as wide as the name above it: the first letter lines up with
// the "T" and the last letter with the "a". w-0 + min-w-full means it never makes the name column
// wider; it only borrows the name's width, and each letter gets an equal share of the gap.
export function Tagline({ className }: { className?: string }) {
  return (
    <span aria-label={PRODUCT_TAGLINE} className={cn("mt-[1em] flex w-0 min-w-full select-none justify-between font-medium uppercase leading-none", className)}>
      {PRODUCT_TAGLINE.split("").map((ch, i) =>
        ch === " " ? <span key={i} aria-hidden className="w-[0.7em]" /> : <span key={i} aria-hidden>{ch}</span>
      )}
    </span>
  );
}

export function Logo({ className, size = "md", onDark = false, tagline = false, variant }: LogoProps) {
  const s = SIZES[size];
  // Login pages follow the theme (black on white, white on dark); the sidebar is always dark
  const trackColour = onDark ? "text-white" : "text-[#121212] dark:text-white";
  return (
    <div className={cn("flex flex-col items-center justify-center p-2", className)} data-logo={variant ?? "brand"}>
      <div className="flex items-center gap-4">
        <TrackoraMark className={cn(s.mark, "w-auto")} />
        {/* the tagline sits in a column with the name, so it lines up under "Trackora" and not under the icon */}
        <div className="flex flex-col items-start">
          <span className={cn("font-bold leading-none tracking-tight", s.name, trackColour)}>
            Track<span className="text-[#f2470f] dark:text-[#ff7b3a]">ora</span>
          </span>
          {tagline && <Tagline className={cn("text-slate-500 dark:text-slate-400", s.line, onDark && "text-slate-400")} />}
        </div>
      </div>
    </div>
  );
}
