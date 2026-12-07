import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Plus, ShieldAlert, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeading } from "@/components/workspace/PageHeading";
import { classroomMessage, useClassroomApi, type ClassroomApi, type GroupCard } from "./api";
import { Empty, Loading, Notice } from "./ClassroomUI";
import { NotificationBell } from "./Extras";
import { EraseMine } from "./Safety";
import { useAuth } from "@/lib/auth";
import { TeacherRequestCard } from "./Teachers";

const levels = [
  ["beginner", "Boshlang‘ich"],
  ["intermediate", "O‘rta"],
  ["advanced", "Yuqori"],
  ["university", "Universitet"],
] as const;

export function GroupsHome() {
  const api = useClassroomApi();
  const { isAdmin } = useAuth();
  const [creating, setCreating] = useState(false);
  const query = useQuery({
    queryKey: ["classroom", api?.key, "mine"],
    enabled: !!api,
    retry: false,
    queryFn: () => api!.listMine(),
  });
  if (!api) return <Notice>Guruhlar bu muhitda yoqilmagan.</Notice>;
  const data = query.data;
  const teaching = data?.groups.filter((g) => g.role !== "student") ?? [];
  const studying = data?.groups.filter((g) => g.role === "student") ?? [];

  return (
    <div className="cls">
      <PageHeading
        eyebrow="O‘quv markazlari va amaliy darslar uchun"
        title="Guruhlar"
        description="Ustoz guruh ochadi, o‘quvchilar guruh kodi bilan qo‘shiladi, topshiriqlar shu yerda beriladi va tekshiriladi."
        action={
          <div className="cls-toolbar">
            <NotificationBell api={api} />
            {isAdmin && (
              <Button asChild variant="ghost">
                <Link to="/groups/admin">
                  <ShieldAlert aria-hidden="true" /> Shikoyatlar
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/groups/join">
                <KeyRound aria-hidden="true" /> Guruhga qo‘shilish
              </Link>
            </Button>
            {data?.canTeach && (
              <Button onClick={() => setCreating((open) => !open)} aria-expanded={creating}>
                <Plus aria-hidden="true" /> Yangi guruh
              </Button>
            )}
          </div>
        }
      />
      {creating && <CreateGroup api={api} onClose={() => setCreating(false)} />}
      {data && !data.canTeach && <TeacherRequestCard api={api} status={data.teacherStatus} />}
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !data ? (
        <Loading />
      ) : data.groups.length === 0 ? (
        <Empty
          title="Hali hech qanday guruhingiz yo‘q"
          action={
            <Button asChild>
              <Link to="/groups/join">Guruh kodini kiritish</Link>
            </Button>
          }
        >
          Ustozingiz bergan 8 belgili kod bilan guruhga qo‘shiling.
          {data.canTeach ? " Yoki o‘zingiz yangi guruh oching." : ""}
        </Empty>
      ) : (
        <>
          {teaching.length > 0 && (
            <GroupSection title="Men dars beradigan guruhlar" groups={teaching} />
          )}
          {studying.length > 0 && (
            <GroupSection title="Men o‘qiydigan guruhlar" groups={studying} />
          )}
        </>
      )}
      {data && <EraseMine api={api} />}
    </div>
  );
}

function GroupSection({ title, groups }: { title: string; groups: GroupCard[] }) {
  return (
    <section aria-label={title} className="cls">
      <h2 className="cls-section-title">{title}</h2>
      <div className="cls-grid">
        {groups.map((group) => (
          <Link
            key={group.classId}
            className="cls-card"
            to="/groups/$classId"
            params={{ classId: group.classId }}
          >
            <h3>{group.title}</h3>
            <div className="cls-meta">
              {group.subject && <span>{group.subject}</span>}
              <span>Ustoz: {group.teacherName}</span>
            </div>
            <div className="cls-meta">
              {group.counts ? (
                <span>
                  <Users aria-hidden="true" size={14} className="inline" /> {group.counts.students}{" "}
                  o‘quvchi
                  {group.counts.pending > 0 && ` · ${group.counts.pending} ta kutmoqda`}
                </span>
              ) : group.membership === "pending" ? (
                <span className="cls-status" data-tone="warning">
                  Ustoz tasdiqlashini kutmoqda
                </span>
              ) : null}
              {group.state === "archived" && <span className="cls-status">Arxivlangan</span>}
              {group.state === "frozen" && (
                <span className="cls-status" data-tone="warning">
                  To‘xtatilgan
                </span>
              )}
              {group.state === "deleting" && (
                <span className="cls-status" data-tone="danger">
                  O‘chirilmoqda
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CreateGroup({ api, onClose }: { api: ClassroomApi; onClose: () => void }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [requestId] = useState(() => crypto.randomUUID());
  const [form, setForm] = useState({
    title: "",
    subject: "",
    level: "beginner",
    description: "",
    joinPolicy: "approval",
    birthYear: "",
  });
  const create = useMutation({
    mutationFn: () =>
      api.create({
        requestId,
        title: form.title,
        subject: form.subject,
        level: form.level,
        description: form.description,
        joinPolicy: form.joinPolicy,
        ...(form.birthYear ? { birthYear: Number(form.birthYear) } : {}),
      }),
    onSuccess: async ({ classId }) => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      navigate({ to: "/groups/$classId", params: { classId }, search: { tab: "settings" } });
    },
  });
  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    create.mutate();
  };
  const reason = (create.error as { details?: { reason?: string } } | null)?.details?.reason;
  return (
    <form className="cls-panel cls-form" onSubmit={submit} aria-labelledby="cls-create-title">
      <h2 id="cls-create-title">Yangi guruh</h2>
      <div className="cls-form-row">
        <div className="cls-field">
          <Label htmlFor="cls-title">Guruh nomi</Label>
          <Input
            id="cls-title"
            required
            minLength={3}
            maxLength={80}
            value={form.title}
            onChange={(e) => set("title")(e.target.value)}
            placeholder="Masalan: Python 1-guruh (DEMO)"
          />
        </div>
        <div className="cls-field">
          <Label htmlFor="cls-subject">Fan</Label>
          <Input
            id="cls-subject"
            maxLength={60}
            value={form.subject}
            onChange={(e) => set("subject")(e.target.value)}
            placeholder="Python, Web dasturlash…"
          />
        </div>
        <div className="cls-field">
          <Label htmlFor="cls-level">Daraja</Label>
          <select
            id="cls-level"
            className="cls-select"
            value={form.level}
            onChange={(e) => set("level")(e.target.value)}
          >
            {levels.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="cls-field">
        <Label htmlFor="cls-description">Tavsif (ixtiyoriy)</Label>
        <Textarea
          id="cls-description"
          maxLength={500}
          value={form.description}
          onChange={(e) => set("description")(e.target.value)}
        />
      </div>
      <fieldset className="cls-field">
        <legend className="text-sm font-medium">O‘quvchilar qanday qo‘shiladi?</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="cls-policy"
            checked={form.joinPolicy === "approval"}
            onChange={() => set("joinPolicy")("approval")}
          />
          Men tasdiqlayman (tavsiya etiladi)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="cls-policy"
            checked={form.joinPolicy === "open"}
            onChange={() => set("joinPolicy")("open")}
          />
          Kod bilan darhol qo‘shiladi
        </label>
      </fieldset>
      {(reason === "birthYear" || form.birthYear) && (
        <div className="cls-field">
          <Label htmlFor="cls-teacher-year">Tug‘ilgan yilingiz</Label>
          <Input
            id="cls-teacher-year"
            inputMode="numeric"
            value={form.birthYear}
            onChange={(e) => set("birthYear")(e.target.value.replace(/\D/g, "").slice(0, 4))}
          />
          <small>
            Ustozlar 18 yoshdan katta bo‘lishi kerak. Yil faqat tekshiruv uchun saqlanadi.
          </small>
        </div>
      )}
      {create.isError && <Notice>{classroomMessage(create.error)}</Notice>}
      <div className="cls-toolbar">
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Yaratilmoqda…" : "Guruhni yaratish"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Bekor qilish
        </Button>
      </div>
    </form>
  );
}
