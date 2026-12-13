import React, { useId } from "react";

// The Trackora mark: an orange rounded square holding two forward arrows (a faded step, then a bold step): work moving forward.
// Drawn as vector shapes so it is sharp at every size, with no image files.
// The orange tile reads on both white and dark backgrounds, so one version is used everywhere.
export function TrackoraMark({ className }: { className?: string }) {
  // Each logo on the page needs its own gradient id, or two logos would share (and fight over) one
  const id = `trk-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Trackora" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7b3a" />
          <stop offset="1" stopColor="#f2470f" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="26" fill={`url(#${id})`} />
      <rect x="2" y="2" width="96" height="48" rx="24" fill="#fff" opacity="0.09" />
      <path d="M30 31L47 50L30 69" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
      <path d="M52 24L74 50L52 76" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
