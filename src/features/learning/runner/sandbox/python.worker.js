// Python runner. A classic worker started from a blob URL inside the sandboxed runner frame.
// Pyodide is booted entirely from bytes the page sent; this worker makes no network request.
let pyodide = null;
let outputLeft = 0;
let stdinLines = [];
const decoder = { stdout: new TextDecoder(), stderr: new TextDecoder() };
let runId = 0;
let outputLimit = 0;
let echo = true;

function blobUrl(bytes, type) {
  return URL.createObjectURL(new Blob([bytes], { type }));
}

/** Refuse WebAssembly heap growth beyond the limit, so a runaway program gets MemoryError. */
function guardMemory(maxBytes) {
  const grow = WebAssembly.Memory.prototype.grow;
  WebAssembly.Memory.prototype.grow = function (pages) {
    if (this.buffer.byteLength + pages * 65536 > maxBytes) throw new RangeError("memory limit");
    return grow.call(this, pages);
  };
}

/** Defence in depth behind the frame CSP: remove network, storage and nested-worker APIs. */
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

/** Forward output while the budget lasts. Returns false once it is spent. */
function emit(stream, text) {
  if (outputLeft <= 0) return false;
  const kept = text.slice(0, outputLeft);
  outputLeft -= text.length;
  if (kept) postMessage({ type: stream, id: runId, text: kept });
  if (outputLeft > 0) return true;
  postMessage({ type: "output-limit", id: runId });
  return false;
}

function writer(stream) {
  return {
    write(bytes) {
      if (!emit(stream, decoder[stream].decode(bytes, { stream: true })))
        throw new Error("output limit");
      return bytes.length;
    },
  };
}

/** input() reads the next prepared line and echoes it, as a terminal would. */
function readLine() {
  if (!stdinLines.length) return null;
  const line = stdinLines.shift();
  if (echo) emit("stdout", line + "\n");
  return line + "\n";
}

async function boot({ assets, limits }) {
  guardMemory(limits.memoryBytes);
  outputLimit = limits.outputChars;
  const files = {
    "pyodide.asm.wasm": () =>
      new Response(assets.wasm, { headers: { "content-type": "application/wasm" } }),
    "python_stdlib.zip": () => new Response(assets.stdlib),
  };
  const indexURL = "https://runtime.invalid/pyodide/";
  // Pyodide reads its wasm and standard library through fetch: serve them from memory.
  self.fetch = async (input) => {
    const url = String(input && input.url ? input.url : input);
    const name = url.startsWith(indexURL) ? url.slice(indexURL.length) : "";
    if (Object.prototype.hasOwnProperty.call(files, name)) return files[name]();
    throw new TypeError("network disabled");
  };
  const { loadPyodide } = await import(blobUrl(assets.loader, "text/javascript"));
  const createPyodideModule = (await import(blobUrl(assets.asm, "text/javascript"))).default;
  pyodide = await loadPyodide({
    indexURL,
    createPyodideModule,
    lockFileContents: assets.lock,
    stdLibURL: indexURL + "python_stdlib.zip",
    jsglobals: Object.create(null),
    env: { HOME: "/home/learner" },
    stdout: () => {},
    stderr: () => {},
  });
  lockDown();
  // Baseline of modules, module attributes and sys.path, restored before every run.
  baseline = pyodide.globals.get("dict")();
  pyodide.runPython(baselineSource, { globals: baseline, filename: "<runner>" });
  restore = baseline.get("restore");
  pyodide.setStdout(writer("stdout"));
  pyodide.setStderr(writer("stderr"));
  pyodide.setStdin({ stdin: readLine });
  postMessage({ type: "ready" });
}

function learnerTraceback(message) {
  const lines = String(message).replace(/\r\n?/g, "\n").trimEnd().split("\n");
  const first = lines.findIndex((line) => line.includes('File "main.py"'));
  if (first === -1) return lines.slice(-1).join("\n");
  return ["Traceback (most recent call last):", ...lines.slice(first)].join("\n");
}

// Test mode: input() ignores its prompt, so stdout holds only what the program prints.
const silentInput = "def input(prompt=''):\n    import builtins\n    return builtins.input()\n";

