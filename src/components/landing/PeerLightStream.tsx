import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import "./stream.css";
import { landingMotion } from "./motionSettings";

const strands = Array.from({ length: 28 }, (_, i) => ({
  i,
  d: `M ${820 + i * 24} 920 C ${750 + i * 12} ${730 + i * 3}, ${210 + i * 7} ${665 - i * 2}, ${490 + i * 1.7} ${590 - i * 0.7} C ${730 + i * 4} ${515 - i * 7}, ${1000 + i * 4} ${440 - i * 17}, 1580 ${370 - i * 22}`,
  style: {
    "--phase": `${(-i * 0.63) / landingMotion.stream.speed}s`,
    "--flow-duration": `${(8 + (i % 5)) / landingMotion.stream.speed}s`,
  } as CSSProperties,
}));

/** Static SVG is the fallback; paused CSS playheads resume without resetting. */
export function PeerLightStream({
  pauseLabel,
  playLabel,
}: {
  pauseLabel: string;
  playLabel: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const scene = ref.current?.parentElement;
    if (!scene || typeof IntersectionObserver === "undefined") return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const update = () => {
      scene.dataset["motionRunning"] = String(
        visible && !document.hidden && !media.matches && !paused,
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      update();
    });
    observer.observe(scene);
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      delete scene.dataset["motionRunning"];
    };
  }, [paused]);
  return (
    <>
      <svg
        ref={ref}
        className="peer-light-stream"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`${id}-strand`}
            x1="420"
            y1="600"
            x2="1400"
            y2="100"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C6F432" stopOpacity=".85" />
            <stop offset=".48" stopColor="#C6F432" stopOpacity=".24" />
            <stop offset="1" stopColor="#C6F432" stopOpacity=".04" />
          </linearGradient>
          <radialGradient id={`${id}-glow`}>
            <stop stopColor="#C6F432" stopOpacity=".26" />
            <stop offset="1" stopColor="#C6F432" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <ellipse cx="500" cy="605" rx="265" ry="150" fill={`url(#${id}-glow)`} />
        <g stroke={`url(#${id}-strand)`}>
          {strands.map(({ i, d, style }) => (
            <g key={i} className="peer-filament" style={style}>
              {i % 4 === 0 && (
                <path d={d} strokeWidth="4" opacity=".45" filter={`url(#${id}-bloom)`} />
              )}
              <path
                d={d}
                strokeWidth={i % 4 === 0 ? "1.1" : ".55"}
                opacity={i % 3 === 0 ? ".9" : ".4"}
              />
            </g>
          ))}
        </g>
      </svg>
      {/* Separate the changing strokes from the static filtered glow's paint surface. */}
      <svg
        className="peer-light-pulses"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        {strands.map(({ i, d, style }) => (
          <g key={i} className="peer-filament" style={style}>
            <path
              className="peer-stream-pulse"
              d={d}
              pathLength="1000"
              stroke="#C6F432"
              strokeWidth={i % 3 === 0 ? "1.7" : ".9"}
              strokeLinecap="round"
              strokeDasharray="2 22 32 944"
            />
          </g>
        ))}
      </svg>
      <div className="peer-motion-tools">
        <button
          className="peer-motion-toggle"
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={paused ? playLabel : pauseLabel}
          title={paused ? playLabel : pauseLabel}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
