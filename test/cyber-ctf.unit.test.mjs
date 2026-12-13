import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { ctfChallenges, challengesForLesson } from "../src/features/learning/ctf/challenges.ts";
import { caesar, fromBase64, fromHex } from "../src/features/learning/ctf/tools.ts";

const server = createRequire(import.meta.url)("../functions/lib/learning/ctf.js");
const flagIn = (text) => text?.match(/PS\{[^}]+\}/i)?.[0];
const byId = Object.fromEntries(ctfChallenges.map((c) => [c.id, c]));

// Each challenge is solved the way a learner would, so the test proves it is solvable
// without the flags ever appearing in this public source.
const solvers = {
  "crypto-base64": (c) => flagIn(fromBase64(c.artifact.body)),
  "crypto-caesar": (c) => flagIn(caesar(c.artifact.body, -3)),
  "logs-bruteforce": (c) => {
    const lines = c.artifact.body.split("\n");
    const fails = {};
    for (const line of lines) {
      const ip = line.match(/Failed password for \S+ from (\S+)/)?.[1];
      if (ip) fails[ip] = (fails[ip] ?? 0) + 1;
    }
    for (const line of lines) {
      const [, user, ip] = line.match(/Accepted password for (\S+) from (\S+)/) ?? [];
      if (ip && (fails[ip] ?? 0) > 5) return `PS{${ip}_${user}}`;
    }
  },
  "forensics-metadata": (c) => fromHex(c.artifact.body.match(/Izoh:\s+(\S+)/)[1]),
  "web-source": (c) => flagIn(fromBase64(c.artifact.html64)),
  "web-cookie": (c) => fromBase64(c.artifact.flag64),
  "traffic-http-login": (c) => {
    const post = c.artifact.packets.find((p) => p.info.startsWith("POST"));
    return fromBase64(post.detail64).match(/parol=(\S+)/)[1];
  },
  "traffic-scan": (c) => {
    const syns = {};
    for (const p of c.artifact.packets)
      if (/\[SYN\]$/.test(p.info)) syns[p.src] = (syns[p.src] ?? 0) + 1;
    const scanner = Object.entries(syns).sort((a, b) => b[1] - a[1])[0][0];
    const open = c.artifact.packets.filter(
      (p) => p.dst === scanner && p.info.includes("[SYN, ACK]"),
    ).length;
    return `PS{${scanner}_${open}}`;
  },
};

test("client and server list the same challenges and points", () => {
  assert.deepEqual(ctfChallenges.map((c) => c.id).sort(), Object.keys(server.ctfChallenges).sort());
  for (const c of ctfChallenges) assert.equal(c.points, server.ctfChallenges[c.id].points, c.id);
  assert.equal(ctfChallenges.length, 8);
  assert.deepEqual(new Set(ctfChallenges.map((c) => c.category)).size, 4);
});

test("every challenge is solvable and the server accepts the solution", () => {
  for (const [id, solve] of Object.entries(solvers)) {
    const flag = solve(byId[id]);
    assert.ok(flag, id + " solver found nothing");
    assert.equal(server.checkFlag(id, flag), true, id);
    assert.equal(server.checkFlag(id, "  " + flag.toUpperCase() + " "), true, id + " normalized");
    assert.equal(server.checkFlag(id, flag.replace("}", "x}")), false, id + " wrong");
  }
});

test("a flag from one challenge does not solve another", () => {
  const flag = solvers["crypto-base64"](byId["crypto-base64"]);
  assert.equal(server.checkFlag("crypto-caesar", flag), false);
});

test("flag input is bounded", () => {
  assert.throws(() => server.checkFlag("web-source", ""), /bajarib/);
  assert.throws(() => server.checkFlag("web-source", 5), /bajarib/);
  assert.throws(() => server.checkFlag("web-source", "x".repeat(81)), /bajarib/);
  assert.equal(server.isCtfId("nope"), false);
  assert.equal(server.isCtfId("__proto__"), false);
  assert.equal(server.hourKey(Date.UTC(2026, 11, 12, 9, 59)), "2026-12-12T09");
});

test("decoding tools", () => {
  assert.equal(fromBase64("UFN7YX0="), "PS{a}");
  assert.equal(fromBase64("not base64!"), null);
  assert.equal(fromHex("50 53"), "PS");
  assert.equal(fromHex("5"), null);
  assert.equal(caesar("Abc xyz", 3), "Def abc");
  assert.equal(caesar(caesar("Hello", 7), -7), "Hello");
});

test("cyber lessons link to the challenges", () => {
  assert.equal(challengesForLesson("cyber-access").length, 2);
  assert.equal(challengesForLesson("cyber-incident")[0].id, "logs-bruteforce");
});
