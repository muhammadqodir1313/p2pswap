import { test } from "node:test";
import assert from "node:assert/strict";
import { authErrorCode, authErrorMessage } from "../src/lib/auth-errors.ts";

test("unauthorized domains produce an actionable localized configuration error", () => {
  for (const language of ["uz"]) {
    const message = authErrorMessage(
      { code: "auth/unauthorized-domain" },
      "fallback",
      language,
      "127.0.0.1",
    );
    assert.match(message, /127\.0\.0\.1/);
    assert.match(message, /Authorized domains/);
  }
});
test("auth errors never reflect arbitrary backend payloads", () => {
  assert.equal(
    authErrorMessage({ message: "untrusted backend payload" }, "safe fallback", "uz", "localhost"),
    "safe fallback",
  );
  assert.equal(authErrorCode({ code: "not a valid auth code" }), "auth/unknown");
  assert.match(
    authErrorMessage({ code: "auth/network-request-failed" }, "fallback", "uz", "localhost"),
    /aloqa/,
  );
});
