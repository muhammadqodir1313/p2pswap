import type { Kind } from "./model.ts";

/**
 * Device pictures in the style of classic network-topology diagrams: a blue disc with four arrows
 * for a router, a blue box with crossing arrows for a switch. Drawn here, not taken from Cisco assets.
 */
export function DeviceGlyph({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" focusable="false" className="nl-glyph">
      {glyphs[kind]}
    </svg>
  );
}

const blue = "#1f6fb2";
const blueTop = "#4f9bd8";
const blueEdge = "#0f4a7d";
const arrow = {
  fill: "none",
  stroke: "#fff",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const glyphs: Readonly<Record<Kind, React.ReactNode>> = {
  router: (
    <>
      <path
        d="M6 18v12c0 5.5 11.6 10 26 10s26-4.5 26-10V18"
        fill={blue}
        stroke={blueEdge}
        strokeWidth="1.5"
      />
      <ellipse cx="32" cy="18" rx="26" ry="10" fill={blueTop} stroke={blueEdge} strokeWidth="1.5" />
      {/* Two arrows in, two arrows out, across the top face. */}
      <g {...arrow}>
        <path d="M14 14l9 3M14 14l3.6 3.6M14 14l5-.6" />
        <path d="M50 22l-9-3M50 22l-3.6-3.6M50 22l-5 .6" />
        <path d="M27 21l-9 3M18 24l4.8.5M18 24l3.3-3" />
        <path d="M37 15l9-3M46 12l-4.8-.5M46 12l-3.3 3" />
      </g>
    </>
  ),
  switch: (
    <>
      <path d="M4 20h46v18H4z" fill={blue} stroke={blueEdge} strokeWidth="1.5" />
      <path d="M50 20l10-8v18l-10 8z" fill={blueEdge} />
      <path d="M4 20l10-8h46l-10 8z" fill={blueTop} stroke={blueEdge} strokeWidth="1.5" />
      {/* Crossing arrows: traffic switched both ways. */}
      <g {...arrow} strokeWidth="2">
        <path d="M17 14.5h22M39 14.5l-3-2M39 14.5l-3 2" />
        <path d="M43 17.5H21M21 17.5l3-2M21 17.5l3 2" />
      </g>
      <g fill="#cfe4f6">
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={8 + i * 5} y="30" width="3.4" height="3" rx="0.6" />
        ))}
      </g>
    </>
  ),
  pc: (
    <>
      <rect
        x="6"
        y="6"
        width="36"
        height="26"
        rx="2.5"
        fill="#d9d6cc"
        stroke="#6b6658"
        strokeWidth="1.5"
      />
      <rect x="10" y="10" width="28" height="18" rx="1" fill="#2f7fc1" />
      <path d="M20 32h8l2 6H18z" fill="#bdb9ad" stroke="#6b6658" strokeWidth="1.2" />
      <rect
        x="13"
        y="38"
        width="22"
        height="4"
        rx="1.5"
        fill="#d9d6cc"
        stroke="#6b6658"
        strokeWidth="1.2"
      />
      <rect
        x="46"
        y="8"
        width="13"
        height="34"
        rx="2"
        fill="#d9d6cc"
        stroke="#6b6658"
        strokeWidth="1.5"
      />
      <path d="M49 14h7M49 18h7" stroke="#6b6658" strokeWidth="1.4" />
      <circle cx="52.5" cy="35" r="1.8" fill="#4caf50" />
    </>
  ),
  laptop: (
    <>
      <rect
        x="12"
        y="6"
        width="40"
        height="27"
        rx="2.5"
        fill="#3b3f45"
        stroke="#22252a"
        strokeWidth="1.5"
      />
      <rect x="15.5" y="9.5" width="33" height="20" rx="1" fill="#2f7fc1" />
      <path d="M8 35h48l-4 7H12z" fill="#c9ccd1" stroke="#5a5f66" strokeWidth="1.4" />
      <path d="M27 38.5h10" stroke="#5a5f66" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  server: (
    <>
      <rect
        x="18"
        y="3"
        width="28"
        height="42"
        rx="2.5"
        fill="#d9d6cc"
        stroke="#6b6658"
        strokeWidth="1.5"
      />
      {[9, 18, 27].map((y) => (
        <g key={y}>
          <rect
            x="22"
            y={y}
            width="20"
            height="6"
            rx="1"
            fill="#bdb9ad"
            stroke="#6b6658"
            strokeWidth="1"
          />
          <circle cx="38.5" cy={y + 3} r="1.3" fill="#4caf50" />
        </g>
      ))}
      <path d="M24 39h16" stroke="#6b6658" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
};
