import { proficiencyLevels, type Proficiency } from "@/lib/discovery";
import { useTranslation } from "@/lib/i18n";
export function OfferedLevels({
  skills,
  value,
  onChange,
  disabled = false,
}: {
  skills: string[];
  value: Record<string, Proficiency>;
  onChange: (next: Record<string, Proficiency>) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-3 font-semibold">{t("mvp.proficiency")}</legend>
      {skills.map((skill) => (
        <label key={skill} className="flex flex-wrap items-center justify-between gap-3">
          <span>{skill}</span>
          <select
            aria-label={`${skill} — ${t("mvp.proficiency")}`}
            className="rounded-md border border-border bg-background p-2"
            value={value[skill] ?? ""}
            onChange={(e) => {
              const next = { ...value };
              if (e.target.value) next[skill] = e.target.value as Proficiency;
              else delete next[skill];
              onChange(next);
            }}
          >
            <option value="">{t("mvp.unknown")}</option>
            {proficiencyLevels.map((level) => (
              <option key={level} value={level}>
                {t(`mvp.${level}`)}
              </option>
            ))}
          </select>
        </label>
      ))}
    </fieldset>
  );
}
