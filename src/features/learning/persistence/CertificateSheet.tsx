import { CalendarDays } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

// Scalloped rosette edge: 28 points alternating between two radii.
const rosette = Array.from({ length: 56 }, (_, i) => {
  const r = i % 2 ? 46 : 50;
  const a = (i / 56) * Math.PI * 2;
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");

/** The medal: rosette, ring, brand mark, three stars and two ribbon tails. */
function CertificateMedal({ className }: { className: string }) {
  return (
    <span className={"cert-medal " + className}>
      <svg viewBox="0 0 100 130" aria-hidden="true" focusable="false">
        <path className="cert-medal-tail" d="M30 80 L18 126 L30 118 L40 128 L50 88 Z" />
        <path className="cert-medal-tail" d="M70 80 L82 126 L70 118 L60 128 L50 88 Z" />
        <polygon className="cert-medal-edge" points={rosette} />
        <circle className="cert-medal-ring" cx="50" cy="50" r="38" />
        <circle className="cert-medal-core" cx="50" cy="50" r="33" />
        <text className="cert-medal-stars" x="50" y="71" textAnchor="middle">
          ★★★
        </text>
      </svg>
      <BrandMark className="cert-medal-mark" />
    </span>
  );
}

/** Sweeping lime and silver bands across the top-right and bottom-left corners. */
function CertificateRibbons() {
  const bands = (
    <>
      <path className="cert-band-lime" d="M1150 0 H1215 Q1390 90 1536 250 V310 Q1370 130 1150 0Z" />
      <path
        className="cert-band-silver"
        d="M1250 0 H1275 Q1420 60 1536 165 V190 Q1410 85 1250 0Z"
      />
      <path className="cert-band-lime" d="M1330 0 H1370 Q1460 35 1536 95 V125 Q1450 60 1330 0Z" />
    </>
  );
  return (
    <svg
      className="cert-ribbons"
      viewBox="0 0 1536 1024"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g>{bands}</g>
      <g transform="rotate(180 768 512)">{bands}</g>
    </svg>
  );
}

// Laurel branch: leaf pairs along a quadratic stem, each turned to the stem's direction.
const stem = { a: [70, 165], c: [0, 95], b: [42, 8] } as const;
const leaves = Array.from({ length: 8 }, (_, i) => {
  const t = 0.12 + i * 0.11;
  const point = (k: 0 | 1) =>
    (1 - t) ** 2 * stem.a[k] + 2 * (1 - t) * t * stem.c[k] + t ** 2 * stem.b[k];
  const slope = (k: 0 | 1) =>
    2 * (1 - t) * (stem.c[k] - stem.a[k]) + 2 * t * (stem.b[k] - stem.c[k]);
  const angle = (Math.atan2(slope(1), slope(0)) * 180) / Math.PI + 90;
  return { x: point(0), y: point(1), angle, size: 1 - i * 0.05 };
});

function Laurel({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={"cert-laurel cert-laurel-" + side}
      viewBox="-12 -20 100 192"
      aria-hidden="true"
      focusable="false"
    >
      <path className="cert-laurel-stem" d="M70 165 Q0 95 42 8" />
      {leaves.map((leaf, i) => (
        <g
          key={i}
          transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.angle.toFixed(1)}) scale(${leaf.size})`}
        >
          <path d="M0 0 C-18 -4 -29 -19 -25 -36 C-10 -29 -2 -14 0 0Z" />
          <path d="M0 0 C18 -4 29 -19 25 -36 C10 -29 2 -14 0 0Z" />
        </g>
      ))}
      <path d="M42 8 C34 -2 40 -12 48 -14 C52 -6 50 2 42 8Z" />
    </svg>
  );
}

/** The printable sheet; copy() returns the learning.certificate strings. */
export function CertificateSheet({
  name,
  course,
  date,
  copy,
}: {
  name: string;
  course: string;
  date: string;
  copy: (key: string) => string;
}) {
  return (
    <article className="learning-certificate" aria-labelledby="certificate-heading">
      <CertificateRibbons />
      <header className="cert-top">
        <p className="cert-brand">
          <span className="cert-brand-box">
            <BrandMark />
          </span>
          PeerSwap
        </p>
        <CertificateMedal className="cert-medal-main" />
        <p className="cert-motto">{copy("motto")}</p>
      </header>
      <Laurel side="left" />
      <Laurel side="right" />
      <h1 id="certificate-heading" className="cert-title">
        <span>{copy("title")}</span>
        <span className="cert-subtitle">{copy("subtitle")}</span>
      </h1>
      <p className="cert-line">{copy("presented")}</p>
      <p className="cert-frame cert-name">
        <span>{name}</span>
      </p>
      <span className="cert-divider" aria-hidden="true" />
      <p className="cert-line">{copy("completed")}</p>
      <p className="cert-frame cert-course">
        <span>{course}</span>
      </p>
      <p className="cert-fine">{copy("scope")}</p>
      <footer className="cert-bottom">
        <p className="cert-meta">
          <CalendarDays aria-hidden="true" />
          <span>
            <small>{copy("dateLabel")}</small>
            {date}
          </span>
        </p>
        <p className="cert-sign">{copy("team")}</p>
        <CertificateMedal className="cert-medal-corner" />
      </footer>
      <p className="cert-strip">
        PeerSwap <span aria-hidden="true">◆</span> {copy("strip")}
      </p>
    </article>
  );
}
