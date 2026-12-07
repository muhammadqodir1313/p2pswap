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
  type Language,
} from "./api";
import { Notice } from "./ClassroomUI";

const languages = Object.keys(languageLabel) as Language[];

/** Value for <input type="datetime-local">, in the browser's own time zone. */
function localInput(ms: number | null) {
  if (ms === null) return "";
  const date = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}

export function AssignmentForm({
  api,
  classId,
  existing,
  onDone,
}: {
  api: ClassroomApi;
  classId: string;
  existing?: Assignment;
  onDone: (assignmentId: string) => void;
}) {
  const client = useQueryClient();
  const locked = !!existing && existing.state !== "draft";
  const [form, setForm] = useState({
    title: existing?.title ?? "",
    instructions: existing?.instructions ?? "",
    language: (existing?.language ?? "python") as Language,
    starterCode: existing?.starterCode ?? "",
    due: localInput(existing?.dueAt ?? null),
    allowLate: existing?.allowLate ?? true,
    maxResubmissions: String(existing?.maxResubmissions ?? 3),
  });
  const save = useMutation({
    mutationFn: () =>
      api.saveAssignment({
        classId,
        ...(existing ? { assignmentId: existing.assignmentId } : {}),
        title: form.title,
        instructions: form.instructions,
        language: form.language,
        starterCode: form.starterCode,
        dueAt: form.due ? new Date(form.due).getTime() : null,
        allowLate: form.allowLate,
        maxResubmissions: Number(form.maxResubmissions),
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
      <h2 id="cls-task-form">{existing ? "Topshiriqni tahrirlash" : "Yangi amaliy topshiriq"}</h2>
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
      <Notice tone="info">
        Kod avtomatik baholanmaydi: o‘quvchi ishini siz o‘zingiz tekshirasiz.
      </Notice>
      {save.isError && <Notice>{classroomMessage(save.error)}</Notice>}
      <div className="cls-toolbar">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saqlanmoqda…" : existing ? "Saqlash" : "Qoralama sifatida saqlash"}
        </Button>
      </div>
    </form>
  );
}
