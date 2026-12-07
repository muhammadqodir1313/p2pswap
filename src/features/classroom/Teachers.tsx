import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { classroomMessage, formatDate, type ClassroomApi, type TeacherStatus } from "./api";
import { Notice } from "./ClassroomUI";

// Pilot readiness: a user asks to teach, a moderator (admin claim) approves or rejects (D1).

/** On the Guruhlar page for anyone who cannot create groups yet. */
export function TeacherRequestCard({
  api,
  status,
}: {
  api: ClassroomApi;
  status: TeacherStatus | null;
}) {
  const client = useQueryClient();
  const [about, setAbout] = useState("");
  const send = useMutation({
    mutationFn: () => api.requestTeacher(about),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom", api.key, "mine"] }),
  });
  if (status === "eligible" || status === "suspended") return null;
  return (
    <section className="cls-panel" aria-labelledby="cls-teach-title">
      <h2 id="cls-teach-title">Ustoz bo‘lmoqchimisiz?</h2>
      {status === "requested" ? (
        <p role="status">Arizangiz moderator tomonidan ko‘rib chiqilmoqda.</p>
      ) : (
        <>
          <p className="cls-meta">
            {status === "rejected"
              ? "Oldingi arizangiz rad etilgan. 30 kundan keyin yangi ariza yuborishingiz mumkin."
              : "Guruh ochish uchun moderator sizni ustoz sifatida tasdiqlashi kerak."}
          </p>
          <Label htmlFor="cls-teach-about">Nima va qayerda dars berasiz?</Label>
          <Textarea
            id="cls-teach-about"
            rows={3}
            maxLength={500}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
          />
          <div className="cls-toolbar">
            <Button
              disabled={send.isPending || about.trim().length < 20}
              onClick={() => send.mutate()}
            >
              Ariza yuborish
            </Button>
            <small className="cls-meta">Kamida 20 belgi.</small>
          </div>
          {send.isError && <Notice>{classroomMessage(send.error)}</Notice>}
        </>
      )}
    </section>
  );
}

const tabs: [TeacherStatus, string][] = [
  ["requested", "Arizalar"],
  ["eligible", "Tasdiqlangan"],
  ["rejected", "Rad etilgan"],
  ["suspended", "To‘xtatilgan"],
];

/** Moderators only; for anyone else the page already shows its own refusal. */
export function TeacherRequests({ api }: { api: ClassroomApi }) {
  const client = useQueryClient();
  const [status, setStatus] = useState<TeacherStatus>("requested");
  const query = useQuery({
    queryKey: ["classroom", api.key, "teacher-requests", status],
    retry: false,
    queryFn: () => api.teacherRequests(status),
  });
  const decide = useMutation({
    mutationFn: ({ uid, to }: { uid: string; to: "eligible" | "suspended" | "rejected" }) =>
      api.setTeacher(uid, to),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom", api.key] }),
  });
  if (query.isError) return null;
  return (
    <section className="cls-panel" aria-labelledby="cls-teachers-title">
      <h2 id="cls-teachers-title">Ustozlar</h2>
      <div className="cls-toolbar" role="group" aria-label="Ustozlar holati">
        {tabs.map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={status === id ? "default" : "outline"}
            aria-pressed={status === id}
            onClick={() => setStatus(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      {decide.isError && <Notice>{classroomMessage(decide.error)}</Notice>}
      {!query.data ? null : query.data.items.length === 0 ? (
        <p className="cls-meta">Bu ro‘yxat bo‘sh.</p>
      ) : (
        <ul className="grid gap-3">
          {query.data.items.map((item) => (
            <li
              key={item.uid}
              aria-label={`Ustoz: ${item.displayName || item.uid}`}
              className="grid gap-1"
            >
              <strong>{item.displayName || "Ismi yo‘q"}</strong>
              {item.about && <p>{item.about}</p>}
              {item.requestedAt !== null && (
                <small className="cls-meta">Ariza: {formatDate(item.requestedAt)}</small>
              )}
              <div className="cls-toolbar">
                {item.status !== "eligible" && (
                  <Button
                    size="sm"
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ uid: item.uid, to: "eligible" })}
                  >
                    Tasdiqlash
                  </Button>
                )}
                {item.status === "requested" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ uid: item.uid, to: "rejected" })}
                  >
                    Rad etish
                  </Button>
                )}
                {item.status === "eligible" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={decide.isPending}
                    onClick={() => {
                      if (window.confirm("Ustozlik huquqi to‘xtatilsinmi? Yangi guruh ocholmaydi."))
                        decide.mutate({ uid: item.uid, to: "suspended" });
                    }}
                  >
                    To‘xtatish
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
