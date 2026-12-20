import { lessonStatus } from "./calendar-lifecycle";
import { LifecycleControls } from "./LifecycleControls";
import { BookingActions } from "./BookingPanels";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { emptyFilters } from "./filters";
import type {
  CalendarDataProvider,
  CalendarSnapshot,
  SlotDraft,
  TeachingSlot,
  CalendarFilters,
} from "./model";
import { validateDraft } from "./calendar-validation";
import { timeLabel } from "./time";
import type { translate, CopyKey } from "./copy";
type T = ReturnType<typeof translate>;
export function DiscoveryFilters({
  filters,
  set,
  data,
  t,
}: {
  filters: CalendarFilters;
  set: (f: CalendarFilters) => void;
  data: CalendarSnapshot;
  t: T;
}) {
  return (
    <div className="cv-filters">
      {(["skill", "search", "date", "duration", "language"] as const).map((key) => (
        <label key={key}>
          {t(key)}
          {key === "search" || key === "date" ? (
            <Input
              type={key === "date" ? "date" : "search"}
              value={filters[key]}
              onChange={(e) => set({ ...filters, [key]: e.target.value })}
            />
          ) : (
            <select
              value={filters[key]}
              onChange={(e) => set({ ...filters, [key]: e.target.value })}
            >
              <option value="">{t("any")}</option>
              {(key === "skill"
                ? [...new Set(data.slots.map((s) => s.skill))]
                : key === "duration"
                  ? [
                      ...new Set(
                        data.slots.map((s) =>
                          String((Date.parse(s.endsAt) - Date.parse(s.startsAt)) / 60_000),
                        ),
                      ),
                    ].sort((a, b) => Number(a) - Number(b))
                  : [...new Set(data.people.flatMap((p) => p.languages ?? []))]
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
        </label>
      ))}
      <Button variant="outline" onClick={() => set(emptyFilters)}>
        {t("clear")}
      </Button>
    </div>
  );
}
export function CreateSlot({
  provider,
  data,
  t,
  onCreated,
}: {
  provider: CalendarDataProvider;
  data: CalendarSnapshot;
  t: T;
  onCreated: () => void;
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  const initial = (): SlotDraft => ({
    skill: data.viewer.teach[0] ?? "",
    date: new Date(Date.parse(provider.now) + 18_000_000).toISOString().slice(0, 10),
    time: "10:00",
    duration: 30,
    description: "",
  });
  const [draft, setDraft] = useState<SlotDraft>(initial),
    [errors, setErrors] = useState<Partial<Record<keyof SlotDraft, string>>>({});
  const [preset, setPreset] = useState("30");
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!busy) {
          setOpen(value);
          if (value) {
            setDraft(initial());
            setErrors({});
            setPreset("30");
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="cv-add">
          <Plus aria-hidden />
          {t("add")}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t("close")} className="cv-dialog">
        <DialogHeader>
          <DialogTitle>{t("add")}</DialogTitle>
          <DialogDescription>{t("createHint")}</DialogDescription>
        </DialogHeader>
        {!data.viewer.teach.length ? (
          <p>
            {t("noSkills")} <Link to="/profile">{t("profile")}</Link>
          </p>
        ) : (
          <form
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const found = validateDraft(draft, data, provider.now);
              setErrors(found);
              if (Object.keys(found).length) return;
              setBusy(true);
              try {
                await provider.createTeachingSlot(draft);
                setOpen(false);
                onCreated();
              } catch (error) {
                const key = (error as Error).message as CopyKey;
                setErrors({ time: key });
              } finally {
                setBusy(false);
              }
            }}
            className="cv-form"
          >
            {(["skill", "date", "time", "duration", "description"] as const).map((key) => (
              <label key={key} htmlFor={"cv-" + key}>
                {t(key === "time" ? "start" : key)}
                {key === "skill" ? (
                  <select
                    id={"cv-" + key}
                    value={draft.skill}
                    onChange={(e) => setDraft({ ...draft, skill: e.target.value })}
                  >
                    {data.viewer.teach.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : key === "duration" ? (
                  <>
                    <select
                      aria-label={t("duration")}
                      value={preset}
                      onChange={(e) => {
                        setPreset(e.target.value);
                        if (e.target.value !== "custom")
                          setDraft({ ...draft, duration: Number(e.target.value) });
                      }}
                    >
                      {[15, 30, 45].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                      <option value="custom">{t("custom")}</option>
                    </select>
                    <Input
                      id={"cv-" + key}
                      type="number"
                      min={15}
                      max={120}
                      step={1}
                      value={draft.duration}
                      onChange={(e) => {
                        setPreset("custom");
                        setDraft({ ...draft, duration: Number(e.target.value) });
                      }}
                      aria-invalid={!!errors[key]}
                      aria-describedby={errors[key] ? "cv-error-" + key : undefined}
                    />
                  </>
                ) : (
                  <Input
                    id={"cv-" + key}
                    type={key === "description" ? "text" : key}
                    maxLength={key === "description" ? 280 : undefined}
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    aria-invalid={!!errors[key]}
                    aria-describedby={errors[key] ? "cv-error-" + key : undefined}
                  />
                )}
                {errors[key] && (
                  <span role="alert" id={"cv-error-" + key} className="cv-field-error">
                    {t(errors[key] as CopyKey)}
                  </span>
                )}
              </label>
            ))}
            <Button type="submit" disabled={busy}>
              {t("save")}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function SlotDetails({
  slot,
  data,
  t,
  onClose,
  provider,
  onChanged,
  onRefresh,
  readOnly = false,
}: {
  slot: TeachingSlot | null;
  data: CalendarSnapshot;
  t: T;
  onClose: () => void;
  provider: CalendarDataProvider;
  onChanged: (message: string) => void;
  onRefresh: (message: string) => void;
  readOnly?: boolean;
}) {
  const teacher = data.people.find((p) => p.id === slot?.teacherId);
  return (
    <Dialog
      open={!!slot}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        closeLabel={t("close")}
        className="cv-dialog"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          onClose();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {t("details")}: {slot?.skill}
          </DialogTitle>
          <DialogDescription>{t("detailsHint")}</DialogDescription>
        </DialogHeader>
        {slot && (
          <>
            <div className="cv-teacher">
              <span aria-hidden>
                {teacher?.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <strong>{teacher?.name}</strong>
            </div>
            <p>{teacher?.bio ?? t("bio")}</p>
            <p>{teacher?.languages?.join(", ")}</p>
            <p>
              {new Date(Date.parse(slot.startsAt) + 18_000_000).toISOString().slice(0, 10)} ·{" "}
              {timeLabel(slot.startsAt)}–{timeLabel(slot.endsAt)} ·{" "}
              {(Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60_000} min
            </p>
            <p>{slot.description}</p>
            <p>
              {t(
                data.bookings.find((b) => b.id === slot.currentBookingId)
                  ? lessonStatus(
                      data,
                      data.bookings.find((b) => b.id === slot.currentBookingId)!,
                      provider.now,
                    )
                  : slot.status === "open"
                    ? "open"
                    : "booked",
              )}
              {slot.teacherId === data.viewer.id ? " · " + t("owner") : ""}
            </p>
            {readOnly && <p>{t("historicalTarget")}</p>}
            {!readOnly &&
              data.bookings
                .filter((b) => b.id === slot.currentBookingId && b.status !== "cancelled")
                .map((b) => (
                  <LifecycleControls
                    key={b.id}
                    booking={b}
                    data={data}
                    provider={provider}
                    t={t}
                    onRefresh={onRefresh}
                  />
                ))}
            {!readOnly && (
              <BookingActions
                key={slot.id + ":" + slot.version}
                slot={slot}
                data={data}
                provider={provider}
                t={t}
                onChanged={onChanged}
              />
            )}
            <DialogClose asChild>
              <Button variant="outline">{t("close")}</Button>
            </DialogClose>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function ResetDemo({
  provider,
  t,
  onReset,
}: {
  provider: CalendarDataProvider;
  t: T;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false),
    [error, setError] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{t("reset")}</Button>
      </DialogTrigger>
      <DialogContent closeLabel={t("close")} className="cv-dialog">
        <DialogHeader>
          <DialogTitle>{t("resetTitle")}</DialogTitle>
          <DialogDescription>{t("resetHint")}</DialogDescription>
        </DialogHeader>
        {error && <p role="alert">{t("storageWarning")}</p>}
        <Button
          onClick={async () => {
            try {
              await provider.reset();
              setOpen(false);
              onReset();
            } catch {
              setError(true);
            }
          }}
        >
          {t("reset")}
        </Button>
        <DialogClose asChild>
          <Button variant="outline">{t("cancel")}</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
