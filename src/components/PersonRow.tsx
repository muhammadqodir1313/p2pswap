import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Languages, ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
import { useTranslation, spokenLanguageLabel } from "@/lib/i18n";
import type { LearningOrigin, LearningPeerSkill } from "@/lib/learning-peer-skill";
import type { DirectoryProfile } from "@/lib/discovery";

export function PersonRow({
  profile: p,
  contact,
  learningSkill,
  fromLearning,
}: {
  profile: DirectoryProfile;
  contact?: ReactNode;
  learningSkill?: LearningPeerSkill | undefined;
  fromLearning?: LearningOrigin | undefined;
}) {
  const { t } = useTranslation();
  return (
    <article className="peer-person-row workspace-partner-card">
      <div className="peer-person-identity">
        <div className="ui-partner-top">
          <div
            className="flex size-12 items-center justify-center rounded-full bg-secondary font-semibold"
            aria-hidden
          >
            {p.first_name.slice(0, 1)}
            {p.last_name.slice(0, 1)}
          </div>
          <h2 className="text-xl font-semibold break-words">
            {p.first_name} {p.last_name}
          </h2>
        </div>
        {p.bio && <p className="line-clamp-3 text-muted-foreground">{p.bio}</p>}
        <p className="ui-partner-language text-sm text-muted-foreground">
          <Languages size={15} aria-hidden />
          {p.spokenLanguages.map(spokenLanguageLabel).join(", ") || t("mvp.unknown")}
        </p>
      </div>
      <div className="peer-person-skills">
        <div className="ui-card-skills">
          <p className="ui-field-caption">{t("ui1.offeredLabel")}</p>
          <ul className="flex flex-wrap gap-2">
            {p.teach.map((s) => (
              <li key={s} className="ui-skill-chip">
                {s} · {t(`mvp.${p.offeredLevels[s] ?? "unknown"}`)}
              </li>
            ))}
          </ul>
        </div>
        {p.learn.length > 0 && (
          <div className="ui-card-goals">
            <p className="ui-field-caption">{t("ui1.goalsLabel")}</p>
            <p>{p.learn.join(", ")}</p>
          </div>
        )}
      </div>
      <div className="peer-person-actions">
        <Button asChild variant="outline" className="mt-auto">
          <Link
            to="/partner"
            search={{
              user: p.id,
              ...(learningSkill ? { skill: learningSkill } : {}),
              ...(fromLearning ? { from: fromLearning } : {}),
            }}
          >
            {t("mvp.viewProfile")}
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        </Button>
        {contact}
      </div>
    </article>
  );
}
