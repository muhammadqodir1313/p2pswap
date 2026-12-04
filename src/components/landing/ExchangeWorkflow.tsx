import { useEffect, useRef } from "react";
import {
  PenTool,
  UsersRound,
  MessagesSquare,
  GraduationCap,
  ArrowLeftRight,
  Check,
} from "lucide-react";
import type { SupportedLanguage } from "@/lib/i18n";
import { workflowCopy } from "./copy";
const icons = [PenTool, UsersRound, MessagesSquare, GraduationCap];
export function ExchangeWorkflow({ locale }: { locale: SupportedLanguage }) {
  const copy = workflowCopy[locale];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset["offscreen"] = String(!entry?.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="peer-exchange-board peer-workflow"
      data-hero-card
      ref={ref}
      role="group"
      aria-label={copy.example}
    >
      <div className="peer-workflow-toolbar">
        <span>
          <ArrowLeftRight size={14} aria-hidden="true" /> {copy.example}
        </span>
        <span className="peer-demo-tag">MISOL</span>
      </div>
      <div className="peer-workflow-canvas">
        <svg
          data-scroll-depth="24"
          className="peer-workflow-wires"
          viewBox="0 0 600 360"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          {[
            "M 145 80 C 145 145 390 75 390 145",
            "M 390 145 C 390 220 200 160 200 240",
            "M 200 240 C 200 300 460 245 460 305",
          ].map((d, i) => (
            <g key={d}>
              <path d={d} stroke="white" strokeOpacity=".16" />
              <path
                className={`peer-wire-pulse peer-wire-${i}`}
                d={d}
                stroke="#C6F432"
                strokeWidth="1.5"
                pathLength="100"
                strokeDasharray="8 92"
              />
            </g>
          ))}
        </svg>
        <ol className="peer-workflow-nodes">
          {copy.nodes.map((node, i) => {
            const Icon = icons[i] ?? PenTool;
            return (
              <li className={`peer-workflow-node peer-node-${i}`} key={node}>
                <span className="peer-node-icon">
                  <Icon size={18} strokeWidth={1.4} aria-hidden="true" />
                </span>
                <div>
                  <span className="peer-node-number">
                    0{i + 1}
                    <span className="peer-node-active" aria-hidden="true">
                      {" "}
                      · MISOL →
                    </span>
                  </span>
                  <h2>{node}</h2>
                </div>
                <span className="peer-node-dot" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </div>
      <div className="peer-workflow-footer">
        <span>
          <Check size={13} aria-hidden="true" />
          {copy.footer}
        </span>
        <span aria-hidden="true">01 → 04</span>
      </div>
    </div>
  );
}
