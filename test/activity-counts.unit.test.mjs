import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveEmulatorSettings } from "../src/lib/firebase-environment.ts";
import {
  ACTIVITY_COALESCE_MS,
  activityQueryKey,
  activityRetryDelay,
  activityViewState,
  parseActivitySnapshot,
  queueActivityRefresh,
  shouldRetryActivity,
} from "../src/lib/activity-counts-state.ts";

const response = {
  schemaVersion: 1,
  subjectUid: "owner",
  asOfMs: 12345,
  actionableIncomingRequests: { state: "ready", count: 0 },
  unreadConversations: { state: "ready", count: 65 },
  unreadNotifications: { state: "unavailable" },
};

test("activity emulator settings require an exact loopback development tuple", () => {
  const project = "demo-peerswap-chat-activity";
  assert.deepEqual(resolveEmulatorSettings(true, true, "127.0.0.1", true, project), {
    projectId: project,
    databaseId: "(default)",
    host: "127.0.0.1",
    authPort: 9197,
    firestorePort: 8187,
    functionsPort: 5187,
  });
  assert.throws(() => resolveEmulatorSettings(true, false, "127.0.0.1", true, project));
  assert.throws(() => resolveEmulatorSettings(true, true, "localhost", true, project));
  assert.throws(() => resolveEmulatorSettings(true, true, "127.0.0.1", false, project));
  assert.throws(() => resolveEmulatorSettings(false, true, "127.0.0.1", true, project));
});

test("client preserves known zero and unavailable and rejects a late cross-owner response", () => {
  assert.deepEqual(parseActivitySnapshot(response, "owner"), response);
  assert.throws(() => parseActivitySnapshot(response, "different"));
  for (const count of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, "0"]) {
    assert.throws(() =>
      parseActivitySnapshot(
        {
          ...response,
          unreadConversations: { state: "ready", count },
        },
        "owner",
      ),
    );
  }
  assert.throws(() => parseActivitySnapshot({ ...response, asOfMs: 0 }, "owner"));
  assert.throws(() => parseActivitySnapshot({ ...response, peer: "unexpected" }, "owner"));
  assert.throws(() =>
    parseActivitySnapshot(
      {
        ...response,
        unreadNotifications: { state: "unavailable", count: 0 },
      },
      "owner",
    ),
  );
});

test("query identity is specific to environment, UID and auth epoch", () => {
  const key = activityQueryKey("app", "demo", "(default)", "owner", "1");
  assert.notDeepEqual(key, activityQueryKey("app", "demo", "(default)", "owner", "2"));
  assert.notDeepEqual(key, activityQueryKey("app", "demo", "(default)", "other", "1"));
  assert.notDeepEqual(key, activityQueryKey("app", "demo", "alternate", "owner", "1"));
  assert.notDeepEqual(key, activityQueryKey("app", "another", "(default)", "owner", "1"));
});

test("refreshes coalesce and remove their pending task at cleanup", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  let runs = 0;
  const queue = queueActivityRefresh(() => runs++);
  queue.schedule();
  queue.schedule();
  context.mock.timers.tick(ACTIVITY_COALESCE_MS - 1);
  assert.equal(runs, 0);
  context.mock.timers.tick(1);
  assert.equal(runs, 1);
  queue.schedule();
  queue.cancel();
  context.mock.timers.tick(ACTIVITY_COALESCE_MS);
  assert.equal(runs, 1);
});

test("retry budget denies non-transient errors and presentation hides stale digits", () => {
  assert.equal(shouldRetryActivity(1, { code: "functions/internal" }), true);
  assert.equal(shouldRetryActivity(2, { code: "functions/internal" }), false);
  assert.equal(shouldRetryActivity(0, { code: "functions/permission-denied" }), false);
  assert.equal(activityRetryDelay(1, 0), 1500);
  const view = {
    denied: false,
    presence: "foreground",
    fetching: false,
    hasSnapshot: true,
    failed: false,
    stale: false,
  };
  assert.equal(activityViewState(view), "ready");
  assert.equal(activityViewState({ ...view, stale: true }), "stale");
  assert.equal(activityViewState({ ...view, presence: "offline" }), "offline");
  assert.equal(activityViewState({ ...view, denied: true }), "denied");
  assert.equal(activityViewState({ ...view, fetching: true }), "refreshing");
  assert.equal(activityViewState({ ...view, hasSnapshot: false }), "loading");
  assert.equal(activityViewState({ ...view, failed: true }), "unavailable");
});
