import { useMemo } from "react";
import { z } from "zod";
import { learningApi, persistenceRequested } from "@/features/learning/persistence/api";

/**
 * Classroom ("Guruh", docs/classroom/). Emulator-only and off by default: it rides the verified
 * Learning emulator binding, and the server also needs PEERSWAP_CLASSROOM=true.
 */
export const classroomEnabled =
  persistenceRequested && import.meta.env["VITE_CLASSROOM"] === "true";

const millis = z.number().nullable();
const role = z.enum(["owner", "coteacher", "student"]);
const membership = z.enum(["pending", "active", "removed", "left"]);
const language = z.enum(["python", "html", "css", "sql", "javascript", "text"]);
const submissionState = z.enum(["draft", "turned_in", "returned", "accepted"]);
const counts = z.object({ students: z.number(), pending: z.number(), coTeachers: z.number() });
const workCounts = z.object({ turnedIn: z.number(), returned: z.number(), accepted: z.number() });

const groupCard = z.object({
  classId: z.string(),
  role,
  membership,
  title: z.string(),
  subject: z.string(),
  teacherName: z.string(),
  state: z.enum(["active", "archived", "frozen"]),
  counts: counts.optional(),
});
const groups = z.object({ canTeach: z.boolean(), groups: z.array(groupCard) });
const created = z.object({
  classId: z.string(),
  code: z.string().optional(),
  replayed: z.boolean(),
});
const preview = z.object({
  classId: z.string(),
  title: z.string(),
  teacherName: z.string(),
  joinPolicy: z.enum(["open", "approval", "closed"]),
  membership: membership.nullable(),
  needsBirthYear: z.boolean(),
});
const joined = z.object({
  classId: z.string(),
  state: membership.nullable(),
  replayed: z.boolean(),
});
const base = z.object({
  classId: z.string(),
  title: z.string(),
  subject: z.string(),
  level: z.string(),
  description: z.string(),
  teacherName: z.string(),
  state: z.enum(["active", "archived", "frozen"]),
});
const member = z.object({
  uid: z.string(),
  role,
  state: membership,
  displayName: z.string(),
  joinedAt: millis,
});
const group = z.union([
  z.object({
    role: z.enum(["owner", "coteacher"]),
    membership: z.literal("active"),
    group: base.extend({
      joinPolicy: z.enum(["open", "approval", "closed"]),
      code: z.string(),
      settings: z.object({ rosterVisibleToStudents: z.boolean() }),
      limits: z.object({ maxStudents: z.number() }),
      counts,
      createdAt: millis,
    }),
    members: z.array(member),
  }),
  z.object({
    role: z.literal("student"),
    membership,
    displayName: z.string().optional(),
    group: base,
    roster: z.array(z.object({ displayName: z.string(), role })).optional(),
  }),
]);
const learningRef = z
  .object({
    releaseId: z.string(),
    courseId: z.string(),
    lessonId: z.string(),
    lessonRevision: z.string(),
    formative: z.boolean(),
  })
  .nullable();
const progress = z
  .object({
    state: z.enum(["not_started", "in_progress", "completed"]),
    verified: z.number(),
    total: z.number(),
  })
  .nullable();
const summary = z.object({
  students: z.number(),
  completed: z.number(),
  inProgress: z.number(),
  notStarted: z.number(),
  needsReview: z.number(),
  overdue: z.number(),
});
const assignment = z.object({
  assignmentId: z.string(),
  kind: z.enum(["practical_task", "learning_lesson"]),
  learning: learningRef,
  title: z.string(),
  instructions: z.string(),
  language,
  starterCode: z.string(),
  dueAt: millis,
  allowLate: z.boolean(),
  maxResubmissions: z.number(),
  state: z.enum(["draft", "published", "closed", "deleted"]),
  publishedAt: millis,
  createdAt: millis,
});
const assignmentList = z.union([
  z.object({
    role: z.literal("teacher"),
    assignments: z.array(assignment.extend({ counts: workCounts, summary })),
  }),
  z.object({
    role: z.literal("student"),
    assignments: z.array(
      assignment.extend({
        submission: submissionState.nullable(),
        progress,
        late: z.boolean(),
        missing: z.boolean(),
      }),
    ),
  }),
]);
const submission = z
  .object({
    state: submissionState,
    version: z.number(),
    late: z.boolean(),
    turnedInAt: millis,
    resubmissions: z.number(),
    reviewStarted: z.boolean(),
    returnedAt: millis,
    acceptedAt: millis,
  })
  .nullable();
