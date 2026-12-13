// JavaScript runner. A classic worker started from a blob URL inside the sandboxed runner frame.
// Learner code runs with console captured; network, storage and nested workers are removed and
// the frame CSP blocks any connection.
let outputLeft = 0;
let outputLimit = 0;
let runId = 0;
let ready = false;

function lockDown() {
  const names = [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "WebTransport",
    "EventSource",
    "importScripts",
    "Worker",
    "SharedWorker",
    "BroadcastChannel",
    "indexedDB",
    "caches",
    "cookieStore",
  ];
  for (const name of names) {
    let target = self;
    while (target) {
      try {
        if (Object.prototype.hasOwnProperty.call(target, name)) delete target[name];
      } catch {
        // Non-configurable; covered by the CSP.
      }
      target = Object.getPrototypeOf(target);
    }
    try {
      Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
    } catch {
      // Already removed.
    }
  }
}

const send = postMessage.bind(self);

function emit(stream, text) {
  if (outputLeft <= 0) return false;
  const kept = text.slice(0, outputLeft);
  outputLeft -= text.length;
  if (kept) send({ type: stream, id: runId, text: kept });
  if (outputLeft > 0) return true;
  send({ type: "output-limit", id: runId });
  return false;
}

function format(value, depth = 0, seen = new Set()) {
  if (typeof value === "string") return depth ? JSON.stringify(value) : value;
  if (typeof value === "bigint") return value + "n";
  if (typeof value === "function") return "[Function " + (value.name || "anonymous") + "]";
  if (typeof value === "symbol") return value.toString();
  if (value === null || typeof value !== "object") return String(value);
  if (value instanceof Error) return value.name + ": " + value.message;
  if (seen.has(value)) return "[Circular]";
  if (depth > 3) return Array.isArray(value) ? "[Array]" : "[Object]";
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const items = value.slice(0, 100).map((item) => format(item, depth + 1, seen));
      if (value.length > 100) items.push("… " + (value.length - 100) + " more");
      return "[ " + items.join(", ") + " ]";
    }
    const entries = Object.keys(value)
      .slice(0, 100)
      .map((key) => key + ": " + format(value[key], depth + 1, seen));
    return entries.length ? "{ " + entries.join(", ") + " }" : "{}";
  } finally {
    seen.delete(value);
  }
}

function line(stream) {
  return (...values) => {
    if (!emit(stream, values.map((value) => format(value)).join(" ") + "\n"))
      throw new Error("output limit");
  };
}

const learnerConsole = Object.freeze({
  log: line("stdout"),
  info: line("stdout"),
  debug: line("stdout"),
  warn: line("stderr"),
  error: line("stderr"),
});

function describe(error) {
  if (error instanceof Error) {
    const frame = /<anonymous>:(\d+):(\d+)/.exec(String(error.stack || ""));
    // The learner's code starts on line 4 of the generated function.
    const where = frame ? " (" + (Number(frame[1]) - 3) + "-qator)" : "";
    return error.name + ": " + error.message + where;
  }
  return "Uncaught " + format(error);
}

async function run({ id, code }) {
  runId = id;
  outputLeft = outputLimit;
  let ok = true;
  let error;
  try {
    // An async function body, so top-level await works in learner code.
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    await new AsyncFunction("console", '"use strict";\n' + String(code))(learnerConsole);
  } catch (caught) {
    if (outputLeft <= 0) return;
    ok = false;
    error = describe(caught);
  }
  if (outputLeft <= 0) return;
  send({ type: "done", id, ok, error });
}

self.onmessage = ({ data }) => {
  if (!data || typeof data.type !== "string") return;
  if (data.type === "init" && !ready) {
    outputLimit = data.limits.outputChars;
    lockDown();
    ready = true;
    send({ type: "ready" });
  } else if (data.type === "run" && ready) {
    void run(data);
  }
};
