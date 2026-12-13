/** Paired paths express teaching/learning meeting. Geometry only, never product data. */
export function ExchangeLines({ orbit = false }: { orbit?: boolean }) {
  return (
    <svg
      data-scroll-depth={orbit ? 24 : 36}
      className={`peer-exchange-lines ${orbit ? "peer-exchange-orbit" : ""}`}
      viewBox="0 0 400 180"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {orbit ? (
        <>
          <ellipse cx="200" cy="90" rx="150" ry="74" />
          <path
            data-exchange-line=""
            pathLength="1000"
            strokeDasharray="1000"
            d="M50 90 C50 15 350 15 350 90 S50 165 50 90"
          />
          <circle cx="50" cy="90" r="5" />
          <circle cx="350" cy="90" r="5" />
          <path d="M200 9v12m-6-6h12M200 159v12m-6-6h12" />
        </>
      ) : (
        <>
          <path d="M24 124H110M290 56H376" />
          <path
            data-exchange-line=""
            pathLength="1000"
            strokeDasharray="1000"
            d="M24 124C115 124 104 56 200 56S285 124 376 124"
          />
          <path
            data-exchange-line=""
            pathLength="1000"
            strokeDasharray="1000"
            d="M24 56C115 56 104 124 200 124S285 56 376 56"
          />
          <circle cx="24" cy="56" r="5" />
          <circle cx="376" cy="124" r="5" />
          <circle cx="200" cy="90" r="48" />
          <path d="M194 90h12m-6-6v12" />
        </>
      )}
    </svg>
  );
}
