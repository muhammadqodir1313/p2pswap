import { Zap } from "lucide-react";
import { local, useLanguage, type Progress } from "./client";

export function Balance({
  xp,
  compact = false,
  pending = false,
}: {
  xp?: Progress["xp"] | undefined;
  compact?: boolean;
  pending?: boolean;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const format = new Intl.NumberFormat(locale);
  return (
    <div
      className="lv2-balance"
      data-lv2-balance={xp?.epoch ? (xp.lifetimeXp ?? undefined) : undefined}
    >
      <Zap size={17} aria-hidden="true" />
      <div>
        <strong>
          {xp?.epoch && xp.lifetimeXp !== null
            ? format.format(xp.lifetimeXp) + " XP"
            : pending
              ? t("Loading XP…", "XP yuklanmoqda…")
              : t("XP unavailable", "XP mavjud emas")}
        </strong>
        {!compact && <small>{t("Learning XP · Lifetime", "O‘rganish XP · Jami")}</small>}
        {!compact && typeof xp?.weeklyXp === "number" && (
          <small>
            {format.format(xp.weeklyXp)} {t("XP this week", "XP shu hafta")}
          </small>
        )}
      </div>
    </div>
  );
}
