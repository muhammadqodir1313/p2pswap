import { test } from "node:test";
import assert from "node:assert/strict";
import {
  appNavigation,
  resolveAppNavigation,
  conversationLocation,
  navigationSearch,
  mobilePrimary,
  mobileMore,
  requestDirection,
} from "../src/lib/app-navigation.ts";
test("app destinations resolve independently including home, partner profiles and notification query", () => {
  for (const [path, search, expected] of [
    ["/dashboard", {}, "home"],
    ["/learn", {}, "learn"],
    ["/learn/courses/cpp-expenses/lessons/calculate-expense", {}, "learn"],
    ["/learning", {}, undefined],
    ["/groups", {}, "groups"],
    ["/groups/0123/tasks/4567", {}, "groups"],
    ["/groupsx", {}, undefined],
    ["/matches", {}, "discover"],
    ["/partner", { user: "synthetic" }, "discover"],
    ["/chats", {}, "chats"],
    ["/chats", { tab: "requests" }, "chats"],
    ["/chats", { tab: "requests", direction: "sent" }, "chats"],
    ["/chats", { tab: "notifications" }, "notifications"],
    ["/chats", { tab: "notifications", request: "req_" + "b".repeat(64) }, "chats"],
    ["/profile", {}, "profile"],
    ["/calendar", {}, "calendar"],
    ["/onboarding", {}, undefined],
    ["/login", {}, undefined],
    ["/settings", {}, undefined],
    ["/sessions", {}, undefined],
  ])
    assert.equal(resolveAppNavigation(path, search), expected);
});
test("only validated conversation identifiers qualify for the compact conversation layout", () => {
  const conversation = "dm_" + "a".repeat(64);
  assert.equal(conversationLocation("/chats", { conversation }), true);
  assert.equal(resolveAppNavigation("/chats", { conversation, tab: "notifications" }), "chats");
  for (const value of ["dm_x", [conversation], {}, true, "dm_" + "a".repeat(65)])
    assert.equal(conversationLocation("/chats", { conversation: value }), false);
  assert.equal(conversationLocation("/profile", { conversation }), false);
});
test("mobile destinations and More reference only real MVP routes without financial links", () => {
  assert.deepEqual(mobilePrimary, ["home", "discover", "chats"]);
  assert.deepEqual(mobileMore, ["learn", "groups", "profile"]);
  assert.equal(appNavigation.find((i) => i.id === "calendar")?.to, "/calendar");
  assert.equal(appNavigation.find((i) => i.id === "notifications")?.to, "/chats");
  assert.equal(new Set(appNavigation.map((i) => i.id)).size, appNavigation.length);
  assert.equal(
    appNavigation.some((i) => ["/sessions", "/subscription", "/admin", "/settings"].includes(i.to)),
    false,
  );
});
test("selecting a destination discards stale conversation, request and peer parameters", () => {
  assert.deepEqual(navigationSearch("chats"), {
    tab: undefined,
    conversation: undefined,
    request: undefined,
    peer: undefined,
    direction: undefined,
  });
  assert.deepEqual(navigationSearch("notifications"), {
    tab: "notifications",
    conversation: undefined,
    request: undefined,
    peer: undefined,
    direction: undefined,
  });
  assert.deepEqual(navigationSearch("home"), {});
});

test("request direction accepts only the received and sent presentation filters", () => {
  assert.equal(requestDirection("received"), "received");
  assert.equal(requestDirection("sent"), "sent");
  for (const invalid of [null, "all", ["sent"], "accepted", {}]) {
    assert.equal(requestDirection(invalid), undefined);
  }
});
