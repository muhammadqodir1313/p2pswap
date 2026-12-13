import assert from "node:assert/strict";
import { test } from "node:test";
import { assertRoomIdentity } from "../lib/room-exchange.js";

test("room admission checks the callable identity, project and expiration", () => {
  const project = "demo-peerswap-chat-claims",
    uid = "local_actor",
    now = 100000;
  const valid = {
    sub: uid,
    aud: project,
    iss: "https://securetoken.google.com/" + project,
    exp: 101,
  };
  assert.doesNotThrow(() => assertRoomIdentity(uid, valid, project, now));
  for (const changed of [
    { sub: "different" },
    { aud: "other" },
    { iss: "invalid" },
    { exp: 100 },
    { exp: undefined },
    { exp: "101" },
  ]) {
    assert.throws(() => assertRoomIdentity(uid, { ...valid, ...changed }, project, now), {
      code: "unauthenticated",
    });
  }
});
