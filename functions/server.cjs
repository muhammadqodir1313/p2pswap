// Runs the compiled callables on a plain Node server (docs/deploy-plan/DEPLOY_RUNBOOK.md).
// For hosts without Cloud Functions, such as Render's no-cost plan. Each `onCall` export keeps
// its own CORS, ID-token check and error format; only callables are exposed, never schedules.
const express = require("express");
const { getApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

function createServer(callables) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/healthz", (_req, res) => res.type("text/plain").send("ok"));
  const callable = (name) => {
    const fn = Object.prototype.hasOwnProperty.call(callables, name) ? callables[name] : undefined;
    return typeof fn === "function" && fn.__endpoint && fn.__endpoint.callableTrigger
      ? fn
      : undefined;
  };
  app.all("/:name", express.json({ limit: "1mb" }), (req, res) => {
    const fn = callable(req.params.name);
    if (!fn || !["POST", "OPTIONS"].includes(req.method)) return res.status(404).end();
    return fn(req, res);
  });
  app.use((_req, res) => res.status(404).end());
  return app;
}

// After a pause the first callable waits for Google's sign-in keys, an access token and a new
// Firestore connection, slow on its first reads. This does all of that ahead of it, and resolves
// to the milliseconds each took.
// Failures are ignored: the callable then opens them itself and reports its own error.
async function warmUp(callables) {
  const timed = async (open) => {
    const start = performance.now();
    try {
      await open();
    } catch {
      // See above.
    }
    return Math.round(performance.now() - start);
  };
  const [keys, db] = await Promise.all([
    timed(() => {
      const aud = getApp().options.projectId || process.env.GCLOUD_PROJECT;
      const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
      // An unsigned token that verification always refuses, but only after fetching the keys.
      const token = [
        part({ alg: "RS256", kid: "warm-up" }),
        part({ aud, iss: `https://securetoken.google.com/${aud}`, sub: "warm-up" }),
        "",
      ].join(".");
      return getAuth().verifyIdToken(token);
    }),
    timed(() => callables.warmLearning()),
  ]);
  return { keys, db };
}

module.exports = { createServer, warmUp };

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  createServer(require("./lib/index.js")).listen(port, () => {
    console.log(`PeerSwap callables listening on ${port}`);
  });
}