const content = { text: z.string(), code: z.string(), link: z.string() };
const version = z.object({ number: z.number(), ...content, createdAt: millis, late: z.boolean() });
const comment = z.object({
  commentId: z.string(),
  authorRole: z.enum(["teacher", "student"]),
  authorName: z.string(),
  body: z.string(),
  createdAt: millis,
});
const assignmentDetail = z.union([
  z.object({
    role: z.literal("teacher"),
    assignment: assignment.extend({ counts: workCounts }),
    students: z.array(
      z.object({
        uid: z.string(),
        displayName: z.string(),
        submission,
        progress,
        missing: z.boolean(),
      }),
    ),
  }),
  z.object({
    role: z.literal("student"),
    assignment,
    submission,
    progress,
    draft: z.object({ ...content, savedAt: millis }).nullable(),
    missing: z.boolean(),
    versions: z.array(version),
    comments: z.array(comment),
  }),
]);
const thread = z.object({
  assignment,
  student: z.object({ uid: z.string(), displayName: z.string(), state: z.string() }),
  submission,
  versions: z.array(version),
  comments: z.array(comment),
});
const queue = z.object({
  items: z.array(
    z.object({
      assignmentId: z.string(),
      assignmentTitle: z.string(),
      studentUid: z.string(),
      displayName: z.string(),
      version: z.number(),
      late: z.boolean(),
      turnedInAt: millis,
    }),
  ),
});
const any = z.unknown();

export type GroupCard = z.infer<typeof groupCard>;
export type GroupDetail = z.infer<typeof group>;
export type Assignment = z.infer<typeof assignment>;
export type AssignmentList = z.infer<typeof assignmentList>;
export type AssignmentDetail = z.infer<typeof assignmentDetail>;
export type SubmissionThread = z.infer<typeof thread>;
export type Content = { text: string; code: string; link: string };
export type Language = z.infer<typeof language>;
export type SubmissionState = z.infer<typeof submissionState>;
export type LessonProgress = z.infer<typeof progress>;
export type Summary = z.infer<typeof summary>;

export function useClassroomApi() {
  return useMemo(() => {
    const api = classroomEnabled ? learningApi() : null;
    if (!api) return null;
    const call = api.call;
    return {
      key: api.key,
      listMine: () => call("classroomListMine", {}, groups),
      create: (data: Record<string, unknown>) => call("classroomCreate", data, created),
      update: (data: Record<string, unknown>) => call("classroomUpdate", data, any),
      rotateCode: (classId: string) => call("classroomRotateCode", { classId }, any),
      archive: (classId: string) => call("classroomArchive", { classId }, any),
      preview: (code: string) => call("classroomPreviewJoin", { code }, preview),
      join: (data: Record<string, unknown>) => call("classroomJoin", data, joined),
      leave: (classId: string) => call("classroomLeave", { classId }, any),
      memberAction: (data: Record<string, unknown>) => call("classroomMemberAction", data, any),
      get: (classId: string) => call("classroomGet", { classId }, group),
      assignments: (classId: string) =>
        call("classroomAssignmentList", { classId }, assignmentList),
      assignment: (classId: string, assignmentId: string) =>
        call("classroomAssignmentGet", { classId, assignmentId }, assignmentDetail),
      saveAssignment: (data: Record<string, unknown>) =>
        call("classroomAssignmentSave", data, z.object({ assignmentId: z.string() })),
      setAssignmentState: (classId: string, assignmentId: string, state: string) =>
        call("classroomAssignmentState", { classId, assignmentId, state }, any),
      saveDraft: (classId: string, assignmentId: string, content: Content) =>
        call("classroomDraftSave", { classId, assignmentId, content }, any),
      turnIn: (classId: string, assignmentId: string, content: Content) =>
        call("classroomTurnIn", { classId, assignmentId, content }, any),
      unsubmit: (classId: string, assignmentId: string) =>
        call("classroomUnsubmit", { classId, assignmentId }, any),
      submission: (classId: string, assignmentId: string, studentUid: string) =>
        call("classroomSubmissionGet", { classId, assignmentId, studentUid }, thread),
      queue: (classId: string) => call("classroomReviewQueue", { classId }, queue),
      review: (data: Record<string, unknown>) => call("classroomReview", data, any),
      comment: (data: Record<string, unknown>) => call("classroomComment", data, any),
    };
  }, []);
}

