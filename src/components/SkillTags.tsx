import { useTranslation } from "@/lib/i18n";
import { useListMotion } from "@/lib/motion";
import { X, Lightbulb, BookOpen } from "lucide-react";

export function SkillTags({
  skills,
  tone = "teach",
  onRemove,
  ready = true,
}: {
  skills: string[];
  tone?: "teach" | "learn";
  onRemove?: (skill: string) => void;
  ready?: boolean;
}) {
  const { t } = useTranslation();
  const listRef = useListMotion<HTMLDivElement>(skills, ready);

  return (
    <div ref={listRef} className="flex flex-wrap gap-2">
      {skills.length === 0 && (
        <p className="peer-skill-empty text-sm text-muted-foreground">
          <span aria-hidden="true" />
          {t("redesign.copy.c60")}
        </p>
      )}
      {skills.map((skill) => (
        <span
          key={skill}
          data-motion-key={skill}
          className={
            "peer-skill-tag inline-flex max-w-full items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium " +
            (tone === "teach"
              ? "border-border bg-secondary text-foreground"
              : "border-border border-dashed bg-background text-muted-foreground")
          }
        >
          {tone === "teach" ? (
            <Lightbulb size={12} className="shrink-0 opacity-60" aria-hidden="true" />
          ) : (
            <BookOpen size={12} className="shrink-0 opacity-60" aria-hidden="true" />
          )}
          <span className="min-w-0 [overflow-wrap:anywhere]">{skill}</span>
          {onRemove ? (
            <button
              type="button"
              aria-label={`${skill} — ${t("redesign.removeSkill")}`}
              onClick={() => onRemove(skill)}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </span>
      ))}
    </div>
  );
}
