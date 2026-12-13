import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { build, transform } from "esbuild";
import ts from "typescript";

async function clientModule(entry, state) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    plugins: [
      {
        name: "isolated-client",
        setup(b) {
          b.onResolve({ filter: /^(firebase\/(functions|firestore)|\.\/firebase)$/ }, (a) => ({
            path: a.path,
            namespace: "inert",
          }));
          b.onLoad({ filter: /.*/, namespace: "inert" }, (a) => ({
            contents:
              a.path === "firebase/functions"
                ? `
      export const getFunctions=()=>({}); export const connectFunctionsEmulator=()=>{};
      export const httpsCallable=(_f,name)=>async data=>{globalThis.__stage1.calls.push({name,data});throw globalThis.__stage1.error;};
    `
                : a.path === "firebase/firestore"
                  ? `
      export const doc=(_db,...parts)=>parts.join('/'); export const collection=()=>{};
      export const getDocs=()=>{}; export const getDoc=()=>{};export const query=()=>{};export const where=()=>{};export const or=()=>{};
      export const setDoc=async(path,data)=>globalThis.__stage1.writes.push({path,data});
      export const updateDoc=async(path,data)=>globalThis.__stage1.writes.push({path,data});
      export const deleteDoc=async path=>globalThis.__stage1.writes.push({path});
      export const Timestamp={fromDate:d=>({timestamp:d.toISOString()})}; export const serverTimestamp=()=>({serverTime:true});
    `
                  : `export const app={},db={},auth={currentUser:{uid:'owner'}},emulatorSettings=undefined,functionsUrl=undefined;
       export const OperationType={CREATE:'create',UPDATE:'update',DELETE:'delete'};
       export const handleFirestoreError=e=>{throw e;};`,
          }));
        },
      },
    ],
  });
  const context = { module: { exports: {} }, __stage1: state, console: { warn() {} } };
  runInNewContext(result.outputFiles[0].text, context);
  return context.module.exports;
}
const error = Object.assign(new Error("Disabled"), {
  code: "functions/failed-precondition",
  details: { reason: "MVP1_FINANCIAL_SESSION_DISABLED" },
});
const state = { calls: [], writes: [], error };
const api = await clientModule("src/lib/functions.ts", state);
for (const [name, args] of [
  ["callRequestPlanUpgrade", ["pro"]],
  ["callCancelSubscription", []],
  ["callAdminSetUserPlan", ["owner", "pro"]],
  ["callAdminResolveSession", [{ sessionId: "existing", resolution: "completed" }]],
  ["callCompleteSession", ["existing"]],
  ["callCreateSwapRequest", [{ partnerId: "peer", requestId: "old_retry_123456" }]],
  ["callConfirmSessionAttendance", [{ sessionId: "existing", didAttend: true }]],
  ["callConfirmCalendarSessionAttendance", ["existing"]],
])
  test(`${name}: preserves structured rejection with no direct financial fallback`, async () => {
    await assert.rejects(
      () => api[name](...args),
      (e) => e === error,
    );
    assert.deepEqual(state.writes, []);
  });
test("generic moderation fallback is preserved independently", async () => {
  const result = await api.callReportUser({
    reportedUserId: "peer",
    reason: "spam",
    details: "Synthetic",
  });
  assert.equal(result.success, true);
  assert.match(state.writes[0].path, /^reports\//);
  state.writes.length = 0;
});
const slots = { calls: [], writes: [], error };
const calendar = await clientModule("src/lib/calendar.ts", slots);
test("availability helper creates only the never-bookable namespace with server time and timestamps", async () => {
  await calendar.createSlot({
    owner_id: "owner",
    kind: "teach",
    skill: "TypeScript",
    description: "",
    is_online: true,
    starts_at: "2030-01-01T05:00:00Z",
    ends_at: "2030-01-01T06:00:00Z",
    peerpoint_cost: 1,
  });
  const write = slots.writes.pop();
  assert.match(write.path, /^calendar_mvp_availability\//);
  assert.equal(write.data.status, "open");
  assert.equal(write.data.partner_id, null);
  assert.equal(write.data.owner_done, false);
  assert.equal(write.data.partner_done, false);
  assert.equal(write.data.created_at.serverTime, true);
  assert.equal(write.data.starts_at.timestamp, "2030-01-01T05:00:00.000Z");
});
test("availability helpers update metadata/delete only in separate namespace", async () => {
  await calendar.updateSlot("own", { skill: "Firebase" });
  await calendar.deleteSlot("own");
  assert.equal(slots.writes[0].path, "calendar_mvp_availability/own");
  assert.equal(slots.writes[0].data.skill, "Firebase");
  assert.equal(slots.writes[1].path, "calendar_mvp_availability/own");
  slots.writes.length = 0;
});
test("availability wrapper does not report protected edits as success", async () => {
  await assert.rejects(() => calendar.updateSlot("own", { peerpoint_cost: 2 }), /Only unbooked/);
  assert.deepEqual(slots.writes, []);
});
test("unused spendPeerPoint placeholder rejects instead of claiming success", async () => {
  const source = await readFile("src/lib/peerswap.ts", "utf8");
  const tree = ts.createSourceFile("peerswap.ts", source, ts.ScriptTarget.Latest, true);
  const node = tree.statements.find(
    (n) => ts.isFunctionDeclaration(n) && n.name?.text === "spendPeerPoint",
  );
  assert.ok(node);
  const compiled = await transform(node.getText(tree), { loader: "ts", format: "cjs" });
  const context = { module: { exports: {} } };
  runInNewContext(compiled.code, context);
  await assert.rejects(
    () => context.module.exports.spendPeerPoint(),
    (e) =>
      e.code === "functions/failed-precondition" &&
      e.details?.reason === "MVP1_FINANCIAL_SESSION_DISABLED",
  );
});
