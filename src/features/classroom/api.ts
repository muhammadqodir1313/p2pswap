import { useMemo } from "react";
import { z } from "zod";
import { learningApi, persistenceRequested } from "@/features/learning/persistence/api";
import { auth } from "@/lib/firebase";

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
const classState = z.enum(["active", "archived", "frozen", "deleting"]);
const fileSummary = z.object({
  fileId: z.string(),
  name: z.string(),
  label: z.string(),
  size: z.number(),
});
const files = z.array(fileSummary).default([]);
const workCounts = z.object({ turnedIn: z.number(), returned: z.number(), accepted: z.number() });

const groupCard = z.object({
  classId: z.string(),
  role,
  membership,
  title: z.string(),
  subject: z.string(),
  teacherName: z.string(),
  state: classState,
  counts: counts.optional(),
});
const teacherStatus = z.enum(["requested", "eligible", "suspended", "rejected"]);
export type TeacherStatus = z.infer<typeof teacherStatus>;
const groups = z.object({
  canTeach: z.boolean(),
  teacherStatus: teacherStatus.nullable().catch(null),
  groups: z.array(groupCard),
});
const teacherRequests = z.object({
  items: z.array(
    z.object({
      uid: z.string(),
      status: teacherStatus,
      displayName: z.string(),
      about: z.string(),
      requestedAt: z.number().nullable(),
    }),
  ),
});
export type TeacherRequest = z.infer<typeof teacherRequests>["items"][number];
const learningAccessList = z.object({
  items: z.array(
    z.object({ uid: z.string(), displayName: z.string(), grantedAt: z.number().nullable() }),
  ),
});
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
  joinAs: z.enum(["student", "coteacher"]).default("student"),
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
  state: classState,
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
      codeExpiresAt: millis.default(null),
      purgeAfter: millis.default(null),
      usageBytes: z.number().default(0),
      coteacherCode: z.string().nullable().optional(),
      coteacherCodeExpiresAt: millis.optional(),
      settings: z.object({
        rosterVisibleToStudents: z.boolean(),
        classOnlyMode: z.boolean().default(false),
      }),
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
    classOnlyMode: z.boolean().default(false),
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
const rubricItem = z.object({ id: z.string(), label: z.string(), maxPoints: z.number() });
const grading = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("none") }),
  z.object({ mode: z.literal("done") }),
  z.object({ mode: z.literal("points"), maxPoints: z.number(), rubric: z.array(rubricItem) }),
]);
const audience = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("all") }),
  z.object({ mode: z.literal("selected"), uids: z.array(z.string()) }),
]);
const grade = z
  .object({
    points: z.number().nullable(),
    rubricScores: z.record(z.string(), z.number()).nullable(),
  })
  .nullable();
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
  state: z.enum(["draft", "scheduled", "published", "closed", "deleted"]),
  publishAt: millis.default(null),
  publishedAt: millis,
  grading: grading.default({ mode: "none" }),
  audience: audience.default({ mode: "all" }),
  files,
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
    grade: grade.default(null),
  })
  .nullable();
const content = { text: z.string(), code: z.string(), link: z.string(), files };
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
const invite = z.object({ classId: z.string(), code: z.string(), expiresAt: z.number() });
const post = z.object({
  postId: z.string(),
  kind: z.enum(["announcement", "material"]),
  title: z.string(),
  body: z.string(),
  link: z.string(),
  files,
  authorName: z.string(),
  mine: z.boolean(),
  createdAt: millis,
});
const posts = z.object({ canPost: z.boolean(), posts: z.array(post) });
const notification = z.object({
  notificationId: z.string(),
  classId: z.string(),
  classTitle: z.string(),
  kind: z.string(),
  title: z.string(),
  assignmentId: z.string().nullable().optional(),
  createdAt: millis,
  readAt: millis,
});
const inbox = z.object({ unread: z.number(), items: z.array(notification) });
const cell = z
  .object({ status: z.string(), late: z.boolean(), points: z.number().nullable() })
  .nullable();
