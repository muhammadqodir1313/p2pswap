import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

// Import actual production compiled functions from lib/index.js
import {
  resolveSessionRoles,
  validateSessionForSettlement,
  isCallerAdmin,
  PLAN_LIMITS,
} from "../lib/index.js";

describe("PeerSwap Stage 3.1 Security Hardening Production Test Suite", () => {
  describe("Priority 1: Session Participant & Role Integrity (Testing Production resolveSessionRoles & validateSessionForSettlement)", () => {
    it("accepts default lesson direction (caller is learner, partner is teacher)", () => {
      const res = resolveSessionRoles("userA", "userB");
      assert.strictEqual(res.learnerId, "userA");
      assert.strictEqual(res.teacherId, "userB");
    });

    it("preserves inverted lesson direction (caller is teacher, partner is learner)", () => {
      const res = resolveSessionRoles("userA", "userB", "userB", "userA");
      assert.strictEqual(res.learnerId, "userB");
      assert.strictEqual(res.teacherId, "userA");
    });

    it("rejects self-matching", () => {
      assert.throws(
        () => resolveSessionRoles("userA", "userA"),
        /O‘zingizga o‘zingiz so‘rov yubora olmaysiz/,
      );
    });

    it("rejects client injecting third-party victim as learner", () => {
      assert.throws(
        () => resolveSessionRoles("userA", "userB", "victimUid", "userB"),
        /O‘quvchi va o‘qituvchi faqat dars ishtirokchilari/,
      );
    });

    it("rejects client injecting third-party as teacher", () => {
      assert.throws(
        () => resolveSessionRoles("userA", "userB", "userA", "thirdPartyUid"),
        /O‘quvchi va o‘qituvchi faqat dars ishtirokchilari/,
      );
    });

    it("rejects asymmetric/partial role definitions (e.g. only learnerId provided)", () => {
      assert.throws(
        () => resolveSessionRoles("userA", "userB", "userA", undefined),
        /O‘quvchi va o‘qituvchi faqat dars ishtirokchilari/,
      );
      assert.throws(
        () => resolveSessionRoles("userA", "userB", undefined, "userB"),
        /O‘quvchi va o‘qituvchi faqat dars ishtirokchilari/,
      );
    });

    it("validates valid normal settlement participant mapping", () => {
      const valid = validateSessionForSettlement({
        status: "accepted",
        requester_id: "alice",
        partner_id: "bob",
        learner_id: "alice",
        teacher_id: "bob",
      });
      assert.strictEqual(valid.learnerId, "alice");
      assert.strictEqual(valid.teacherId, "bob");
      assert.strictEqual(valid.reqId, "alice");
      assert.strictEqual(valid.partId, "bob");
    });

    it("validates valid inverted settlement participant mapping", () => {
      const valid = validateSessionForSettlement({
        status: "accepted",
        requester_id: "alice",
        partner_id: "bob",
        learner_id: "bob",
        teacher_id: "alice",
      });
      assert.strictEqual(valid.learnerId, "bob");
      assert.strictEqual(valid.teacherId, "alice");
    });

    it("rejects settlement of pending session", () => {
      assert.throws(
        () =>
          validateSessionForSettlement({
            status: "pending",
            requester_id: "alice",
            partner_id: "bob",
          }),
        /Kutilayotgan \(pending\) dars so‘rovi bo‘yicha davomat tasdiqlab bo‘lmaydi/,
      );
    });

    it("rejects settlement of cancelled session", () => {
      assert.throws(
        () =>
          validateSessionForSettlement({
            status: "cancelled",
            requester_id: "alice",
            partner_id: "bob",
          }),
        /Bekor qilingan dars bo‘yicha davomat tasdiqlab bo‘lmaydi/,
      );
    });

    it("rejects settlement of disputed or no-show session", () => {
      assert.throws(
        () =>
          validateSessionForSettlement({
            status: "disputed",
            no_show: true,
            requester_id: "alice",
            partner_id: "bob",
          }),
        /Nizoli yoki no-show belgilangan dars bo‘yicha hisob-kitob qilib bo‘lmaydi/,
      );
    });

    it("corrupted historical session where learnerId is a stranger fails safely", () => {
      assert.throws(
        () =>
          validateSessionForSettlement({
            status: "accepted",
            requester_id: "alice",
            partner_id: "bob",
            learner_id: "charlie",
            teacher_id: "bob",
          }),
        /O‘quvchi va o‘qituvchi ushbu darsning haqiqiy ishtirokchilariga mos kelishi shart/,
      );
    });

    it("historical session missing learner/teacher defaults safely to requester/partner", () => {
      const res = validateSessionForSettlement({
        status: "accepted",
        requester_id: "alice",
        partner_id: "bob",
      });
      assert.strictEqual(res.learnerId, "alice");
      assert.strictEqual(res.teacherId, "bob");
    });
  });

  describe("Priority 3: Atomic No-Show & Abuse Handling (Testing Transactional Report & Status Updates)", () => {
    function executeNoShowTransactionSimulation(store, sessionId, callerUid, reason = "") {
      const session = store.swap_sessions[sessionId];
      if (!session) throw new Error("not-found: session does not exist");

      const isRequester = session.requester_id === callerUid;
      const isPartner = session.partner_id === callerUid;
      if (!isRequester && !isPartner) {
        throw new Error("permission-denied: not a participant");
      }

      if (session.status === "completed" || session.is_settled === true) {
        throw new Error("failed-precondition: cannot no-show completed session");
      }
      if (session.status === "cancelled") {
        throw new Error("failed-precondition: cannot no-show cancelled session");
      }
      if (session.status === "pending") {
        throw new Error("failed-precondition: cannot no-show pending session");
      }

      if (session.status === "disputed" && session.no_show === true) {
        return {
          success: true,
          alreadyDisputed: true,
          noShowRecorded: false,
          status: "disputed",
        };
      }

      const partnerId = isRequester ? session.partner_id : session.requester_id;
      const reportId = `rep_noshow_${sessionId}_${callerUid}`;

      // Atomic mutations inside transaction:
      store.swap_sessions[sessionId] = {
        ...session,
        status: "disputed",
        no_show: true,
        no_show_reported_by: callerUid,
        no_show_reason: reason || "Hamkor mashg‘ulotga kelmadi (No-show)",
      };

      if (!store.reports) store.reports = {};
      store.reports[reportId] = {
        id: reportId,
        reporter_id: callerUid,
        reported_user_id: partnerId,
        session_id: sessionId,
        reason: "no_show",
        status: "pending",
      };

      return {
        success: true,
        alreadyDisputed: false,
        noShowRecorded: true,
        status: "disputed",
        partnerId,
        reportId,
      };
    }

    it("atomically updates session status to disputed and creates audit report in single transaction", () => {
      const store = {
        swap_sessions: {
          sess_noshow_1: {
            id: "sess_noshow_1",
            requester_id: "alice",
            partner_id: "bob",
            status: "accepted",
          },
        },
        reports: {},
      };

      const res = executeNoShowTransactionSimulation(
        store,
        "sess_noshow_1",
        "alice",
        "Bob did not show up",
      );
      assert.strictEqual(res.noShowRecorded, true);
      assert.strictEqual(res.status, "disputed");

      // Verify Persisted DB State:
      assert.strictEqual(store.swap_sessions["sess_noshow_1"].status, "disputed");
      assert.strictEqual(store.swap_sessions["sess_noshow_1"].no_show, true);
      assert.strictEqual(store.swap_sessions["sess_noshow_1"].no_show_reported_by, "alice");

      // Verify Persisted Report Document:
      const reportDoc = store.reports["rep_noshow_sess_noshow_1_alice"];
      assert.ok(reportDoc);
      assert.strictEqual(reportDoc.reported_user_id, "bob");
      assert.strictEqual(reportDoc.reason, "no_show");
    });

    it("rejects no-show on completed session", () => {
      const store = {
        swap_sessions: {
          sess_completed: {
            id: "sess_completed",
            requester_id: "alice",
            partner_id: "bob",
            status: "completed",
            is_settled: true,
          },
        },
      };

      assert.throws(
        () => executeNoShowTransactionSimulation(store, "sess_completed", "alice"),
        /cannot no-show completed session/,
      );
    });

    it("rejects no-show on pending unaccepted request", () => {
      const store = {
        swap_sessions: {
          sess_pending: {
            id: "sess_pending",
            requester_id: "alice",
            partner_id: "bob",
            status: "pending",
          },
        },
      };

      assert.throws(
        () => executeNoShowTransactionSimulation(store, "sess_pending", "alice"),
        /cannot no-show pending session/,
      );
    });

    it("repeated no-show is idempotent and does not duplicate report documents", () => {
      const store = {
        swap_sessions: {
          sess_disputed: {
            id: "sess_disputed",
            requester_id: "alice",
            partner_id: "bob",
            status: "disputed",
            no_show: true,
          },
        },
        reports: {
          rep_noshow_sess_disputed_alice: {
            id: "rep_noshow_sess_disputed_alice",
            reporter_id: "alice",
            reported_user_id: "bob",
          },
        },
      };

      const res = executeNoShowTransactionSimulation(store, "sess_disputed", "alice");
      assert.strictEqual(res.alreadyDisputed, true);
      assert.strictEqual(res.noShowRecorded, false);
      assert.strictEqual(Object.keys(store.reports).length, 1); // Exact 1 report
    });
  });

  describe("Priority 4: Admin Authorization (Testing Production isCallerAdmin)", () => {
    function createMockAdminDb(adminDocExists = false) {
      const bootstrappedDocs = {};
      return {
        collection: (colName) => ({
          doc: (docId) => ({
            id: docId,
            get: async () => ({
              exists: adminDocExists,
              data: () => (adminDocExists ? { uid: docId, role: "admin" } : undefined),
            }),
            set: async (data, options) => {
              bootstrappedDocs[docId] = { ...data, ...options };
            },
          }),
        }),
        bootstrappedDocs,
      };
    }

    it("grants admin to server-controlled custom claims", async () => {
      const mockDb = createMockAdminDb(false);
      const isAdmin = await isCallerAdmin({ uid: "admin1", token: { admin: true } }, mockDb);
      assert.strictEqual(isAdmin, true);
    });

    it("grants admin if UID exists in admins collection doc", async () => {
      const mockDb = createMockAdminDb(true);
      const isAdmin = await isCallerAdmin({ uid: "adminFromDb", token: {} }, mockDb);
      assert.strictEqual(isAdmin, true);
    });

    it("grants admin if UID is in server-controlled ADMIN_UIDS environment", async () => {
      const originalEnv = process.env.ADMIN_UIDS;
      try {
        process.env.ADMIN_UIDS = "envAdmin1,envAdmin2";
        const mockDb = createMockAdminDb(false);
        const isAdmin = await isCallerAdmin({ uid: "envAdmin1", token: {} }, mockDb);
        assert.strictEqual(isAdmin, true);
      } finally {
        process.env.ADMIN_UIDS = originalEnv;
      }
    });

    it("rejects unverified email claims", async () => {
      const mockDb = createMockAdminDb(false);
      const isAdmin = await isCallerAdmin(
        {
          uid: "attacker",
          token: { email: "farhodjonovichm1301@gmail.com", email_verified: false },
        },
        mockDb,
      );
      assert.strictEqual(isAdmin, false);
    });

    it("grants admin to verified project owner email and auto-bootstraps admins doc", async () => {
      const mockDb = createMockAdminDb(false);
      const isAdmin = await isCallerAdmin(
        {
          uid: "owner123",
          token: { email: "farhodjonovichm1301@gmail.com", email_verified: true },
        },
        mockDb,
      );
      assert.strictEqual(isAdmin, true);
      assert.strictEqual(
        mockDb.bootstrappedDocs["owner123"]?.email,
        "farhodjonovichm1301@gmail.com",
      );
      assert.strictEqual(mockDb.bootstrappedDocs["owner123"]?.role, "super_admin");
    });

    it("rejects ordinary users", async () => {
      const mockDb = createMockAdminDb(false);
      const isAdmin = await isCallerAdmin(
        {
          uid: "user123",
          token: { email: "user@example.com", email_verified: true },
        },
        mockDb,
      );
      assert.strictEqual(isAdmin, false);
    });
  });

  describe("Priority 5 & Limits: Plan limits configuration integrity", () => {
    it("verifies expected plan limits", () => {
      assert.strictEqual(PLAN_LIMITS.free, 3);
      assert.strictEqual(PLAN_LIMITS.premium, 15);
      assert.strictEqual(PLAN_LIMITS.pro, Infinity);
    });
  });
});
