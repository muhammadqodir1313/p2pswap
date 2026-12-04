import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCalendarPreviewData } from "./preview-runtime";
import { getAgenda } from "./calendar-agenda";
import { bookingTarget } from "./calendar-deep-links";
import { translate, type CalendarLanguage } from "./copy";
import { dayLabel, wallDay, timeLabel } from "./time";
import "./calendar-v2.css";
export function DashboardCalendarAgenda() {
  const { provider, data, error, mode } = useCalendarPreviewData();
  const [lang, setLang] = useState<CalendarLanguage>("uz"),
    [filter, setFilter] = useState("all"),
    [actor, setActor] = useState("");
  const t = translate(lang),
    viewer = actor || data?.viewer.id || "";
  if (error) return <p role="alert">{t("error")}</p>;
  if (!data) return <p role="status">{t("loading")}</p>;
  const items = getAgenda(data, provider.now, viewer).filter((item) =>
    filter === "all" || filter === "teach"
      ? filter === "all" || item.role === "teach"
      : filter === "learn"
        ? item.role === "learn"
        : item[filter as "today" | "upcoming" | "response" | "completion"],
  );
  return (
    <section className="surface-card cv-surface" lang={lang} aria-labelledby="calendar-agenda">
      <div className="cv-toolbar">
        <h2 id="calendar-agenda" className="text-xl font-semibold">
          {t("agendaTitle")} · {t("notice")}
        </h2>
        <Link className="underline" to="/calendar" search={{}}>
          {t("openCalendar")}
        </Link>
      </div>
      <p>{t("privacy")}</p>
      <p>
        {t(mode === "demo" ? "demo" : "real")}: {dayLabel(wallDay(provider.now), lang)}{" "}
        {timeLabel(provider.now)} · Asia/Tashkent
      </p>
      <div className="cv-toolbar">
        <label>
          {t("interfaceLanguage")}{" "}
          <select value={lang} onChange={(e) => setLang(e.target.value as CalendarLanguage)}>
            <option value="uz">O‘zbekcha</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          {t("mockActor")}{" "}
          <select value={viewer} onChange={(e) => setActor(e.target.value)}>
            {data.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("filtersLabel")}{" "}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {["all", "today", "upcoming", "teach", "learn", "response", "completion"].map((key) => (
              <option key={key} value={key}>
                {t(
                  key === "all"
                    ? "allRoles"
                    : key === "teach"
                      ? "teachRole"
                      : key === "learn"
                        ? "learnRole"
                        : (key as "today" | "upcoming" | "response" | "completion"),
                )}
              </option>
            ))}
          </select>
        </label>
      </div>
      {data.warning && <p role="alert">{t("storageWarning")}</p>}
      {!items.length ? (
        <p>{t("agendaEmpty")}</p>
      ) : (
        <ul className="space-y-3">
          {items.slice(0, 6).map((item) => {
            const b = item.booking,
              slot = data.slots.find((s) => s.id === b.slotId),
              other = data.people.find(
                (p) => p.id === (b.teacherId === viewer ? b.learnerId : b.teacherId),
              );
            return (
              <li key={b.id}>
                <Link
                  className="block border rounded p-3 hover:bg-secondary focus-visible:outline-2"
                  to="/calendar"
                  search={bookingTarget(b)}
                >
                  <strong>{slot?.skill}</strong> · {dayLabel(wallDay(b.startsAt), lang)}{" "}
                  {timeLabel(b.startsAt)}–{timeLabel(b.endsAt)} ·{" "}
                  {(Date.parse(b.endsAt) - Date.parse(b.startsAt)) / 60_000} min
                  <p>
                    {t(item.role === "teach" ? "teachRole" : "learnRole")} · {other?.name} ·{" "}
                    {t(item.status)}
                    {item.response ? " · " + t("response") : ""}
                    {item.completion ? " · " + t("completion") : ""}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
