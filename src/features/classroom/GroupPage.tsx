import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/workspace/PageHeading";
import {
  classroomMessage,
  formatDate,
  languageLabel,
  useClassroomApi,
  type ClassroomApi,
  type GroupDetail,
  type Summary,
} from "./api";
import { AssignmentForm } from "./AssignmentForm";
import { CodeExpiry, Coteachers, Gradebook, NotificationBell, PostsPanel } from "./Extras";
import { Empty, Loading, Notice, StatusBadge } from "./ClassroomUI";
import { lessonStatus, workStatus } from "./status";
import { lessonTitle } from "./lessons";
import { ClassOnlyMode, ClassOnlyNotice, DeleteGroup, ReportGroup, StateBanner } from "./Safety";
import type { GroupTab } from "./tabs";
import { AttendancePanel, MyAttendance } from "./Attendance";

export type { GroupTab } from "./tabs";
const tabs: [GroupTab, string][] = [
  ["tasks", "Topshiriqlar"],
  ["posts", "E’lonlar"],
  ["review", "Tekshirish"],
  ["gradebook", "Jurnal"],
  ["attendance", "Davomat"],
  ["students", "O‘quvchilar"],
  ["settings", "Guruh kodi va sozlamalar"],
];

export function GroupPage({
  classId,
  tab = "tasks",
}: {
  classId: string;
  tab?: GroupTab | undefined;
}) {
  const api = useClassroomApi();
  const query = useQuery({
    queryKey: ["classroom", api?.key, "group", classId],
    enabled: !!api,
    retry: false,
    queryFn: () => api!.get(classId),
  });
  if (!api) return <Notice>Guruhlar bu muhitda yoqilmagan.</Notice>;
  if (query.isError)
    return (
      <div className="cls">
        <BackLink />
        <Notice>Guruh topilmadi yoki unga kirish huquqingiz yo‘q.</Notice>
      </div>
    );
  const data = query.data;
  if (!data) return <Loading />;
  const { group } = data;
  return (
    <div className="cls">
      <BackLink />
      <PageHeading
        eyebrow={[group.subject, `Ustoz: ${group.teacherName}`].filter(Boolean).join(" · ")}
        title={group.title}
        {...(group.description ? { description: group.description } : {})}
        action={<NotificationBell api={api} />}
      />
      <StateBanner api={api} data={data} />
      {data.role === "student" ? (
        data.membership === "pending" ? (
          <Notice tone="info">
            Ustoz sizni tasdiqlashini kuting. Tasdiqlangach topshiriqlar shu yerda chiqadi.
          </Notice>
        ) : (
          <>
            {data.classOnlyMode && <ClassOnlyNotice />}
            <PostsPanel api={api} classId={classId} active={group.state === "active"} />
            <StudentTasks api={api} classId={classId} roster={data.roster} />
            <MyAttendance api={api} classId={classId} />
            <ReportGroup api={api} classId={classId} />
          </>
        )
      ) : (
        <TeacherGroup api={api} data={data} tab={tab} />
      )}
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/groups" className="cls-meta inline-flex items-center gap-1 w-fit">
      <ArrowLeft aria-hidden="true" size={16} /> Barcha guruhlar
    </Link>
  );
}

type TeacherData = Extract<GroupDetail, { role: "owner" | "coteacher" }>;