const gradebook = z.object({
  assignments: z.array(
    z.object({
      assignmentId: z.string(),
      title: z.string(),
      kind: z.enum(["practical_task", "learning_lesson"]),
      dueAt: millis,
      maxPoints: z.number().nullable(),
    }),
  ),
  students: z.array(z.object({ uid: z.string(), displayName: z.string() })),
  cells: z.record(z.string(), z.record(z.string(), cell)),
});
const uploaded = fileSummary;
const download = z.object({
  fileId: z.string(),
  name: z.string(),
  type: z.string(),
  size: z.number(),
  data: z.string(),
});
const report = z.object({
  reportId: z.string(),
  classId: z.string(),
  classTitle: z.string(),
  classState: classState.nullable(),
  reporterRole: z.string(),
  reason: z.string(),
  details: z.string(),
  status: z.string(),
  resolution: z.string().nullable(),
  createdAt: millis,
});
const audit = z.object({
  classId: z.string(),
  entries: z.array(
    z.object({
      type: z.string(),
      at: millis,
      actorUid: z.string().nullable(),
      targetUid: z.string().nullable(),
      assignmentId: z.string().nullable(),
    }),
  ),
});
const template = z.object({
  templateId: z.string(),
  kind: z.enum(["practical_task", "learning_lesson"]).nullable(),
  title: z.string().nullable(),
  instructions: z.string().nullable(),
  language: language.nullable(),
  starterCode: z.string().nullable(),
  allowLate: z.boolean().nullable(),
  maxResubmissions: z.number().nullable(),
  learning: z.object({ releaseId: z.string(), lessonId: z.string() }).nullable(),
  grading: grading.nullable(),
  createdAt: millis,
});

export type GroupCard = z.infer<typeof groupCard>;
export type GroupDetail = z.infer<typeof group>;
export type Assignment = z.infer<typeof assignment>;
export type AssignmentList = z.infer<typeof assignmentList>;
export type AssignmentDetail = z.infer<typeof assignmentDetail>;
export type SubmissionThread = z.infer<typeof thread>;
export type FileSummary = z.infer<typeof fileSummary>;
export type Content = { text: string; code: string; link: string; files: FileSummary[] };
const wire = (content: Content) => ({ ...content, files: content.files.map((f) => f.fileId) });
export type FilePurpose = "submission" | "assignment" | "post";
export type ClassState = z.infer<typeof classState>;
export type Report = z.infer<typeof report>;
export type ReportReason =
  "inappropriate_content" | "harassment" | "spam_or_scam" | "privacy" | "other";
export type Language = z.infer<typeof language>;
export type SubmissionState = z.infer<typeof submissionState>;
export type LessonProgress = z.infer<typeof progress>;
export type Summary = z.infer<typeof summary>;
export type Grading = z.infer<typeof grading>;
export type Grade = z.infer<typeof grade>;
export type Audience = z.infer<typeof audience>;
export type Post = z.infer<typeof post>;
export type ClassroomNotification = z.infer<typeof notification>;
export type Gradebook = z.infer<typeof gradebook>;
export type Template = z.infer<typeof template>;

