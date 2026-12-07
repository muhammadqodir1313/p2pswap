import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeading } from "@/components/workspace/PageHeading";
import {
  classroomMessage,
  formatDate,
  languageLabel,
  useClassroomApi,
  type Assignment,
  type AssignmentDetail,
  type ClassroomApi,
  type Content,
  type SubmissionThread,
} from "./api";
import { AssignmentForm } from "./AssignmentForm";
import { CodeView, Empty, HtmlPreview, Loading, Notice, StatusBadge } from "./ClassroomUI";
import { lessonStatus, workStatus } from "./status";
import { lessonTitle } from "./lessons";

type Props = { classId: string; assignmentId: string; student?: string | undefined };

export function AssignmentPage({ classId, assignmentId, student }: Props) {
  const api = useClassroomApi();
  const query = useQuery({
    queryKey: ["classroom", api?.key, "task", classId, assignmentId],
    enabled: !!api,
    retry: false,
    queryFn: () => api!.assignment(classId, assignmentId),
  });
  if (!api) return <Notice>Guruhlar bu muhitda yoqilmagan.</Notice>;
  const back = (
    <Link
      to="/groups/$classId"
      params={{ classId }}
      className="cls-meta inline-flex items-center gap-1 w-fit"
    >
      <ArrowLeft aria-hidden="true" size={16} /> Guruhga qaytish
    </Link>
  );
  if (query.isError)
    return (
      <div className="cls">
        {back}
        <Notice>Topshiriq topilmadi yoki unga kirish huquqingiz yo‘q.</Notice>
      </div>
    );
  const data = query.data;
  if (!data) return <Loading />;
  const { assignment } = data;
  return (
    <div className="cls">
      {back}
      <PageHeading
        eyebrow={`${
          assignment.learning ? "O‘rganish darsi" : languageLabel[assignment.language]
        } · ${assignment.dueAt ? `Muddat: ${formatDate(assignment.dueAt)}` : "Muddatsiz"}`}
        title={assignment.title}
      />
      {data.role === "teacher" ? (
        <TeacherAssignment api={api} classId={classId} data={data} student={student} />
      ) : assignment.learning ? (
        <StudentLesson data={data} />
      ) : (
        <StudentAssignment api={api} classId={classId} data={data} />
      )}
    </div>
  );
}

/** The pinned Learning lesson, opened in the Crafted Journey. */
function LessonCard({ assignment }: { assignment: Assignment }) {
  const ref = assignment.learning!;
  const titles = lessonTitle(ref.releaseId, ref.lessonId);
  return (
    <section className="cls-panel cls-lesson-card" aria-labelledby="cls-lesson">
      <h2 id="cls-lesson">Biriktirilgan dars</h2>
      <div>
        <p className="text-lg font-semibold">{titles.lesson || ref.lessonId}</p>
        <p className="cls-meta">{titles.course || ref.courseId}</p>
      </div>
      {assignment.instructions && <p className="cls-instructions">{assignment.instructions}</p>}
      <div>
        <Button asChild>
          <Link
            to="/learn/courses/$courseId/lessons/$lessonId"
            params={{ courseId: ref.courseId, lessonId: ref.lessonId }}
            search={{ release: ref.releaseId }}
          >
            <BookOpen aria-hidden="true" /> Darsni ochish
          </Link>
        </Button>
      </div>
      <p className="cls-meta">
        {ref.formative
          ? "Holat darsdagi tasdiqlangan savollardan olinadi. Python kodi baholanmaydi: bu natija faqat formativ."
          : "Holat darsdagi tasdiqlangan javoblardan olinadi."}
      </p>
    </section>
  );
}

