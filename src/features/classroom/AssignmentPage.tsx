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
  type Grade,
  type Grading,
  type SubmissionThread,
} from "./api";
import { SimilarityHints } from "./Similarity";
import { AssignmentForm } from "./AssignmentForm";
import { localInput } from "./tabs";
import { CodeView, Empty, HtmlPreview, Loading, Notice, StatusBadge } from "./ClassroomUI";
import { lessonStatus, workStatus } from "./status";
import { lessonTitle } from "./lessons";
import { AttachmentList, AttachmentPicker } from "./Files";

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
        <StudentLesson api={api} data={data} />
      ) : (
        <StudentAssignment api={api} classId={classId} data={data} />
      )}
    </div>
  );
}

/** The pinned Learning lesson, opened in the Crafted Journey. */
function LessonCard({ assignment, canOpen = true }: { assignment: Assignment; canOpen?: boolean }) {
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
      {canOpen ? (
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
      ) : (
        <Notice tone="info">
          O‘rganish darsi hali ochilmagan. Bu darsni bajarish uchun moderator sizga O‘rganish
          bo‘limiga ruxsat berishi kerak.
        </Notice>
      )}
      <p className="cls-meta">
        {ref.formative
          ? "Holat darsdagi tasdiqlangan savollardan olinadi. Python kodi baholanmaydi: bu natija faqat formativ."
          : "Holat darsdagi tasdiqlangan javoblardan olinadi."}
      </p>
    </section>
  );
}