// Phase 7: attendance (inside the group only) and similarity hints for teachers.
export const attendanceStatuses = ["present", "late", "absent", "excused"] as const;
export type AttendanceStatus = (typeof attendanceStatuses)[number];
const attendanceStatus = z.enum(attendanceStatuses);
const attendance = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("teacher"),
    roster: z.array(z.object({ uid: z.string(), displayName: z.string() })),
    days: z.array(
      z.object({
        date: z.string(),
        note: z.string(),
        marks: z.record(z.string(), attendanceStatus),
      }),
    ),
  }),
  z.object({
    role: z.literal("student"),
    days: z.array(
      z.object({ date: z.string(), note: z.string(), status: attendanceStatus.nullable() }),
    ),
  }),
]);
export type Attendance = z.infer<typeof attendance>;
const person = z.object({ uid: z.string(), displayName: z.string() });
const similarity = z.object({
  turnedIn: z.number(),
  compared: z.number(),
  pairs: z.array(z.object({ a: person, b: person, score: z.number() })),
});
export type Similarity = z.infer<typeof similarity>;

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
      setAssignmentState: (
        classId: string,
        assignmentId: string,
        state: string,
        publishAt?: number,
      ) =>
        call(
          "classroomAssignmentState",
          { classId, assignmentId, state, ...(publishAt ? { publishAt } : {}) },
          any,
        ),
      saveDraft: (classId: string, assignmentId: string, content: Content) =>
        call("classroomDraftSave", { classId, assignmentId, content: wire(content) }, any),
      turnIn: (classId: string, assignmentId: string, content: Content) =>
        call("classroomTurnIn", { classId, assignmentId, content: wire(content) }, any),
      unsubmit: (classId: string, assignmentId: string) =>
        call("classroomUnsubmit", { classId, assignmentId }, any),
      submission: (classId: string, assignmentId: string, studentUid: string) =>
        call("classroomSubmissionGet", { classId, assignmentId, studentUid }, thread),
      queue: (classId: string) => call("classroomReviewQueue", { classId }, queue),
      review: (data: Record<string, unknown>) => call("classroomReview", data, any),
      comment: (data: Record<string, unknown>) => call("classroomComment", data, any),
      inviteCoteacher: (classId: string) => call("classroomInviteCoteacher", { classId }, invite),
      gradebook: (classId: string) => call("classroomGradebook", { classId }, gradebook),
      exportCsv: (classId: string) =>
        call(
          "classroomExportCsv",
          { classId },
          z.object({ filename: z.string(), csv: z.string() }),
        ),
      copyAssignment: (classId: string, assignmentId: string, targetClassId: string) =>
        call(
          "classroomAssignmentCopy",
          { classId, assignmentId, targetClassId },
          z.object({ assignmentId: z.string() }).passthrough(),
        ),
      posts: (classId: string) => call("classroomPostList", { classId }, posts),
      savePost: (data: Record<string, unknown>) =>
        call("classroomPostSave", data, z.object({ postId: z.string() })),
      deletePost: (classId: string, postId: string) =>
        call("classroomPostDelete", { classId, postId }, any),
      notifications: () => call("classroomNotifications", {}, inbox),
      markRead: (data: { ids?: string[]; all?: boolean }) =>
        call("classroomNotificationsRead", data, any),
      saveTemplate: (classId: string, assignmentId: string) =>
        call(
          "classroomTemplateSave",
          { classId, assignmentId },
          z.object({ templateId: z.string() }),
        ),
      templates: () =>
        call("classroomTemplateList", {}, z.object({ templates: z.array(template) })),
      deleteTemplate: (templateId: string) => call("classroomTemplateDelete", { templateId }, any),
      upload: (data: {
        classId: string;
        purpose: FilePurpose;
        assignmentId?: string;
        name: string;
        data: string;
      }) => call("classroomFileUpload", data, uploaded),
      download: (classId: string, fileId: string) =>
        call("classroomFileGet", { classId, fileId }, download),
      discardFile: (classId: string, fileId: string) =>
        call("classroomFileDiscard", { classId, fileId }, any),
      deleteGroup: (classId: string, confirmTitle: string) =>
        call(
          "classroomDelete",
          { classId, confirmTitle },
          z.object({ classId: z.string(), purgeAfter: z.number() }).passthrough(),
        ),
      cancelDelete: (classId: string) => call("classroomDeleteCancel", { classId }, any),
      report: (classId: string, reason: ReportReason, details: string) =>
        call("classroomReport", { classId, reason, details }, z.object({ reportId: z.string() })),
      eraseMine: () =>
        call(
          "classroomEraseMine",
          { confirm: true },
          z.object({ groups: z.number() }).passthrough(),
        ),
      requestTeacher: (about: string) => call("classroomTeacherRequest", { about }, any),
      teacherRequests: (status: TeacherStatus) =>
        call("classroomTeacherRequests", { status }, teacherRequests),
      setTeacher: (uid: string, status: "eligible" | "suspended" | "rejected") =>
        call("classroomSetTeacher", { uid, status }, any),
      learningAccessList: () =>
        call("classroomLearningAccess", { action: "list" }, learningAccessList),
      setLearningAccess: (user: string, grant: boolean) =>
        call("classroomLearningAccess", { action: grant ? "grant" : "revoke", user }, any),
      /** Reads a fresh token, so a grant shows without signing in again. */
      hasLearningAccess: async () =>
        (await auth.currentUser?.getIdTokenResult(true))?.claims["learningPilot"] === true,
      adminReports: (status: "open" | "all") =>
        call("classroomAdminReports", { status }, z.object({ reports: z.array(report) })),
      adminFreeze: (classId: string, frozen: boolean) =>
        call("classroomAdminFreeze", { classId, frozen }, any),
      adminResolve: (reportId: string, resolution: "resolved" | "dismissed", note: string) =>
        call("classroomAdminResolve", { reportId, resolution, note }, any),
      adminAudit: (reportId: string) => call("classroomAdminAudit", { reportId }, audit),
      setClassOnly: (classId: string, enabled: boolean) =>
        call(
          "classroomSetClassOnly",
          { classId, enabled },
          z.object({ classOnlyMode: z.boolean(), students: z.number() }).passthrough(),
        ),
      attendance: (classId: string) => call("classroomAttendanceList", { classId }, attendance),
      saveAttendance: (
        classId: string,
        date: string,
        marks: Record<string, AttendanceStatus>,
        note: string,
      ) => call("classroomAttendanceSave", { classId, date, marks, note }, any),
      similarity: (classId: string, assignmentId: string) =>
        call("classroomSimilarity", { classId, assignmentId }, similarity),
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
  code_expired: "Bu kodning muddati tugagan. Ustozdan yangi kodni so‘rang.",
  coteacher_limit: "Guruhda yordamchi ustozlar soni chegarasiga yetildi (4 ta).",
  already_student: "Siz bu guruhda o‘quvchisiz, yordamchi ustoz bo‘la olmaysiz.",
  pro_only: "CSV eksport faqat Pro tarifida mavjud.",
  grading: "Baholash usulini tanlang.",
  rubric: "Mezonlar nomi va ballarini to‘g‘ri kiriting (eng ko‘pi 12 ta).",
  grade: "Ballni 0 dan eng yuqori ballgacha bo‘lgan butun son bilan kiriting.",
  maxPoints: "Eng yuqori ball 1 dan 1000 gacha bo‘lsin.",
  audience: "Kamida bitta faol o‘quvchini tanlang.",
  publishAt: "E’lon vaqtini kelajakdagi sanaga (90 kun ichida) qo‘ying.",
  codeExpiresAt: "Kod muddatini kelajakdagi sanaga (bir yil ichida) qo‘ying.",
  template_limit: "Shablonlar soni chegarasiga yetdingiz (100 ta).",
  post: "E’lon yoki material matnini to‘ldiring.",
  body: "Matn juda uzun yoki bo‘sh.",
  postId: "Bu yozuv topilmadi.",
  fresh_auth: "Xavfsizlik uchun hisobingizdan chiqib, qayta kiring va 5 daqiqa ichida takrorlang.",
  confirm: "Guruh nomini aynan bir xil yozing.",
  owner_groups:
    "Avval o‘zingiz yaratgan guruhlarni o‘chiring yoki arxivlang, keyin ma’lumotlarni o‘chiring.",
  file_type:
    "Bu fayl turi qabul qilinmaydi. PDF, rasm, Word, Excel, PowerPoint yoki matn/kod faylini yuklang.",
  file_size: "Fayl hajmi 3 MB dan oshmasin.",
  file_quota: "Guruhning fayl xotirasi to‘lgan. Eski fayllarni o‘chiring yoki Pro tarifiga o‘ting.",
  file_staged: "Biriktirilmagan fayllar juda ko‘p. Avval ularni ishlating yoki olib tashlang.",
  files: "Bitta javobga eng ko‘pi 3 ta fayl biriktiriladi.",
  file_name: "Fayl nomi noto‘g‘ri.",
  file_bound: "Bu fayl allaqachon biriktirilgan, uni bu yerdan o‘chirib bo‘lmaydi.",
  file: "Faylni o‘qib bo‘lmadi. Qayta tanlab ko‘ring.",
  details: "Shikoyat tafsilotini yozing (eng ko‘pi 1000 belgi).",
  reason: "Shikoyat sababini tanlang.",
  admin: "Bu sahifa faqat moderatorlar uchun.",
  user: "Bunday foydalanuvchi topilmadi. ID yoki emailni tekshiring.",
  action: "So‘rovni bajarib bo‘lmadi.",
  date: "Bugungi yoki o‘tgan sanani tanlang (eng ko‘pi bir yil oldingi).",
  marks: "Davomat belgilari noto‘g‘ri.",
  student: "Faqat guruhning faol o‘quvchilarini belgilash mumkin.",
  note: "Izoh 120 belgidan oshmasin.",
  about: "Nima va qayerda dars berishingizni 20 tadan 500 tagacha belgida yozing.",
  already_teacher: "Siz allaqachon ustoz sifatida tasdiqlangansiz.",
  teacher_suspended: "Ustozlik huquqingiz to‘xtatilgan. Yordam xizmatiga murojaat qiling.",
  request_wait: "Arizangiz rad etilgan. Yangi arizani 30 kundan keyin yuborishingiz mumkin.",
  eligibility: "Avval profilingizni to‘ldiring.",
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

/** "7-dekabr" for a YYYY-MM-DD day (attendance). */
export function formatDay(day: string) {
  const [, month, date] = day.split("-").map(Number);
  return `${date}-${months[(month ?? 1) - 1] ?? ""}`;
}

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