function Instructions({ assignment }: { assignment: Assignment }) {
  if (assignment.learning) return <LessonCard assignment={assignment} />;
  return (
    <section className="cls-panel" aria-labelledby="cls-instr">
      <h2 id="cls-instr">Ko‘rsatma</h2>
      {assignment.instructions ? (
        <p className="cls-instructions">{assignment.instructions}</p>
      ) : (
        <p className="cls-meta">Ko‘rsatma yozilmagan.</p>
      )}
      <CodeView value={assignment.starterCode} label="Boshlang‘ich kod" />
      <p className="cls-meta">
        {assignment.allowLate
          ? "Muddatdan keyin ham qabul qilinadi"
          : "Muddatdan keyin qabul qilinmaydi"}
        {" · "}
        Qayta topshirish: {assignment.maxResubmissions} marta
      </p>
    </section>
  );
}

// ---- Teacher -----------------------------------------------------------------------------------

type TeacherDetail = Extract<AssignmentDetail, { role: "teacher" }>;

function TeacherAssignment({
  api,
  classId,
  data,
  student,
}: {
  api: ClassroomApi;
  classId: string;
  data: TeacherDetail;
  student?: string | undefined;
}) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const { assignment } = data;
  const setState = useMutation({
    mutationFn: (state: string) => api.setAssignmentState(classId, assignment.assignmentId, state),
    onSuccess: async (_, state) => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      if (state === "deleted") navigate({ to: "/groups/$classId", params: { classId } });
    },
  });
  const select = (uid?: string) =>
    navigate({
      to: "/groups/$classId/tasks/$assignmentId",
      params: { classId, assignmentId: assignment.assignmentId },
      search: uid ? { student: uid } : {},
      replace: true,
    });
  const turnedIn = data.students.filter((s) => s.submission?.state === "turned_in").length;
  const lesson = assignment.learning;
  const completed = data.students.filter((s) => s.progress?.state === "completed").length;
  return (
    <>
      <div className="cls-toolbar">
        {assignment.state === "draft" && (
          <>
            <span className="cls-status">Qoralama: o‘quvchilar hali ko‘rmaydi</span>
            <Button disabled={setState.isPending} onClick={() => setState.mutate("published")}>
              E’lon qilish
            </Button>
          </>
        )}
        {assignment.state === "published" && (
          <Button
            variant="outline"
            disabled={setState.isPending}
            onClick={() => {
              if (window.confirm("Topshiriq yopilsinmi? Yangi ishlar qabul qilinmaydi."))
                setState.mutate("closed");
            }}
          >
            Qabulni yopish
          </Button>
        )}
        {assignment.state === "closed" && (
          <>
            <span className="cls-status">Yopilgan</span>
            <Button
              variant="outline"
              disabled={setState.isPending}
              onClick={() => setState.mutate("published")}
            >
              Qayta ochish
            </Button>
          </>
        )}
        <Button
          variant="outline"
          onClick={() => setEditing((open) => !open)}
          aria-expanded={editing}
        >
          Tahrirlash
        </Button>
        <Button
          variant="ghost"
          disabled={setState.isPending}
          onClick={() => {
            if (window.confirm("Topshiriq o‘chirilsinmi? O‘quvchilar uni endi ko‘rmaydi."))
              setState.mutate("deleted");
          }}
        >
          O‘chirish
        </Button>
      </div>
      {setState.isError && <Notice>{classroomMessage(setState.error)}</Notice>}
      {editing ? (
        <AssignmentForm
          api={api}
          classId={classId}
          existing={assignment}
          onDone={() => setEditing(false)}
        />
      ) : (
        <Instructions assignment={assignment} />
      )}
      <div className={student ? "cls-split" : "cls"}>
        <section className="cls-panel" aria-labelledby="cls-students-title">
          <h2 id="cls-students-title">
            {lesson ? "O‘quvchilar natijasi" : "O‘quvchilar ishi"}{" "}
            <span className="cls-meta inline">
              {lesson
                ? `· ${completed} / ${data.students.length} tugatgan`
                : `· ${turnedIn} ta tekshirish kerak · ${assignment.counts.accepted} ta qabul qilingan`}
            </span>
          </h2>
          {data.students.length === 0 ? (
            <Empty title="Guruhda hali faol o‘quvchi yo‘q" />
          ) : (
            <table className="cls-table">
              <caption className="sr-only">Har bir o‘quvchining holati</caption>
              <thead>
                <tr>
                  <th>O‘quvchi</th>
                  <th>Holat</th>
                  <th>
                    <span className="sr-only">Ochish</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => (
                  <tr key={s.uid} data-selected={s.uid === student || undefined}>
                    <td>{s.displayName}</td>
                    <td>
                      <StatusBadge
                        status={
                          lesson
                            ? lessonStatus(s.progress, {
                                missing: s.missing,
                                formative: lesson.formative,
                              })
                            : workStatus(s.submission?.state, {
                                teacher: true,
                                missing: s.missing,
                                late: s.submission?.late,
                              })
                        }
                      />
                      {s.submission?.late && s.submission.state === "turned_in" && (
                        <span className="cls-status ml-1" data-tone="warning">
                          Kechikkan
                        </span>
                      )}
                    </td>
                    <td>
                      {lesson ? (
                        <span className="cls-meta">
                          {s.progress
                            ? `${s.progress.verified} / ${s.progress.total} tekshiruv`
                            : ""}
                        </span>
                      ) : s.submission && s.submission.version > 0 ? (
                        <Button size="sm" variant="outline" onClick={() => select(s.uid)}>
                          Ishni ko‘rish
                        </Button>
                      ) : (
                        <span className="cls-meta">Ish yo‘q</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {student && (
          <ReviewPanel
            api={api}
            classId={classId}
            assignmentId={assignment.assignmentId}
            student={student}
            onClose={() => select()}
          />
        )}
      </div>
    </>
  );
}

function ReviewPanel({
  api,
  classId,
  assignmentId,
  student,
  onClose,
}: {
  api: ClassroomApi;
  classId: string;
  assignmentId: string;
  student: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const key = ["classroom", api.key, "submission", classId, assignmentId, student];
  const query = useQuery({
    queryKey: key,
    retry: false,
    queryFn: () => api.submission(classId, assignmentId, student),
  });
  const [comment, setComment] = useState("");
  // The automatic "start" call must settle before a return or accept, so the two never race.
  const starting = useRef<Promise<unknown> | null>(null);
  const review = useMutation({
    mutationFn: async (action: string) => {
      await starting.current;
      return api.review({
        classId,
        assignmentId,
        studentUid: student,
        action,
        ...(comment.trim() ? { comment } : {}),
      });
    },
    onSuccess: async () => {
      setComment("");
      await client.invalidateQueries({ queryKey: ["classroom"] });
    },
  });
  const data = query.data;
  // Opening turned-in work marks review as started, so the student can no longer unsubmit it.
  useEffect(() => {
    if (
      data?.submission?.state === "turned_in" &&
      !data.submission.reviewStarted &&
      !starting.current
    ) {
      starting.current = api
        .review({ classId, assignmentId, studentUid: student, action: "start" })
        .catch(() => undefined);
    }
  }, [api, classId, assignmentId, student, data]);
  if (query.isError) return <Notice>{classroomMessage(query.error)}</Notice>;
  if (!data) return <Loading />;
  const state = data.submission?.state;
  const latest = data.versions[0];
  return (
    <section className="cls-panel" aria-labelledby="cls-review-title">
      <div className="cls-toolbar justify-between">
        <h2 id="cls-review-title">{data.student.displayName}</h2>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Yopish
        </Button>
      </div>
      {data.student.state !== "active" && (
        <Notice tone="warning">Bu o‘quvchi guruhda emas. Ishi yozuv sifatida saqlangan.</Notice>
      )}
      <StatusBadge status={workStatus(state, { teacher: true, late: data.submission?.late })} />
      {latest ? (
        <Work
          content={latest}
          language={data.assignment.language}
          title={`${latest.number}-urinish · ${formatDate(latest.createdAt)}${latest.late ? " · kechikkan" : ""}`}
        />
      ) : (
        <p className="cls-meta">Hali ish topshirilmagan.</p>
      )}
      {data.versions.length > 1 && (
        <details>
          <summary className="cursor-pointer text-sm font-medium">
            Oldingi urinishlar ({data.versions.length - 1})
          </summary>
          <div className="cls mt-3">
            {data.versions.slice(1).map((v) => (
              <Work
                key={v.number}
                content={v}
                language={data.assignment.language}
                title={`${v.number}-urinish · ${formatDate(v.createdAt)}`}
              />
            ))}
          </div>
        </details>
      )}
      <Thread comments={data.comments} />
      {(state === "turned_in" || state === "returned" || state === "accepted") && (
        <div className="cls-form">
          <div className="cls-field">
            <Label htmlFor="cls-review-comment">Izoh o‘quvchiga</Label>
            <Textarea
              id="cls-review-comment"
              rows={3}
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Nima yaxshi, nimani tuzatish kerak?"
            />
          </div>
          {review.isError && <Notice>{classroomMessage(review.error)}</Notice>}
          <div className="cls-toolbar">
            {state === "turned_in" && (
              <Button
                variant="outline"
                disabled={review.isPending || !comment.trim()}
                onClick={() => review.mutate("return")}
              >
                Qayta ishlashga qaytarish
              </Button>
            )}
            {(state === "turned_in" || state === "returned") && (
              <Button disabled={review.isPending} onClick={() => review.mutate("accept")}>
                Qabul qilish
              </Button>
            )}
            {state === "accepted" && (
              <Button
                variant="outline"
                disabled={review.isPending}
                onClick={() => review.mutate("reopen")}
              >
                Qayta ochish
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Work({
  content,
  language,
  title,
}: {
  content: Content;
  language: Assignment["language"];
  title: string;
}) {
  return (
    <div className="cls">
      <p className="text-sm font-semibold">{title}</p>
      {content.text && <p className="cls-instructions">{content.text}</p>}
      <CodeView value={content.code} label={`${languageLabel[language]} kodi`} />
      {language === "html" && <HtmlPreview html={content.code} />}
      {content.link && (
        <p className="cls-meta">
          Havola (ochishdan oldin tekshiring):{" "}
          <span className="font-mono break-all">{content.link}</span>
        </p>
      )}
    </div>
  );
}

function Thread({ comments }: { comments: SubmissionThread["comments"] }) {
  if (comments.length === 0) return null;
  return (
    <section aria-label="Izohlar">
      <h3 className="text-sm font-semibold mb-2">Izohlar</h3>
      <ol className="cls-thread">
        {comments.map((c) => (
          <li key={c.commentId} data-role={c.authorRole}>
            <b>
              {c.authorName} {c.authorRole === "teacher" ? "(ustoz)" : ""} ·{" "}
              {formatDate(c.createdAt)}
            </b>
            {c.body}
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---- Student -----------------------------------------------------------------------------------

function StudentLesson({ data }: { data: StudentDetail }) {
  const { assignment, progress } = data;
  return (
    <div className="cls-split">
      <LessonCard assignment={assignment} />
      <section className="cls-panel" aria-labelledby="cls-work-title">
        <div className="cls-toolbar justify-between">
          <h2 id="cls-work-title">Mening natijam</h2>
          <StatusBadge status={lessonStatus(progress, { missing: data.missing })} />
        </div>
        {progress?.state === "completed" ? (
          <Notice tone="success">Dars tugatildi. Ustoz buni guruhda ko‘radi.</Notice>
        ) : (
          <p className="cls-meta">
            Darsni O‘rganish bo‘limida bajaring. Tekshiruv savollarini to‘g‘ri yechganingizdan keyin
            holat shu yerda avtomatik yangilanadi.
          </p>
        )}
        <p className="cls-meta">
          Ustoz faqat shu darsning holatini ko‘radi. XP, ballar va boshqa darslaringiz ko‘rinmaydi.
        </p>
      </section>
    </div>
  );
}

type StudentDetail = Extract<AssignmentDetail, { role: "student" }>;

function StudentAssignment({
  api,
  classId,
  data,
}: {
  api: ClassroomApi;
  classId: string;
  data: StudentDetail;
}) {
  const client = useQueryClient();
  const { assignment, submission } = data;
  const id = assignment.assignmentId;
  const latest = data.versions[0];
  const code = assignment.language !== "text";
  const initial: Content = data.draft ?? {
    text: submission?.state === "returned" && latest ? latest.text : "",
    code: submission?.state === "returned" && latest ? latest.code : assignment.starterCode,
    link: submission?.state === "returned" && latest ? latest.link : "",
  };
  const [content, setContent] = useState<Content>(initial);
  const [savedAt, setSavedAt] = useState<number | null>(data.draft?.savedAt ?? null);
  const dirty = useRef(false);
  const refresh = () => client.invalidateQueries({ queryKey: ["classroom"] });
  const editable =
    assignment.state === "published" &&
    (!submission || submission.state === "draft" || submission.state === "returned");
  const pastDue =
    !assignment.allowLate && assignment.dueAt !== null && Date.now() > assignment.dueAt;
  const draft = useMutation({
    mutationFn: (value: Content) => api.saveDraft(classId, id, value),
    onSuccess: () => setSavedAt(Date.now()),
  });
  const turnIn = useMutation({
    mutationFn: () => api.turnIn(classId, id, content),
    onSuccess: async () => {
      dirty.current = false;
      await refresh();
    },
  });
  const unsubmit = useMutation({ mutationFn: () => api.unsubmit(classId, id), onSuccess: refresh });
  const [reply, setReply] = useState("");
  const comment = useMutation({
    mutationFn: () => api.comment({ classId, assignmentId: id, body: reply }),
    onSuccess: async () => {
      setReply("");
      await refresh();
    },
  });

  // Autosave the draft 1.5 s after typing stops.
  useEffect(() => {
    if (!dirty.current || !editable) return;
    const timer = window.setTimeout(() => draft.mutate(content), 1500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, editable]);
  const change = (patch: Partial<Content>) => {
    dirty.current = true;
    setContent((c) => ({ ...c, ...patch }));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    turnIn.mutate();
  };
  const status = workStatus(submission?.state, { late: submission?.late, missing: data.missing });

  return (
    <div className="cls-split">
      <div className="cls">
        <Instructions assignment={assignment} />
        <Thread comments={data.comments} />
        {submission && submission.version > 0 && (
          <form
            className="cls-form"
            onSubmit={(e) => {
              e.preventDefault();
              comment.mutate();
            }}
          >
            <div className="cls-field">
              <Label htmlFor="cls-reply">Ustozga izoh</Label>
              <Textarea
                id="cls-reply"
                rows={2}
                maxLength={2000}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
            </div>
            {comment.isError && <Notice>{classroomMessage(comment.error)}</Notice>}
            <div>
              <Button type="submit" variant="outline" disabled={!reply.trim() || comment.isPending}>
                Yuborish
              </Button>
            </div>
          </form>
        )}
      </div>
      <section className="cls-panel" aria-labelledby="cls-work-title">
        <div className="cls-toolbar justify-between">
          <h2 id="cls-work-title">Mening ishim</h2>
          <StatusBadge status={status} />
        </div>
        {submission?.state === "returned" && (
          <Notice tone="warning">
            Ustoz ishni qayta ishlashga qaytardi. Izohni o‘qing, tuzating va qayta topshiring
            (qolgan urinishlar:{" "}
            {Math.max(0, assignment.maxResubmissions - submission.resubmissions)}).
          </Notice>
        )}
        {submission?.state === "accepted" && (
          <Notice tone="success">Ishingiz qabul qilindi.</Notice>
        )}
        {assignment.state === "closed" && !editable && submission?.state !== "accepted" && (
          <Notice tone="warning">Ustoz bu topshiriq uchun qabulni yopgan.</Notice>
        )}
        {editable ? (
          <form className="cls-form" onSubmit={submit}>
            {code && (
              <div className="cls-field">
                <Label htmlFor="cls-answer-code">{languageLabel[assignment.language]} kodi</Label>
                <Textarea
                  id="cls-answer-code"
                  className="cls-editor"
                  rows={14}
                  spellCheck={false}
                  value={content.code}
                  onChange={(e) => change({ code: e.target.value })}
                  onKeyDown={(e) => {
                    // Tab inserts indentation; Escape then Tab leaves the editor (keyboard users).
                    if (
                      e.key === "Tab" &&
                      !e.shiftKey &&
                      !(e.currentTarget.dataset["escaped"] === "true")
                    ) {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const { selectionStart: s, selectionEnd: end } = el;
                      change({ code: content.code.slice(0, s) + "    " + content.code.slice(end) });
                      requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
                    }
                    e.currentTarget.dataset["escaped"] = String(e.key === "Escape");
                  }}
                  aria-describedby="cls-editor-help"
                />
                <small id="cls-editor-help">
                  Tab bo‘sh joy qo‘shadi. Muharrirdan chiqish uchun Esc, keyin Tab bosing.
                </small>
              </div>
            )}
            <div className="cls-field">
              <Label htmlFor="cls-answer-text">
                {code ? "Izoh yoki tushuntirish (ixtiyoriy)" : "Javobingiz"}
              </Label>
              <Textarea
                id="cls-answer-text"
                rows={code ? 3 : 10}
                value={content.text}
                onChange={(e) => change({ text: e.target.value })}
              />
            </div>
            <div className="cls-field">
              <Label htmlFor="cls-answer-link">Havola (ixtiyoriy)</Label>
              <Input
                id="cls-answer-link"
                type="url"
                inputMode="url"
                placeholder="https://…"
                value={content.link}
                onChange={(e) => change({ link: e.target.value.trim() })}
              />
            </div>
            {assignment.language === "html" && <HtmlPreview html={content.code} />}
            <p className="cls-meta" role="status">
              {draft.isPending
                ? "Qoralama saqlanmoqda…"
                : draft.isError
                  ? "Qoralamani saqlab bo‘lmadi"
                  : savedAt
                    ? `Qoralama saqlandi · ${formatDate(savedAt)}`
                    : "Yozganingiz avtomatik saqlanadi"}
            </p>
            {pastDue && (
              <Notice tone="warning">
                Muddat tugagan: bu topshiriq kechikkan ishni qabul qilmaydi.
              </Notice>
            )}
            {turnIn.isError && <Notice>{classroomMessage(turnIn.error)}</Notice>}
            <div className="cls-toolbar">
              <Button type="submit" disabled={turnIn.isPending || pastDue}>
                {turnIn.isPending
                  ? "Topshirilmoqda…"
                  : submission?.state === "returned"
                    ? "Qayta topshirish"
                    : "Topshirish"}
              </Button>
            </div>
          </form>
        ) : latest ? (
          <>
            <Work
              content={latest}
              language={assignment.language}
              title={`${latest.number}-urinish · ${formatDate(latest.createdAt)}`}
            />
            {submission?.state === "turned_in" && !submission.reviewStarted && (
              <div>
                <Button
                  variant="outline"
                  disabled={unsubmit.isPending}
                  onClick={() => unsubmit.mutate()}
                >
                  Qaytarib olish
                </Button>
                {unsubmit.isError && <Notice>{classroomMessage(unsubmit.error)}</Notice>}
              </div>
            )}
          </>
        ) : (
          <Empty title="Ish topshirilmagan" />
        )}
      </section>
    </div>
  );
}
