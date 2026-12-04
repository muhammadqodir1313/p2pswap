import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stage1Source } from "../../test/helpers/stage1-source.mjs";

const workspace = await mkdtemp(join(tmpdir(), "peerswap-stage1-unit-"));
const { api, poison, calls } = await stage1Source(workspace);
const disabled = (e) =>
  e.code === "failed-precondition" && e.details?.reason === "MVP1_FINANCIAL_SESSION_DISABLED";
const callers = [
  undefined,
  { uid: "owner", token: {} },
  { uid: "admin", token: { admin: true, email_verified: true } },
];
const names = [
  "completeSession",
  "createSwapRequest",
  "confirmSessionAttendance",
  "confirmCalendarSessionAttendance",
  "adminResolveSession",
  "requestSubscriptionUpgrade",
  "cancelSubscription",
  "adminSetUserPlan",
];
for (const name of names)
  for (const auth of callers)
    test(`${name}: ${auth?.uid ?? "anonymous"} rejected before database or admin bootstrap`, async () => {
      const before = calls.length;
      await assert.rejects(
        async () =>
          api[name]({
            auth,
            data: {
              sessionId: "already_settled",
              requestId: "existing_retry_123456",
              partnerId: "peer",
              resolution: "completed",
              plan: "pro",
              didAttend: false,
              isNoShow: true,
              enabled: true,
            },
          }),
        auth ? disabled : (e) => e.code === "unauthenticated",
      );
      assert.equal(calls.length, before);
    });
for (const auth of callers)
  test(`resolveAdminSession: internal entry is also contained for ${auth?.uid ?? "anonymous"}`, async () => {
    await assert.rejects(
      () => api.resolveAdminSession({ auth, data: { sessionId: "existing" } }, poison),
      auth ? disabled : (e) => e.code === "unauthenticated",
    );
    assert.deepEqual(calls, []);
  });
for (const caller of [undefined, "owner", "admin"])
  test(`settlement helper cannot bypass policy: ${caller}`, async () => {
    await assert.rejects(
      () =>
        api.executeSessionSettlementTransaction(poison, "existing", caller, {
          confirmCallerAttendance: true,
        }),
      caller ? disabled : (e) => e.code === "unauthenticated",
    );
    assert.deepEqual(calls, []);
  });
for (const name of ["weeklyReset", "autoResolveStaleSessions"])
  test(`${name} acknowledges without domain access`, async () => {
    await api[name]({});
    await api[name]({ retry: true });
    assert.deepEqual(calls, []);
  });
test("runtime/client/admin enable flags provide no enable path", () => {
  const old = process.env.PEERSWAP_FINANCIAL_SESSION_ENABLED;
  try {
    for (const value of [undefined, "true", "false", "unknown"]) {
      if (value === undefined) delete process.env.PEERSWAP_FINANCIAL_SESSION_ENABLED;
      else process.env.PEERSWAP_FINANCIAL_SESSION_ENABLED = value;
      assert.equal(api.sessionScheduledWritesEnabled(), false);
      assert.throws(
        () => api.requireSessionMutationAvailability({ uid: "admin", enabled: true }),
        disabled,
      );
    }
  } finally {
    if (old === undefined) delete process.env.PEERSWAP_FINANCIAL_SESSION_ENABLED;
    else process.env.PEERSWAP_FINANCIAL_SESSION_ENABLED = old;
  }
});
test("generic moderation remains independent of the financial gate", async () => {
  await assert.rejects(
    () => api.reportUser({ auth: undefined, data: {} }),
    (e) => e.code === "unauthenticated",
  );
  await assert.rejects(
    () =>
      api.reportUser({ auth: { uid: "owner" }, data: { reportedUserId: "peer", reason: "spam" } }),
    /Forbidden database acquisition/,
  );
  assert.deepEqual(calls, ["getDb"]);
  calls.length = 0;
});
