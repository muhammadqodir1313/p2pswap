import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bell, Download, ExternalLink, Megaphone, Paperclip } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  classroomMessage,
  formatDate,
  type ClassroomApi,
  type ClassroomNotification,
  type FileSummary,
  type GroupDetail,
} from "./api";
import { Empty, Loading, Notice } from "./ClassroomUI";
import { localInput } from "./tabs";
import { AttachmentList, AttachmentPicker } from "./Files";

// Classroom phase 4: announcements and materials, the in-app Classroom inbox, the gradebook,
// co-teachers and code expiry. Everything here is plain text from the server; nothing is
// rendered as HTML and links open only https addresses in a new tab without a referrer.

type TeacherData = Extract<GroupDetail, { role: "owner" | "coteacher" }>;

// ---- Announcements and materials -----------------------------------------------------------

export function PostsPanel({
  api,
  classId,
  owner = false,
  active = true,
}: {
  api: ClassroomApi;
  classId: string;
  owner?: boolean;
  active?: boolean;
}) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["classroom", api.key, "posts", classId],
    retry: false,
    queryFn: () => api.posts(classId),
  });
  const remove = useMutation({
    mutationFn: (postId: string) => api.deletePost(classId, postId),
    onSettled: () => client.invalidateQueries({ queryKey: ["classroom", api.key, "posts"] }),
  });
  const data = query.data;
  return (
    <section className="cls" aria-labelledby="cls-posts-title">
      <h2 id="cls-posts-title" className="cls-section-title">
        E’lonlar va materiallar
      </h2>
      {data?.canPost && active && <PostForm api={api} classId={classId} />}
      {remove.isError && <Notice>{classroomMessage(remove.error)}</Notice>}
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !data ? (
        <Loading />
      ) : data.posts.length === 0 ? (
        <Empty title="Hali e’lon yo‘q">
          {data.canPost
            ? "Guruhga e’lon yozing yoki foydali material havolasini ulashing."
            : "Ustoz e’lon yoki material joylasa, shu yerda ko‘rinadi."}
        </Empty>
      ) : (
        <ul className="cls-posts">
          {data.posts.map((post) => (
            <li key={post.postId} className="cls-post" data-kind={post.kind}>
              <div className="cls-meta">
                <span className="inline-flex items-center gap-1 font-medium">
                  {post.kind === "announcement" ? (
                    <Megaphone aria-hidden="true" size={15} />
                  ) : (
                    <Paperclip aria-hidden="true" size={15} />
                  )}
                  {post.kind === "announcement" ? "E’lon" : "Material"}
                </span>
                <span>{post.authorName}</span>
                <span>{formatDate(post.createdAt)}</span>
              </div>
              {post.title && <h3>{post.title}</h3>}
              {post.body && <p className="cls-post-body">{post.body}</p>}
              {post.link && (
                <a
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 underline underline-offset-4 w-fit"
                >
                  <ExternalLink aria-hidden="true" size={15} /> Havolani ochish
                  <span className="sr-only"> (yangi oynada)</span>
                </a>
              )}
              <AttachmentList classId={classId} files={post.files} label="Fayllar" />
              {data.canPost && active && (owner || post.mine) && (
                <div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm("Bu yozuv o‘chirilsinmi?")) remove.mutate(post.postId);
                    }}
                  >
                    O‘chirish
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PostForm({ api, classId }: { api: ClassroomApi; classId: string }) {
  const client = useQueryClient();
  const [form, setForm] = useState({
    kind: "announcement" as "announcement" | "material",
    title: "",
    body: "",
    link: "",
  });
  const [files, setFiles] = useState<FileSummary[]>([]);
  const save = useMutation({
    mutationFn: () =>
      api.savePost({
        classId,
        kind: form.kind,
        title: form.title,
        body: form.body,
        ...(form.kind === "material" ? { link: form.link } : {}),
        files: files.map((file) => file.fileId),
      }),
    onSuccess: async () => {
      setForm({ ...form, title: "", body: "", link: "" });
      setFiles([]);
      await client.invalidateQueries({ queryKey: ["classroom", api.key, "posts"] });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  const material = form.kind === "material";
  return (
    <form className="cls-panel cls-form" onSubmit={submit} aria-label="Yangi e’lon yoki material">
      <fieldset className="cls-toolbar">
        <legend className="sr-only">Yozuv turi</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="cls-post-kind"
            checked={!material}
            onChange={() => setForm({ ...form, kind: "announcement" })}
          />
          E’lon
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="cls-post-kind"
            checked={material}
            onChange={() => setForm({ ...form, kind: "material" })}
          />
          Material (havola, fayl yoki matn)
        </label>
      </fieldset>
      <div className="cls-field">
        <Label htmlFor="cls-post-title">{material ? "Sarlavha" : "Sarlavha (ixtiyoriy)"}</Label>
        <Input
          id="cls-post-title"
          maxLength={120}
          required={material}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>
      <div className="cls-field">
        <Label htmlFor="cls-post-body">{material ? "Izoh (ixtiyoriy)" : "Matn"}</Label>
        <Textarea
          id="cls-post-body"
          rows={3}
          maxLength={4000}
          required={!material}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
        />
      </div>
      {material && (
        <div className="cls-field">
          <Label htmlFor="cls-post-link">Havola (https://…)</Label>
          <Input
            id="cls-post-link"
            type="url"
            inputMode="url"
            maxLength={500}
            placeholder="https://"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
        </div>
      )}
      <AttachmentPicker classId={classId} purpose="post" files={files} onChange={setFiles} />
      {save.isError && <Notice>{classroomMessage(save.error)}</Notice>}
      <div className="cls-toolbar">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Joylanmoqda…" : material ? "Materialni joylash" : "E’lon qilish"}
        </Button>
        {!material && (
          <small className="cls-meta">Faol o‘quvchilarga ilova ichida bildirishnoma boradi.</small>
        )}
      </div>
    </form>
  );
}

// ---- In-app Classroom notifications ----------------------------------------------------------

const notificationLabel: Record<string, string> = {
  announcement: "Yangi e’lon",
  assigned: "Yangi topshiriq",
  returned: "Ish qayta ishlashga qaytarildi",
  accepted: "Ish qabul qilindi",
  graded: "Baho qo‘yildi",
  coteacher_joined: "Yordamchi ustoz qo‘shildi",
  due_soon: "Muddat 24 soat ichida tugaydi",
};

export function NotificationBell({ api }: { api: ClassroomApi }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: ["classroom", api.key, "notifications"],
    retry: false,
    queryFn: () => api.notifications(),
  });
  const read = useMutation({
    mutationFn: (input: { ids?: string[]; all?: boolean }) => api.markRead(input),
    onSettled: () =>
      client.invalidateQueries({ queryKey: ["classroom", api.key, "notifications"] }),
  });
  const unread = query.data?.unread ?? 0;
  const markOne = (item: ClassroomNotification) => {
    if (item.readAt === null && !item.notificationId.startsWith("due_"))
      read.mutate({ ids: [item.notificationId] });
    setOpen(false);
  };
  return (
    <div className="cls-bell">
      <Button
        variant="outline"
        aria-expanded={open}
        aria-controls="cls-inbox"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell aria-hidden="true" /> Bildirishnomalar
        {unread > 0 && (
          <span className="cls-count" aria-label={`${unread} ta o‘qilmagan`}>
            {unread}
          </span>
        )}
      </Button>
      {open && (
        <div id="cls-inbox" className="cls-inbox" role="region" aria-label="Bildirishnomalar">
          {query.isError ? (
            <Notice>{classroomMessage(query.error)}</Notice>
          ) : !query.data ? (
            <Loading />
          ) : query.data.items.length === 0 ? (
            <p className="cls-meta">Hozircha bildirishnoma yo‘q.</p>
          ) : (
            <>
              <ul>
                {query.data.items.map((item) => (
                  <li key={item.notificationId} data-unread={item.readAt === null || undefined}>
                    {item.assignmentId ? (
                      <Link
                        to="/groups/$classId/tasks/$assignmentId"
                        params={{ classId: item.classId, assignmentId: item.assignmentId }}
                        onClick={() => markOne(item)}
                      >
                        <NotificationText item={item} />
                      </Link>
                    ) : (
                      <Link
                        to="/groups/$classId"
                        params={{ classId: item.classId }}
                        onClick={() => markOne(item)}
                      >
                        <NotificationText item={item} />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              {unread > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={read.isPending}
                  onClick={() => read.mutate({ all: true })}
                >
                  Hammasini o‘qilgan deb belgilash
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationText({ item }: { item: ClassroomNotification }) {
  return (
    <>
      <strong>{notificationLabel[item.kind] ?? "Guruhda yangilik"}</strong>
      <span>{item.title}</span>
      <small className="cls-meta">
        {item.classTitle} · {formatDate(item.createdAt)}
        {item.readAt === null && <span className="sr-only"> · o‘qilmagan</span>}
      </small>
    </>
  );
}

// ---- Gradebook -------------------------------------------------------------------------------

const cellLabel: Record<string, { label: string; tone?: string }> = {
  not_started: { label: "Topshirilmagan" },
  in_progress: { label: "Jarayonda", tone: "info" },
  turned_in: { label: "Tekshirish kerak", tone: "info" },
  returned: { label: "Qaytarilgan", tone: "warning" },
  accepted: { label: "Qabul qilingan", tone: "success" },
  completed: { label: "Tugatilgan", tone: "success" },
  missing: { label: "Muddati o‘tgan", tone: "danger" },
};

export function Gradebook({ api, classId }: { api: ClassroomApi; classId: string }) {
  const query = useQuery({
    queryKey: ["classroom", api.key, "gradebook", classId],
    retry: false,
    queryFn: () => api.gradebook(classId),
  });
  const csv = useMutation({
    mutationFn: () => api.exportCsv(classId),
    onSuccess: ({ filename, csv: text }) => {
      // A byte-order mark so spreadsheet apps read Uzbek letters correctly.
      const blob = new Blob(["﻿", text], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    },
  });
  const book = query.data;
  return (
    <>
      <div className="cls-toolbar">
        <Button variant="outline" disabled={csv.isPending} onClick={() => csv.mutate()}>
          <Download aria-hidden="true" /> CSV yuklab olish (Pro)
        </Button>
        <small className="cls-meta">
          Faylda faqat guruhdagi ismlar va holatlar bo‘ladi: email va profil ma’lumotlari yo‘q.
        </small>
      </div>
      {csv.isError && <Notice tone="warning">{classroomMessage(csv.error)}</Notice>}
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !book ? (
        <Loading />
      ) : book.assignments.length === 0 || book.students.length === 0 ? (
        <Empty title="Jurnal hali bo‘sh">
          E’lon qilingan topshiriqlar va faol o‘quvchilar bo‘lganda jurnal shu yerda chiqadi.
        </Empty>
      ) : (
        <div className="cls-gradebook" tabIndex={0} role="region" aria-label="Baholar jurnali">
          <table className="cls-table">
            <caption className="sr-only">
              Baholar jurnali: qatorlarda o‘quvchilar, ustunlarda topshiriqlar
            </caption>
            <thead>
              <tr>
                <th scope="col">O‘quvchi</th>
                {book.assignments.map((task) => (
                  <th key={task.assignmentId} scope="col">
                    <Link
                      to="/groups/$classId/tasks/$assignmentId"
                      params={{ classId, assignmentId: task.assignmentId }}
                      className="underline underline-offset-4"
                    >
                      {task.title}
                    </Link>
                    <small className="cls-meta">
                      {task.kind === "learning_lesson" ? "Dars" : "Amaliy"}
                      {task.maxPoints !== null ? ` · ${task.maxPoints} ball` : ""}
                    </small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {book.students.map((student) => (
                <tr key={student.uid}>
                  <th scope="row">{student.displayName}</th>
                  {book.assignments.map((task) => {
                    const cell = book.cells[task.assignmentId]?.[student.uid] ?? null;
                    if (!cell)
                      return (
                        <td key={task.assignmentId} className="cls-meta">
                          Berilmagan
                        </td>
                      );
                    const status = cellLabel[cell.status] ?? { label: cell.status };
                    return (
                      <td key={task.assignmentId}>
                        <span className="cls-status" data-tone={status.tone}>
                          {status.label}
                        </span>
                        {cell.late && <small className="cls-meta"> kechikkan</small>}
                        {cell.points !== null && (
                          <strong className="cls-points">
                            {cell.points}
                            {task.maxPoints !== null ? ` / ${task.maxPoints}` : ""}
                          </strong>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// ---- Settings: code expiry and co-teachers ---------------------------------------------------

export function CodeExpiry({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const { group } = data;
  const [value, setValue] = useState(localInput(group.codeExpiresAt));
  const save = useMutation({
    mutationFn: (at: number | null) => api.update({ classId: group.classId, codeExpiresAt: at }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  const expired = group.codeExpiresAt !== null && group.codeExpiresAt <= Date.now();
  return (
    <div className="cls-field">
      <Label htmlFor="cls-code-expiry">Kod amal qilish muddati</Label>
      <div className="cls-toolbar">
        <Input
          id="cls-code-expiry"
          type="datetime-local"
          className="w-fit"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Button
          variant="outline"
          disabled={save.isPending || !value}
          onClick={() => save.mutate(new Date(value).getTime())}
        >
          Muddatni saqlash
        </Button>
        {group.codeExpiresAt !== null && (
          <Button
            variant="ghost"
            disabled={save.isPending}
            onClick={() => {
              setValue("");
              save.mutate(null);
            }}
          >
            Muddatsiz qilish
          </Button>
        )}
      </div>
      <small>
        {group.codeExpiresAt === null
          ? "Hozir kod muddatsiz. Muddat o‘tgach yangi o‘quvchilar bu kod bilan qo‘shila olmaydi; guruhdagilar qoladi."
          : expired
            ? `Kod muddati ${formatDate(group.codeExpiresAt)} da tugagan. Yangi kod yarating yoki muddatni uzaytiring.`
            : `Kod ${formatDate(group.codeExpiresAt)} gacha amal qiladi.`}
      </small>
      {save.isError && <Notice>{classroomMessage(save.error)}</Notice>}
    </div>
  );
}

export function Coteachers({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const { group } = data;
  const owner = data.role === "owner";
  const refresh = () => client.invalidateQueries({ queryKey: ["classroom"] });
  const invite = useMutation({
    mutationFn: () => api.inviteCoteacher(group.classId),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (uid: string) =>
      api.memberAction({ classId: group.classId, uid, action: "remove" }),
    onSettled: refresh,
  });
  const teachers = data.members.filter(
    (m) => (m.role === "owner" || m.role === "coteacher") && m.state === "active",
  );
  const inviteLive =
    owner &&
    group.coteacherCode &&
    group.coteacherCodeExpiresAt &&
    group.coteacherCodeExpiresAt > Date.now();
  return (
    <section className="cls-panel" aria-labelledby="cls-coteachers-title">
      <h2 id="cls-coteachers-title">Ustozlar</h2>
      <ul className="cls-people">
        {teachers.map((m) => (
          <li key={m.uid}>
            <span>
              {m.displayName}{" "}
              <span className="cls-meta inline">
                {m.role === "owner" ? "· guruh egasi" : "· yordamchi ustoz"}
              </span>
            </span>
            {owner && m.role === "coteacher" && group.state === "active" && (
              <Button
                size="sm"
                variant="outline"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(`${m.displayName} yordamchi ustozlikdan chiqarilsinmi?`))
                    remove.mutate(m.uid);
                }}
              >
                Chiqarish
              </Button>
            )}
          </li>
        ))}
      </ul>
      {owner && group.state === "active" && (
        <>
          <p className="cls-meta">
            Yordamchi ustoz topshiriq bera oladi, ishlarni tekshiradi va baholaydi. Guruhni
            arxivlash, kodni almashtirish va o‘quvchini chiqarish faqat sizda qoladi. Eng ko‘pi 4
            ta; faqat tasdiqlangan, 18 yoshdan katta ustozlar.
          </p>
          {inviteLive ? (
            <section className="cls-code-box" aria-label="Yordamchi ustoz taklif kodi">
              <span>Yordamchi ustoz taklif kodi</span>
              <strong>{group.coteacherCode}</strong>
              <span className="text-sm opacity-80">
                {formatDate(group.coteacherCodeExpiresAt ?? null)} gacha amal qiladi. O‘quvchilarga
                bermang.
              </span>
            </section>
          ) : null}
          <div>
            <Button
              variant="outline"
              disabled={invite.isPending || group.counts.coTeachers >= 4}
              onClick={() => invite.mutate()}
            >
              {inviteLive ? "Yangi taklif kodi" : "Yordamchi ustozni taklif qilish"}
            </Button>
          </div>
        </>
      )}
      {(invite.error ?? remove.error) && (
        <Notice>{classroomMessage(invite.error ?? remove.error)}</Notice>
      )}
    </section>
  );
}
