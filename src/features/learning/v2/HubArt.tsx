/** Decorative hub hero art (founder sample, 17 December 2026): books, a laptop with a cap, a plant. */
export function HubArt() {
  return (
    <svg
      className="lv2-hub-art"
      viewBox="0 0 440 300"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <defs>
        <radialGradient id="hub-glow" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#c6f432" stopOpacity="0.45" />
          <stop offset="1" stopColor="#c6f432" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hub-book" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6ff4a" />
          <stop offset="1" stopColor="#5d7a12" />
        </linearGradient>
        <linearGradient id="hub-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#4f6a0e" />
          <stop offset="1" stopColor="#d6ff4a" />
        </linearGradient>
      </defs>
      <ellipse cx="250" cy="170" rx="190" ry="140" fill="url(#hub-glow)" />
      <path
        d="M95 300A160 160 0 0 1 415 300"
        stroke="#c6f432"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      {/* Books */}
      <g>
        <rect x="28" y="236" width="128" height="30" rx="5" fill="url(#hub-book)" />
        <rect x="36" y="242" width="112" height="6" rx="2" fill="#f4ffd0" fillOpacity="0.7" />
        <rect x="40" y="204" width="116" height="30" rx="5" fill="url(#hub-book)" />
        <rect x="48" y="210" width="100" height="6" rx="2" fill="#f4ffd0" fillOpacity="0.7" />
        <rect x="32" y="172" width="120" height="30" rx="5" fill="url(#hub-book)" />
        <rect x="40" y="178" width="104" height="6" rx="2" fill="#f4ffd0" fillOpacity="0.7" />
      </g>
      {/* Laptop */}
      <g>
        <rect
          x="168"
          y="88"
          width="168"
          height="118"
          rx="10"
          fill="#141710"
          stroke="#c6f432"
          strokeWidth="3"
        />
        <rect x="178" y="98" width="148" height="98" rx="5" fill="#1d2316" />
        <path
          d="M252 128l34 14-34 14-34-14z"
          stroke="#c6f432"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M234 149v14c10 7 26 7 36 0v-14" stroke="#c6f432" strokeWidth="4" />
        <path d="M286 142v16" stroke="#c6f432" strokeWidth="4" strokeLinecap="round" />
        <path d="M150 208h204l20 30H130z" fill="#2c3124" stroke="#9fbf2a" strokeWidth="2" />
        <path d="M168 218h168M162 226h180" stroke="#4b5440" strokeWidth="3" strokeLinecap="round" />
        <rect x="222" y="231" width="60" height="5" rx="2.5" fill="#4b5440" />
      </g>
      {/* Plant */}
      <g>
        <path d="M384 196c-22-28-24-62-8-86 10 26 14 56 8 86z" fill="url(#hub-leaf)" />
        <path d="M388 196c4-34 22-58 46-66-6 28-24 52-46 66z" fill="url(#hub-leaf)" />
        <path d="M380 198c-26-14-44-38-46-62 22 12 40 36 46 62z" fill="url(#hub-leaf)" />
        <path d="M362 196h48l-6 70h-36z" fill="#1a1e14" stroke="#c6f432" strokeWidth="2" />
        <rect x="358" y="190" width="56" height="10" rx="4" fill="#c6f432" />
      </g>
    </svg>
  );
}
