// Runs inside a sandboxed iframe with an opaque origin and a CSP that forbids network access.
// It accepts one MessagePort from the parent, starts the language worker from a blob URL and
// relays messages. Learner code runs only in the worker, never in this document.
(() => {
  let port = null;
  let worker = null;
  addEventListener("message", (event) => {
    const data = event.data;
    if (port || event.source !== parent || !data || data.type !== "connect" || !event.ports[0])
      return;
    port = event.ports[0];
    port.onmessage = ({ data: message }) => {
      if (!message || typeof message.type !== "string") return;
      if (message.type === "init" && !worker) {
        try {
          const source = new Blob([String(message.workerSource)], { type: "text/javascript" });
          const url = URL.createObjectURL(source);
          // Classic worker: module workers cannot load from blob: URLs in an opaque origin.
          worker = new Worker(url);
          worker.onmessage = ({ data: event }) => port.postMessage(event);
          worker.onerror = (event) => {
            event.preventDefault();
            port.postMessage({ type: "crash" });
          };
          worker.onmessageerror = () => port.postMessage({ type: "crash" });
          worker.postMessage({ type: "init", assets: message.assets, limits: message.limits });
        } catch {
          port.postMessage({ type: "load-error" });
        }
      } else if (message.type === "run" && worker) {
        worker.postMessage(message);
      }
    };
    port.postMessage({ type: "frame-ready" });
  });
})();
