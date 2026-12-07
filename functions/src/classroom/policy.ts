import { randomInt } from "node:crypto";
import { HttpsError } from "firebase-functions/v2/https";

// Classroom ("Guruh") policy: pure rules shared by the service and tests.
// Spec: docs/classroom/SPEC.md, decisions D1–D5 in docs/classroom/DECISIONS.md.

export const classroomPolicy = {
  limits: {
    free: { groups: 2, students: 40 },
    pro: { groups: 20, students: 150 },
  },
  hardStudentCeiling: 250,
  minStudentAge: 16,
  minTeacherAge: 18,
  codeLength: 8,
  codeAlphabet: "ABCDEFGHJKMNPQRSTUVWXYZ23456789",
  previewFailuresPerHour: 10,
  createsPerDay: 5,
  listPage: 50,
} as const;

export type ClassPlan = keyof typeof classroomPolicy.limits;
export type Role = "owner" | "coteacher" | "student";
export type MemberState = "pending" | "active" | "removed" | "left";
export type ClassState = "active" | "archived" | "frozen";
export type JoinPolicy = "open" | "approval" | "closed";
export type MemberAction = "approve" | "reject" | "remove" | "restore" | "rename";

export const levels = ["beginner", "intermediate", "advanced", "university"] as const;
export const joinPolicies: readonly JoinPolicy[] = ["open", "approval", "closed"];
export const memberActions: readonly MemberAction[] = [
  "approve",
  "reject",
  "remove",
  "restore",
  "rename",
];

export function classroomError(code: ConstructorParameters<typeof HttpsError>[0], reason: string) {
  return new HttpsError(code, "Guruh so‘rovini bajarib bo‘lmadi.", { reason });
}
export const invalid = (reason = "input") => classroomError("invalid-argument", reason);

export const planOf = (value: unknown): ClassPlan => (value === "pro" ? "pro" : "free");

export function limitsFor(plan: unknown) {
  const limits = classroomPolicy.limits[planOf(plan)];
  return {
    maxGroups: limits.groups,
    maxStudents: Math.min(limits.students, classroomPolicy.hardStudentCeiling),
  };
}

/** Uniform 8-character code from an alphabet without 0/O, 1/I/L. */
export function generateCode(pick: (max: number) => number = randomInt) {
  const { codeAlphabet, codeLength } = classroomPolicy;
  let code = "";
  for (let i = 0; i < codeLength; i++) code += codeAlphabet[pick(codeAlphabet.length)];
  return code;
}

/** Accepts what a student types: lower case, spaces and dashes are tolerated. */
export function normalizeCode(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 32) return null;
  const code = raw.replace(/[\s-]/g, "").toUpperCase();
  const { codeAlphabet, codeLength } = classroomPolicy;
  if (code.length !== codeLength) return null;
  for (const char of code) if (!codeAlphabet.includes(char)) return null;
  return code;
}

/** True when the text holds a control character (tab, CR and LF are allowed when multiline). */
export function hasControl(value: string, multiline = false) {
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (multiline && (code === 9 || code === 10 || code === 13)) continue;
    if (code < 32 || code === 127) return true;
  }
  return false;
}

/** Trimmed single-line text within bounds, or throws invalid(field). */
export function text(raw: unknown, field: string, min: number, max: number) {
  if (typeof raw !== "string") throw invalid(field);
  const value = raw.trim().replace(/\s+/g, " ");
  if (value.length < min || value.length > max || hasControl(value)) throw invalid(field);
  return value;
}

export function optionalText(raw: unknown, field: string, max: number) {
  if (raw === undefined || raw === null || raw === "") return "";
  if (typeof raw !== "string" || raw.length > max * 2) throw invalid(field);
  const value = raw.trim();
  if (value.length > max || hasControl(value, true)) throw invalid(field);
  return value;
}

export function oneOf<T extends string>(raw: unknown, allowed: readonly T[], field: string): T {
  if (typeof raw !== "string" || !allowed.includes(raw as T)) throw invalid(field);
  return raw as T;
}

export const requestIdPattern = /^[a-zA-Z0-9_-]{8,64}$/;
export const uidPattern = /^[a-zA-Z0-9_-]{1,128}$/;
export const classIdPattern = /^[a-f0-9]{32}$/;

export function requestId(raw: unknown) {
  if (typeof raw !== "string" || !requestIdPattern.test(raw)) throw invalid("requestId");
  return raw;
}

export function classId(raw: unknown) {
  if (typeof raw !== "string" || !classIdPattern.test(raw)) throw invalid("classId");
  return raw;
}