// Every run starts from the interpreter state captured after boot: modules imported by an earlier
// run are dropped, and attributes changed on preloaded modules (builtins, sys, …) are put back.
// The restorer keeps its own references, so learner code cannot reach it through its globals.
const baselineSource = `
import sys, builtins
_missing = object()
_modules = dict(sys.modules)
_attrs = {}
for _name, _module in _modules.items():
    try:
        _attrs[_name] = dict(vars(_module))
    except TypeError:
        pass
_path = list(sys.path)
_limit = sys.getrecursionlimit()
import os
_cwd = os.getcwd()
_roots = [r for r in dict.fromkeys([_cwd, os.environ.get("HOME", _cwd), "/tmp"]) if os.path.isdir(r)]
def _listing(_roots=_roots, _walk=os.walk, _join=os.path.join):
    found = set()
    for root in _roots:
        for folder, dirs, files in _walk(root):
            found.add(folder)
            for name in dirs + files:
                found.add(_join(folder, name))
    return found
_files = _listing()
def _clean_files(_roots=_roots, _files=_files, _walk=os.walk, _join=os.path.join,
                 _remove=os.remove, _rmdir=os.rmdir, _islink=os.path.islink, _chdir=os.chdir,
                 _cwd=_cwd):
    # Files and folders a previous run created in the in-memory file system are removed.
    _chdir(_cwd)
    for root in _roots:
        for folder, dirs, files in _walk(root, topdown=False):
            for name in files:
                path = _join(folder, name)
                if path not in _files:
                    _remove(path)
            for name in dirs:
                path = _join(folder, name)
                if path not in _files:
                    if _islink(path):
                        _remove(path)
                    else:
                        _rmdir(path)
def restore(_sys=sys, _modules=_modules, _attrs=_attrs, _path=_path, _limit=_limit,
            _list=list, _vars=vars, _missing=_missing, _clean_files=_clean_files):
    for name in _list(_sys.modules):
        if name not in _modules:
            del _sys.modules[name]
    for name, module in _modules.items():
        _sys.modules[name] = module
        saved = _attrs.get(name)
        if saved is None:
            continue
        current = _vars(module)
        for key in _list(current):
            if key not in saved:
                del current[key]
        for key, value in saved.items():
            if current.get(key, _missing) is not value:
                current[key] = value
    _sys.path[:] = _path
    _sys.setrecursionlimit(_limit)
    _clean_files()
`;
let baseline = null;
let restore = null;
/** Separates program output from the output of a function check that runs after it. */
const checkMarker = "\u001ePS-CHECK\u001e\n";

function run({ id, code, stdin, mode, after }) {
  runId = id;
  echo = mode !== "test";
  outputLeft = outputLimit;
  stdinLines = String(stdin || "")
    .split(/\r?\n/)
    .filter((line, index, all) => index < all.length - 1 || line !== "");
  decoder.stdout = new TextDecoder();
  decoder.stderr = new TextDecoder();
  const globals = pyodide.globals.get("dict")();
  globals.set("__name__", "__main__");
  let ok = true;
  let fatal = false;
  let error;
  try {
    try {
      restore();
    } catch {
      // The baseline could not be restored: report it, and the page discards this sandbox.
      fatal = true;
      throw new Error("state reset failed");
    }
    if (!echo) pyodide.runPython(silentInput, { globals, filename: "<runner>" });
    pyodide.runPython(String(code), { globals, filename: "main.py" });
    if (!echo && typeof after === "string" && after) {
      pyodide.runPython("import sys; sys.stdout.flush()");
      emit("stdout", checkMarker);
      pyodide.runPython(after, { globals, filename: "<check>" });
    }
    pyodide.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
  } catch (caught) {
    ok = false;
    const message = caught && caught.message ? caught.message : String(caught);
    if (caught && caught.type) {
      error = learnerTraceback(message);
    } else {
      // A JavaScript-level failure (for example stack exhaustion) can leave Pyodide unusable.
      fatal = true;
      error = /memory/i.test(message) ? "MemoryError" : "RuntimeError: " + message.slice(0, 300);
    }
  } finally {
    globals.destroy();
  }
  if (outputLeft <= 0) return;
  postMessage({
    type: "done",
    id,
    ok,
    error,
    fatal,
    heapBytes: pyodide._module.HEAP8.buffer.byteLength,
  });
}

self.onmessage = ({ data }) => {
  if (!data || typeof data.type !== "string") return;
  if (data.type === "init" && !pyodide) {
    boot(data).catch((error) =>
      postMessage({ type: "load-error", reason: String(error).slice(0, 300) }),
    );
  } else if (data.type === "run" && pyodide) {
    run(data);
  }
};
