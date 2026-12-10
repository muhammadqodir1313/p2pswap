import assert from "node:assert/strict";
import { test } from "node:test";
import {
  certificateDate,
  certificateState,
} from "../src/features/learning/persistence/certificate-state.ts";

const done = { status: "completed", completedAt: { toDate: () => new Date(0) } };

test("certificate opens only for completed courses on the Pro plan", () => {
  assert.equal(certificateState(done, "pro"), "ready");
  assert.equal(certificateState(done, "premium"), "locked");
  assert.equal(certificateState(done, "free"), "locked");
  assert.equal(certificateState(done, undefined), "locked");
  assert.equal(certificateState({ status: "active", completedAt: null }, "pro"), "incomplete");
  assert.equal(certificateState({ status: "completed", completedAt: null }, "pro"), "incomplete");
  assert.equal(certificateState(null, "pro"), "incomplete");
});

test("certificate date reads the same in every browser", () => {
  assert.equal(certificateDate(new Date(2026, 11, 10), "uz"), "10-dekabr, 2026");
  assert.equal(certificateDate(new Date(2027, 0, 1), "uz"), "1-yanvar, 2027");
  assert.equal(certificateDate(new Date(2026, 11, 10), "en"), "December 10, 2026");
});