export function uid(raw: unknown) {
  if (typeof raw !== "string" || !uidPattern.test(raw)) throw invalid("uid");
  return raw;
}

/** Year in Asia/Tashkent (UTC+05:00). */
export const tashkentYear = (at: number) => new Date(at + 5 * 3_600_000).getUTCFullYear();

/**
 * D4: self-declared birth year. The age is the year difference, so a learner who turns 16 later
 * this calendar year is admitted (documented in docs/classroom/KNOWN_LIMITATIONS.md).
 */
export function birthYear(raw: unknown, now: number) {
  const year = tashkentYear(now);
  if (!Number.isSafeInteger(raw) || (raw as number) < year - 120 || (raw as number) > year)
    throw invalid("birthYear");
  return raw as number;
}

export const ageInYear = (born: number, now: number) => tashkentYear(now) - born;

/** Who may run which roster action, from which member state. */
export function memberTransition(
  action: MemberAction,
  actorRole: Role,
  target: { role: Role; state: MemberState },
): MemberState {
  if (target.role !== "student") throw classroomError("permission-denied", "target_role");
  if (actorRole === "student") throw classroomError("permission-denied", "role");
  // Co-teachers may only decide on pending students (spec §3).
  if (actorRole === "coteacher" && action !== "approve" && action !== "reject")
    throw classroomError("permission-denied", "role");
  const from = target.state;
  const to: Partial<Record<MemberAction, [MemberState[], MemberState]>> = {
    approve: [["pending"], "active"],
    reject: [["pending"], "removed"],
    remove: [["active"], "removed"],
    restore: [["removed"], "active"],
    rename: [["pending", "active"], from],
  };
  const rule = to[action];
  if (!rule || !rule[0].includes(from)) throw classroomError("failed-precondition", "member_state");
  return rule[1];
}

/** Counter deltas for a member state change, so `counts` stays exact in one transaction. */
export function countDelta(from: MemberState | null, to: MemberState) {
  const delta = { students: 0, pending: 0 };
  if (from === "active") delta.students--;
  if (from === "pending") delta.pending--;
  if (to === "active") delta.students++;
  if (to === "pending") delta.pending++;
  return delta;
}

/** Joining: who may (re)join, and into which state. */
export function joinState(
  policy: JoinPolicy,
  existing: MemberState | null,
): MemberState | "already" {
  if (existing === "active" || existing === "pending") return "already";
  if (existing === "removed") throw classroomError("permission-denied", "removed");
  if (policy === "closed") throw classroomError("failed-precondition", "join_closed");
  return policy === "approval" ? "pending" : "active";
}

/** A rolling fixed-window counter: returns the next window state or throws when exhausted. */
export function consumeWindow(
  current: { windowStart?: unknown; count?: unknown } | undefined,
  now: number,
  windowMs: number,
  max: number,
) {
  const start =
    typeof current?.windowStart === "number" && now - current.windowStart < windowMs
      ? current.windowStart
      : now;
  const count =
    start === current?.windowStart && Number.isSafeInteger(current?.count)
      ? (current!.count as number)
      : 0;
  if (count >= max) throw classroomError("resource-exhausted", "rate_limit");
  return { windowStart: start, count: count + 1 };
}

// ---- Phase 2: assignments, submissions, review -------------------------------------------------

export const workPolicy = {
  instructions: 8_000,
  starterCode: 20_000,
  text: 20_000,
  code: 65_536,
  link: 500,
  comment: 2_000,
  maxResubmissionsDefault: 3,
  maxResubmissionsCeiling: 10,
  draftsPerMinute: 30,
  commentsPer10Min: 30,
  listPage: 100,
} as const;

export const languages = ["python", "html", "css", "sql", "javascript", "text"] as const;
export type Language = (typeof languages)[number];
export type AssignmentState = "draft" | "scheduled" | "published" | "closed" | "deleted";
export type SubmissionState = "draft" | "turned_in" | "returned" | "accepted";
export type ReviewAction = "start" | "return" | "accept" | "reopen" | "grade";
export const reviewActions: readonly ReviewAction[] = [
  "start",
  "return",
  "accept",
  "reopen",
  "grade",
];

/** Multiline text with tabs and newlines allowed; empty string when absent. */
export function multiline(raw: unknown, field: string, max: number) {
  if (raw === undefined || raw === null) return "";
  if (typeof raw !== "string" || raw.length > max || hasControl(raw, true)) throw invalid(field);
  return raw;
}

export type Content = { text: string; code: string; link: string };

