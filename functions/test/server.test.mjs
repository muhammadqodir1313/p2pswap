import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mock, test } from "node:test";

const require = createRequire(import.meta.url);
const { createServer, warmUp } = require("../server.cjs");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");

const callables = {
  echo: onCall({ cors: true }, (request) => ({
    data: request.data,
    uid: request.auth?.uid ?? null,
  })),
  secret: onCall({ cors: true }, (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Avval hisobingizga kiring.");
    return { ok: true };
  }),
  nightly: onSchedule("every 24 hours", () => {}),
  helper: () => "not a callable",
};

async function withServer(run) {
  const server = createServer(callables).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await run(base);
  } finally {
    server.close();
  }
}

const post = (base, name, body, headers = {}) =>
  fetch(`${base}/${name}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

test("a callable answers with the Firebase callable protocol", async () => {
  await withServer(async (base) => {
    const response = await post(base, "echo", { data: { a: 1 } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { result: { data: { a: 1 }, uid: null } });
  });
});

test("callable errors keep their code", async () => {
  await withServer(async (base) => {
    const response = await post(base, "secret", { data: {} });
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error.status, "UNAUTHENTICATED");
  });
});

test("a bad ID token is refused, never trusted", async () => {
  await withServer(async (base) => {
    const response = await post(base, "echo", { data: {} }, { authorization: "Bearer forged" });
    assert.equal(response.status, 401);
  });
});

test("schedules, helpers, unknown names and other methods are not exposed", async () => {
  await withServer(async (base) => {
    for (const name of ["nightly", "helper", "missing", "__proto__", "constructor"])
      assert.equal((await post(base, name, { data: {} })).status, 404, name);
    assert.equal((await fetch(`${base}/echo`)).status, 404);
    assert.equal((await fetch(`${base}/healthz`)).status, 200);
  });
});

test("CORS preflight is answered by the callable", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/echo`, {
      method: "OPTIONS",
      headers: { origin: "https://peerswap.example", "access-control-request-method": "POST" },
    });
    assert.ok(response.status < 300);
    assert.equal(response.headers.get("access-control-allow-origin"), "https://peerswap.example");
  });
});

test("warm-up opens the sign-in keys and Firestore, and a failure never escapes", async () => {
  const project = "demo-warm-up";
  initializeApp({ projectId: project });
  const verify = mock.method(getAuth(), "verifyIdToken", async () => {
    throw new Error("unknown key");
  });
  let reads = 0;
  const getDb = () => ({ doc: () => ({ get: async () => void reads++ }) });
  const timing = await warmUp({ getDb });
  assert.equal(reads, 1);
  assert.ok(timing.keys >= 0 && timing.db >= 0);
  // The admin SDK fetches Google's keys only for a token whose claims fit this project.
  const [header, payload] = verify.mock.calls[0].arguments[0]
    .split(".")
    .slice(0, 2)
    .map((part) => JSON.parse(Buffer.from(part, "base64url")));
  assert.equal(header.alg, "RS256");
  assert.ok(header.kid);
  assert.equal(payload.aud, project);
  assert.equal(payload.iss, `https://securetoken.google.com/${project}`);
  await warmUp({
    getDb: () => {
      throw new Error("no database");
    },
  });
});
