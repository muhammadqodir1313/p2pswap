import { useId, type CSSProperties } from "react";
import "./light-strands.css";

// The landing page's light strands as two corner fans that keep clear of the text; drawn once.
const corner = Array.from({ length: 10 }, (_, i) => ({
  i,
  d: `M ${70 + i * 17} 760 C ${70 + i * 15} ${590 - i * 8}, ${20 + i * 6} ${520 - i * 6}, -40 ${500 - i * 15}`,
  style: { "--strand-delay": `${i * 0.08}s` } as CSSProperties,
}));

export function LightStrands({ className }: { className: string }) {
  const glow = useId().replace(/:/g, "") + "-glow";
  return (
    <svg
      className={`light-strands ${className}`}
      viewBox="0 0 1440 720"
      preserveAspectRatio="none"
      fill="none"
      stroke="#C6F432"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={glow}>
          <stop stopColor="#C6F432" stopOpacity=".16" />
          <stop offset="1" stopColor="#C6F432" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="720" rx="420" ry="300" fill={`url(#${glow})`} stroke="none" />
      <ellipse cx="1440" cy="0" rx="420" ry="300" fill={`url(#${glow})`} stroke="none" />
      {[0, 1].map((fan) => (
        <g key={fan} transform={fan ? "rotate(180 720 360)" : undefined}>
          {corner.map(({ i, d, style }) => (
            <path
              key={i}
              className="light-strand"
              style={style}
              d={d}
              pathLength="1000"
              strokeWidth={i % 3 === 0 ? "1.3" : ".7"}
              strokeOpacity={i % 3 === 0 ? ".55" : ".28"}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