function Instructions({ classId, assignment }: { classId: string; assignment: Assignment }) {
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
      <AttachmentList classId={classId} files={assignment.files} label="Topshiriq fayllari" />
      <p className="cls-meta">
        {assignment.allowLate
          ? "Muddatdan keyin ham qabul qilinadi"
          : "Muddatdan keyin qabul qilinmaydi"}
        {" · "}
        Qayta topshirish: {assignment.maxResubmissions} marta
        {" · "}
        {gradingLabel(assignment.grading)}
      </p>
      {assignment.grading.mode === "points" && assignment.grading.rubric.length > 0 && (
        <ul className="cls-rubric-view" aria-label="Baholash mezonlari">
          {assignment.grading.rubric.map((item) => (
            <li key={item.id}>
              <span>{item.label}</span>
              <span className="cls-meta">{item.maxPoints} ball</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function gradingLabel(grading: Grading) {
  if (grading.mode === "points") return `Baholash: ${grading.maxPoints} ball`;
  if (grading.mode === "done") return "Baholash: bajarildi / bajarilmadi";
  return "Bahosiz";
}

/** A grade as the student and teacher see it: total and, with a rubric, each criterion. */
function GradeView({ grading, grade }: { grading: Grading; grade: Grade }) {
  if (grading.mode !== "points" || !grade || grade.points === null) return null;
  return (
    <div className="cls-grade" aria-label="Baho">
      <p>
        Baho: <strong>{grade.points}</strong> / {grading.maxPoints} ball
      </p>
      {grading.rubric.length > 0 && grade.rubricScores && (
        <ul className="cls-rubric-view">
          {grading.rubric.map((item) => (
            <li key={item.id}>
              <span>{item.label}</span>
              <span>
                {grade.rubricScores?.[item.id] ?? 0} / {item.maxPoints}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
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
  const [scheduleAt, setScheduleAt] = useState(localInput(Date.now() + 86_400_000));
  const [target, setTarget] = useState("");
  const { assignment } = data;
  const setState = useMutation({
    mutationFn: ({ state, publishAt }: { state: string; publishAt?: number }) =>
      api.setAssignmentState(classId, assignment.assignmentId, state, publishAt),
    onSuccess: async (_, { state }) => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      if (state === "deleted") navigate({ to: "/groups/$classId", params: { classId } });
    },
  });
  const group = useQuery({
    queryKey: ["classroom", api.key, "group", classId],
    retry: false,
    queryFn: () => api.get(classId),
  });
  const mine = useQuery({
    queryKey: ["classroom", api.key, "mine"],
    retry: false,
    queryFn: () => api.listMine(),
  });
  const activeStudents =
    group.data && group.data.role !== "student"
      ? group.data.members.filter((m) => m.role === "student" && m.state === "active")
      : [];
  const otherGroups =
    mine.data?.groups.filter(
      (g) => g.role !== "student" && g.state === "active" && g.classId !== classId,
    ) ?? [];
  const copy = useMutation({
    mutationFn: () => api.copyAssignment(classId, assignment.assignmentId, target),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  const template = useMutation({
    mutationFn: () => api.saveTemplate(classId, assignment.assignmentId),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom", api.key, "templates"] }),
  });
  const extraError = copy.error ?? template.error;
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
            <Button
              disabled={setState.isPending}
              onClick={() => setState.mutate({ state: "published" })}
            >
              E’lon qilish
            </Button>
            <label htmlFor="cls-schedule" className="sr-only">
              E’lon vaqti
            </label>
            <Input
              id="cls-schedule"
              type="datetime-local"
              className="w-fit"
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
            />
            <Button
              variant="outline"
              disabled={setState.isPending || !scheduleAt}
              onClick={() =>
                setState.mutate({ state: "scheduled", publishAt: new Date(scheduleAt).getTime() })
              }
            >
              Rejalashtirish
            </Button>
          </>
        )}
        {assignment.state === "scheduled" && (
          <>
            <span className="cls-status" data-tone="info">
              Rejalashtirilgan: {formatDate(assignment.publishAt)} da o‘quvchilarga ochiladi
            </span>
            <Button
              disabled={setState.isPending}
              onClick={() => setState.mutate({ state: "published" })}
            >
              Hozir e’lon qilish
            </Button>
            <Button
              variant="outline"
              disabled={setState.isPending}
              onClick={() => setState.mutate({ state: "draft" })}
            >
              Qoralamaga qaytarish
            </Button>
          </>
        )}
        {assignment.state === "published" && (
          <Button
            variant="outline"
            disabled={setState.isPending}
            onClick={() => {
              if (window.confirm("Topshiriq yopilsinmi? Yangi ishlar qabul qilinmaydi."))
                setState.mutate({ state: "closed" });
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
              onClick={() => setState.mutate({ state: "published" })}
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
              setState.mutate({ state: "deleted" });
          }}
        >
          O‘chirish
        </Button>
      </div>
      {setState.isError && <Notice>{classroomMessage(setState.error)}</Notice>}
      <details className="cls-more">
        <summary>Nusxalash va shablon</summary>
        <div className="cls-toolbar">
          <Button
            variant="outline"
            size="sm"
            disabled={template.isPending}
            onClick={() => template.mutate()}
          >
            Shablon sifatida saqlash
          </Button>
          {otherGroups.length > 0 && (
            <>
              <label htmlFor="cls-copy-target" className="sr-only">
                Qaysi guruhga nusxalash
              </label>
              <select
                id="cls-copy-target"
                className="cls-select"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="">Boshqa guruhni tanlang</option>
                {otherGroups.map((g) => (
                  <option key={g.classId} value={g.classId}>
                    {g.title}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="sm"
                disabled={!target || copy.isPending}
                onClick={() => copy.mutate()}
              >
                Qoralama sifatida nusxalash
              </Button>
            </>
          )}
          <span role="status" className="cls-meta">
            {template.isSuccess
              ? "Shablon saqlandi: “Yangi topshiriq” ochilganda tanlash mumkin."
              : copy.isSuccess
                ? "Nusxa o‘sha guruhda qoralama sifatida yaratildi (muddatsiz)."
                : ""}
          </span>
        </div>
        {extraError && <Notice>{classroomMessage(extraError)}</Notice>}
      </details>
      {assignment.audience.mode === "selected" && (
        <Notice tone="info">
          Bu topshiriq faqat {assignment.audience.uids.length} ta tanlangan o‘quvchiga berilgan.
        </Notice>
      )}
      {editing ? (
        <AssignmentForm
          api={api}
          classId={classId}
          existing={assignment}
          students={activeStudents}
          onDone={() => setEditing(false)}
        />
      ) : (
        <Instructions classId={classId} assignment={assignment} />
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
      {!lesson && (
        <SimilarityHints api={api} classId={classId} assignmentId={assignment.assignmentId} />
      )}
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
  const [points, setPoints] = useState<Record<string, string>>({});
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
        ...((action === "accept" || action === "grade") && gradeInput ? { grade: gradeInput } : {}),
      });
    },
    onSuccess: async () => {
      setComment("");
      setPoints({});
      await client.invalidateQueries({ queryKey: ["classroom"] });
    },
  });
  const data = query.data;
  const grading: Grading = data?.assignment.grading ?? { mode: "none" };
  const current = data?.submission?.grade ?? null;
  const fieldValue = (field: string) =>
    points[field] ??
    (field === "total"
      ? current?.points !== null && current?.points !== undefined
        ? String(current.points)
        : ""
      : current?.rubricScores?.[field] !== undefined
        ? String(current.rubricScores[field])
        : "");
  const gradeInput =
    grading.mode !== "points"
      ? null
      : grading.rubric.length
        ? {
            rubricScores: Object.fromEntries(
              grading.rubric.map((item) => [item.id, Number(fieldValue(item.id))]),
            ),
          }
        : { points: Number(fieldValue("total")) };
  const gradeReady =
    grading.mode !== "points" ||
    (grading.rubric.length
      ? grading.rubric.every((item) => fieldValue(item.id) !== "")
      : fieldValue("total") !== "");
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
          classId={classId}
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
                classId={classId}
                content={v}
                language={data.assignment.language}
                title={`${v.number}-urinish · ${formatDate(v.createdAt)}`}
              />
            ))}
          </div>
        </details>
      )}
      <Thread comments={data.comments} />
      {state === "accepted" && <GradeView grading={grading} grade={current} />}
      {(state === "turned_in" || state === "returned" || state === "accepted") && (
        <div className="cls-form">
          {grading.mode === "points" && (
            <fieldset className="cls-field">
              <legend className="text-sm font-medium">
                Baho ({grading.maxPoints} ball){state === "accepted" ? ": o‘zgartirish" : ""}
              </legend>
              {grading.rubric.length ? (
                <ul className="cls-rubric-view">
                  {grading.rubric.map((item) => (
                    <li key={item.id}>
                      <label htmlFor={`cls-grade-${item.id}`}>{item.label}</label>
                      <span className="inline-flex items-center gap-2">
                        <Input
                          id={`cls-grade-${item.id}`}
                          type="number"
                          min={0}
                          max={item.maxPoints}
                          className="w-24"
                          value={fieldValue(item.id)}
                          onChange={(e) => setPoints({ ...points, [item.id]: e.target.value })}
                        />
                        / {item.maxPoints}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Input
                    id="cls-grade-total"
                    aria-label="Ball"
                    type="number"
                    min={0}
                    max={grading.maxPoints}
                    className="w-24"
                    value={fieldValue("total")}
                    onChange={(e) => setPoints({ ...points, total: e.target.value })}
                  />
                  / {grading.maxPoints}
                </span>
              )}
              <small>Baho faqat shu guruhda ko‘rinadi: XP, PeerPoints va profilga o‘tmaydi.</small>
            </fieldset>
          )}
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
              <Button
                disabled={review.isPending || !gradeReady}
                onClick={() => review.mutate("accept")}
              >
                {grading.mode === "points" ? "Baholab qabul qilish" : "Qabul qilish"}
              </Button>
            )}
            {state === "accepted" && grading.mode === "points" && (
              <Button
                disabled={review.isPending || !gradeReady}
                onClick={() => review.mutate("grade")}
              >
                Bahoni saqlash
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
  classId,
  content,
  language,
  title,
}: {
  classId: string;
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
      <AttachmentList classId={classId} files={content.files} />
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

function StudentLesson({ api, data }: { api: ClassroomApi; data: StudentDetail }) {
  const { assignment, progress } = data;
  // CLAIMS_PLAN.md option 3: Classroom works without Learning access; the lesson itself needs it.
  const access = useQuery({
    queryKey: ["classroom", api.key, "learning-access-mine"],
    retry: false,
    queryFn: () => api.hasLearningAccess(),
  });
  return (
    <div className="cls-split">
      <LessonCard assignment={assignment} canOpen={access.data !== false} />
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
    files: submission?.state === "returned" && latest ? latest.files : [],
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
        <Instructions classId={classId} assignment={assignment} />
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
          <Notice tone="success">
            {assignment.grading.mode === "done"
              ? "Ishingiz qabul qilindi: bajarildi."
              : "Ishingiz qabul qilindi."}
          </Notice>
        )}
        {submission?.state === "accepted" && (
          <GradeView grading={assignment.grading} grade={submission.grade} />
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
            <AttachmentPicker
              classId={classId}
              purpose="submission"
              assignmentId={id}
              files={content.files}
              onChange={(files) => change({ files })}
            />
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
              classId={classId}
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
