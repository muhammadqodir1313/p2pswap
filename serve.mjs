// One Node process for the site and the callables, for hosts with a single port and no Cloud
// Functions, such as Google AI Studio (Cloud Run). Build the site with NITRO_PRESET=node-middleware;
// see docs/deploy-plan/DEPLOY_RUNBOOK.md. Callables keep their own CORS, ID-token check and errors.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);

// The host's own Google identity belongs to another project: use the staging service account.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
if (serviceAccount) {
  // Parse first: a broken secret fails at start, not at the first request.
  const { project_id: project } = JSON.parse(serviceAccount);
  const file = join(tmpdir(), "peerswap-service-account.json");
  writeFileSync(file, serviceAccount, { mode: 0o600 });
  process.env.GOOGLE_APPLICATION_CREDENTIALS = file;
  // The host may announce its own project; the callables must see the account's project.
  process.env.GCLOUD_PROJECT = project;
  process.env.GOOGLE_CLOUD_PROJECT = project;
}

const express = require("express");
const { createServer, warmUp } = require("./functions/server.cjs");
const callables = require("./functions/lib/index.js");
const { middleware } = await import("./.output/server/index.mjs");

// A page's first callable follows it by a second or more: warm its connections up meanwhile.
// Google closes a connection after about 10 idle minutes, so a warm-up is good for 5.
let warmedAt = 0;
let warmTiming = "";
const warm = () => {
  if (Date.now() - warmedAt < 300_000) return;
  warmedAt = Date.now();
  warmUp(callables).then(({ keys, db }) => {
    warmTiming = `, warm-keys;dur=${keys}, warm-db;dur=${db}`;
  });
};

const app = express();
app.disable("x-powered-by");
// Time spent inside this process, so host latency can be told apart from ours (DevTools > Timing).
// `cpu` is the process CPU time meanwhile, `up` the process age in seconds, `warm-*` what the last
// warm-up took.
app.use((req, res, next) => {
  const start = performance.now();
  const used = process.cpuUsage();
  const writeHead = res.writeHead;
  res.writeHead = function (...args) {
    const { user, system } = process.cpuUsage(used);
    const own = `app;dur=${(performance.now() - start).toFixed(1)}, cpu;dur=${(user + system) / 1000}`;
    res.setHeader("Server-Timing", `${own}, up;dur=${Math.round(process.uptime())}${warmTiming}`);
    return writeHead.apply(this, args);
  };
  next();
});
const callableApp = createServer(callables);
app.use("/api/callable", callableApp);
// Learning's endpoint guard accepts only a bare origin (persistence/binding.ts), so callables
// also answer at the root: POST or OPTIONS to an exported onCall name; all else goes to the site.
app.use((req, res, next) => {
  const fn = Object.hasOwn(callables, req.path.slice(1)) && callables[req.path.slice(1)];
  if (["POST", "OPTIONS"].includes(req.method) && fn?.__endpoint?.callableTrigger)
    return callableApp(req, res, next);
  return next();
});
// The node-middleware preset leaves static files to the host: serve the built public folder.
const publicDir = fileURLToPath(new URL("./.output/public", import.meta.url));
app.use(
  "/assets",
  express.static(join(publicDir, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }),
);
app.use(express.static(publicDir, { index: false }));
app.use((_req, _res, next) => {
  warm();
  next();
});
app.use(middleware);

const port = Number(process.env.PORT) || 3000;
app.listen(port, process.env.HOST || "0.0.0.0", () => {
  console.log(`PeerSwap site and callables listening on ${port}`);
  warm();
});
