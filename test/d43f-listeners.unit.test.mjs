import test from "node:test";
import assert from "node:assert/strict";
import {
  validateStableSnapshots,
  JAR_SHA256,
  FIXED_PORTS,
} from "../scripts/d43f-listener-policy.mjs";

const expected = {
  pid: 120,
  parentPid: 100,
  spawnBefore: Date.parse("2026-11-17T04:00:00Z"),
  spawnAfter: Date.parse("2026-11-17T04:00:01Z"),
  javaSha256: "local-java-hash",
};
function snapshots() {
  return [2, 3].map((seconds) => ({
    capturedUtc: `2026-11-17T04:00:0${seconds}Z`,
    jarSha256: JAR_SHA256,
    javaSha256: expected.javaSha256,
    executableMatches: true,
    argumentsMatch: true,
    processes: [
      {
        pid: 120,
        parentPid: 100,
        name: "java.exe",
        createdUtc: "2026-11-17T04:00:00.100Z",
        sameOwnerAsInspector: true,
      },
      {
        pid: 121,
        parentPid: 120,
        name: "conhost.exe",
        createdUtc: "2026-11-17T04:00:00.200Z",
        sameOwnerAsInspector: true,
      },
    ],
    listeners: [...FIXED_PORTS, 50001].map((port) => ({
      LocalAddress: "127.0.0.1",
      LocalPort: port,
      OwningProcess: 120,
      State: "Listen",
    })),
  }));
}
test("D43F accepts only the stable verified four-listener contract", () => {
  assert.equal(validateStableSnapshots(snapshots(), expected).dynamicPort, 50001);
});
for (const [name, mutate] of [
  [
    "missing fixed listener",
    (s) => {
      s.listeners[0].LocalPort = 50002;
    },
  ],
  [
    "two extra listeners",
    (s) => {
      s.listeners.push({ ...s.listeners[3], LocalPort: 50002 });
    },
  ],
  [
    "IPv4 wildcard",
    (s) => {
      s.listeners[3].LocalAddress = "0.0.0.0";
    },
  ],
  [
    "IPv6 wildcard",
    (s) => {
      s.listeners[3].LocalAddress = "::";
    },
  ],
  [
    "IPv6 loopback outside authorization",
    (s) => {
      s.listeners[3].LocalAddress = "::1";
    },
  ],
  [
    "non-loopback",
    (s) => {
      s.listeners[3].LocalAddress = "192.0.2.1";
    },
  ],
  [
    "wrong Java PID",
    (s) => {
      s.processes[0].pid = 999;
    },
  ],
  [
    "wrong parent",
    (s) => {
      s.processes[0].parentPid = 999;
    },
  ],
  [
    "wrong executable",
    (s) => {
      s.executableMatches = false;
    },
  ],
  [
    "wrong invocation",
    (s) => {
      s.argumentsMatch = false;
    },
  ],
  [
    "stale creation timestamp",
    (s) => {
      s.processes[0].createdUtc = "2026-11-17T03:00:00Z";
    },
  ],
  [
    "unknown owner",
    (s) => {
      s.processes[1].sameOwnerAsInspector = false;
    },
  ],
  [
    "wrong JAR",
    (s) => {
      s.jarSha256 = "changed";
    },
  ],
  [
    "wrong Java hash",
    (s) => {
      s.javaSha256 = "changed";
    },
  ],
  [
    "descendant listener",
    (s) => {
      s.listeners[3].OwningProcess = 121;
    },
  ],
  [
    "foreign listener",
    (s) => {
      s.listeners[3].OwningProcess = 999;
    },
  ],
  [
    "wrong socket state",
    (s) => {
      s.listeners[3].State = "Established";
    },
  ],
])
  test(`D43F rejects ${name}`, () => {
    const pair = snapshots();
    mutate(pair[0]);
    assert.throws(() => validateStableSnapshots(pair, expected));
  });
test("D43F rejects a changed dynamic port across individually valid snapshots", () => {
  const pair = snapshots();
  pair[1].listeners[3].LocalPort = 50002;
  assert.throws(() => validateStableSnapshots(pair, expected), /changed/);
});
test("D43F rejects a missing stability snapshot", () => {
  assert.throws(() => validateStableSnapshots(snapshots().slice(0, 1), expected));
});
