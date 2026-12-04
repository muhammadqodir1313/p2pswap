import { useState } from "react";
import type { Locale } from "./client";
import { local } from "./client";
import {
  defaultCascadeSettings,
  defaultFlexSettings,
  FLEX_ITEMS,
  packFlexRows,
  resolveCascade,
  VISUALIZATIONS,
  type CascadeRuleId,
  type CascadeSettings,
  type VisualizationId,
} from "./visualization-model";

export default function StudyVisualization({
  id,
  locale,
}: {
  id: VisualizationId;
  locale: Locale;
}) {
  const demo = VISUALIZATIONS[id];
  return (
    <section className="lv2-lab" aria-label={demo.title[locale]} data-visualization={id}>
      <h3>{demo.title[locale]}</h3>
      <p>{demo.instructions[locale]}</p>
      <p className="lv2-meta">{demo.description[locale]}</p>
      {demo.kind === "cascade" ? <Cascade locale={locale} /> : <Flex locale={locale} />}
    </section>
  );
}

function Cascade({ locale }: { locale: Locale }) {
  const t = local(locale);
  const [settings, set] = useState(defaultCascadeSettings);
  const { winner, rules, reason } = resolveCascade(settings);
  const target =
    settings.target === "register" ? t("Register", "Yozilish") : t("Details", "Tafsilotlar");
  const explanations = {
    none: t(
      "No enabled rule matches. The label keeps its default color.",
      "Faol va mos qoida yo‘q. Yozuv odatiy rangida qoladi.",
    ),
    only: t("Only one enabled rule matches.", "Faqat bitta faol qoida mos keladi."),
    order: t(
      "Specificity ties. The later matching declaration wins.",
      "Selektorlar ustuvorligi teng. Keyin yozilgan mos deklaratsiya yutadi.",
    ),
    specificity: t(
      "The winning matching rule has greater specificity.",
      "Mos qoidalar orasida ustuvorligi yuqori qoida yutadi.",
    ),
  };
  function toggle(id: CascadeRuleId) {
    set((previous) => ({
      ...previous,
      enabled: previous.enabled.includes(id)
        ? previous.enabled.filter((enabled) => enabled !== id)
        : [...previous.enabled, id],
    }));
  }
  return (
    <>
      <div className="lv2-lab-controls">
        <label>
          {t("Target element", "Tekshiriladigan element")}
          <select
            value={settings.target}
            onChange={({ target }) =>
              set({ ...settings, target: target.value as CascadeSettings["target"] })
            }
          >
            <option value="details">{t("Details", "Tafsilotlar")}</option>
            <option value="register">{t("Register", "Yozilish")}</option>
          </select>
        </label>
        <label className="lv2-lab-toggle">
          <input
            type="checkbox"
            checked={settings.reversed}
            onChange={() => set({ ...settings, reversed: !settings.reversed })}
          />
          {t("Reverse source order", "Qoidalarning yozilish tartibini teskarilang")}
        </label>
        <button
          className="lv2-text-button"
          type="button"
          onClick={() => set(defaultCascadeSettings)}
        >
          {t("Reset cascade", "Kaskadni tiklash")}
        </button>
      </div>
      <ol
        className="lv2-lab-rules"
        aria-label={t("Rules in source order", "Qoidalarning yozilish tartibi")}
      >
        {rules.map((rule) => (
          <li key={rule.id} data-winner={winner?.id === rule.id ? "true" : undefined}>
            <label className="lv2-lab-toggle">
              <input type="checkbox" checked={rule.enabled} onChange={() => toggle(rule.id)} />
              <span>
                {rule.order}.{" "}
                <code>
                  {rule.selector} {"{ color: " + rule.color + " }"}
                </code>
              </span>
            </label>
            <small>
              {t("Specificity", "Selektor ustuvorligi")} {rule.specificity.join("–")} ·{" "}
              {rule.matches ? t("Matches", "Mos keladi") : t("No match", "Mos kelmaydi")}
              {winner?.id === rule.id && " · " + t("Winning rule", "Ustun qoida")}
            </small>
          </li>
        ))}
      </ol>
      <div className="lv2-lab-result" aria-live="polite">
        <span className="lv2-lab-sample" style={{ color: winner?.color }}>
          {target}
        </span>
        <p>
          {explanations[reason]} {winner && <code>{winner.color}</code>}
        </p>
      </div>
    </>
  );
}

