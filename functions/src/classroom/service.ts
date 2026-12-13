import { randomBytes } from "node:crypto";
import {
  type DocumentData,
  type Firestore,
  type Transaction,
  Timestamp,
} from "firebase-admin/firestore";
import { eligibleProfile } from "../learning/service";
import {
  ageInYear,
  birthYear,
  classId as parseClassId,
  classroomError,
  classroomPolicy,
  type ClassState,
  consumeWindow,
  countDelta,
  extrasPolicy,
  futureAt,
  generateCode,
  hasControl,
  invalid,
  joinPolicies,
  type JoinPolicy,
  joinState,
  levels,
  limitsFor,
  memberActions,
  type MemberState,
  memberTransition,
  normalizeCode,
  oneOf,
  optionalText,
  requestId as parseRequestId,
  type Role,
  text,
  uid as parseUid,
} from "./policy";

// Classroom phase 1 (docs/classroom/IMPLEMENTATION_PLAN.md): groups, codes, membership.
// Phase 4 adds co-teacher invites (owner only, adult approved teachers, at most 4) and code expiry.
// Every collection is backend-owned; callers only see the projections returned here.

type Data = Record<string, unknown>;
type Options = { clock?: () => number; newId?: () => string; pick?: (max: number) => number };

const hour = 3_600_000;
const day = 24 * hour;
const denied = (reason = "role") => classroomError("permission-denied", reason);
const missing = () => classroomError("not-found", "classroom");

function body(raw: unknown): Data {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
}

const millis = (value: unknown) => (value instanceof Timestamp ? value.toMillis() : null);

function firstName(profile: DocumentData | undefined, fallback: string) {
  const raw = typeof profile?.first_name === "string" ? profile.first_name : "";
  const clean = raw.trim().replace(/\s+/g, " ").slice(0, 40);
  return hasControl(clean) || clean.length === 0 ? fallback : clean;
}

