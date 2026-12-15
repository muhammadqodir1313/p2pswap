// Runs the compiled callables on a plain Node server (docs/deploy-plan/DEPLOY_RUNBOOK.md).
// For hosts without Cloud Functions, such as Render's no-cost plan. Each `onCall` export keeps
// its own CORS, ID-token check and error format; only callables are exposed, never schedules.
const express = require("express");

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

module.exports = { createServer };

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  createServer(require("./lib/index.js")).listen(port, () => {
    console.log(`PeerSwap callables listening on ${port}`);
  });
}
