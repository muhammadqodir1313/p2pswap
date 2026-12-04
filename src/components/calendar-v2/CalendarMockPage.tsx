import { useCallback, useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type {
  CalendarDataProvider,
  CalendarSnapshot,
  TeachingSlot,
  CalendarView,
  MyRole,
} from "./model";
import { demoClock, realClock, visibleSlots } from "./mock-provider";
import { DAY, monday, dayLabel, segment, timeLabel, wallDay } from "./time";
import { translate, type CalendarLanguage } from "./copy";
import { CreateSlot, SlotDetails, ResetDemo, DiscoveryFilters } from "./CalendarPanels";
import { emptyFilters } from "./filters";
import { MyRoleFilter, BookingHistory } from "./BookingPanels";
import { lessonStatus } from "./calendar-lifecycle";
import { mySlots } from "./booking-domain";
import { usePreviewRuntime } from "./preview-runtime";
import { resolveTarget, type CalendarTarget } from "./calendar-deep-links";
import "./calendar-v2.css";

const views = [
  ["recommended", "Siz uchun"],
  ["all", "Barcha darslar"],
  ["mine", "Mening darslarim"],
] as const;
const days = ["Du", "Se", "Chor", "Pay", "Jum", "Shan", "Yak"];
export function CalendarMockPage({
  provider: supplied,
  target = {},
}: {
  provider?: CalendarDataProvider;
  target?: CalendarTarget;
}) {
  const [lang, setLang] = useState<CalendarLanguage>("uz");
  const t = translate(lang);
  const runtime = usePreviewRuntime();
  const { mode, setMode } = runtime;
  const provider = supplied ?? runtime.provider;
  const [filters, setFilters] = useState(emptyFilters);
  const [role, setRole] = useState<MyRole>("all");
  const [view, setView] = useState<CalendarView>("recommended");
  const [selected, setSelected] = useState<TeachingSlot | null>(null);
  const [message, setMessage] = useState("");
  const trigger = useRef<HTMLButtonElement | null>(null);
  const initializeScroll = useCallback((node: HTMLDivElement | null) => {
    if (node) node.scrollTop = 8 * 64;
  }, []);
  const [week, setWeek] = useState(() => monday(provider.now));
  const [data, setData] = useState<CalendarSnapshot | null>(null);
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    provider
      .load(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [provider, attempt, runtime.revision]);
  const openedTarget = useRef("");
  const [historical, setHistorical] = useState(false);
  useEffect(() => {
    if (!data || !target.booking) return;
    const key = target.booking + ":" + target.generation;
    if (openedTarget.current === key) return;
    openedTarget.current = key;
    const booking = resolveTarget(data, target);
    if (!booking) {
      setMessage(t("missingTarget"));
      return;
    }
    const slot = data.slots.find((s) => s.id === booking.slotId);
    if (!slot) {
      setMessage(t("missingTarget"));
      return;
    }
    setView("mine");
    setWeek(monday(booking.startsAt));
    const old = booking.status === "cancelled" || slot.currentBookingId !== booking.id;
    setHistorical(old);
    setSelected(
      old
        ? {
            ...slot,
            startsAt: booking.startsAt,
            endsAt: booking.endsAt,
            status: "booked",
            currentBookingId: booking.id,
          }
        : slot,
    );
  }, [data, target, t]);
  return (
    <AppShell>
      <section lang={lang} className="calendar-v2" aria-labelledby="calendar-title">
        <p className="cv-notice">{t("notice")}</p>
        <div className="cv-heading">
          <div>
            <h1 id="calendar-title" tabIndex={-1}>
              {t("title")}
            </h1>
            <p>{t("intro")}</p>
          </div>
          <div>
            {data && (
              <CreateSlot
                provider={provider}
                data={data}
                t={t}
                onCreated={() => {
                  setMessage(t("success"));
                  retry((n) => n + 1);
                  setView("mine");
                }}
              />
            )}
          </div>
        </div>
        <div className="cv-toolbar">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              aria-label={t("prev")}
              title={t("prev")}
              onClick={() => setWeek(week - 7 * DAY)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button variant="outline" onClick={() => setWeek(monday(provider.now))}>
              {t("week")}
            </Button>
            <Button
              variant="outline"
              aria-label={t("next")}
              title={t("next")}
              onClick={() => setWeek(week + 7 * DAY)}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
          <p aria-live="polite">
            {dayLabel(week, lang)} — {dayLabel(week + 6 * DAY, lang)}{" "}
            {new Date(week + 6 * DAY).getUTCFullYear()}
          </p>
        </div>
        <p className="cv-zone">
          Asia/Tashkent · UTC+05:00 · {t(mode === "demo" ? "demo" : "real")}:{" "}
          {dayLabel(wallDay(provider.now), lang)}, {timeLabel(provider.now)}
        </p>
        <p className="cv-zone">{t("privacy")}</p>
        <div className="cv-toolbar">
          <label>
            {t("interfaceLanguage")}{" "}
            <select value={lang} onChange={(e) => setLang(e.target.value as CalendarLanguage)}>
              <option value="uz">O‘zbekcha</option>
              <option value="en">English</option>
            </select>
          </label>
          {!supplied && (
            <label>
              {t("mode")}{" "}
              <select
                value={mode}
                onChange={(e) => {
                  const next = e.target.value as "demo" | "real";

                  setMode(next);
                  setWeek(monday(next === "demo" ? demoClock.now() : realClock.now()));
                  setSelected(null);
                }}
              >
                <option value="demo">{t("demo")}</option>
                <option value="real">{t("real")}</option>
              </select>
            </label>
          )}
          <ResetDemo
            provider={provider}
            t={t}
            onReset={() => {
              setMessage(t("resetDone"));
              retry((n) => n + 1);
            }}
          />
        </div>
        {message && <p role="status">{message}</p>}
        {data?.warning && (
          <p role="alert" className="cv-notice">
            {t("storageWarning")}
          </p>
        )}
        {mode === "demo" && !supplied && (
          <div className="cv-toolbar">
            {([0.25, 1, 24] as const).map((hours) => (
              <Button
                key={hours}
                variant="outline"
                onClick={() => {
                  runtime.advance(hours);
                  retry((n) => n + 1);
                }}
              >
                {t(hours === 0.25 ? "advanceQuarter" : hours === 1 ? "advanceHour" : "advanceDay")}
              </Button>
            ))}
          </div>
        )}
        {mode === "demo" && !supplied && <p className="cv-zone">{t("demoClockHint")}</p>}
        <Tabs value={view} onValueChange={(v) => setView(v as CalendarView)}>
          <TabsList className="cv-tabs" aria-label={t("title")}>
            {views.map(([id]) => (
              <TabsTrigger className="min-h-11" value={id} key={id}>
                {t(id)}
              </TabsTrigger>
            ))}
          </TabsList>
          {views.map(([id]) => (
            <TabsContent value={id} key={id}>
              {!data && !error ? (
                <p role="status" className="cv-state">
                  {t("loading")}
                </p>
              ) : error ? (
                <div role="alert" className="cv-state">
                  <p>{t("error")}</p>
                  <Button variant="outline" onClick={() => retry(attempt + 1)}>
                    {t("retry")}
                  </Button>
                </div>
              ) : (
                data &&
                (() => {
                  const slots = (
                    id === "mine"
                      ? mySlots(data, role)
                      : visibleSlots(data, id, provider.now, id === "all" ? filters : undefined)
                  ).filter(
                    (s) =>
                      Date.parse(s.startsAt) < week + 7 * DAY - 18_000_000 &&
                      Date.parse(s.endsAt) > week - 18_000_000,
                  );
                  return (
                    <>
                      {!slots.length && (
                        <p role="status" className="cv-state">
                          {t("empty")}{" "}
                          {id === "recommended" && (
                            <Button variant="link" onClick={() => setView("all")}>
                              {t("all")}
                            </Button>
                          )}
                        </p>
                      )}
                      {id === "all" && (
                        <DiscoveryFilters filters={filters} set={setFilters} data={data} t={t} />
                      )}
                      {id === "mine" && <MyRoleFilter role={role} setRole={setRole} t={t} />}
                      <p className="cv-legend">{t("legend")}</p>
                      <div
                        className="cv-scroll"
                        ref={initializeScroll}
                        tabIndex={0}
                        role="region"
                        aria-label={t("grid")}
                      >
                        <div className="cv-grid">
                          <div className="cv-corner">{t("time")}</div>
                          {days.map((day, i) => (
                            <div className="cv-day" key={day}>
                              <span>
                                {
                                  (lang === "en"
                                    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                                    : days)[i]
                                }
                              </span>
                              <strong>{dayLabel(week + i * DAY, lang)}</strong>
                            </div>
                          ))}
                          <div className="cv-hours" aria-hidden>
                            {Array.from({ length: 24 }, (_, h) => (
                              <span key={h} style={{ top: h * 64 }}>
                                {String(h).padStart(2, "0")}:00
                              </span>
                            ))}
                          </div>
                          {days.map((day, i) => (
                            <div className="cv-column" key={day}>
                              {slots.map((slot) => {
                                const part = segment(slot.startsAt, slot.endsAt, week + i * DAY);
                                if (!part) return null;
                                const teacher =
                                  data.people.find((p) => p.id === slot.teacherId)?.name ??
                                  "Namuna hamkor";
                                const currentBooking = data.bookings.find(
                                  (b) => b.id === slot.currentBookingId,
                                );
                                const otherName = currentBooking
                                  ? data.people.find(
                                      (p) =>
                                        p.id ===
                                        (slot.teacherId === data.viewer.id
                                          ? currentBooking.learnerId
                                          : currentBooking.teacherId),
                                    )?.name
                                  : undefined;
                                return (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      trigger.current = e.currentTarget;
                                      setHistorical(false);
                                      setSelected(slot);
                                    }}
                                    className={
                                      "cv-event " + (slot.status === "booked" ? "cv-booked" : "")
                                    }
                                    key={slot.id}
                                    style={{
                                      top: (part.top / 60) * 64,
                                      height: Math.max(24, (part.duration / 60) * 64),
                                    }}
                                    tabIndex={0}
                                  >
                                    <strong>{slot.skill}</strong>
                                    {currentBooking && (
                                      <span>
                                        {t(lessonStatus(data, currentBooking, provider.now))}
                                      </span>
                                    )}
                                    {data.proposals?.some(
                                      (p) =>
                                        p.bookingId === currentBooking?.id &&
                                        p.status === "pending",
                                    ) && <span>{t("proposalIndicator")}</span>}
                                    <span>
                                      {timeLabel(slot.startsAt)}–{timeLabel(slot.endsAt)}
                                    </span>
                                    <small>
                                      {teacher} · {slot.status === "open" ? t("open") : t("booked")}{" "}
                                      {id === "mine"
                                        ? " · " +
                                          t(
                                            slot.teacherId === data.viewer.id
                                              ? "teachRole"
                                              : "learnRole",
                                          )
                                        : ""}
                                    </small>
                                    {id === "mine" && <span className="sr-only">{otherName}</span>}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                      {id === "mine" && (
                        <BookingHistory
                          data={data}
                          now={provider.now}
                          role={role}
                          t={t}
                          lang={lang}
                        />
                      )}
                    </>
                  );
                })()
              )}
            </TabsContent>
          ))}
        </Tabs>
        {data && (
          <SlotDetails
            slot={selected}
            data={data}
            t={t}
            provider={provider}
            readOnly={historical}
            onRefresh={async (message) => {
              const next = await provider.load();
              setData(next);
              const updated = next.slots.find((s) => s.id === selected?.id);
              setSelected(updated ?? null);
              if (updated) setWeek(monday(updated.startsAt));
              if (message) setMessage(message);
            }}
            onChanged={async (message) => {
              const next = await provider.load();
              setData(next);
              setMessage(message);
              setSelected(null);
              setView("mine");
            }}
            onClose={() => {
              setSelected(null);
              setHistorical(false);
              if (trigger.current?.isConnected) trigger.current.focus();
              else document.getElementById("calendar-title")?.focus();
            }}
          />
        )}
      </section>
    </AppShell>
  );
}