export function createClassroomService(db: Firestore, options: Options = {}) {
  const clock = options.clock ?? Date.now;
  const newId = options.newId ?? (() => randomBytes(16).toString("hex"));
  const pick = options.pick;

  const profile = (uid: string) => db.collection("profiles").doc(uid);
  const refs = (uid: string) => ({
    profile: profile(uid),
    age: profile(uid).collection("classroom_private").doc("age"),
    limit: (bucket: string) => profile(uid).collection("classroom_limits").doc(bucket),
    operation: (id: string) => profile(uid).collection("classroom_operations").doc(id),
    index: (classId: string) => profile(uid).collection("classroom_index").doc(classId),
    teacher: db.collection("classroom_teachers").doc(uid),
  });
  const classRef = (classId: string) => db.collection("classrooms").doc(classId);
  const memberRef = (classId: string, uid: string) =>
    classRef(classId).collection("members").doc(uid);
  const codeRef = (code: string) => db.collection("classroom_codes").doc(code);

  function audit(tx: Transaction, classId: string, entry: Data) {
    tx.create(classRef(classId).collection("audit").doc(newId()), {
      schemaVersion: 1,
      at: Timestamp.fromMillis(clock()),
      ...entry,
    });
  }

  async function requireProfile(tx: Transaction, uid: string) {
    const snap = await tx.get(profile(uid));
    if (!eligibleProfile(snap.data(), uid)) throw denied("eligibility");
    return snap.data()!;
  }

  /** A free code, checked inside the transaction (reads happen before any write). */
  async function freshCode(tx: Transaction) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateCode(pick);
      if (!(await tx.get(codeRef(code))).exists) return code;
    }
    throw classroomError("unavailable", "code_space");
  }

  /** Resolves the declared birth year: the stored one wins, else the input is validated. */
  function resolveAge(stored: DocumentData | undefined, raw: unknown) {
    if (Number.isSafeInteger(stored?.birthYear))
      return { birthYear: stored!.birthYear as number, fresh: false };
    if (raw === undefined) throw invalid("birthYear");
    return { birthYear: birthYear(raw, clock()), fresh: true };
  }

  async function memberOf(tx: Transaction, classId: string, uid: string) {
    const [room, member] = await tx.getAll(classRef(classId), memberRef(classId, uid));
    if (!room.exists || !member.exists) throw missing();
    return { room: room.data()!, member: member.data()! };
  }

  function requireActiveClass(room: DocumentData) {
    if (room.state !== "active") throw classroomError("failed-precondition", "class_state");
  }

  function requireTeacher(member: DocumentData, ownerOnly = false) {
    if (member.state !== "active") throw denied();
    if (member.role === "owner") return member.role as Role;
    if (!ownerOnly && member.role === "coteacher") return member.role as Role;
    throw denied();
  }

  // ---- Teachers -----------------------------------------------------------------------------

  /** D1: in the pilot, an admin (custom claim) approves teachers. */
  async function setTeacher(admin: { uid: string; isAdmin: boolean }, raw: unknown) {
    if (!admin.isAdmin) throw denied("admin");
    const data = body(raw);
    const target = parseUid(data.uid);
    const status = oneOf(data.status, ["eligible", "suspended", "rejected"] as const, "status");
    const ref = refs(target).teacher;
    await db.runTransaction(async (tx) => {
      const current = await tx.get(ref);
      tx.set(ref, {
        // Keep the request (about, name, date) for the record; the decision replaces the status.
        ...current.data(),
        schemaVersion: 1,
        status,
        source: "admin",
        grantedBy: admin.uid,
        grantedAt: Timestamp.fromMillis(clock()),
        ownedGroups: Number.isSafeInteger(current.get("ownedGroups"))
          ? current.get("ownedGroups")
          : 0,
      });
    });
    return { uid: target, status };
  }

  /** Anyone with a complete profile may ask to teach; an admin decides (D1). */
  async function requestTeacher(uid: string, raw: unknown) {
    const about = text(body(raw).about, "about", 20, 500);
    const ref = refs(uid).teacher;
    return db.runTransaction(async (tx) => {
      const owner = await requireProfile(tx, uid);
      const current = await tx.get(ref);
      const status = current.get("status") as string | undefined;
      if (status === "eligible") throw classroomError("failed-precondition", "already_teacher");
      if (status === "suspended") throw denied("teacher_suspended");
      const decided = millis(current.get("grantedAt"));
      if (status === "rejected" && decided !== null && clock() - decided < 30 * 86_400_000)
        throw classroomError("failed-precondition", "request_wait");
      const at = Timestamp.fromMillis(clock());
      tx.set(ref, {
        schemaVersion: 1,
        status: "requested",
        source: "request",
        about,
        displayName: firstName(owner, "Ustoz"),
        requestedAt: at,
        ownedGroups: Number.isSafeInteger(current.get("ownedGroups"))
          ? current.get("ownedGroups")
          : 0,
      });
      return { status: "requested" as const };
    });
  }

  /** Admin only: teacher requests (default) or approved, suspended and rejected teachers. */
  async function teacherRequests(admin: { isAdmin: boolean }, raw: unknown) {
    if (!admin.isAdmin) throw denied("admin");
    const status = oneOf(
      body(raw).status ?? "requested",
      ["requested", "eligible", "suspended", "rejected"] as const,
      "status",
    );
    const snap = await db
      .collection("classroom_teachers")
      .where("status", "==", status)
      .limit(classroomPolicy.listPage)
      .get();
    return {
      items: snap.docs
        .map((doc) => ({
          uid: doc.id,
          status,
          displayName: (doc.get("displayName") as string | undefined) ?? "",
          about: (doc.get("about") as string | undefined) ?? "",
          requestedAt: millis(doc.get("requestedAt")),
        }))
        .sort((a, b) => (a.requestedAt ?? 0) - (b.requestedAt ?? 0)),
    };
  }

  // ---- Groups -------------------------------------------------------------------------------

  async function create(uid: string, raw: unknown) {
    const data = body(raw);
    const opId = parseRequestId(data.requestId);
    const title = text(data.title, "title", 3, 80);
    const subject = optionalText(data.subject, "subject", 60);
    const level = oneOf(data.level ?? "beginner", levels, "level");
    const description = optionalText(data.description, "description", 500);
    const joinPolicy = oneOf(data.joinPolicy ?? "approval", joinPolicies, "joinPolicy");
    const mine = refs(uid);

    return db.runTransaction(async (tx) => {
      const op = await tx.get(mine.operation(opId));
      if (op.exists) {
        if (op.get("kind") !== "create") throw invalid("requestId");
        return { classId: op.get("classId") as string, replayed: true };
      }
      const owner = await requireProfile(tx, uid);
      const [teacher, ageDoc, window] = await tx.getAll(
        mine.teacher,
        mine.age,
        mine.limit("create"),
      );
      if (teacher.get("status") !== "eligible") throw denied("teacher");
      const age = resolveAge(ageDoc.data(), data.birthYear);
      if (ageInYear(age.birthYear, clock()) < classroomPolicy.minTeacherAge)
        throw denied("teacher_age");
      const limits = limitsFor(owner.plan);
      const owned = Number.isSafeInteger(teacher.get("ownedGroups"))
        ? (teacher.get("ownedGroups") as number)
        : 0;
      if (owned >= limits.maxGroups) throw classroomError("resource-exhausted", "group_limit");
      const nextWindow = consumeWindow(window.data(), clock(), day, classroomPolicy.createsPerDay);
      const code = await freshCode(tx);

      const classId = newId();
      const now = Timestamp.fromMillis(clock());
      tx.create(classRef(classId), {
        schemaVersion: 1,
        ownerUid: uid,
        teacherName: firstName(owner, "Ustoz"),
        title,
        subject,
        level,
        description,
        state: "active" satisfies ClassState,
        joinPolicy,
        code,
        codeVersion: 1,
        settings: { rosterVisibleToStudents: false },
        limits: { maxStudents: limits.maxStudents },
        counts: { students: 0, pending: 0, coTeachers: 0 },
        createdAt: now,
        updatedAt: now,
      });
      tx.create(memberRef(classId, uid), {
        schemaVersion: 1,
        role: "owner",
        state: "active",
        displayName: firstName(owner, "Ustoz"),
        joinedAt: now,
      });
      tx.create(codeRef(code), { schemaVersion: 1, classId, codeVersion: 1, active: true });
      tx.set(mine.index(classId), {
        schemaVersion: 1,
        role: "owner",
        state: "active",
        title,
        updatedAt: now,
      });
      tx.update(mine.teacher, { ownedGroups: owned + 1 });
      if (age.fresh)
        tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
      tx.set(mine.limit("create"), nextWindow);
      tx.create(mine.operation(opId), { kind: "create", classId, at: now });
      audit(tx, classId, { type: "created", actorUid: uid });
      return { classId, code, replayed: false };
    });
  }

  async function update(uid: string, raw: unknown) {
    const data = body(raw);
    const classId = parseClassId(data.classId);
    const patch: Data = {};
    if (data.title !== undefined) patch.title = text(data.title, "title", 3, 80);
    if (data.subject !== undefined) patch.subject = optionalText(data.subject, "subject", 60);
    if (data.level !== undefined) patch.level = oneOf(data.level, levels, "level");
    if (data.description !== undefined)
      patch.description = optionalText(data.description, "description", 500);
    if (data.joinPolicy !== undefined)
      patch.joinPolicy = oneOf(data.joinPolicy, joinPolicies, "joinPolicy");
    if (data.codeExpiresAt !== undefined) {
      const at = futureAt(
        data.codeExpiresAt,
        clock(),
        extrasPolicy.codeExpiryMaxDays,
        "codeExpiresAt",
      );
      patch.codeExpiresAt = at === null ? null : Timestamp.fromMillis(at);
    }
    if (data.rosterVisibleToStudents !== undefined) {
      if (typeof data.rosterVisibleToStudents !== "boolean") throw invalid("settings");
      patch["settings.rosterVisibleToStudents"] = data.rosterVisibleToStudents;
    }
    if (Object.keys(patch).length === 0) throw invalid("empty");

    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      requireTeacher(member, true);
      requireActiveClass(room);
      const now = Timestamp.fromMillis(clock());
      tx.update(classRef(classId), { ...patch, updatedAt: now });
      if (typeof patch.title === "string")
        tx.update(refs(uid).index(classId), { title: patch.title, updatedAt: now });
      audit(tx, classId, { type: "updated", actorUid: uid, fields: Object.keys(patch) });
      return { classId };
    });
  }

  async function rotateCode(uid: string, raw: unknown) {
    const classId = parseClassId(body(raw).classId);
    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      requireTeacher(member, true);
      requireActiveClass(room);
      const code = await freshCode(tx);
      const codeVersion = (room.codeVersion as number) + 1;
      const now = Timestamp.fromMillis(clock());
      tx.update(codeRef(room.code as string), { active: false, replacedAt: now });
      tx.create(codeRef(code), { schemaVersion: 1, classId, codeVersion, active: true });
      tx.update(classRef(classId), { code, codeVersion, codeExpiresAt: null, updatedAt: now });
      audit(tx, classId, { type: "code_rotated", actorUid: uid, codeVersion });
      return { classId, code };
    });
  }

  /** Owner only: a fresh one-week co-teacher invite code; the previous invite stops working. */
  async function inviteCoteacher(uid: string, raw: unknown) {
    const classId = parseClassId(body(raw).classId);
    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      requireTeacher(member, true);
      requireActiveClass(room);
      const counts = room.counts as { coTeachers: number };
      if (counts.coTeachers >= extrasPolicy.maxCoTeachers)
        throw classroomError("resource-exhausted", "coteacher_limit");
      const code = await freshCode(tx);
      const now = Timestamp.fromMillis(clock());
      const expiresAt = Timestamp.fromMillis(clock() + extrasPolicy.coteacherInviteDays * day);
      if (typeof room.coteacherCode === "string")
        tx.update(codeRef(room.coteacherCode), { active: false, replacedAt: now });
      tx.create(codeRef(code), {
        schemaVersion: 1,
        classId,
        kind: "coteacher",
        codeVersion: 0,
        active: true,
        expiresAt,
      });
      tx.update(classRef(classId), {
        coteacherCode: code,
        coteacherCodeExpiresAt: expiresAt,
        updatedAt: now,
      });
      audit(tx, classId, { type: "coteacher_invited", actorUid: uid });
      return { classId, code, expiresAt: expiresAt.toMillis() };
    });
  }

  async function setArchived(uid: string, raw: unknown, archived: boolean) {
    const classId = parseClassId(body(raw).classId);
    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      requireTeacher(member, true);
      const teacherRef = refs(uid).teacher;
      const [teacher, owner] = await tx.getAll(teacherRef, profile(uid));
      const owned = Number.isSafeInteger(teacher.get("ownedGroups"))
        ? (teacher.get("ownedGroups") as number)
        : 0;
      if (room.state !== (archived ? "active" : "archived"))
        throw classroomError("failed-precondition", "class_state");
      if (!archived && owned >= limitsFor(owner.get("plan")).maxGroups)
        throw classroomError("resource-exhausted", "group_limit");
      const now = Timestamp.fromMillis(clock());
      tx.update(classRef(classId), {
        state: archived ? "archived" : "active",
        archivedAt: archived ? now : null,
        updatedAt: now,
      });
      tx.set(
        teacherRef,
        { ownedGroups: Math.max(0, owned + (archived ? -1 : 1)) },
        { merge: true },
      );
      audit(tx, classId, { type: archived ? "archived" : "restored", actorUid: uid });
      return { classId, state: archived ? "archived" : "active" };
    });
  }

  // ---- Joining ------------------------------------------------------------------------------

  type Lookup =
    | {
        ok: true;
        classId: string;
        room: DocumentData;
        codeVersion: number;
        kind: "student" | "coteacher";
      }
    | { ok: false; reason: string };

  /** Looks a code up; a miss is counted against the caller's hourly failure budget. */
  async function lookup(tx: Transaction, uid: string, rawCode: unknown) {
    const limitRef = refs(uid).limit("join_failures");
    const window = await tx.get(limitRef);
    // Refuse early once the failure budget is spent, even for a correct code.
    const peek = consumeWindow(
      window.data(),
      clock(),
      hour,
      classroomPolicy.previewFailuresPerHour,
    );
    const code = normalizeCode(rawCode);
    let result: Lookup = { ok: false, reason: "not_found" };
    if (code) {
      const entry = await tx.get(codeRef(code));
      if (entry.exists && entry.get("active") === true) {
        const id = entry.get("classId") as string;
        const kind = entry.get("kind") === "coteacher" ? "coteacher" : "student";
        const room = await tx.get(classRef(id));
        const expires =
          kind === "coteacher" ? millis(entry.get("expiresAt")) : millis(room.get("codeExpiresAt"));
        if (room.exists && expires !== null && clock() > expires)
          result = { ok: false, reason: "code_expired" };
        else if (room.exists)
          result = {
            ok: true,
            classId: id,
            room: room.data()!,
            codeVersion: entry.get("codeVersion") as number,
            kind,
          };
      } else if (entry.exists) result = { ok: false, reason: "code_replaced" };
    }
    return { result, recordFailure: () => tx.set(limitRef, peek) };
  }

  async function previewJoin(uid: string, raw: unknown) {
    const data = body(raw);
    const outcome = await db.runTransaction(async (tx) => {
      await requireProfile(tx, uid);
      const { result, recordFailure } = await lookup(tx, uid, data.code);
      if (!result.ok) {
        recordFailure();
        return result;
      }
      const [member, age] = await tx.getAll(memberRef(result.classId, uid), refs(uid).age);
      if (result.room.state !== "active") return { ok: false as const, reason: "not_joinable" };
      return {
        ok: true as const,
        preview: {
          classId: result.classId,
          title: result.room.title as string,
          teacherName: result.room.teacherName as string,
          joinPolicy: result.room.joinPolicy as JoinPolicy,
          membership: member.exists ? (member.get("state") as MemberState) : null,
          needsBirthYear: !Number.isSafeInteger(age.get("birthYear")),
          joinAs: result.kind,
        },
      };
    });
    if (!outcome.ok) throw classroomError("not-found", outcome.reason);
    return outcome.preview;
  }

  async function join(uid: string, raw: unknown) {
    const data = body(raw);
    if (data.consent !== true) throw invalid("consent");
    const chosenName =
      data.displayName === undefined ? undefined : text(data.displayName, "displayName", 1, 40);
    const outcome = await db.runTransaction(async (tx) => {
      const student = await requireProfile(tx, uid);
      const mine = refs(uid);
      const { result, recordFailure } = await lookup(tx, uid, data.code);
      if (!result.ok) {
        recordFailure();
        return result;
      }
      const { classId, room } = result;
      const [member, ageDoc, teacherDoc] = await tx.getAll(
        memberRef(classId, uid),
        mine.age,
        mine.teacher,
      );
      if (room.state !== "active") return { ok: false as const, reason: "not_joinable" };
      if (result.kind === "coteacher") {
        // Co-teachers: approved teachers (D1), adults, at most four, never a removed member.
        if (member.exists && ["owner", "coteacher"].includes(member.get("role") as string)) {
          if (member.get("state") === "active")
            return { ok: true as const, classId, state: "active" as MemberState, replayed: true };
          if (member.get("state") === "removed") return { ok: false as const, reason: "removed" };
        }
        if (member.exists && member.get("role") === "student" && member.get("state") === "active")
          return { ok: false as const, reason: "already_student" };
        if (teacherDoc.get("status") !== "eligible")
          return { ok: false as const, reason: "teacher" };
        const age = resolveAge(ageDoc.data(), data.birthYear);
        const now = Timestamp.fromMillis(clock());
        if (age.fresh)
          tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
        if (ageInYear(age.birthYear, clock()) < classroomPolicy.minTeacherAge)
          return { ok: false as const, reason: "teacher_age" };
        const counts = room.counts as { coTeachers: number };
        if (counts.coTeachers >= extrasPolicy.maxCoTeachers)
          return { ok: false as const, reason: "coteacher_limit" };
        tx.set(memberRef(classId, uid), {
          schemaVersion: 1,
          role: "coteacher",
          state: "active",
          displayName: chosenName ?? firstName(student, "Ustoz"),
          joinedAt: now,
          approvedAt: now,
        });
        tx.update(classRef(classId), {
          "counts.coTeachers": counts.coTeachers + 1,
          updatedAt: now,
        });
        tx.set(mine.index(classId), {
          schemaVersion: 1,
          role: "coteacher",
          state: "active",
          title: room.title,
          updatedAt: now,
        });
        audit(tx, classId, { type: "coteacher_joined", actorUid: uid });
        return { ok: true as const, classId, state: "active" as MemberState, replayed: false };
      }
      const existing = member.exists ? (member.get("state") as MemberState) : null;
      if (member.exists && member.get("role") !== "student")
        return { ok: true as const, classId, state: existing, replayed: true };
      const next = joinState(room.joinPolicy as JoinPolicy, existing);
      if (next === "already")
        return { ok: true as const, classId, state: existing, replayed: true };

      const age = resolveAge(ageDoc.data(), data.birthYear);
      const now = Timestamp.fromMillis(clock());
      // The declared year is kept even when it is too young, so it cannot be retried.
      if (age.fresh)
        tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
      if (ageInYear(age.birthYear, clock()) < classroomPolicy.minStudentAge)
        return { ok: false as const, reason: "age" };

      const counts = room.counts as { students: number; pending: number };
      const limit = (room.limits as { maxStudents: number }).maxStudents;
      if (counts.students + counts.pending >= limit)
        return { ok: false as const, reason: "class_full" };

      const delta = countDelta(existing, next);
      tx.set(memberRef(classId, uid), {
        schemaVersion: 1,
        role: "student",
        state: next,
        displayName: chosenName ?? firstName(student, "O‘quvchi"),
        joinedAt: now,
        joinCodeVersion: result.codeVersion,
        ...(next === "active" ? { approvedAt: now } : {}),
      });
      tx.update(classRef(classId), {
        "counts.students": counts.students + delta.students,
        "counts.pending": counts.pending + delta.pending,
        updatedAt: now,
      });
      tx.set(mine.index(classId), {
        schemaVersion: 1,
        role: "student",
        state: next,
        title: room.title,
        updatedAt: now,
      });
      audit(tx, classId, { type: "joined", actorUid: uid, state: next });
      return { ok: true as const, classId, state: next, replayed: false };
    });
    if (!outcome.ok)
      throw classroomError(
        ["age", "teacher", "teacher_age", "removed", "already_student"].includes(outcome.reason)
          ? "permission-denied"
          : outcome.reason === "class_full" || outcome.reason === "coteacher_limit"
            ? "resource-exhausted"
            : "not-found",
        outcome.reason,
      );
    return { classId: outcome.classId, state: outcome.state, replayed: outcome.replayed };
  }

  async function leave(uid: string, raw: unknown) {
    const classId = parseClassId(body(raw).classId);
    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      if (member.role === "owner") throw denied();
      const from = member.state as MemberState;
      if (from !== "active" && from !== "pending")
        throw classroomError("failed-precondition", "member_state");
      if (member.role === "coteacher") {
        const now = Timestamp.fromMillis(clock());
        const counts = room.counts as { coTeachers: number };
        tx.update(memberRef(classId, uid), { state: "left", endedAt: now, endedBy: uid });
        tx.update(classRef(classId), {
          "counts.coTeachers": Math.max(0, counts.coTeachers - 1),
          updatedAt: now,
        });
        tx.set(refs(uid).index(classId), { state: "left", updatedAt: now }, { merge: true });
        audit(tx, classId, { type: "coteacher_left", actorUid: uid });
        return { classId, state: "left" };
      }
      const delta = countDelta(from, "left");
      const now = Timestamp.fromMillis(clock());
      const counts = room.counts as { students: number; pending: number };
      tx.update(memberRef(classId, uid), { state: "left", endedAt: now, endedBy: uid });
      tx.update(classRef(classId), {
        "counts.students": counts.students + delta.students,
        "counts.pending": counts.pending + delta.pending,
        updatedAt: now,
      });
      tx.set(refs(uid).index(classId), { state: "left", updatedAt: now }, { merge: true });
      audit(tx, classId, { type: "left", actorUid: uid });
      return { classId, state: "left" };
    });
  }

  async function memberAction(uid: string, raw: unknown) {
    const data = body(raw);
    const classId = parseClassId(data.classId);
    const target = parseUid(data.uid);
    const action = oneOf(data.action, memberActions, "action");
    const displayName =
      action === "rename" ? text(data.displayName, "displayName", 1, 40) : undefined;
    if (target === uid) throw denied("self");

    return db.runTransaction(async (tx) => {
      const { room, member } = await memberOf(tx, classId, uid);
      const role = requireTeacher(member);
      requireActiveClass(room);
      const targetSnap = await tx.get(memberRef(classId, target));
      if (!targetSnap.exists) throw missing();
      const from = targetSnap.get("state") as MemberState;
      if (targetSnap.get("role") === "coteacher" && action === "remove") {
        if (role !== "owner") throw denied();
        if (from !== "active") throw classroomError("failed-precondition", "member_state");
        const now = Timestamp.fromMillis(clock());
        const coTeachers = (room.counts as { coTeachers: number }).coTeachers;
        tx.update(memberRef(classId, target), { state: "removed", endedAt: now, endedBy: uid });
        tx.update(classRef(classId), {
          "counts.coTeachers": Math.max(0, coTeachers - 1),
          updatedAt: now,
        });
        tx.set(refs(target).index(classId), { state: "removed", updatedAt: now }, { merge: true });
        audit(tx, classId, { type: "coteacher_removed", actorUid: uid, targetUid: target });
        return { classId, uid: target, state: "removed" as MemberState };
      }
      const to = memberTransition(action, role, {
        role: targetSnap.get("role") as Role,
        state: from,
      });
      const counts = room.counts as { students: number; pending: number };
      const delta = countDelta(from, to);
      const limit = (room.limits as { maxStudents: number }).maxStudents;
      if (action === "restore" && counts.students + counts.pending >= limit)
        throw classroomError("resource-exhausted", "class_full");

      const now = Timestamp.fromMillis(clock());
      const patch: Data = { state: to };
      if (displayName !== undefined) patch.displayName = displayName;
      if (to === "active" && from !== "active") patch.approvedAt = now;
      if (to === "removed") Object.assign(patch, { endedAt: now, endedBy: uid });
      tx.update(memberRef(classId, target), patch);
      if (from !== to) {
        tx.update(classRef(classId), {
          "counts.students": counts.students + delta.students,
          "counts.pending": counts.pending + delta.pending,
          updatedAt: now,
        });
        tx.set(refs(target).index(classId), { state: to, updatedAt: now }, { merge: true });
      }
      audit(tx, classId, { type: "member_" + action, actorUid: uid, targetUid: target });
      return { classId, uid: target, state: to };
    });
  }

  // ---- Reading ------------------------------------------------------------------------------

  async function listMine(uid: string) {
    const entries = await profile(uid)
      .collection("classroom_index")
      .orderBy("updatedAt", "desc")
      .limit(classroomPolicy.listPage)
      .get();
    const visible = entries.docs.filter((doc) =>
      ["active", "pending"].includes(doc.get("state") as string),
    );
    const teacherDoc = await refs(uid).teacher.get();
    const rooms = visible.length ? await db.getAll(...visible.map((doc) => classRef(doc.id))) : [];
    return {
      canTeach: teacherDoc.get("status") === "eligible",
      teacherStatus: (teacherDoc.get("status") as string | undefined) ?? null,
      groups: visible.flatMap((doc, i) => {
        const room = rooms[i];
        if (!room?.exists) return [];
        // A group in its deletion window is visible to its owner only (to restore it).
        if (room.get("state") === "deleting" && doc.get("role") !== "owner") return [];
        const teacher = doc.get("role") !== "student";
        return [
          {
            classId: doc.id,
            role: doc.get("role") as Role,
            membership: doc.get("state") as MemberState,
            title: room.get("title") as string,
            subject: room.get("subject") as string,
            teacherName: room.get("teacherName") as string,
            state: room.get("state") as ClassState,
            ...(teacher ? { counts: room.get("counts") } : {}),
          },
        ];
      }),
    };
  }

  async function get(uid: string, raw: unknown) {
    const classId = parseClassId(body(raw).classId);
    const [room, member] = await db.getAll(classRef(classId), memberRef(classId, uid));
    if (!room.exists || !member.exists) throw missing();
    const state = member.get("state") as MemberState;
    const role = member.get("role") as Role;
    if (room.get("state") === "deleting" && role !== "owner") throw missing();
    const base = {
      classId,
      title: room.get("title") as string,
      subject: room.get("subject") as string,
      level: room.get("level") as string,
      description: room.get("description") as string,
      teacherName: room.get("teacherName") as string,
      state: room.get("state") as ClassState,
    };
    if (state === "pending")
      return { role, membership: state, group: { ...base, description: "" } };
    if (state !== "active") throw missing();

    const roster = async (teacherView: boolean) => {
      const snap = await classRef(classId)
        .collection("members")
        .orderBy("joinedAt")
        .limit(classroomPolicy.hardStudentCeiling + 10)
        .get();
      const rank = (doc: (typeof snap.docs)[number]) =>
        ["owner", "coteacher", "student"].indexOf(doc.get("role") as string);
      // Teachers first, then students by join time (Array.prototype.sort is stable).
      return [...snap.docs]
        .sort((a, b) => rank(a) - rank(b))
        .filter((doc) => teacherView || doc.get("state") === "active")
        .map((doc) =>
          teacherView
            ? {
                uid: doc.id,
                role: doc.get("role") as Role,
                state: doc.get("state") as MemberState,
                displayName: doc.get("displayName") as string,
                joinedAt: millis(doc.get("joinedAt")),
              }
            : { displayName: doc.get("displayName") as string, role: doc.get("role") as Role },
        );
    };

    if (role === "owner" || role === "coteacher") {
      return {
        role,
        membership: state,
        group: {
          ...base,
          joinPolicy: room.get("joinPolicy") as JoinPolicy,
          code: room.get("code") as string,
          codeExpiresAt: millis(room.get("codeExpiresAt")),
          purgeAfter: millis(room.get("purgeAfter")),
          usageBytes: (room.get("usage.bytes") as number | undefined) ?? 0,
          ...(role === "owner"
            ? {
                coteacherCode: (room.get("coteacherCode") as string | undefined) ?? null,
                coteacherCodeExpiresAt: millis(room.get("coteacherCodeExpiresAt")),
              }
            : {}),
          settings: room.get("settings"),
          limits: room.get("limits"),
          counts: room.get("counts"),
          createdAt: millis(room.get("createdAt")),
        },
        members: await roster(true),
      };
    }
    const showRoster = room.get("settings.rosterVisibleToStudents") === true;
    return {
      role,
      membership: state,
      displayName: member.get("displayName") as string,
      group: base,
      classOnlyMode: room.get("settings.classOnlyMode") === true,
      ...(showRoster ? { roster: await roster(false) } : {}),
    };
  }

  return {
    setTeacher,
    requestTeacher,
    teacherRequests,
    create,
    update,
    rotateCode,
    archive: (uid: string, raw: unknown) => setArchived(uid, raw, true),
    restore: (uid: string, raw: unknown) => setArchived(uid, raw, false),
    previewJoin,
    join,
    leave,
    memberAction,
    inviteCoteacher,
    listMine,
    get,
  };
}

export type ClassroomService = ReturnType<typeof createClassroomService>;
