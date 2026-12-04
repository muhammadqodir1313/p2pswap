import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCalendarPreviewData } from "./preview-runtime";
import { visibleNotifications } from "./calendar-notifications";
import { translate, type CalendarLanguage } from "./copy";
import { timeLabel, dayLabel, wallDay } from "./time";
import "./calendar-v2.css";
export function CalendarNotificationItems() {
  const { provider, data, error, mode } = useCalendarPreviewData(),
    navigate = useNavigate();
  const [lang, setLang] = useState<CalendarLanguage>("uz"),
    [actor, setActor] = useState(""),
    [failure, setFailure] = useState(false),
    [busy, setBusy] = useState(false);
  const t = translate(lang),
    recipient = actor || data?.viewer.id || "";
  if (error) return <p role="alert">{t("error")}</p>;
  if (!data) return <p role="status">{t("loading")}</p>;
  const rows = visibleNotifications(data, recipient, provider.now),
    unread = rows.filter((n) => !n.readAt).length;
  return (
    <section className="surface-card cv-surface" lang={lang} aria-labelledby="calendar-notices">
      <h2 id="calendar-notices" className="text-xl font-semibold">
        {t("calendarNotices")} · {unread} {t("unread")}
      </h2>
      <p>{t("privacy")}</p>
      <p>
        {t(mode === "demo" ? "demo" : "real")}: {dayLabel(wallDay(provider.now), lang)}{" "}
        {timeLabel(provider.now)} · Asia/Tashkent
      </p>
      <p>{t("foregroundHint")}</p>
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
          <select value={recipient} onChange={(e) => setActor(e.target.value)}>
            {data.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {data.warning && <p role="alert">{t("storageWarning")}</p>}
      {failure && <p role="alert">{t("error")}</p>}
      {!rows.length ? (
        <p>{t("notificationsEmpty")}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((n) => {
            const slot = data.slots.find((s) => s.id === n.slotId),
              category =
                n.category === "booking"
                  ? "bookingCategory"
                  : n.category === "noShow"
                    ? "noShowCategory"
                    : n.category;
            const mark = async () => {
              setBusy(true);
              setFailure(false);
              try {
                await provider.markNotificationRead(n.id, recipient);
                return true;
              } catch {
                setFailure(true);
                return false;
              } finally {
                setBusy(false);
              }
            };
            return (
              <li className="chat-item border rounded p-3" key={n.id} data-source={n.source}>
                <strong>
                  {t(category)} · {slot?.skill}
                </strong>
                <p>{t(n.eventType)}</p>
                {n.scheduledFor && (
                  <p>
                    {dayLabel(wallDay(n.scheduledFor), lang)} · {timeLabel(n.scheduledFor)}
                  </p>
                )}
                <small>
                  {dayLabel(wallDay(n.createdAt), lang)} {timeLabel(n.createdAt)} ·{" "}
                  {t(n.readAt ? "read" : "unread")}
                </small>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Button
                    disabled={busy}
                    variant="outline"
                    onClick={async () => {
                      if (await mark())
                        void navigate({
                          to: "/calendar",
                          search: { booking: n.bookingId, generation: n.bookingGeneration },
                        });
                    }}
                  >
                    {t("openLesson")}
                  </Button>
                  {!n.readAt && (
                    <Button disabled={busy} variant="ghost" onClick={() => void mark()}>
                      {t("markRead")}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
