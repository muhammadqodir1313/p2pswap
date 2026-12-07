import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  classroomMessage,
  languageLabel,
  type Assignment,
  type ClassroomApi,
  type FileSummary,
  type Grading,
  type Language,
  type Template,
} from "./api";
import { Notice } from "./ClassroomUI";
import { AttachmentPicker } from "./Files";
import { assignableCourses } from "./lessons";
import { localInput } from "./tabs";

const languages = Object.keys(languageLabel) as Language[];

type RubricRow = { label: string; maxPoints: string };

export function AssignmentForm({
  api,
  classId,
  existing,
  template,
  students = [],
  onDone,
}: {
  api: ClassroomApi;
  classId: string;
  existing?: Assignment;
  /** Pre-fills a new task from one of the teacher's saved templates. */
  template?: Template | undefined;
  /** Active students, for "only selected students". */
  students?: { uid: string; displayName: string }[];
  onDone: (assignmentId: string) => void;
}) {
  const client = useQueryClient();
  const locked = !!existing && existing.state !== "draft" && existing.state !== "scheduled";
  const firstCourse = assignableCourses[0];
  const source = existing ?? template;
  const templateLesson = template?.learning
    ? assignableCourses.find((item) => item.releaseId === template.learning?.releaseId)
    : undefined;
  const sourceGrading: Grading = source?.grading ?? { mode: "none" };
  const [form, setForm] = useState({
    kind: source?.kind ?? "practical_task",
    releaseId:
      existing?.learning?.releaseId ?? templateLesson?.releaseId ?? firstCourse?.releaseId ?? "",
    lessonId:
      existing?.learning?.lessonId ??
      (templateLesson ? template?.learning?.lessonId : undefined) ??
      firstCourse?.lessons[0]?.lessonId ??
      "",
    title: source?.title ?? "",
    instructions: source?.instructions ?? "",
    language: (source?.language ?? "python") as Language,
    starterCode: source?.starterCode ?? "",
    due: localInput(existing?.dueAt ?? null),
    allowLate: source?.allowLate ?? true,
    maxResubmissions: String(source?.maxResubmissions ?? 3),
    gradingMode: sourceGrading.mode,
    maxPoints: String(sourceGrading.mode === "points" ? sourceGrading.maxPoints : 10),
    audienceMode: existing?.audience.mode ?? "all",
    audienceUids: existing?.audience.mode === "selected" ? existing.audience.uids : [],
  });
  const [files, setFiles] = useState<FileSummary[]>(existing?.files ?? []);
  const [rubric, setRubric] = useState<RubricRow[]>(
    sourceGrading.mode === "points"
      ? sourceGrading.rubric.map((item) => ({
          label: item.label,
          maxPoints: String(item.maxPoints),
        }))
      : [],
  );
  const gradingPayload = () =>
    form.gradingMode === "points"
      ? {
          mode: "points",
          ...(rubric.length
            ? {
                rubric: rubric.map((row) => ({
                  label: row.label.trim(),
                  maxPoints: Number(row.maxPoints),
                })),
              }
            : { maxPoints: Number(form.maxPoints) }),
        }
      : { mode: form.gradingMode };
  const rubricTotal = rubric.reduce((sum, row) => sum + (Number(row.maxPoints) || 0), 0);
  const lessonKind = form.kind === "learning_lesson";
  const course = assignableCourses.find((item) => item.releaseId === form.releaseId);
  const lesson = course?.lessons.find((item) => item.lessonId === form.lessonId);
  const save = useMutation({
    mutationFn: () =>
      api.saveAssignment({
        classId,
        ...(existing ? { assignmentId: existing.assignmentId } : {}),
        kind: form.kind,
        title: form.title,
        instructions: form.instructions,
        files: files.map((file) => file.fileId),
        dueAt: form.due ? new Date(form.due).getTime() : null,
        audience:
          form.audienceMode === "selected"
            ? { mode: "selected", uids: form.audienceUids }
            : { mode: "all" },
        ...(lessonKind
          ? {
              learning: {
                releaseId: form.releaseId,
                lessonId: form.lessonId,
                lessonRevision: lesson?.lessonRevision ?? "",
              },
            }
          : {
              language: form.language,
              starterCode: form.starterCode,
              allowLate: form.allowLate,
              maxResubmissions: Number(form.maxResubmissions),
              grading: gradingPayload(),
            }),
      }),
    onSuccess: async ({ assignmentId }) => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      onDone(assignmentId);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <form className="cls-panel cls-form" onSubmit={submit} aria-labelledby="cls-task-form">
      <h2 id="cls-task-form">{existing ? "Topshiriqni tahrirlash" : "Yangi topshiriq"}</h2>
      {!existing && (
        <fieldset className="cls-field">
          <legend className="text-sm font-medium">Topshiriq turi</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="cls-task-kind"
              checked={!lessonKind}
              onChange={() => setForm({ ...form, kind: "practical_task" })}
            />
            Amaliy topshiriq: o‘quvchi javob yoki kod yuboradi, siz tekshirasiz
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="cls-task-kind"
              checked={lessonKind}
              disabled={assignableCourses.length === 0}
              onChange={() =>
                setForm({
                  ...form,
                  kind: "learning_lesson",
                  title: form.title || lesson?.title || "",
                })
              }
            />
            O‘rganish darsi: o‘quvchi darsni bajaradi, natijasini shu yerda ko‘rasiz
          </label>
        </fieldset>
      )}
      {lessonKind && (
        <div className="cls-form-row">
          <div className="cls-field">
            <Label htmlFor="cls-task-course">Kurs</Label>
            <select
              id="cls-task-course"
              className="cls-select"
              disabled={locked}
              value={form.releaseId}
              onChange={(e) => {
                const next = assignableCourses.find((item) => item.releaseId === e.target.value);
                const first = next?.lessons[0];
                setForm({
                  ...form,
                  releaseId: e.target.value,
                  lessonId: first?.lessonId ?? "",
                  title: first?.title ?? form.title,
                });
              }}
            >
              {assignableCourses.map((item) => (
                <option key={item.releaseId} value={item.releaseId}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>
          <div className="cls-field">
            <Label htmlFor="cls-task-lesson">Dars</Label>
            <select
              id="cls-task-lesson"
              className="cls-select"
              disabled={locked}
              value={form.lessonId}
              onChange={(e) => {
                const next = course?.lessons.find((item) => item.lessonId === e.target.value);
                setForm({ ...form, lessonId: e.target.value, title: next?.title ?? form.title });
              }}
            >
              {course?.lessons.map((item, index) => (
                <option key={item.lessonId} value={item.lessonId}>
                  {index + 1}. {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div className="cls-field">
        <Label htmlFor="cls-task-title">Nomi</Label>
        <Input
          id="cls-task-title"
          required
          minLength={3}
          maxLength={120}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>
      <div className="cls-field">
        <Label htmlFor="cls-task-text">Ko‘rsatma</Label>
        <Textarea
          id="cls-task-text"
          rows={6}
          maxLength={8000}
          value={form.instructions}
          onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          placeholder="O‘quvchi nima qilishi kerakligini qadam-baqadam yozing."
        />
      </div>
      <AttachmentPicker classId={classId} purpose="assignment" files={files} onChange={setFiles} />
      {lessonKind ? (
        <div className="cls-field">
          <Label htmlFor="cls-task-due">Muddat (ixtiyoriy)</Label>
          <Input
            id="cls-task-due"
            type="datetime-local"
            value={form.due}
            onChange={(e) => setForm({ ...form, due: e.target.value })}
          />
        </div>
      ) : (
        <>
          <div className="cls-form-row">
            <div className="cls-field">
              <Label htmlFor="cls-task-lang">Javob turi</Label>
              <select
                id="cls-task-lang"
                className="cls-select"
                disabled={locked}
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value as Language })}
              >
                {languages.map((value) => (
                  <option key={value} value={value}>
                    {value === "text" ? "Matnli javob" : `${languageLabel[value]} kodi`}
                  </option>
                ))}
              </select>
            </div>
            <div className="cls-field">
              <Label htmlFor="cls-task-due">Muddat (ixtiyoriy)</Label>
              <Input
                id="cls-task-due"
                type="datetime-local"
                value={form.due}
                onChange={(e) => setForm({ ...form, due: e.target.value })}
              />
            </div>
            <div className="cls-field">
              <Label htmlFor="cls-task-resubmit">Qayta topshirishlar</Label>
              <Input
                id="cls-task-resubmit"
                type="number"
                min={0}
                max={10}
                value={form.maxResubmissions}
                onChange={(e) => setForm({ ...form, maxResubmissions: e.target.value })}
              />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.allowLate}
              onChange={(e) => setForm({ ...form, allowLate: e.target.checked })}
            />
            Muddatdan keyin ham qabul qilinsin (kechikkan deb belgilanadi)
          </label>
          {form.language !== "text" && (
            <div className="cls-field">
              <Label htmlFor="cls-task-starter">Boshlang‘ich kod (ixtiyoriy)</Label>
              <Textarea
                id="cls-task-starter"
                className="cls-editor"
                rows={6}
                spellCheck={false}
                disabled={locked}
                value={form.starterCode}
                onChange={(e) => setForm({ ...form, starterCode: e.target.value })}
              />
              {locked && (
                <small>E’lon qilingandan keyin javob turi va boshlang‘ich kod o‘zgarmaydi.</small>
              )}
            </div>
          )}
          <fieldset className="cls-field" disabled={locked}>
            <legend className="text-sm font-medium">Baholash</legend>
            {(
              [
                ["none", "Bahosiz: faqat qabul qilish yoki qaytarish"],
                ["done", "Bajarildi / bajarilmadi"],
                ["points", "Ball bilan (ixtiyoriy mezonlar)"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="cls-task-grading"
                  checked={form.gradingMode === value}
                  onChange={() => setForm({ ...form, gradingMode: value })}
                />
                {label}
              </label>
            ))}
            {form.gradingMode === "points" && (
              <div className="cls-rubric">
                {rubric.length === 0 ? (
                  <div className="cls-field">
                    <Label htmlFor="cls-task-points">Eng yuqori ball</Label>
                    <Input
                      id="cls-task-points"
                      type="number"
                      min={1}
                      max={1000}
                      value={form.maxPoints}
                      onChange={(e) => setForm({ ...form, maxPoints: e.target.value })}
                    />
                  </div>
                ) : (
                  <ol className="cls-rubric-list" aria-label="Baholash mezonlari">
                    {rubric.map((row, index) => (
                      <li key={index}>
                        <Input
                          aria-label={`${index + 1}-mezon nomi`}
                          maxLength={80}
                          required
                          value={row.label}
                          onChange={(e) =>
                            setRubric(
                              rubric.map((item, i) =>
                                i === index ? { ...item, label: e.target.value } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          aria-label={`${index + 1}-mezon bali`}
                          type="number"
                          min={1}
                          max={1000}
                          value={row.maxPoints}
                          onChange={(e) =>
                            setRubric(
                              rubric.map((item, i) =>
                                i === index ? { ...item, maxPoints: e.target.value } : item,
                              ),
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setRubric(rubric.filter((_, i) => i !== index))}
                        >
                          O‘chirish
                        </Button>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="cls-toolbar">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rubric.length >= 12}
                    onClick={() => setRubric([...rubric, { label: "", maxPoints: "5" }])}
                  >
                    Mezon qo‘shish
                  </Button>
                  {rubric.length > 0 && (
                    <small className="cls-meta">Jami: {rubricTotal} ball</small>
                  )}
                </div>
              </div>
            )}
            {locked && <small>E’lon qilingandan keyin baholash usuli o‘zgarmaydi.</small>}
          </fieldset>
        </>
      )}
      {students.length > 0 && (
        <fieldset className="cls-field">
          <legend className="text-sm font-medium">Kimga beriladi</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="cls-task-audience"
              checked={form.audienceMode === "all"}
              onChange={() => setForm({ ...form, audienceMode: "all" })}
            />
            Butun guruhga
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="cls-task-audience"
              checked={form.audienceMode === "selected"}
              onChange={() => setForm({ ...form, audienceMode: "selected" })}
            />
            Faqat tanlangan o‘quvchilarga
          </label>
          {form.audienceMode === "selected" && (
            <div className="cls-audience" role="group" aria-label="O‘quvchilarni tanlash">
              {students.map((student) => (
                <label key={student.uid} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.audienceUids.includes(student.uid)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        audienceUids: e.target.checked
                          ? [...form.audienceUids, student.uid]
                          : form.audienceUids.filter((uid) => uid !== student.uid),
                      })
                    }
                  />
                  {student.displayName}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}
      <Notice tone="info">
        {lessonKind
          ? "Natija o‘quvchining O‘rganish bo‘limidagi tasdiqlangan javoblaridan olinadi. Siz faqat shu dars holatini ko‘rasiz: XP, ball va boshqa darslar ko‘rinmaydi."
          : "Kod avtomatik baholanmaydi: o‘quvchi ishini siz o‘zingiz tekshirasiz."}
      </Notice>
      {save.isError && <Notice>{classroomMessage(save.error)}</Notice>}
      <div className="cls-toolbar">
        <Button type="submit" disabled={save.isPending || (lessonKind && !lesson)}>
          {save.isPending ? "Saqlanmoqda…" : existing ? "Saqlash" : "Qoralama sifatida saqlash"}
        </Button>
      </div>
    </form>
  );
}
