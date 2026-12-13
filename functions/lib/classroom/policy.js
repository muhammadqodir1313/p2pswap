"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileIdPattern = exports.filePolicy = exports.reportReasons = exports.safetyPolicy = exports.inAudience = exports.extrasPolicy = exports.isLate = exports.emptyContent = exports.reviewActions = exports.languages = exports.workPolicy = exports.ageInYear = exports.tashkentYear = exports.classIdPattern = exports.uidPattern = exports.requestIdPattern = exports.planOf = exports.invalid = exports.memberActions = exports.joinPolicies = exports.levels = exports.classroomPolicy = void 0;
exports.classroomError = classroomError;
exports.limitsFor = limitsFor;
exports.generateCode = generateCode;
exports.normalizeCode = normalizeCode;
exports.hasControl = hasControl;
exports.text = text;
exports.optionalText = optionalText;
exports.oneOf = oneOf;
exports.requestId = requestId;
exports.classId = classId;
exports.uid = uid;
exports.birthYear = birthYear;
exports.memberTransition = memberTransition;
exports.countDelta = countDelta;
exports.joinState = joinState;
exports.consumeWindow = consumeWindow;
exports.multiline = multiline;
exports.parseContent = parseContent;
exports.dueAt = dueAt;
exports.assertCanTurnIn = assertCanTurnIn;
exports.reviewTransition = reviewTransition;
exports.workDelta = workDelta;
exports.futureAt = futureAt;
exports.effectiveState = effectiveState;
exports.parseGrading = parseGrading;
exports.parseGrade = parseGrade;
exports.parseAudience = parseAudience;
exports.parsePost = parsePost;
exports.csvCell = csvCell;
exports.assertFreshAuth = assertFreshAuth;
exports.parseFileIds = parseFileIds;
exports.safeFileName = safeFileName;
exports.detectFile = detectFile;
exports.decodeFile = decodeFile;
const node_crypto_1 = require("node:crypto");
const https_1 = require("firebase-functions/v2/https");
// Classroom ("Guruh") policy: pure rules shared by the service and tests.
// Spec: docs/classroom/SPEC.md, decisions D1–D5 in docs/classroom/DECISIONS.md.
exports.classroomPolicy = {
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
};
exports.levels = ["beginner", "intermediate", "advanced", "university"];
exports.joinPolicies = ["open", "approval", "closed"];
exports.memberActions = [
    "approve",
    "reject",
    "remove",
    "restore",
    "rename",
];
function classroomError(code, reason) {
    return new https_1.HttpsError(code, "Guruh so‘rovini bajarib bo‘lmadi.", { reason });
}
const invalid = (reason = "input") => classroomError("invalid-argument", reason);
exports.invalid = invalid;
const planOf = (value) => (value === "pro" ? "pro" : "free");
exports.planOf = planOf;
function limitsFor(plan) {
    const limits = exports.classroomPolicy.limits[(0, exports.planOf)(plan)];
    return {
        maxGroups: limits.groups,
        maxStudents: Math.min(limits.students, exports.classroomPolicy.hardStudentCeiling),
    };
}
/** Uniform 8-character code from an alphabet without 0/O, 1/I/L. */
function generateCode(pick = node_crypto_1.randomInt) {
    const { codeAlphabet, codeLength } = exports.classroomPolicy;
    let code = "";
    for (let i = 0; i < codeLength; i++)
        code += codeAlphabet[pick(codeAlphabet.length)];
    return code;
}
/** Accepts what a student types: lower case, spaces and dashes are tolerated. */
function normalizeCode(raw) {
    if (typeof raw !== "string" || raw.length > 32)
        return null;
    const code = raw.replace(/[\s-]/g, "").toUpperCase();
    const { codeAlphabet, codeLength } = exports.classroomPolicy;
    if (code.length !== codeLength)
        return null;
    for (const char of code)
        if (!codeAlphabet.includes(char))
            return null;
    return code;
}
/** True when the text holds a control character (tab, CR and LF are allowed when multiline). */
function hasControl(value, multiline = false) {
    for (const char of value) {
        const code = char.charCodeAt(0);
        if (multiline && (code === 9 || code === 10 || code === 13))
            continue;
        if (code < 32 || code === 127)
            return true;
    }
    return false;
}
/** Trimmed single-line text within bounds, or throws invalid(field). */
function text(raw, field, min, max) {
    if (typeof raw !== "string")
        throw (0, exports.invalid)(field);
    const value = raw.trim().replace(/\s+/g, " ");
    if (value.length < min || value.length > max || hasControl(value))
        throw (0, exports.invalid)(field);
    return value;
}
function optionalText(raw, field, max) {
    if (raw === undefined || raw === null || raw === "")
        return "";
    if (typeof raw !== "string" || raw.length > max * 2)
        throw (0, exports.invalid)(field);
    const value = raw.trim();
    if (value.length > max || hasControl(value, true))
        throw (0, exports.invalid)(field);
    return value;
}
function oneOf(raw, allowed, field) {
    if (typeof raw !== "string" || !allowed.includes(raw))
        throw (0, exports.invalid)(field);
    return raw;
}
exports.requestIdPattern = /^[a-zA-Z0-9_-]{8,64}$/;
exports.uidPattern = /^[a-zA-Z0-9_-]{1,128}$/;
exports.classIdPattern = /^[a-f0-9]{32}$/;
function requestId(raw) {
    if (typeof raw !== "string" || !exports.requestIdPattern.test(raw))
        throw (0, exports.invalid)("requestId");
    return raw;
}
function classId(raw) {
    if (typeof raw !== "string" || !exports.classIdPattern.test(raw))
        throw (0, exports.invalid)("classId");
    return raw;
}
function uid(raw) {
    if (typeof raw !== "string" || !exports.uidPattern.test(raw))
        throw (0, exports.invalid)("uid");
    return raw;
}
/** Year in Asia/Tashkent (UTC+05:00). */
const tashkentYear = (at) => new Date(at + 5 * 3_600_000).getUTCFullYear();
exports.tashkentYear = tashkentYear;
/**
 * D4: self-declared birth year. The age is the year difference, so a learner who turns 16 later
 * this calendar year is admitted (documented in docs/classroom/KNOWN_LIMITATIONS.md).
 */
