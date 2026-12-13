import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { createServer } = require("../server.cjs");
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