/** A student's work: free text, code and one optional https link (shown as text, never fetched). */
export function parseContent(raw: unknown): Content {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid("content");
  const data = raw as Record<string, unknown>;
  const link = optionalText(data.link, "link", workPolicy.link);
  if (link && !/^https:\/\/[^\s<>"]+$/.test(link)) throw invalid("link");
  return {
    text: multiline(data.text, "text", workPolicy.text),
    code: multiline(data.code, "code", workPolicy.code),
    link,
  };
}

export const emptyContent = (content: Content) =>
  !content.text.trim() && !content.code.trim() && !content.link;

/** Due date as epoch milliseconds, null for none; must not be in the past when set. */
export function dueAt(raw: unknown, now: number) {
  if (raw === undefined || raw === null) return null;
  if (!Number.isSafeInteger(raw) || (raw as number) < now - 60_000) throw invalid("dueAt");
  if ((raw as number) > now + 400 * 24 * 3_600_000) throw invalid("dueAt");
  return raw as number;
}

export const isLate = (turnedInAt: number, due: number | null) => due !== null && turnedInAt > due;

/** Whether a student may turn work in now. Returns nothing or throws the reason. */
export function assertCanTurnIn(
  assignment: {
    state: AssignmentState;
    dueAt: number | null;
    allowLate: boolean;
    maxResubmissions: number;
  },
  submission: { state: SubmissionState; resubmissions: number } | null,
  now: number,
) {
  if (assignment.state !== "published")
    throw classroomError("failed-precondition", "assignment_state");
  if (!assignment.allowLate && assignment.dueAt !== null && now > assignment.dueAt)
    throw classroomError("failed-precondition", "past_due");
  const state = submission?.state;
  if (state === "turned_in" || state === "accepted")
    throw classroomError("failed-precondition", "submission_state");
  if (state === "returned" && submission!.resubmissions >= assignment.maxResubmissions)
    throw classroomError("resource-exhausted", "resubmit_limit");
}

/** Teacher review transitions. */
export function reviewTransition(action: ReviewAction, from: SubmissionState): SubmissionState {
  const rules: Record<ReviewAction, [SubmissionState[], SubmissionState]> = {
    start: [["turned_in"], "turned_in"],
    return: [["turned_in"], "returned"],
    accept: [["turned_in", "returned"], "accepted"],
    reopen: [["accepted"], "returned"],
    grade: [["accepted"], "accepted"],
  };
  const [allowed, to] = rules[action];
  if (!allowed.includes(from)) throw classroomError("failed-precondition", "submission_state");
  return to;
}

/** Per-assignment counters: awaiting review, returned and accepted. */
export function workDelta(from: SubmissionState | null, to: SubmissionState) {
  const key = { turned_in: "turnedIn", returned: "returned", accepted: "accepted", draft: null };
  const delta = { turnedIn: 0, returned: 0, accepted: 0 };
  const out = from ? key[from] : null;
  const into = key[to];
  if (out === into) return delta;
  if (out) delta[out as keyof typeof delta]--;
  if (into) delta[into as keyof typeof delta]++;
  return delta;
}

// ---- Phase 4: teaching extras ------------------------------------------------------------------

export const extrasPolicy = {
  maxCoTeachers: 4,
  coteacherInviteDays: 7,
  codeExpiryMaxDays: 365,
  scheduleMaxDays: 90,
  postTitle: 120,
  postBody: 4_000,
  postsPer10Min: 20,
  postsPage: 50,
  maxPoints: 1_000,
  rubricMax: 12,
  rubricLabel: 80,
  audienceMax: 150,
  notificationsPage: 30,
  dueSoonMs: 24 * 3_600_000,
  templatesMax: 100,
  gradebookAssignments: 50,
} as const;

const dayMs = 24 * 3_600_000;

/** An optional future instant (epoch ms) at most `maxDays` ahead; null clears it. */
export function futureAt(raw: unknown, now: number, maxDays: number, field: string) {
  if (raw === undefined || raw === null) return null;
  if (
    !Number.isSafeInteger(raw) ||
    (raw as number) <= now ||
    (raw as number) > now + maxDays * dayMs
  )
    throw invalid(field);
  return raw as number;
}

/** "scheduled" turns into "published" once its time has come; everything reads the effective state. */
export function effectiveState(state: AssignmentState, publishAt: number | null, now: number) {
  return state === "scheduled" && publishAt !== null && publishAt <= now ? "published" : state;
}

export type RubricItem = { id: string; label: string; maxPoints: number };
export type Grading =
  { mode: "none" } | { mode: "done" } | { mode: "points"; maxPoints: number; rubric: RubricItem[] };

/** D3, extended by the founder in phase 4: none, done/not done, or points with an optional rubric. */
export function parseGrading(raw: unknown): Grading {
  if (raw === undefined || raw === null) return { mode: "none" };
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid("grading");
  const data = raw as Record<string, unknown>;
  const mode = oneOf(data.mode, ["none", "done", "points"] as const, "grading");
  if (mode !== "points") return { mode };
  const rawRubric = data.rubric ?? [];
  if (!Array.isArray(rawRubric) || rawRubric.length > extrasPolicy.rubricMax)
    throw invalid("rubric");
  const rubric = rawRubric.map((item, index) => {
    if (!item || typeof item !== "object") throw invalid("rubric");
    const entry = item as Record<string, unknown>;
    const max = entry.maxPoints;
    if (
      !Number.isSafeInteger(max) ||
      (max as number) < 1 ||
      (max as number) > extrasPolicy.maxPoints
    )
      throw invalid("rubric");
    return {
      id: "c" + (index + 1),
      label: text(entry.label, "rubric", 1, extrasPolicy.rubricLabel),
      maxPoints: max as number,
    };
  });
  const maxPoints = rubric.length
    ? rubric.reduce((sum, item) => sum + item.maxPoints, 0)
    : (data.maxPoints as number);
  if (!Number.isSafeInteger(maxPoints) || maxPoints < 1 || maxPoints > extrasPolicy.maxPoints)
    throw invalid("maxPoints");
  return { mode, maxPoints, rubric };
}

/** A grade that fits the assignment's grading: points within bounds, one score per criterion. */
export function parseGrade(grading: Grading, raw: unknown) {
  if (grading.mode !== "points") {
    if (raw !== undefined && raw !== null) throw invalid("grade");
    return null;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid("grade");
  const data = raw as Record<string, unknown>;
  if (grading.rubric.length) {
    const scores = data.rubricScores;
    if (!scores || typeof scores !== "object" || Array.isArray(scores)) throw invalid("grade");
    const rubricScores: Record<string, number> = {};
    for (const item of grading.rubric) {
      const value = (scores as Record<string, unknown>)[item.id];
      if (
        !Number.isSafeInteger(value) ||
        (value as number) < 0 ||
        (value as number) > item.maxPoints
      )
        throw invalid("grade");
      rubricScores[item.id] = value as number;
    }
    const points = Object.values(rubricScores).reduce((sum, value) => sum + value, 0);
    return { points, rubricScores };
  }
  const points = data.points;
  if (
    !Number.isSafeInteger(points) ||
    (points as number) < 0 ||
    (points as number) > grading.maxPoints
  )
    throw invalid("grade");
  return { points: points as number, rubricScores: null };
}

export type Audience = { mode: "all" } | { mode: "selected"; uids: string[] };

export function parseAudience(raw: unknown): Audience {
  if (raw === undefined || raw === null) return { mode: "all" };
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid("audience");
  const data = raw as Record<string, unknown>;
  const mode = oneOf(data.mode, ["all", "selected"] as const, "audience");
  if (mode === "all") return { mode };
  if (
    !Array.isArray(data.uids) ||
    data.uids.length < 1 ||
    data.uids.length > extrasPolicy.audienceMax
  )
    throw invalid("audience");
  const uids = [...new Set(data.uids.map((value) => uid(value)))];
  return { mode, uids };
}

export const inAudience = (audience: Audience | undefined, student: string) =>
  !audience || audience.mode === "all" || audience.uids.includes(student);

/** A group post: an announcement (body) or a material (title, optional body and https link). */
export function parsePost(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid("post");
  const data = raw as Record<string, unknown>;
  const kind = oneOf(data.kind, ["announcement", "material"] as const, "kind");
  const title =
    kind === "material"
      ? text(data.title, "title", 1, extrasPolicy.postTitle)
      : optionalText(data.title, "title", extrasPolicy.postTitle);
  const body = multiline(data.body, "body", extrasPolicy.postBody).trim();
  const link = optionalText(data.link, "link", workPolicy.link);
  if (link && !/^https:\/\/[^\s<>"]+$/.test(link)) throw invalid("link");
  if (kind === "announcement" && !body) throw invalid("body");
  if (kind === "material" && !body && !link) throw invalid("body");
  return { kind, title, body, link };
}

/** One CSV cell: quoted, and a leading formula character is neutralized (CSV injection). */
export function csvCell(value: string | number | null | undefined) {
  let textValue = value === null || value === undefined ? "" : String(value);
  if (textValue && "=+-@\t\r".includes(textValue.charAt(0))) textValue = "'" + textValue;
  return '"' + textValue.replace(/"/g, '""') + '"';
}
