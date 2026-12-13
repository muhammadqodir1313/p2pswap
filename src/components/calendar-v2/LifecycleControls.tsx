import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  CalendarSnapshot,
  CalendarDataProvider,
  LessonBooking,
  LifecycleCommand,
} from "./model";
import type { translate, CopyKey } from "./copy";
import { lessonStatus } from "./calendar-lifecycle";
import { parseWall } from "./calendar-validation";
import { timeLabel } from "./time";
type T = ReturnType<typeof translate>;
const label = (s: string) =>
  new Date(Date.parse(s) + 18_000_000).toISOString().slice(0, 10) + " " + timeLabel(s);
export function LifecycleControls({
  booking: b,
  data,
  provider,
  t,
  onRefresh,
}: {
  booking: LessonBooking;
  data: CalendarSnapshot;
  provider: CalendarDataProvider;
  t: T;
  onRefresh: (message: string) => void;
}) {
  const actorLabel = useId();
  const errorId = useId();
  const [actor, setActor] = useState(data.viewer.id),
    [form, setForm] = useState(false),
    [date, setDate] = useState(""),
    [time, setTime] = useState(""),
    [report, setReport] = useState(false);
  const [error, setError] = useState<CopyKey | null>(null),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const proposals = (data.proposals ?? []).filter(
    (p) => p.bookingId === b.id && p.generation === b.generation,
  );
  const pending = proposals.find((p) => p.status === "pending");
  const run = async (command: LifecycleCommand) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await provider.lifecycle(command);
      setForm(false);
      setReport(false);
      onRefresh(t("lifecycleSuccess"));
    } catch (e) {
      setError((e as Error).message as CopyKey);
      onRefresh("");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const base = { bookingId: b.id, generation: b.generation, actorId: actor };
  const done = (data.confirmations ?? []).some(
    (c) => c.bookingId === b.id && c.participantId === actor,
  );
  const hasReport = (data.reports ?? []).some(
    (r) => r.bookingId === b.id && r.reporterId === actor,
  );
  const now = Date.parse(provider.now);
  return (
    <section className="cv-state space-y-3">
      <p role="status">
        <strong>{t(lessonStatus(data, b, provider.now))}</strong>
      </p>
      <label className="block" htmlFor={actorLabel}>
        {t("mockActor")}
      </label>
      <select
        id={actorLabel}
        className="block w-full"
        value={actor}
        onChange={(e) => {
          setActor(e.target.value);
          setError(null);
          setReport(false);
          setForm(false);
        }}
      >
        {[b.teacherId, b.learnerId].map((id) => (
          <option key={id} value={id}>
            {data.people.find((p) => p.id === id)?.name}
          </option>
        ))}
      </select>
      <p>
        {t("currentTime")}: {label(b.startsAt)}–{timeLabel(b.endsAt)}
      </p>
      {proposals.length > 0 && (
        <div>
          <h3>{t("proposalHistory")}</h3>
          {proposals.map((p) => (
            <div className="border rounded p-2 my-2" key={p.id}>
              <p>
                {t("originalTime")}: {label(p.originalStart)}–{timeLabel(p.originalEnd)}
              </p>
              <p>
                {t("proposedTime")}: {label(p.proposedStart)}–{timeLabel(p.proposedEnd)} ·{" "}
                {t(p.status)}
              </p>
              {p.status === "pending" && p.recipientId === actor && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={busy}
                    onClick={() => void run({ ...base, action: "accept", proposalId: p.id })}
                  >
                    {t("acceptProposal")}
                  </Button>
                  <Button
                    disabled={busy}
                    variant="outline"
                    onClick={() => void run({ ...base, action: "reject", proposalId: p.id })}
                  >
                    {t("rejectProposal")}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {b.status === "booked" && !pending && now <= Date.parse(b.startsAt) - 900_000 && (
        <Button variant="outline" onClick={() => setForm(!form)}>
          {t("reschedule")}
        </Button>
      )}
      {form && (
        <form
          className="cv-form"
          onSubmit={(e) => {
            e.preventDefault();
            const start = parseWall(date, time);
            if (!Number.isFinite(start)) {
              setError("proposalTimeError");
              return;
            }
            void run({
              ...base,
              action: "propose",
              start: new Date(start).toISOString(),
              end: new Date(start + Date.parse(b.endsAt) - Date.parse(b.startsAt)).toISOString(),
            });
          }}
        >
          <p>
            {t("proposalHint")} {(Date.parse(b.endsAt) - Date.parse(b.startsAt)) / 60_000} min
          </p>
          <label>
            {t("date")}
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={error === "proposalTimeError"}
              aria-describedby={error ? errorId : undefined}
            />
          </label>
          <label>
            {t("start")}
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-invalid={error === "proposalTimeError"}
              aria-describedby={error ? errorId : undefined}
            />
          </label>
          <Button disabled={busy} type="submit">
            {t("confirmAction")}
          </Button>
        </form>
      )}
      <p>{t("completionHint")}</p>
      {[b.teacherId, b.learnerId].map((id) => (
        <p key={id}>
          {data.people.find((p) => p.id === id)?.name}:{" "}
          {t(
            (data.confirmations ?? []).some((c) => c.bookingId === b.id && c.participantId === id)
              ? "confirmed"
              : "notConfirmed",
          )}
        </p>
      ))}
      {now >= Date.parse(b.endsAt) && (
        <Button disabled={busy || done} onClick={() => void run({ ...base, action: "confirm" })}>
          {t("confirmCompletion")}
        </Button>
      )}
      {now >= Date.parse(b.startsAt) && !hasReport && (
        <Button variant="outline" disabled={busy} onClick={() => setReport(true)}>
          {t("noShow")}
        </Button>
      )}
      {(data.reports ?? [])
        .filter((r) => r.bookingId === b.id)
        .map((r) => (
          <p key={r.id}>
            {data.people.find((p) => p.id === r.reporterId)?.name} →{" "}
            {data.people.find((p) => p.id === r.reportedId)?.name}: {t("reported")}
          </p>
        ))}
      {report && (
        <div role="group" aria-label={t("noShow")}>
          <p>{t("noShowHint")}</p>
          <Button disabled={busy} onClick={() => void run({ ...base, action: "noShow" })}>
            {t("confirmAction")}
          </Button>
          <Button variant="outline" onClick={() => setReport(false)}>
            {t("backAction")}
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" id={errorId}>
          {t(error)}
        </p>
      )}
    </section>
  );
}
