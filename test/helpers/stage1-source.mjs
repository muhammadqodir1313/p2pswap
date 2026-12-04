// Execute complete source declarations with inert trigger factories and poisoned IO.
// No Admin app, ADC, generated functions/lib, endpoint or scheduler is initialized.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import ts from "typescript";
import { transform } from "esbuild";

// Resolve repo paths from this file, so callers may run from any working directory.
const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

export async function stage1Source(workspace) {
  const selections = {
    "functions/src/session-availability.ts": [
      "SESSION_DISABLED_REASON",
      "SESSION_DISABLED_MESSAGE",
      "sessionScheduledWritesEnabled",
      "requireSessionMutationAvailability",
    ],
    "functions/src/index.ts": [
      "completeSession",
      "createSwapRequest",
      "confirmSessionAttendance",
      "confirmCalendarSessionAttendance",
      "adminResolveSession",
      "requestSubscriptionUpgrade",
      "cancelSubscription",
      "adminSetUserPlan",
      "weeklyReset",
      "autoResolveStaleSessions",
      "executeSessionSettlementTransaction",
      "resolveAdminSession",
      "reportUser",
    ],
  };
  const fragments = [];
  for (const [path, wanted] of Object.entries(selections)) {
    const source = await readFile(join(repoRoot, path), "utf8");
    const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
    assert.equal(tree.parseDiagnostics.length, 0);
    const found = [];
    for (const statement of tree.statements) {
      const names = ts.isFunctionDeclaration(statement)
        ? [statement.name?.text]
        : ts.isVariableStatement(statement)
          ? statement.declarationList.declarations.map((d) => d.name.getText(tree))
          : [];
      if (names.some((name) => wanted.includes(name))) {
        assert.ok(names.every((name) => wanted.includes(name)));
        fragments.push(statement.getText(tree));
        found.push(...names);
      }
    }
    assert.deepEqual(found.sort(), [...wanted].sort());
  }
  const require = createRequire(join(repoRoot, "functions/package.json"));
  const { HttpsError } = require("firebase-functions/v2/https");
  const calls = [];
  const poison = new Proxy(
    {},
    {
      get(_target, key) {
        calls.push(String(key));
        throw new Error("Forbidden domain access: " + String(key));
      },
    },
  );
  const getDb = () => {
    calls.push("getDb");
    throw new Error("Forbidden database acquisition");
  };
  const binding = Symbol.for("peerswap.stage1-source");
  globalThis[binding] = { HttpsError, getDb, poison };
  const header = `const {HttpsError,getDb,poison}=globalThis[Symbol.for('peerswap.stage1-source')];
const onCall=(_o,handler)=>handler, onSchedule=(_o,handler)=>handler;
const logger={info:()=>{}};
const isCallerAdmin=(...args)=>poison.adminBootstrap(...args);
`;
  const compiled = await transform(header + fragments.join("\n\n"), {
    loader: "ts",
    format: "esm",
    target: "node24",
  });
  const file = join(workspace, "stage1-source.mjs");
  await writeFile(file, compiled.code);
  try {
    return { api: await import(pathToFileURL(file).href), poison, calls };
  } finally {
    delete globalThis[binding];
  }
}