function Flex({ locale }: { locale: Locale }) {
  const t = local(locale);
  const [settings, set] = useState(defaultFlexSettings);
  const rows = packFlexRows(settings);
  const documentOrder = FLEX_ITEMS.map((item) => item.title[locale]).join(" → ");
  const visualOrder = rows
    .flatMap(({ items }) => items.map((item) => item.title[locale]))
    .join(" → ");
  return (
    <>
      <div className="lv2-lab-controls">
        <label>
          {t("Container width", "Idish kengligi")}
          <select
            value={settings.width}
            onChange={({ target }) => set({ ...settings, width: Number(target.value) })}
          >
            <option value={200}>200 px · {t("Narrow", "Tor")}</option>
            <option value={228}>228 px</option>
            <option value={300}>300 px</option>
            <option value={340}>340 px · {t("Wide", "Keng")}</option>
          </select>
        </label>
        <label>
          {t("Gap", "Oraliq")}
          <select
            value={settings.gap}
            onChange={({ target }) => set({ ...settings, gap: Number(target.value) })}
          >
            <option value={0}>0 px</option>
            <option value={12}>12 px</option>
            <option value={20}>20 px</option>
          </select>
        </label>
        <label className="lv2-lab-toggle">
          <input
            type="checkbox"
            checked={settings.wrap}
            onChange={() => set({ ...settings, wrap: !settings.wrap })}
          />
          {t("Wrap items", "Elementlarni keyingi qatorga o‘tkazish")}
        </label>
        <label className="lv2-lab-toggle">
          <input
            type="checkbox"
            checked={settings.reordered}
            onChange={() => set({ ...settings, reordered: !settings.reordered })}
          />
          {t("Move Help visually first", "Yordamni ko‘rinishda boshiga o‘tkazish")}
        </label>
        <button className="lv2-text-button" type="button" onClick={() => set(defaultFlexSettings)}>
          {t("Reset Flexbox", "Flexboxni tiklash")}
        </button>
      </div>
      <div className="lv2-lab-axes" aria-hidden="true">
        <span>{t("Main axis", "Asosiy o‘q")} →</span>
        <span>{t("Cross axis", "Ko‘ndalang o‘q")} ↓</span>
      </div>
      <ol className="lv2-lab-rows" aria-live="polite">
        {rows.map(({ items, used, available }, index) => (
          <li key={items.map(({ id }) => id).join("-")}>
            <div
              className="lv2-lab-track"
              style={{ width: settings.width + "px" }}
              aria-hidden="true"
            >
              <div style={{ gap: settings.gap + "px", width: used + "px" }}>
                {items.map((item) => (
                  <span key={item.id} style={{ width: item.width + "px" }}>
                    {item.title[locale]}
                  </span>
                ))}
              </div>
            </div>
            <small>
              {t("Row", "Qator")} {index + 1} · {items.map((item) => item.title[locale]).join(", ")}{" "}
              · {available >= 0 ? t("Space left", "Qolgan joy") : t("Overflow", "Ortiqcha kenglik")}{" "}
              {Math.abs(available)} px
            </small>
          </li>
        ))}
      </ol>
      <dl className="lv2-lab-order">
        <div>
          <dt>{t("Document order", "Hujjat tartibi")}</dt>
          <dd>{documentOrder}</dd>
        </div>
        <div>
          <dt>{t("Visual order", "Ko‘rinish tartibi")}</dt>
          <dd>{visualOrder}</dd>
        </div>
      </dl>
      <p className="lv2-meta">
        {t(
          "The diagram explains visual order. Check the actual Tab sequence in the browser separately.",
          "Chizma ko‘rinish tartibini tushuntiradi. Haqiqiy Tab ketma-ketligini brauzerda alohida tekshiring.",
        )}
      </p>
    </>
  );
}