export type ClassroomApi = NonNullable<ReturnType<typeof useClassroomApi>>;

const messages: Record<string, string> = {
  not_found: "Bunday guruh kodi topilmadi. Kodni tekshirib qayta kiriting.",
  code_replaced: "Bu kod almashtirilgan. Ustozingizdan yangi kodni so‘rang.",
  not_joinable: "Bu guruhga hozir qo‘shilib bo‘lmaydi.",
  join_closed: "Ustoz guruhga qo‘shilishni yopib qo‘ygan.",
  removed: "Siz bu guruhdan chiqarilgansiz. Ustozingizga murojaat qiling.",
  class_full: "Guruhda bo‘sh joy qolmagan.",
  age: "Guruhlar hozircha faqat 16 yoshdan katta o‘quvchilar uchun.",
  birthYear: "Tug‘ilgan yilingizni to‘g‘ri kiriting.",
  consent: "Davom etish uchun roziligingizni belgilang.",
  rate_limit: "Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.",
  teacher: "Guruh yaratish uchun ustoz sifatida tasdiqlangan bo‘lishingiz kerak.",
  teacher_age: "Ustozlar 18 yoshdan katta bo‘lishi kerak.",
  group_limit: "Tarifingiz bo‘yicha guruhlar soni chegarasiga yetdingiz.",
  title: "Nom 3 tadan 120 tagacha belgidan iborat bo‘lsin.",
  dueAt: "Muddat o‘tib ketgan sanani tanlab bo‘lmaydi.",
  past_due: "Topshirish muddati tugagan.",
  assignment_state: "Bu topshiriq hozir qabul qilinmaydi.",
  submission_state: "Ish allaqachon topshirilgan.",
  resubmit_limit: "Qayta topshirishlar soni tugagan.",
  review_started: "Ustoz tekshirishni boshlagan, endi qaytarib olib bo‘lmaydi.",
  empty: "Topshirishdan oldin javob yozing.",
  comment: "Qaytarishdan oldin izoh yozing.",
  link: "Havola https:// bilan boshlanishi kerak.",
  class_state: "Guruh arxivlangan yoki to‘xtatilgan.",
  disabled: "Guruhlar bu muhitda yoqilmagan.",
  learning: "Bu darsni biriktirib bo‘lmaydi. Ro‘yxatdan boshqa darsni tanlang.",
  kind: "Bu dars topshiriq sifatida yuborilmaydi: uni O‘rganish bo‘limida bajaring.",
};

export function classroomMessage(error: unknown) {
  const reason = (error as { details?: { reason?: string } } | null)?.details?.reason;
  return (reason && messages[reason]) || "So‘rovni bajarib bo‘lmadi. Qayta urinib ko‘ring.";
}

export const languageLabel: Record<Language, string> = {
  python: "Python",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
  javascript: "JavaScript",
  text: "Matn",
};

const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

/** "7-dekabr, 15:36" in Tashkent time; built by hand because browsers' uz-UZ data is uneven. */
export function formatDate(ms: number | null) {
  if (ms === null) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Tashkent",
    })
      .formatToParts(ms)
      .map((part) => [part.type, part.value]),
  );
  const month = months[Number(parts["month"]) - 1] ?? "";
  return `${Number(parts["day"])}-${month}, ${parts["hour"]}:${parts["minute"]}`;
}