function TeacherGroup({ api, data, tab }: { api: ClassroomApi; data: TeacherData; tab: GroupTab }) {
  const navigate = useNavigate();
  const classId = data.group.classId;
  const pending = data.group.counts.pending;
  return (
    <>
      <div className="cls-tabs" role="tablist" aria-label="Guruh bo‘limlari">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`cls-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`cls-panel-${id}`}
            onClick={() =>
              navigate({
                to: "/groups/$classId",
                params: { classId },
                search: { tab: id },
                replace: true,
              })
            }
          >
            {label}
            {id === "students" && pending > 0 ? ` (${pending})` : ""}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`cls-panel-${tab}`}
        aria-labelledby={`cls-tab-${tab}`}
        className="cls"
      >
        {tab === "tasks" && (
          <TeacherTasks
            api={api}
            classId={classId}
            active={data.group.state === "active"}
            students={data.members.filter((m) => m.role === "student" && m.state === "active")}
          />
        )}
        {tab === "posts" && (
          <PostsPanel
            api={api}
            classId={classId}
            owner={data.role === "owner"}
            active={data.group.state === "active"}
          />
        )}
        {tab === "review" && <ReviewQueue api={api} classId={classId} />}
        {tab === "gradebook" && <Gradebook api={api} classId={classId} />}
        {tab === "attendance" && (
          <AttendancePanel api={api} classId={classId} editable={data.group.state === "active"} />
        )}
        {tab === "students" && <Roster api={api} data={data} />}
        {tab === "settings" && <Settings api={api} data={data} />}
      </div>
    </>
  );
}

function TeacherTasks({
  api,
  classId,
  active,
  students,
}: {
  api: ClassroomApi;
  classId: string;
  active: boolean;
  students: { uid: string; displayName: string }[];
}) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [templateId, setTemplateId] = useState("");
  const templates = useQuery({
    queryKey: ["classroom", api.key, "templates"],
    enabled: active,
    retry: false,
    queryFn: () => api.templates(),
  });
  const dropTemplate = useMutation({
    mutationFn: (id: string) => api.deleteTemplate(id),
    onSuccess: () => {
      setTemplateId("");
      return client.invalidateQueries({ queryKey: ["classroom", api.key, "templates"] });
    },
  });
  const template = templates.data?.templates.find((item) => item.templateId === templateId);
  const query = useQuery({
    queryKey: ["classroom", api.key, "tasks", classId],
    retry: false,
    queryFn: () => api.assignments(classId),
  });
  const list = query.data?.role === "teacher" ? query.data.assignments : null;
  const live = list?.filter((task) => task.state !== "draft" && task.state !== "scheduled") ?? [];
  const totals = {
    needsReview: live.reduce((sum, task) => sum + task.summary.needsReview, 0),
    overdue: live.reduce((sum, task) => sum + task.summary.overdue, 0),
    open: live.filter((task) => task.state === "published").length,
  };
  return (
    <>
      {list && live.length > 0 && (
        <dl className="cls-stats" aria-label="Guruh holati">
          <div>
            <dt>Ochiq topshiriqlar</dt>
            <dd>{totals.open}</dd>
          </div>
          <div data-tone={totals.needsReview ? "info" : undefined}>
            <dt>Tekshirish kerak</dt>
            <dd>{totals.needsReview}</dd>
          </div>
          <div data-tone={totals.overdue ? "danger" : undefined}>
            <dt>Muddati o‘tgan, bajarilmagan</dt>
            <dd>{totals.overdue}</dd>
          </div>
        </dl>
      )}
      {active && (
        <div className="cls-toolbar">
          <Button onClick={() => setCreating((open) => !open)} aria-expanded={creating}>
            <Plus aria-hidden="true" /> Yangi topshiriq
          </Button>
          {creating && (templates.data?.templates.length ?? 0) > 0 && (
            <>
              <label htmlFor="cls-template" className="sr-only">
                Shablondan boshlash
              </label>
              <select
                id="cls-template"
                className="cls-select"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
              >
                <option value="">Bo‘sh topshiriq</option>
                {templates.data?.templates.map((item) => (
                  <option key={item.templateId} value={item.templateId}>
                    Shablon: {item.title}
                  </option>
                ))}
              </select>
              {templateId && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={dropTemplate.isPending}
                  onClick={() => {
                    if (window.confirm("Bu shablon o‘chirilsinmi?"))
                      dropTemplate.mutate(templateId);
                  }}
                >
                  Shablonni o‘chirish
                </Button>
              )}
            </>
          )}
        </div>
      )}
      {creating && (
        <AssignmentForm
          key={templateId || "blank"}
          api={api}
          classId={classId}
          template={template}
          students={students}
          onDone={(assignmentId) =>
            navigate({
              to: "/groups/$classId/tasks/$assignmentId",
              params: { classId, assignmentId },
            })
          }
        />
      )}
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !list ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty title="Hali topshiriq yo‘q">
          Birinchi amaliy topshiriqni yarating: avval qoralama saqlanadi, keyin uni e’lon qilasiz.
        </Empty>
      ) : (
        <div className="cls-grid">
          {list.map((task) => (
            <Link
              key={task.assignmentId}
              className="cls-card"
              to="/groups/$classId/tasks/$assignmentId"
              params={{ classId, assignmentId: task.assignmentId }}
            >
              <h3>{task.title}</h3>
              <div className="cls-meta">
                <span>{kindLabel(task)}</span>
                <span>{task.dueAt ? `Muddat: ${formatDate(task.dueAt)}` : "Muddatsiz"}</span>
              </div>
              {task.state !== "draft" && task.state !== "scheduled" && (
                <Meter summary={task.summary} lesson={!!task.learning} />
              )}
              {task.audience.mode === "selected" && (
                <span className="cls-meta">
                  {task.audience.uids.length} ta tanlangan o‘quvchiga
                </span>
              )}
              <div className="cls-meta">
                {task.state === "draft" ? (
                  <span className="cls-status">Qoralama</span>
                ) : task.state === "scheduled" ? (
                  <span className="cls-status" data-tone="info">
                    Rejalashtirilgan: {formatDate(task.publishAt)}
                  </span>
                ) : task.state === "closed" ? (
                  <span className="cls-status">Yopilgan</span>
                ) : null}
                {task.summary.needsReview > 0 && (
                  <span className="cls-status" data-tone="info">
                    {task.summary.needsReview} ta tekshirish kerak
                  </span>
                )}
                {task.summary.overdue > 0 && (
                  <span className="cls-status" data-tone="danger">
                    {task.summary.overdue} ta muddati o‘tgan
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function kindLabel(task: {
  learning: { releaseId: string; lessonId: string } | null;
  language: keyof typeof languageLabel;
}) {
  if (!task.learning) return languageLabel[task.language];
  const { course } = lessonTitle(task.learning.releaseId, task.learning.lessonId);
  return course ? `O‘rganish darsi · ${course}` : "O‘rganish darsi";
}

/** Share of active students who finished (accepted, or completed the lesson). */
function Meter({ summary, lesson }: { summary: Summary; lesson: boolean }) {
  const { students, completed } = summary;
  const label = lesson
    ? `${completed} / ${students} o‘quvchi darsni tugatgan${summary.inProgress ? `, ${summary.inProgress} tasi jarayonda` : ""}`
    : `${completed} / ${students} ishi qabul qilingan`;
  return (
    <div className="cls-meter-wrap">
      <span className="cls-meter" aria-hidden="true">
        <span style={{ width: students ? `${Math.round((completed / students) * 100)}%` : "0%" }} />
      </span>
      <small>{label}</small>
    </div>
  );
}

function ReviewQueue({ api, classId }: { api: ClassroomApi; classId: string }) {
  const query = useQuery({
    queryKey: ["classroom", api.key, "queue", classId],
    retry: false,
    queryFn: () => api.queue(classId),
  });
  if (query.isError) return <Notice>{classroomMessage(query.error)}</Notice>;
  if (!query.data) return <Loading />;
  if (query.data.items.length === 0)
    return (
      <Empty title="Tekshiradigan ish yo‘q">
        O‘quvchilar topshirgan ishlar shu yerda navbatga tushadi.
      </Empty>
    );
  return (
    <table className="cls-table">
      <caption className="sr-only">Tekshirish navbati, eng eskisi birinchi</caption>
      <thead>
        <tr>
          <th>O‘quvchi</th>
          <th>Topshiriq</th>
          <th>Topshirilgan</th>
          <th>
            <span className="sr-only">Ochish</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {query.data.items.map((item) => (
          <tr key={item.assignmentId + item.studentUid}>
            <td>{item.displayName}</td>
            <td>{item.assignmentTitle}</td>
            <td>
              {formatDate(item.turnedInAt)}
              {item.late && (
                <>
                  {" "}
                  <span className="cls-status" data-tone="warning">
                    Kechikkan
                  </span>
                </>
              )}
            </td>
            <td>
              <Link
                to="/groups/$classId/tasks/$assignmentId"
                params={{ classId, assignmentId: item.assignmentId }}
                search={{ student: item.studentUid }}
                className="underline underline-offset-4"
              >
                Tekshirish
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Roster({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const classId = data.group.classId;
  const owner = data.role === "owner";
  const act = useMutation({
    mutationFn: (input: { uid: string; action: string }) => api.memberAction({ classId, ...input }),
    onSettled: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  const students = data.members.filter((m) => m.role === "student" && m.state !== "left");
  const order = { pending: 0, active: 1, removed: 2, left: 3 };
  students.sort((a, b) => order[a.state] - order[b.state]);
  return (
    <>
      <p className="cls-meta">
        {data.group.counts.students} / {data.group.limits.maxStudents} o‘quvchi
      </p>
      {act.isError && <Notice>{classroomMessage(act.error)}</Notice>}
      {students.length === 0 ? (
        <Empty title="Hali o‘quvchi yo‘q">
          “Guruh kodi va sozlamalar” bo‘limidagi kodni o‘quvchilarga bering.
        </Empty>
      ) : (
        <table className="cls-table">
          <caption className="sr-only">O‘quvchilar ro‘yxati</caption>
          <thead>
            <tr>
              <th>Ism</th>
              <th>Holat</th>
              <th>Qo‘shilgan</th>
              <th>
                <span className="sr-only">Amallar</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {students.map((m) => (
              <tr key={m.uid}>
                <td>{m.displayName}</td>
                <td>
                  {m.state === "pending" ? (
                    <span className="cls-status" data-tone="warning">
                      Tasdiq kutmoqda
                    </span>
                  ) : m.state === "removed" ? (
                    <span className="cls-status" data-tone="danger">
                      Chiqarilgan
                    </span>
                  ) : (
                    <span className="cls-status" data-tone="success">
                      Faol
                    </span>
                  )}
                </td>
                <td>{formatDate(m.joinedAt)}</td>
                <td>
                  <div className="cls-toolbar">
                    {m.state === "pending" && (
                      <>
                        <Button
                          size="sm"
                          disabled={act.isPending}
                          onClick={() => act.mutate({ uid: m.uid, action: "approve" })}
                        >
                          Tasdiqlash
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={act.isPending}
                          onClick={() => act.mutate({ uid: m.uid, action: "reject" })}
                        >
                          Rad etish
                        </Button>
                      </>
                    )}
                    {owner && m.state === "active" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={act.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              `${m.displayName} guruhdan chiqarilsinmi? Ishlari siz uchun saqlanib qoladi.`,
                            )
                          )
                            act.mutate({ uid: m.uid, action: "remove" });
                        }}
                      >
                        Chiqarish
                      </Button>
                    )}
                    {owner && m.state === "removed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={act.isPending}
                        onClick={() => act.mutate({ uid: m.uid, action: "restore" })}
                      >
                        Qaytarish
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function Settings({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const { group } = data;
  const owner = data.role === "owner";
  const [copied, setCopied] = useState("");
  const refresh = () => client.invalidateQueries({ queryKey: ["classroom"] });
  const rotate = useMutation({
    mutationFn: () => api.rotateCode(group.classId),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) =>
      api.update({ classId: group.classId, ...patch }),
    onSuccess: refresh,
  });
  const archive = useMutation({
    mutationFn: () => api.archive(group.classId),
    onSuccess: async () => {
      await refresh();
      navigate({ to: "/groups" });
    },
  });
  const link = `${window.location.origin}/groups/join?code=${group.code}`;
  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied("");
    }
  };
  const error = rotate.error ?? update.error ?? archive.error;
  return (
    <>
      <section className="cls-code-box" aria-label="Guruh kodi">
        <span>Guruh kodi</span>
        <strong>{group.code}</strong>
        <span className="text-sm opacity-80">
          O‘quvchilar “Guruhga qo‘shilish” sahifasida shu kodni kiritadi
        </span>
      </section>
      <div className="cls-toolbar">
        <Button variant="outline" onClick={() => copy(group.code, "Kod nusxalandi")}>
          Kodni nusxalash
        </Button>
        <Button variant="outline" onClick={() => copy(link, "Havola nusxalandi")}>
          Havolani nusxalash
        </Button>
        {owner && group.state === "active" && (
          <Button
            variant="outline"
            disabled={rotate.isPending}
            onClick={() => {
              if (window.confirm("Yangi kod yaratilsinmi? Eski kod darhol ishlamay qoladi."))
                rotate.mutate();
            }}
          >
            <RefreshCw aria-hidden="true" /> Yangi kod
          </Button>
        )}
        <span role="status" className="cls-meta">
          {copied}
        </span>
      </div>
      {error && <Notice>{classroomMessage(error)}</Notice>}
      {owner && group.state === "active" && <CodeExpiry api={api} data={data} />}
      <Coteachers api={api} data={data} />
      {owner && group.state === "active" && (
        <section className="cls-panel" aria-labelledby="cls-settings-title">
          <h2 id="cls-settings-title">Sozlamalar</h2>
          <fieldset className="cls-field">
            <legend className="text-sm font-medium">Qo‘shilish</legend>
            {(
              [
                ["approval", "Men tasdiqlayman"],
                ["open", "Kod bilan darhol qo‘shiladi"],
                ["closed", "Qo‘shilish yopiq"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="cls-join-policy"
                  checked={group.joinPolicy === value}
                  disabled={update.isPending}
                  onChange={() => update.mutate({ joinPolicy: value })}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={group.settings.rosterVisibleToStudents}
              disabled={update.isPending}
              onChange={(e) => update.mutate({ rosterVisibleToStudents: e.target.checked })}
            />
            O‘quvchilar bir-birining ismini ko‘rsin
          </label>
          <div>
            <Button
              variant="outline"
              disabled={archive.isPending}
              onClick={() => {
                if (
                  window.confirm("Guruh arxivlansinmi? Hamma uchun faqat ko‘rish rejimida qoladi.")
                )
                  archive.mutate();
              }}
            >
              Guruhni arxivlash
            </Button>
          </div>
        </section>
      )}
      <ClassOnlyMode api={api} data={data} />
      <DeleteGroup api={api} data={data} />
      {!owner && <ReportGroup api={api} classId={group.classId} />}
    </>
  );
}

function StudentTasks({
  api,
  classId,
  roster,
}: {
  api: ClassroomApi;
  classId: string;
  roster?: { displayName: string; role: string }[] | undefined;
}) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["classroom", api.key, "tasks", classId],
    retry: false,
    queryFn: () => api.assignments(classId),
  });
  const leave = useMutation({
    mutationFn: () => api.leave(classId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      navigate({ to: "/groups" });
    },
  });
  const list = query.data?.role === "student" ? query.data.assignments : null;
  const groups = list
    ? ([
        [
          "Bajarilishi kerak",
          list.filter((a) =>
            a.learning
              ? a.progress?.state !== "completed"
              : !a.submission || a.submission === "draft",
          ),
        ],
        ["Qayta ishlash kerak", list.filter((a) => a.submission === "returned")],
        ["Topshirilgan", list.filter((a) => a.submission === "turned_in")],
        ["Qabul qilingan", list.filter((a) => a.submission === "accepted")],
        ["Tugatilgan darslar", list.filter((a) => a.learning && a.progress?.state === "completed")],
      ] as const)
    : [];
  return (
    <>
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !list ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty title="Hali topshiriq berilmagan">Ustoz topshiriq bersa, shu yerda ko‘rinadi.</Empty>
      ) : (
        groups
          .filter(([, items]) => items.length > 0)
          .map(([title, items]) => (
            <section key={title} aria-label={title} className="cls">
              <h2 className="cls-section-title">
                {title} <span className="cls-meta inline">({items.length})</span>
              </h2>
              <div className="cls-grid">
                {items.map((task) => (
                  <Link
                    key={task.assignmentId}
                    className="cls-card"
                    to="/groups/$classId/tasks/$assignmentId"
                    params={{ classId, assignmentId: task.assignmentId }}
                  >
                    <h3>{task.title}</h3>
                    <div className="cls-meta">
                      <span>{kindLabel(task)}</span>
                      <span>{task.dueAt ? `Muddat: ${formatDate(task.dueAt)}` : "Muddatsiz"}</span>
                    </div>
                    <StatusBadge
                      status={
                        task.learning
                          ? lessonStatus(task.progress, { missing: task.missing })
                          : workStatus(task.submission, { late: task.late, missing: task.missing })
                      }
                    />
                  </Link>
                ))}
              </div>
            </section>
          ))
      )}
      {roster && (
        <section className="cls-panel" aria-labelledby="cls-roster-title">
          <h2 id="cls-roster-title">Guruhdoshlar</h2>
          <p>
            {roster
              .filter((m) => m.role === "student")
              .map((m) => m.displayName)
              .join(", ")}
          </p>
        </section>
      )}
      <div>
        <Button
          variant="ghost"
          disabled={leave.isPending}
          onClick={() => {
            if (window.confirm("Guruhdan chiqasizmi? Topshirgan ishlaringiz ustozda qoladi."))
              leave.mutate();
          }}
        >
          Guruhdan chiqish
        </Button>
        {leave.isError && <Notice>{classroomMessage(leave.error)}</Notice>}
      </div>
    </>
  );
}
