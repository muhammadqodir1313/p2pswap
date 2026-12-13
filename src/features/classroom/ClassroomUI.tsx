import type { ReactNode } from "react";
import "./classroom.css";

import { type Status, type Tone } from "./status";

export function StatusBadge({ status }: { status: Status }) {
  const Icon = status.icon;
  return (
    <span className="cls-status" data-tone={status.tone}>
      <Icon aria-hidden="true" size={14} />
      {status.label}
    </span>
  );
}

export function Notice({ tone = "danger", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <p className="cls-notice" data-tone={tone} role={tone === "danger" ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function Loading({ label = "Yuklanmoqda…" }: { label?: string }) {
  return (
    <div className="cls-loading" aria-busy="true" aria-live="polite">
      <span className="cls-skeleton" />
      <span className="cls-skeleton" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="cls-empty">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/** Read-only code or text, never executed or rendered as HTML. */
export function CodeView({ value, label }: { value: string; label: string }) {
  if (!value) return null;
  return (
    <figure className="cls-code">
      <figcaption>{label}</figcaption>
      <pre tabIndex={0}>
        <code>{value}</code>
      </pre>
    </figure>
  );
}

/** HTML preview with every sandbox capability off: no scripts, forms or same-origin access. */
export function HtmlPreview({ html }: { html: string }) {
  if (!html.trim()) return null;
  return (
    <figure className="cls-preview">
      <figcaption>Ko‘rinish (faqat ko‘rish uchun, baholash emas)</figcaption>
      <iframe title="O‘quvchi sahifasining ko‘rinishi" sandbox="" srcDoc={html} />
    </figure>
  );
}
