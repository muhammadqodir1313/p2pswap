import pyodideWasmUrl from "pyodide/pyodide.asm.wasm?url";
import pyodideStdlibUrl from "pyodide/python_stdlib.zip?url";
import frameSource from "./sandbox/frame.js?raw";
import pythonWorkerSource from "./sandbox/python.worker.js?raw";
import javascriptWorkerSource from "./sandbox/javascript.worker.js?raw";
import type { RunnerLanguage, RunnerLimits } from "./limits";
import { verifyPyodideAssets } from "./runtime-integrity";
import type { RunnerTransport, SandboxRun, TransportFactory } from "./session";

/**
 * Runtime files are self-hosted from the pinned `pyodide` npm package: the wasm and standard
 * library are emitted as hashed same-origin assets, and the JavaScript loader, Emscripten module
 * and lock file are lazy `?raw` chunks (fetched as text, never executed in the page). The page
 * hands them to the sandbox, so the sandbox itself never needs network access.
 */
type PythonAssets = {
  loader: string;
  asm: string;
  wasm: ArrayBuffer;
  stdlib: ArrayBuffer;
  lock: string;
};

let pythonAssets: Promise<PythonAssets> | undefined;

async function bytes(url: string) {
  const response = await fetch(url, { credentials: "same-origin" });
  if (!response.ok) throw new Error("runtime asset unavailable");
  return response.arrayBuffer();
}

function loadPythonAssets() {
  // The runner is browser-only; keeping Pyodide out of the SSR bundle also keeps its raw
  // source (which the SSR build emits as an invalid module) out of the Cloudflare upload.
  if (import.meta.env.SSR) return Promise.reject(new Error("runtime asset unavailable"));
  pythonAssets ??= Promise.all([
    import("pyodide/pyodide.mjs?raw").then((module) => module.default),
    import("pyodide/pyodide.asm.mjs?raw").then((module) => module.default),
    bytes(pyodideWasmUrl),
    bytes(pyodideStdlibUrl),
    import("pyodide/pyodide-lock.json?raw").then((module) => module.default),
  ]).then(async ([loader, asm, wasm, stdlib, lock]) => {
    const assets = { loader, asm, wasm, stdlib, lock };
    // Fail closed: a file that differs from the pinned release never reaches the sandbox.
    await verifyPyodideAssets(assets);
    return assets;
  });
  pythonAssets.catch(() => {
    pythonAssets = undefined;
  });
  return pythonAssets;
}

// The HTML parser normalises newlines, and the CSP hash is taken over the parsed script text.
const frameScript = frameSource.replace(/\r\n?/g, "\n");
let frameHash: Promise<string> | undefined;

async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

/**
 * The frame has an opaque origin (sandbox without allow-same-origin), so it cannot reach app
 * cookies, storage or Firebase auth. Its CSP allows only the hashed bootstrap and blob: code and
 * forbids every connection; workers it creates from blob: URLs inherit that policy.
 */
async function frameDocument() {
  frameHash ??= sha256(frameScript);
  const policy = [
    "default-src 'none'",
    `script-src 'sha256-${await frameHash}' blob: 'unsafe-eval' 'wasm-unsafe-eval'`,
    "worker-src blob:",
    "connect-src 'none'",
    "img-src 'none'",
    "style-src 'none'",
    "font-src 'none'",
    "media-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ");
  return `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"></head><body><script>${frameScript}</script></body></html>`;
}

export function sandboxTransport(language: RunnerLanguage, limits: RunnerLimits): TransportFactory {
  return (emit) => {
    let disposed = false;
    let port: MessagePort | undefined;
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.title = "Kod bajarish muhiti";
    iframe.dataset["learningRunner"] = language;
    iframe.style.cssText =
      "position:fixed;width:1px;height:1px;border:0;opacity:0;pointer-events:none;left:-10px;top:-10px";

    const fail = () => {
      if (!disposed) emit({ type: "load-error" });
    };

    async function start() {
      const assets = language === "python" ? await loadPythonAssets() : undefined;
      const srcdoc = await frameDocument();
      if (disposed) return;
      iframe.addEventListener(
        "load",
        () => {
          if (disposed || !iframe.contentWindow) return;
          const channel = new MessageChannel();
          port = channel.port1;
          port.onmessage = ({ data }) => {
            if (disposed) return;
            if (data && typeof data === "object" && data.type === "frame-ready") {
              port?.postMessage({
                type: "init",
                workerSource: language === "python" ? pythonWorkerSource : javascriptWorkerSource,
                assets,
                limits,
              });
              return;
            }
            emit(data);
          };
          // The frame's origin is opaque, so "*" is the only possible target.
          iframe.contentWindow.postMessage({ type: "connect" }, "*", [channel.port2]);
        },
        { once: true },
      );
      iframe.srcdoc = srcdoc;
      document.body.append(iframe);
    }

    start().catch(fail);

    const transport: RunnerTransport = {
      send(message: SandboxRun) {
        if (!disposed) port?.postMessage(message);
      },
      dispose() {
        disposed = true;
        port?.close();
        // Removing the frame terminates its worker, including a program stuck in a loop.
        iframe.remove();
      },
    };
    return transport;
  };
}