function birthYear(raw, now) {
    const year = (0, exports.tashkentYear)(now);
    if (!Number.isSafeInteger(raw) || raw < year - 120 || raw > year)
        throw (0, exports.invalid)("birthYear");
    return raw;
}
const ageInYear = (born, now) => (0, exports.tashkentYear)(now) - born;
exports.ageInYear = ageInYear;
/** Who may run which roster action, from which member state. */
function memberTransition(action, actorRole, target) {
    if (target.role !== "student")
        throw classroomError("permission-denied", "target_role");
    if (actorRole === "student")
        throw classroomError("permission-denied", "role");
    // Co-teachers may only decide on pending students (spec §3).
    if (actorRole === "coteacher" && action !== "approve" && action !== "reject")
        throw classroomError("permission-denied", "role");
    const from = target.state;
    const to = {
        approve: [["pending"], "active"],
        reject: [["pending"], "removed"],
        remove: [["active"], "removed"],
        restore: [["removed"], "active"],
        rename: [["pending", "active"], from],
    };
    const rule = to[action];
    if (!rule || !rule[0].includes(from))
        throw classroomError("failed-precondition", "member_state");
    return rule[1];
}
/** Counter deltas for a member state change, so `counts` stays exact in one transaction. */
function countDelta(from, to) {
    const delta = { students: 0, pending: 0 };
    if (from === "active")
        delta.students--;
    if (from === "pending")
        delta.pending--;
    if (to === "active")
        delta.students++;
    if (to === "pending")
        delta.pending++;
    return delta;
}
/** Joining: who may (re)join, and into which state. */
function joinState(policy, existing) {
    if (existing === "active" || existing === "pending")
        return "already";
    if (existing === "removed")
        throw classroomError("permission-denied", "removed");
    if (policy === "closed")
        throw classroomError("failed-precondition", "join_closed");
    return policy === "approval" ? "pending" : "active";
}
/** A rolling fixed-window counter: returns the next window state or throws when exhausted. */
function consumeWindow(current, now, windowMs, max) {
    const start = typeof current?.windowStart === "number" && now - current.windowStart < windowMs
        ? current.windowStart
        : now;
    const count = start === current?.windowStart && Number.isSafeInteger(current?.count)
        ? current.count
        : 0;
    if (count >= max)
        throw classroomError("resource-exhausted", "rate_limit");
    return { windowStart: start, count: count + 1 };
}
// ---- Phase 2: assignments, submissions, review -------------------------------------------------
exports.workPolicy = {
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
};
exports.languages = ["python", "html", "css", "sql", "javascript", "text"];
exports.reviewActions = [
    "start",
    "return",
    "accept",
    "reopen",
    "grade",
];
/** Multiline text with tabs and newlines allowed; empty string when absent. */
function multiline(raw, field, max) {
    if (raw === undefined || raw === null)
        return "";
    if (typeof raw !== "string" || raw.length > max || hasControl(raw, true))
        throw (0, exports.invalid)(field);
    return raw;
}
/** A student's work: free text, code and one optional https link (shown as text, never fetched). */
function parseContent(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        throw (0, exports.invalid)("content");
    const data = raw;
    const link = optionalText(data.link, "link", exports.workPolicy.link);
    if (link && !/^https:\/\/[^\s<>"]+$/.test(link))
        throw (0, exports.invalid)("link");
    return {
        text: multiline(data.text, "text", exports.workPolicy.text),
        code: multiline(data.code, "code", exports.workPolicy.code),
        link,
        files: parseFileIds(data.files),
    };
}
const emptyContent = (content) => !content.text.trim() && !content.code.trim() && !content.link && content.files.length === 0;
exports.emptyContent = emptyContent;
/** Due date as epoch milliseconds, null for none; must not be in the past when set. */
function dueAt(raw, now) {
    if (raw === undefined || raw === null)
        return null;
    if (!Number.isSafeInteger(raw) || raw < now - 60_000)
        throw (0, exports.invalid)("dueAt");
    if (raw > now + 400 * 24 * 3_600_000)
        throw (0, exports.invalid)("dueAt");
    return raw;
}
const isLate = (turnedInAt, due) => due !== null && turnedInAt > due;
exports.isLate = isLate;
/** Whether a student may turn work in now. Returns nothing or throws the reason. */
function assertCanTurnIn(assignment, submission, now) {
    if (assignment.state !== "published")
        throw classroomError("failed-precondition", "assignment_state");
    if (!assignment.allowLate && assignment.dueAt !== null && now > assignment.dueAt)
        throw classroomError("failed-precondition", "past_due");
    const state = submission?.state;
    if (state === "turned_in" || state === "accepted")
        throw classroomError("failed-precondition", "submission_state");
    if (state === "returned" && submission.resubmissions >= assignment.maxResubmissions)
        throw classroomError("resource-exhausted", "resubmit_limit");
}
/** Teacher review transitions. */
function reviewTransition(action, from) {
    const rules = {
        start: [["turned_in"], "turned_in"],
        return: [["turned_in"], "returned"],
        accept: [["turned_in", "returned"], "accepted"],
        reopen: [["accepted"], "returned"],
        grade: [["accepted"], "accepted"],
    };
    const [allowed, to] = rules[action];
    if (!allowed.includes(from))
        throw classroomError("failed-precondition", "submission_state");
    return to;
}
/** Per-assignment counters: awaiting review, returned and accepted. */
function workDelta(from, to) {
    const key = { turned_in: "turnedIn", returned: "returned", accepted: "accepted", draft: null };
    const delta = { turnedIn: 0, returned: 0, accepted: 0 };
    const out = from ? key[from] : null;
    const into = key[to];
    if (out === into)
        return delta;
    if (out)
        delta[out]--;
    if (into)
        delta[into]++;
    return delta;
}
// ---- Phase 4: teaching extras ------------------------------------------------------------------
exports.extrasPolicy = {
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
};
const dayMs = 24 * 3_600_000;
/** An optional future instant (epoch ms) at most `maxDays` ahead; null clears it. */
function futureAt(raw, now, maxDays, field) {
    if (raw === undefined || raw === null)
        return null;
    if (!Number.isSafeInteger(raw) ||
        raw <= now ||
        raw > now + maxDays * dayMs)
        throw (0, exports.invalid)(field);
    return raw;
}
/** "scheduled" turns into "published" once its time has come; everything reads the effective state. */
function effectiveState(state, publishAt, now) {
    return state === "scheduled" && publishAt !== null && publishAt <= now ? "published" : state;
}
/** D3, extended by the founder in phase 4: none, done/not done, or points with an optional rubric. */
function parseGrading(raw) {
    if (raw === undefined || raw === null)
        return { mode: "none" };
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, exports.invalid)("grading");
    const data = raw;
    const mode = oneOf(data.mode, ["none", "done", "points"], "grading");
    if (mode !== "points")
        return { mode };
    const rawRubric = data.rubric ?? [];
    if (!Array.isArray(rawRubric) || rawRubric.length > exports.extrasPolicy.rubricMax)
        throw (0, exports.invalid)("rubric");
    const rubric = rawRubric.map((item, index) => {
        if (!item || typeof item !== "object")
            throw (0, exports.invalid)("rubric");
        const entry = item;
        const max = entry.maxPoints;
        if (!Number.isSafeInteger(max) ||
            max < 1 ||
            max > exports.extrasPolicy.maxPoints)
            throw (0, exports.invalid)("rubric");
        return {
            id: "c" + (index + 1),
            label: text(entry.label, "rubric", 1, exports.extrasPolicy.rubricLabel),
            maxPoints: max,
        };
    });
    const maxPoints = rubric.length
        ? rubric.reduce((sum, item) => sum + item.maxPoints, 0)
        : data.maxPoints;
    if (!Number.isSafeInteger(maxPoints) || maxPoints < 1 || maxPoints > exports.extrasPolicy.maxPoints)
        throw (0, exports.invalid)("maxPoints");
    return { mode, maxPoints, rubric };
}
/** A grade that fits the assignment's grading: points within bounds, one score per criterion. */
function parseGrade(grading, raw) {
    if (grading.mode !== "points") {
        if (raw !== undefined && raw !== null)
            throw (0, exports.invalid)("grade");
        return null;
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        throw (0, exports.invalid)("grade");
    const data = raw;
    if (grading.rubric.length) {
        const scores = data.rubricScores;
        if (!scores || typeof scores !== "object" || Array.isArray(scores))
            throw (0, exports.invalid)("grade");
        const rubricScores = {};
        for (const item of grading.rubric) {
            const value = scores[item.id];
            if (!Number.isSafeInteger(value) ||
                value < 0 ||
                value > item.maxPoints)
                throw (0, exports.invalid)("grade");
            rubricScores[item.id] = value;
        }
        const points = Object.values(rubricScores).reduce((sum, value) => sum + value, 0);
        return { points, rubricScores };
    }
    const points = data.points;
    if (!Number.isSafeInteger(points) ||
        points < 0 ||
        points > grading.maxPoints)
        throw (0, exports.invalid)("grade");
    return { points: points, rubricScores: null };
}
function parseAudience(raw) {
    if (raw === undefined || raw === null)
        return { mode: "all" };
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, exports.invalid)("audience");
    const data = raw;
    const mode = oneOf(data.mode, ["all", "selected"], "audience");
    if (mode === "all")
        return { mode };
    if (!Array.isArray(data.uids) ||
        data.uids.length < 1 ||
        data.uids.length > exports.extrasPolicy.audienceMax)
        throw (0, exports.invalid)("audience");
    const uids = [...new Set(data.uids.map((value) => uid(value)))];
    return { mode, uids };
}
const inAudience = (audience, student) => !audience || audience.mode === "all" || audience.uids.includes(student);
exports.inAudience = inAudience;
/** A group post: an announcement (body) or a material (title, optional body and https link). */
function parsePost(raw, hasFiles = false) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        throw (0, exports.invalid)("post");
    const data = raw;
    const kind = oneOf(data.kind, ["announcement", "material"], "kind");
    const title = kind === "material"
        ? text(data.title, "title", 1, exports.extrasPolicy.postTitle)
        : optionalText(data.title, "title", exports.extrasPolicy.postTitle);
    const body = multiline(data.body, "body", exports.extrasPolicy.postBody).trim();
    const link = optionalText(data.link, "link", exports.workPolicy.link);
    if (link && !/^https:\/\/[^\s<>"]+$/.test(link))
        throw (0, exports.invalid)("link");
    if (kind === "announcement" && !body)
        throw (0, exports.invalid)("body");
    if (kind === "material" && !body && !link && !hasFiles)
        throw (0, exports.invalid)("body");
    return { kind, title, body, link };
}
/** One CSV cell: quoted, and a leading formula character is neutralized (CSV injection). */
function csvCell(value) {
    let textValue = value === null || value === undefined ? "" : String(value);
    if (textValue && "=+-@\t\r".includes(textValue.charAt(0)))
        textValue = "'" + textValue;
    return '"' + textValue.replace(/"/g, '""') + '"';
}
// ---- Phase 5: safety (reports, freeze, delete and purge, erasure) ---------------------------
exports.safetyPolicy = {
    deleteGraceDays: 30,
    recentAuthMs: 5 * 60_000,
    reportDetails: 1_000,
    reportsPerDay: 5,
    reportsPage: 50,
    auditPage: 100,
    purgeGroupsPerRun: 5,
    erasedStudentName: "O‘chirilgan o‘quvchi",
    erasedTeacherName: "Sobiq ustoz",
};
exports.reportReasons = [
    "inappropriate_content",
    "harassment",
    "spam_or_scam",
    "privacy",
    "other",
];
/** Firebase `auth_time` (seconds) must be recent for destructive actions, like Learning erase. */
function assertFreshAuth(authSeconds, now) {
    const age = typeof authSeconds === "number" ? now - authSeconds * 1000 : -1;
    if (!Number.isSafeInteger(authSeconds) || age < 0 || age >= exports.safetyPolicy.recentAuthMs)
        throw classroomError("failed-precondition", "fresh_auth");
}
// ---- Phase 5: file uploads ------------------------------------------------------------------
exports.filePolicy = {
    maxBytes: 3 * 1024 * 1024,
    chunkBytes: 900_000,
    perItem: 3,
    stagedPerUser: 10,
    uploadsPer10Min: 20,
    stagedTtlMs: 24 * 3_600_000,
    name: 120,
    quota: { free: 100 * 1024 * 1024, pro: 1024 * 1024 * 1024 },
};
exports.fileIdPattern = /^[a-f0-9]{32}$/;
function parseFileIds(raw) {
    if (raw === undefined || raw === null)
        return [];
    if (!Array.isArray(raw) || raw.length > exports.filePolicy.perItem)
        throw (0, exports.invalid)("files");
    const ids = raw.map((value) => {
        if (typeof value !== "string" || !exports.fileIdPattern.test(value))
            throw (0, exports.invalid)("files");
        return value;
    });
    return [...new Set(ids)];
}
/** A display name: no path, no control characters, at most 120 characters, extension kept. */
function safeFileName(raw) {
    if (typeof raw !== "string" || raw.length > 400)
        throw (0, exports.invalid)("file_name");
    const base = raw.split(/[\\/]/).pop().trim().replace(/\s+/g, " ");
    if (!base || base === "." || base === ".." || hasControl(base))
        throw (0, exports.invalid)("file_name");
    if (base.length <= exports.filePolicy.name)
        return base;
    const dot = base.lastIndexOf(".");
    const ext = dot > 0 && base.length - dot <= 10 ? base.slice(dot) : "";
    return base.slice(0, exports.filePolicy.name - ext.length) + ext;
}
const binaryKinds = {
    pdf: { type: "application/pdf", label: "PDF", magic: (b) => ascii(b, 0, "%PDF-") },
    png: {
        type: "image/png",
        label: "Rasm",
        magic: (b) => b[0] === 0x89 && ascii(b, 1, "PNG\r\n"),
    },
    jpg: {
        type: "image/jpeg",
        label: "Rasm",
        magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    },
    jpeg: {
        type: "image/jpeg",
        label: "Rasm",
        magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    },
    webp: {
        type: "image/webp",
        label: "Rasm",
        magic: (b) => ascii(b, 0, "RIFF") && ascii(b, 8, "WEBP"),
    },
    docx: {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        label: "Word",
        magic: zip,
    },
    xlsx: {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        label: "Excel",
        magic: zip,
    },
    pptx: {
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        label: "PowerPoint",
        magic: zip,
    },
};
const textKinds = {
    txt: "Matn",
    md: "Matn",
    csv: "Jadval (CSV)",
    json: "JSON",
    py: "Python",
    js: "JavaScript",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
};
function ascii(bytes, offset, expected) {
    for (let i = 0; i < expected.length; i++)
        if (bytes[offset + i] !== expected.charCodeAt(i))
            return false;
    return true;
}
function zip(bytes) {
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}
/**
 * The allowed file kinds, checked by extension and by content: binary formats by their magic
 * bytes, text formats as valid UTF-8 with no NUL. Everything is served for download only.
 */
function detectFile(name, bytes) {
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
    const binary = binaryKinds[ext];
    if (binary) {
        if (!binary.magic(bytes))
            throw (0, exports.invalid)("file_type");
        return { type: binary.type, label: binary.label };
    }
    const label = textKinds[ext];
    if (!label)
        throw (0, exports.invalid)("file_type");
    if (bytes.includes(0))
        throw (0, exports.invalid)("file_type");
    try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    catch {
        throw (0, exports.invalid)("file_type");
    }
    return { type: "text/plain; charset=utf-8", label };
}
/** Strict base64 to bytes, bounded by the size limit. */
function decodeFile(raw) {
    if (typeof raw !== "string" ||
        raw.length === 0 ||
        raw.length > Math.ceil(exports.filePolicy.maxBytes / 3) * 4 + 4)
        throw (0, exports.invalid)("file_size");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || raw.length % 4 !== 0)
        throw (0, exports.invalid)("file");
    const bytes = Buffer.from(raw, "base64");
    if (bytes.length === 0 || bytes.length > exports.filePolicy.maxBytes)
        throw (0, exports.invalid)("file_size");
    return new Uint8Array(bytes);
}
//# sourceMappingURL=policy.js.map