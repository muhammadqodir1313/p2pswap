import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CalendarDataProvider, CalendarSnapshot, TeachingSlot, MyRole } from "./model";
import { cancellationError, recentHistory } from "./booking-domain";
import type { translate, CopyKey, CalendarLanguage } from "./copy";
import { timeLabel, dayLabel, wallDay } from "./time";
type T = ReturnType<typeof translate>;
export function BookingActions({
  slot,
  data,
  provider,
  t,
  onChanged,
}: {
  slot: TeachingSlot;
  data: CalendarSnapshot;
  provider: CalendarDataProvider;
  t: T;
  onChanged: (message: string) => void;
}) {
  const [confirm, setConfirm] = useState<"book" | "cancel" | null>(null),
    [error, setError] = useState<CopyKey | null>(null),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const booking = data.bookings.find(
    (b) => b.id === slot.currentBookingId && b.status === "booked",
  );
  const participant = booking && [booking.teacherId, booking.learnerId].includes(data.viewer.id);
  const blocked = booking
    ? cancellationError(data, booking, booking.generation, provider.now)
    : null;
  const run = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      if (confirm === "book") await provider.bookSlot(slot.id, slot.version);
      else if (confirm === "cancel" && booking)
        await provider.cancelBooking(booking.id, booking.generation);
      else return;
      onChanged(t(confirm === "book" ? "bookedSuccess" : "cancelledSuccess"));
    } catch (e) {
      setError((e as Error).message as CopyKey);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3">
      {booking && participant && (
        <p>
          {t(slot.teacherId === data.viewer.id ? "teachRole" : "learnRole")} ·{" "}
          {t("otherParticipant")}:{" "}
          {
            data.people.find(
              (p) =>
                p.id ===
                (slot.teacherId === data.viewer.id ? booking.learnerId : booking.teacherId),
            )?.name
          }
        </p>
      )}
      {!confirm ? (
        <>
          {slot.status === "open" && slot.teacherId !== data.viewer.id && (
            <Button onClick={() => setConfirm("book")}>{t("booking")}</Button>
          )}
          {participant && (
            <>
              <Button variant="outline" disabled={!!blocked} onClick={() => setConfirm("cancel")}>
                {t("cancelBooking")}
              </Button>
              {blocked && <p>{t(blocked as CopyKey)}</p>}
            </>
          )}
        </>
      ) : (
        <div role="group" aria-label={t(confirm === "book" ? "bookConfirm" : "cancelConfirm")}>
          <h3 className="font-semibold">
            {t(confirm === "book" ? "bookConfirm" : "cancelConfirm")}
          </h3>
          <p>{t(confirm === "book" ? "bookExplanation" : "cancelExplanation")}</p>
          <div className="flex gap-3 mt-3">
            <Button disabled={busy} onClick={() => void run()}>
              {t("confirmAction")}
            </Button>
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => {
                setConfirm(null);
                setError(null);
              }}
            >
              {t("backAction")}
            </Button>
          </div>
        </div>
      )}
      {error && <p role="alert">{t(error)}</p>}
    </div>
  );
}
export function MyRoleFilter({
  role,
  setRole,
  t,
}: {
  role: MyRole;
  setRole: (r: MyRole) => void;
  t: T;
}) {
  return (
    <div className="cv-toolbar" role="group" aria-label={t("roleFilter")}>
      {(["all", "teach", "learn"] as const).map((r) => (
        <Button
          key={r}
          variant={role === r ? "default" : "outline"}
          aria-pressed={role === r}
          onClick={() => setRole(r)}
        >
          {t(r === "all" ? "allRoles" : r === "teach" ? "teachRole" : "learnRole")}
        </Button>
      ))}
    </div>
  );
}
export function BookingHistory({
  data,
  now,
  role,
  t,
  lang = "uz",
}: {
  lang?: CalendarLanguage;
  data: CalendarSnapshot;
  now: string;
  role: MyRole;
  t: T;
}) {
  const rows = recentHistory(data, now, role);
  return (
    <section className="cv-state" aria-labelledby="cv-history">
      <h2 id="cv-history" className="font-semibold">
        {t("history")}
      </h2>
      <p>{t("historyHint")}</p>
      {!rows.length ? (
        <p>{t("noHistory")}</p>
      ) : (
        <ul className="space-y-3 mt-3">
          {rows.map((b) => (
            <li key={b.id}>
              <strong>{data.slots.find((s) => s.id === b.slotId)?.skill}</strong> ·{" "}
              {dayLabel(wallDay(b.startsAt), lang)} · {timeLabel(b.startsAt)}–{timeLabel(b.endsAt)}{" "}
              · {t(b.teacherId === data.viewer.id ? "teachRole" : "learnRole")} · {t("cancelled")}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
