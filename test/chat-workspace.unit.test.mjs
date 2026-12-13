import { test } from "node:test";
import assert from "node:assert/strict";
import {
  conversationMatches,
  messagePreview,
  activityTime,
  CHAT_PAGE_SIZE,
} from "../src/lib/chat-workspace.ts";
test("loaded conversation search trims and ignores case", () => {
  assert.ok(conversationMatches("Ali Valiyev", "  ALI  "));
  assert.ok(conversationMatches("Ali", ""));
  assert.equal(conversationMatches("Ali", "Sara"), false);
});
test("previews are plain Unicode strings with bounded truncation", () => {
  assert.equal(messagePreview(" 👋\n Salom "), "👋 Salom");
  assert.equal(messagePreview("😀😀😀", 2), "😀😀…");
  assert.equal(messagePreview(null), "");
  assert.equal(messagePreview("<b>Salom</b>"), "<b>Salom</b>");
});
test("activity timestamps reject malformed values and format deterministic instants", () => {
  assert.equal(activityTime(NaN), "");
  assert.ok(activityTime(Date.UTC(2026, 0, 1)).length > 0);
  assert.equal(CHAT_PAGE_SIZE, 50);
});
