import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  attendanceStatuses,
  classroomMessage,
  formatDay,
  type AttendanceStatus,
  type ClassroomApi,
} from "./api";
import { Empty, Loading, Notice } from "./ClassroomUI";

// Phase 7: attendance inside the group only. It is not the Calendar and has no effect on grades,
// XP or PeerPoints.

const attendanceLabel: Record<AttendanceStatus, string> = {
  present: "Keldi",
  late: "Kechikdi",
  absent: "Kelmadi",
  excused: "Sababli",
};

/** Today in Tashkent, YYYY-MM-DD (the server checks the same day). */
const today = () => new Date(Date.now() + 5 * 3_600_000).toISOString().slice(0, 10);

function useAttendance(api: ClassroomApi, classId: string) {
  return useQuery({
    queryKey: ["classroom", api.key, "attendance", classId],
    retry: false,
    queryFn: () => api.attendance(classId),
  });
}

function counts(statuses: (AttendanceStatus | null | undefined)[]) {
  return attendanceStatuses
    .map((status) => [status, statuses.filter((s) => s === status).length] as const)
    .filter(([, n]) => n > 0)
    .map(([status, n]) => `${attendanceLabel[status]}: ${n}`)
    .join(" · ");
}

/** Teachers: mark a day, then see the latest 30 days. */
export function AttendancePanel({
  api,
  classId,
  editable,
}: {
  api: ClassroomApi;
  classId: string;
  editable: boolean;
}) {
  const client = useQueryClient();
  const query = useAttendance(api, classId);
  const [date, setDate] = useState(today);
  const [edits, setEdits] = useState<Record<string, AttendanceStatus | "">>({});
  const [note, setNote] = useState<string | null>(null);
  const data = query.data;
  const saved = data?.role === "teacher" ? data.days.find((day) => day.date === date) : undefined;
  const marks: Record<string, AttendanceStatus | ""> = { ...saved?.marks, ...edits };
  const save = useMutation({
    mutationFn: () =>
      api.saveAttendance(
        classId,
        date,
        Object.fromEntries(
          Object.entries(marks).filter((entry): entry is [string, AttendanceStatus] => !!entry[1]),
        ),
        note ?? saved?.note ?? "",
      ),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["classroom", api.key, "attendance", classId] });
      setEdits({});
      setNote(null);
    },
  });
  const pick = (day: string) => {
    setDate(day);
    setEdits({});
    setNote(null);
    save.reset();
  };
  if (query.isError) return <Notice>{classroomMessage(query.error)}</Notice>;
  if (!data || data.role !== "teacher") return <Loading />;
  if (data.roster.length === 0)
    return (
      <Empty title="Davomat uchun o‘quvchi yo‘q">
        Guruhda faol o‘quvchilar bo‘lganda davomatni shu yerda belgilaysiz.
      </Empty>
    );
  return (
    <>
      <section className="cls-panel" aria-labelledby="cls-attendance-title">
        <h2 id="cls-attendance-title">Davomat</h2>
        <p className="cls-meta">
          Har bir dars kuni uchun belgilang. Davomat faqat shu guruh ichida ko‘rinadi: har bir
          o‘quvchi faqat o‘z belgilarini ko‘radi.
        </p>
        <div className="cls-toolbar">
          <label className="grid gap-1">
            <span>Sana</span>
            <input
              type="date"
              value={date}
              max={today()}
              onChange={(e) => e.target.value && pick(e.target.value)}
            />
          </label>
          <label className="grid gap-1 grow">
            <span>Izoh (ixtiyoriy)</span>
            <input
              type="text"
              maxLength={120}
              value={note ?? saved?.note ?? ""}
              disabled={!editable}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          {editable && (
            <Button
              variant="outline"
              onClick={() =>
                setEdits(Object.fromEntries(data.roster.map((s) => [s.uid, "present" as const])))
              }
            >
              Hammasi keldi
            </Button>
          )}
        </div>
        <table className="cls-table">
          <caption className="sr-only">{formatDay(date)} davomati</caption>
          <thead>
            <tr>
              <th scope="col">O‘quvchi</th>
              <th scope="col">Holat</th>
            </tr>
          </thead>
          <tbody>
            {data.roster.map((student) => (
              <tr key={student.uid}>
                <th scope="row">{student.displayName}</th>
                <td>
                  <select
                    aria-label={`${student.displayName} davomati`}
                    value={marks[student.uid] ?? ""}
                    disabled={!editable}
                    onChange={(e) =>
                      setEdits({
                        ...edits,
                        [student.uid]: e.target.value as AttendanceStatus | "",
                      })
                    }
                  >
                    <option value="">Belgilanmagan</option>
                    {attendanceStatuses.map((status) => (
                      <option key={status} value={status}>
                        {attendanceLabel[status]}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {editable ? (
          <div className="cls-toolbar">
            <Button disabled={save.isPending} onClick={() => save.mutate()}>
              {save.isPending ? "Saqlanmoqda…" : "Davomatni saqlash"}
            </Button>
            <small className="cls-meta" role="status">
              {save.isSuccess ? `${formatDay(date)} davomati saqlandi.` : ""}
            </small>
          </div>
        ) : (
          <Notice tone="info">
            Guruh arxivlangan yoki to‘xtatilgan: davomatni o‘zgartirib bo‘lmaydi.
          </Notice>
        )}
        {save.isError && <Notice>{classroomMessage(save.error)}</Notice>}
      </section>
      <section className="cls-panel" aria-labelledby="cls-attendance-history">
        <h2 id="cls-attendance-history">Oxirgi darslar</h2>
        {data.days.length === 0 ? (
          <p className="cls-meta">Hali davomat belgilanmagan.</p>
        ) : (
          <ul className="grid gap-2">
            {data.days.map((day) => (
              <li key={day.date} className="flex flex-wrap items-center gap-3">
                <strong>{formatDay(day.date)}</strong>
                {day.note && <span>{day.note}</span>}
                <span className="cls-meta">{counts(Object.values(day.marks))}</span>
                <Button variant="ghost" size="sm" onClick={() => pick(day.date)}>
                  Ochish
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/** Students: only their own marks, hidden until the teacher has marked a day. */
export function MyAttendance({ api, classId }: { api: ClassroomApi; classId: string }) {
  const query = useAttendance(api, classId);
  const data = query.data;
  if (!data || data.role !== "student" || data.days.length === 0) return null;
  return (
    <section className="cls-panel" aria-labelledby="cls-my-attendance">
      <h2 id="cls-my-attendance">Davomatim</h2>
      <p className="cls-meta">{counts(data.days.map((day) => day.status)) || "Belgilar yo‘q."}</p>
      <ul className="grid gap-1">
        {data.days.map((day) => (
          <li key={day.date}>
            <strong>{formatDay(day.date)}</strong>:{" "}
            {day.status ? attendanceLabel[day.status] : "Belgilanmagan"}
            {day.note ? ` · ${day.note}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
