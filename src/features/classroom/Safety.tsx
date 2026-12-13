import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flag, Lock, ShieldAlert, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeading } from "@/components/workspace/PageHeading";
import {
  classroomMessage,
  formatDate,
  useClassroomApi,
  type ClassroomApi,
  type GroupDetail,
  type Report,
  type ReportReason,
} from "./api";
import { Empty, Loading, Notice } from "./ClassroomUI";
import { formatSize } from "./tabs";
import { LearningAccess, TeacherRequests } from "./Teachers";

// Classroom phase 5: the group's state banner, deletion with a 30-day restore window, reports
// to moderators, the moderator queue, and erasing one's own Classroom data.

type TeacherData = Extract<GroupDetail, { role: "owner" | "coteacher" }>;

export function StateBanner({ api, data }: { api: ClassroomApi; data: GroupDetail }) {
  const client = useQueryClient();
  const cancel = useMutation({
    mutationFn: () => api.cancelDelete(data.group.classId),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  const { state } = data.group;
  if (state === "active") return null;
  if (state === "frozen")
    return (
      <Notice tone="warning">
        Guruh moderator tomonidan vaqtincha to‘xtatilgan: hamma narsa faqat ko‘rish uchun ochiq.
      </Notice>
    );
  if (state === "deleting") {
    const purgeAfter = data.role === "student" ? null : data.group.purgeAfter;
    return (
      <div className="cls-panel" role="alert">
        <p className="font-semibold">Guruh o‘chirilmoqda.</p>
        <p className="cls-meta">
          O‘quvchilar va yordamchi ustozlar guruhni endi ko‘rmaydi.
          {purgeAfter ? ` ${formatDate(purgeAfter)} dan keyin` : " 30 kundan keyin"} guruh,
          topshiriqlar, ishlar va fayllar butunlay o‘chiriladi. Shu muddatgacha bekor qilsangiz,
          guruh arxivlangan holda qaytadi.
        </p>
        {data.role === "owner" && (
          <div>
            <Button variant="outline" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
              O‘chirishni bekor qilish
            </Button>
          </div>
        )}
        {cancel.isError && <Notice>{classroomMessage(cancel.error)}</Notice>}
      </div>
    );
  }
  return (
    <Notice tone="warning">
      Guruh arxivlangan: ishlar faqat ko‘rish uchun ochiq, yangi topshirish va o‘zgartirish yo‘q.
    </Notice>
  );
}

/** Owner only. Deletion needs the exact title and a sign-in within the last five minutes. */
export function DeleteGroup({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const { group } = data;
  const [title, setTitle] = useState("");
  const remove = useMutation({
    mutationFn: () => api.deleteGroup(group.classId, title),
    onSuccess: async () => {
      setTitle("");
      await client.invalidateQueries({ queryKey: ["classroom"] });
    },
  });
  if (data.role !== "owner" || (group.state !== "active" && group.state !== "archived"))
    return null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    remove.mutate();
  };
  return (
    <section className="cls-panel cls-danger" aria-labelledby="cls-delete-title">
      <h2 id="cls-delete-title">Guruhni o‘chirish</h2>
      <p className="cls-meta">
        Guruh darhol o‘quvchilardan yashiriladi va 30 kundan keyin topshiriqlar, ishlar, izohlar va
        fayllari bilan butunlay o‘chiriladi. 30 kun ichida bekor qilish mumkin. Fayl xotirasi:{" "}
        {formatSize(group.usageBytes)} ishlatilgan.
      </p>
      <form className="cls-form" onSubmit={submit}>
        <div className="cls-field">
          <Label htmlFor="cls-delete-confirm">
            Tasdiqlash uchun guruh nomini yozing: <b>{group.title}</b>
          </Label>
          <Input
            id="cls-delete-confirm"
            autoComplete="off"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <small className="cls-meta">
            Xavfsizlik uchun oxirgi 5 daqiqada hisobga kirgan bo‘lishingiz kerak.
          </small>
        </div>
        {remove.isError && <Notice>{classroomMessage(remove.error)}</Notice>}
        <div>
          <Button
            type="submit"
            variant="destructive"
            disabled={remove.isPending || title.trim() !== group.title}
          >
            <Trash2 aria-hidden="true" /> Guruhni o‘chirish
          </Button>
        </div>
      </form>
    </section>
  );
}

/**
 * Owner only. Class-only mode hides the group's students from Discover and limits their chat
 * to this group's teachers (the server keeps it in step with the roster).
 */
export function ClassOnlyMode({ api, data }: { api: ClassroomApi; data: TeacherData }) {
  const client = useQueryClient();
  const { group } = data;
  const on = group.settings.classOnlyMode;
  const toggle = useMutation({
    mutationFn: (enabled: boolean) => api.setClassOnly(group.classId, enabled),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  if (data.role !== "owner" || group.state !== "active") return null;
  return (
    <section className="cls-panel" aria-labelledby="cls-class-only-title">
      <h2 id="cls-class-only-title" className="inline-flex items-center gap-2">
        <Lock aria-hidden="true" size={18} /> Faqat sinf rejimi
      </h2>
      <p className="cls-meta">
        Yoqilganda bu guruhning o‘quvchilari “Hamkorlar” bo‘limida ko‘rinmaydi. Ularga faqat shu
        guruhning ustozlari chat so‘rovi yubora oladi, suhbat esa o‘quvchi rozi bo‘lgandagina
        ochiladi. Boshqa odamlar bilan yangi xabar almashib bo‘lmaydi. O‘quvchi guruhdan chiqsa,
        cheklov boshqa sinf rejimidagi guruhlari qolmagan bo‘lsa o‘chadi.
      </p>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={on}
          disabled={toggle.isPending}
          onChange={(e) => toggle.mutate(e.target.checked)}
        />
        Faqat sinf rejimini yoqish
      </label>
      <p className="cls-meta" role="status">
        {toggle.isPending
          ? "Saqlanmoqda…"
          : on
            ? "Yoqilgan: o‘quvchilar “Hamkorlar” bo‘limidan yashirilgan."
            : "O‘chirilgan."}
      </p>
      {toggle.isError && <Notice>{classroomMessage(toggle.error)}</Notice>}
    </section>
  );
}

/** What a student in a class-only group is told. */
export function ClassOnlyNotice() {
  return (
    <Notice tone="info">
      Bu guruh “faqat sinf” rejimida: siz “Hamkorlar” bo‘limida ko‘rinmaysiz va chatda faqat guruh
      ustozlari bilan yozisha olasiz.
    </Notice>
  );
}

const reasons: [ReportReason, string][] = [
  ["inappropriate_content", "Nomaqbul kontent"],
  ["harassment", "Haqorat yoki tazyiq"],
  ["spam_or_scam", "Spam yoki firibgarlik"],
  ["privacy", "Shaxsiy ma’lumotlar oshkor qilingan"],
  ["other", "Boshqa sabab"],
];
const reasonLabel = Object.fromEntries(reasons) as Record<string, string>;

/** Any member can report a group or its teacher to PeerSwap moderators. */
export function ReportGroup({ api, classId }: { api: ClassroomApi; classId: string }) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const send = useMutation({
    mutationFn: () => api.report(classId, reason as ReportReason, details),
    onSuccess: () => {
      setReason("");
      setDetails("");
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    send.mutate();
  };
  return (
    <details className="cls-panel">
      <summary className="cursor-pointer text-sm font-medium inline-flex items-center gap-2">
        <Flag aria-hidden="true" size={16} /> Shikoyat qilish
      </summary>
      <form className="cls-form mt-3" onSubmit={submit} aria-label="Guruh haqida shikoyat">
        <p className="cls-meta">
          Shikoyat PeerSwap moderatorlariga boradi. Ustoz kim shikoyat qilganini ko‘rmaydi.
        </p>
        <fieldset className="cls-field">
          <legend className="text-sm font-medium">Sabab</legend>
          {reasons.map(([value, label]) => (
            <label key={value} className="flex items-center gap-2">
              <input
                type="radio"
                name="cls-report-reason"
                checked={reason === value}
                onChange={() => setReason(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <div className="cls-field">
          <Label htmlFor="cls-report-details">
            {reason === "other" ? "Tafsilot" : "Tafsilot (ixtiyoriy)"}
          </Label>
          <Textarea
            id="cls-report-details"
            rows={3}
            maxLength={1000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>
        {send.isError && <Notice>{classroomMessage(send.error)}</Notice>}
        {send.isSuccess && (
          <Notice tone="success">Shikoyatingiz moderatorlarga yuborildi. Rahmat.</Notice>
        )}
        <div>
          <Button
            type="submit"
            variant="outline"
            disabled={!reason || (reason === "other" && !details.trim()) || send.isPending}
          >
            Yuborish
          </Button>
        </div>
      </form>
    </details>
  );
}

/** Erases the caller's Classroom data in every group; it stands in for an account-deletion hook. */
export function EraseMine({ api }: { api: ClassroomApi }) {
  const client = useQueryClient();
  const [sure, setSure] = useState(false);
  const erase = useMutation({
    mutationFn: () => api.eraseMine(),
    onSuccess: () => client.invalidateQueries({ queryKey: ["classroom"] }),
  });
  return (
    <details className="cls-panel">
      <summary className="cursor-pointer text-sm font-medium">
        Guruhlardagi ma’lumotlarimni o‘chirish
      </summary>
      <div className="cls-form mt-3">
        <p className="cls-meta">
          Barcha guruhlardagi ishlaringiz, qoralamalar, izohlar va fayllaringiz butunlay
          o‘chiriladi. Guruhlarda ismingiz o‘rniga “O‘chirilgan o‘quvchi” yoki “Sobiq ustoz”
          yoziladi. O‘zingiz yaratgan guruhlar bo‘lsa, avval ularni o‘chiring. O‘rganish bo‘limi, XP
          va profil o‘zgarmaydi. Bu amalni qaytarib bo‘lmaydi.
        </p>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />
          Tushundim, ma’lumotlarim qaytarib bo‘lmaydigan tarzda o‘chirilsin
        </label>
        {erase.isError && <Notice>{classroomMessage(erase.error)}</Notice>}
        {erase.isSuccess && (
          <Notice tone="success">
            Guruhlardagi ma’lumotlaringiz o‘chirildi ({erase.data.groups} ta guruh).
          </Notice>
        )}
        <div>
          <Button
            variant="destructive"
            disabled={!sure || erase.isPending}
            onClick={() => erase.mutate()}
          >
            Ma’lumotlarimni o‘chirish
          </Button>
        </div>
      </div>
    </details>
  );
}

const auditLabel: Record<string, string> = {
  admin_frozen: "Moderator to‘xtatdi",
  admin_unfrozen: "Moderator qayta ochdi",
  delete_requested: "O‘chirish so‘raldi",
  delete_cancelled: "O‘chirish bekor qilindi",
  member_erased: "A’zo ma’lumotlari o‘chirildi",
  created: "Guruh yaratildi",
  updated: "Sozlamalar o‘zgardi",
  code_rotated: "Kod almashtirildi",
  joined: "A’zo qo‘shildi",
  left: "A’zo chiqdi",
  member_approve: "A’zo tasdiqlandi",
  member_remove: "A’zo chiqarildi",
  coteacher_invited: "Yordamchi ustoz taklif qilindi",
  coteacher_joined: "Yordamchi ustoz qo‘shildi",
  coteacher_left: "Yordamchi ustoz chiqdi",
  coteacher_removed: "Yordamchi ustoz chiqarildi",
  assignment_created: "Topshiriq yaratildi",
  assignment_updated: "Topshiriq o‘zgardi",
  assignment_copied: "Topshiriq nusxalandi",
  post_created: "E’lon joylandi",
  post_deleted: "E’lon o‘chirildi",
  turned_in: "Ish topshirildi",
  unsubmitted: "Ish qaytarib olindi",
  exported_csv: "Jurnal CSV yuklandi",
};

/** Moderators (the `admin` claim) only; the server refuses everyone else. */
export function AdminReports() {
  const api = useClassroomApi();
  const client = useQueryClient();
  const [status, setStatus] = useState<"open" | "all">("open");
  const [audit, setAudit] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["classroom", api?.key, "admin-reports", status],
    enabled: !!api,
    retry: false,
    queryFn: () => api!.adminReports(status),
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["classroom"] });
  const freeze = useMutation({
    mutationFn: ({ classId, frozen }: { classId: string; frozen: boolean }) =>
      api!.adminFreeze(classId, frozen),
    onSuccess: refresh,
  });
  const resolve = useMutation({
    mutationFn: ({
      reportId,
      resolution,
    }: {
      reportId: string;
      resolution: "resolved" | "dismissed";
    }) => api!.adminResolve(reportId, resolution, ""),
    onSuccess: refresh,
  });
  if (!api) return <Notice>Guruhlar bu muhitda yoqilmagan.</Notice>;
  const error = freeze.error ?? resolve.error;
  return (
    <div className="cls">
      <PageHeading
        eyebrow="Moderatsiya"
        title="Ustozlar va shikoyatlar"
        description="Ustoz arizalarini tasdiqlang. Shikoyatni ko‘rib chiqing, kerak bo‘lsa guruhni vaqtincha to‘xtating."
      />
      <TeacherRequests api={api} />
      <LearningAccess api={api} />
      <div className="cls-toolbar">
        <Button
          size="sm"
          variant={status === "open" ? "default" : "outline"}
          onClick={() => setStatus("open")}
        >
          Ochiq
        </Button>
        <Button
          size="sm"
          variant={status === "all" ? "default" : "outline"}
          onClick={() => setStatus("all")}
        >
          Hammasi
        </Button>
      </div>
      {error && <Notice>{classroomMessage(error)}</Notice>}
      {query.isError ? (
        <Notice>{classroomMessage(query.error)}</Notice>
      ) : !query.data ? (
        <Loading />
      ) : query.data.reports.length === 0 ? (
        <Empty title="Shikoyatlar yo‘q" />
      ) : (
        <ul className="cls-posts">
          {query.data.reports.map((report) => (
            <ReportItem
              key={report.reportId}
              report={report}
              busy={freeze.isPending || resolve.isPending}
              showAudit={audit === report.reportId}
              onAudit={() => setAudit(audit === report.reportId ? null : report.reportId)}
              onFreeze={(frozen) => freeze.mutate({ classId: report.classId, frozen })}
              onResolve={(resolution) => resolve.mutate({ reportId: report.reportId, resolution })}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ReportItem({
  report,
  busy,
  showAudit,
  onAudit,
  onFreeze,
  onResolve,
}: {
  report: Report;
  busy: boolean;
  showAudit: boolean;
  onAudit: () => void;
  onFreeze: (frozen: boolean) => void;
  onResolve: (resolution: "resolved" | "dismissed") => void;
}) {
  const open = report.status === "open";
  return (
    <li className="cls-post" aria-label={`Shikoyat: ${report.classTitle}`}>
      <div className="cls-meta flex flex-wrap gap-x-3">
        <span className="inline-flex items-center gap-1">
          <ShieldAlert aria-hidden="true" size={15} /> {reasonLabel[report.reason] ?? report.reason}
        </span>
        <span>{report.reporterRole === "student" ? "O‘quvchidan" : "Ustozdan"}</span>
        <span>{formatDate(report.createdAt)}</span>
        <span>
          {open ? "Ochiq" : report.resolution === "dismissed" ? "Rad etilgan" : "Hal qilingan"}
        </span>
      </div>
      <h3>{report.classTitle}</h3>
      {report.details && <p className="cls-post-body">{report.details}</p>}
      <p className="cls-meta">
        Guruh holati:{" "}
        {report.classState === "frozen"
          ? "to‘xtatilgan"
          : report.classState === "deleting"
            ? "o‘chirilmoqda"
            : report.classState === "archived"
              ? "arxivlangan"
              : report.classState === "active"
                ? "faol"
                : "o‘chirilgan"}
      </p>
      <div className="cls-toolbar">
        {report.classState === "frozen" ? (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onFreeze(false)}>
            Qayta ochish
          </Button>
        ) : report.classState === "active" || report.classState === "archived" ? (
          <Button size="sm" variant="destructive" disabled={busy} onClick={() => onFreeze(true)}>
            Guruhni to‘xtatish
          </Button>
        ) : null}
        {open && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => onResolve("resolved")}
            >
              Hal qilindi
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => onResolve("dismissed")}
            >
              Rad etish
            </Button>
          </>
        )}
        <Button size="sm" variant="ghost" onClick={onAudit} aria-expanded={showAudit}>
          Guruh jurnali
        </Button>
      </div>
      {showAudit && <AuditLog reportId={report.reportId} />}
    </li>
  );
}

function AuditLog({ reportId }: { reportId: string }) {
  const api = useClassroomApi();
  const query = useQuery({
    queryKey: ["classroom", api?.key, "admin-audit", reportId],
    enabled: !!api,
    retry: false,
    queryFn: () => api!.adminAudit(reportId),
  });
  if (query.isError) return <Notice>{classroomMessage(query.error)}</Notice>;
  if (!query.data) return <Loading />;
  if (query.data.entries.length === 0) return <p className="cls-meta">Jurnal bo‘sh.</p>;
  return (
    <ol className="cls-meta" aria-label="Guruh jurnali">
      {query.data.entries.map((entry, i) => (
        <li key={i}>
          {formatDate(entry.at)} · {auditLabel[entry.type] ?? entry.type}
        </li>
      ))}
    </ol>
  );
}
