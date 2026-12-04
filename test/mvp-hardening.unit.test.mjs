import { test } from "node:test";
import assert from "node:assert/strict";
import { createSubscriptionScope, pagedListenerCount } from "../src/lib/subscription-scope.ts";
import { activeMvpItem, mvpNavigation, productMode } from "../src/lib/product-mode.ts";
import { mvpNetworkGuard } from "../e2e/mvp-network-guard.mjs";
test("browser safety guard rejects financial attempts before any RPC is executed", () => {
  const attempts = [];
  let aborted = 0,
    continued = 0;
  const guard = mvpNetworkGuard(attempts);
  const route = (url) => ({
    request: () => ({ url: () => url }),
    abort: () => {
      aborted++;
    },
    continue: () => {
      continued++;
    },
  });
  guard(route("http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/createSwapRequest"));
  guard(route("http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/sendPrivateMessage"));
  guard(route("https://example.invalid/data"));
  assert.deepEqual(attempts, ["createSwapRequest"]);
  assert.equal(aborted, 2);
  assert.equal(continued, 1);
});
test("pagination scopes release all listeners exactly once and reject late work", () => {
  const before = pagedListenerCount();
  let stopped = 0;
  const scope = createSubscriptionScope();
  const a = () => stopped++,
    b = () => stopped++;
  scope.add(a);
  scope.add(a);
  scope.add(b);
  assert.equal(pagedListenerCount(), before + 2);
  scope.close();
  scope.close();
  assert.equal(stopped, 2);
  assert.equal(pagedListenerCount(), before);
  scope.add(() => stopped++);
  assert.equal(stopped, 3);
  assert.equal(pagedListenerCount(), before);
});
test("independent pagination scopes cannot close another account's subscriptions", () => {
  const before = pagedListenerCount(),
    a = createSubscriptionScope(),
    b = createSubscriptionScope();
  a.add(() => {});
  b.add(() => {});
  a.close();
  assert.equal(pagedListenerCount(), before + 1);
  b.close();
  assert.equal(pagedListenerCount(), before);
});
test("only one MVP navigation destination is selected", () => {
  assert.equal(activeMvpItem("/chats", "notifications"), "notifications");
  assert.equal(activeMvpItem("/chats", "requests"), "chats");
  assert.equal(activeMvpItem("/partner"), "discover");
  assert.equal(activeMvpItem("/onboarding"), "profile");
  assert.equal(activeMvpItem("/sessions"), undefined);
  assert.equal(productMode.financialUI, false);
  assert.ok(
    mvpNavigation.every((n) => !["/sessions", "/subscription", "/calendar"].includes(n.to)),
  );
});
