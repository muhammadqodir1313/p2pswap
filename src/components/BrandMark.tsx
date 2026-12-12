import { useId } from "react";

/**
 * PeerSwap mark: the "P" and "S" share one top stroke, white flowing into lime
 * (founder-chosen logo v8, 12 December 2026). Decorative: the brand name is always next to it.
 */
export function BrandMark({ size = 24, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="22.5 -15 230 230"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="235" y2="0">
          <stop offset="0.35" stopColor="#FFFFFF" />
          <stop offset="0.62" stopColor="#C6F432" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M40 175 V25 H235" />
        <path d="M80 25 A30 30 0 0 1 80 85 H40" />
        <path d="M180 25 A37.5 37.5 0 0 0 180 100 H195 A37.5 37.5 0 0 1 195 175 H135" />
      </g>
    </svg>
  );
}
