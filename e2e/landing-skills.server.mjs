// Landing UI fixture only: serve the isolated build's prerender and public assets.
// No SSR execution, backend proxy, filesystem listing, or remote interface.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";

const build = process.env.LP2B_BUILD_DIR;
if (!build) throw new Error("LP2B_BUILD_DIR is required");
const root = resolve(build, "dist");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, "http://127.0.0.1:8787").pathname;
    const allowed =
      pathname === "/" || /^\/(assets|landing)\//.test(pathname) || pathname === "/favicon.ico";
    const file = resolve(
      root,
      pathname === "/" ? "index.html" : `.${decodeURIComponent(pathname)}`,
    );
    if (!allowed || !file.startsWith(root + sep) || !types[extname(file)]) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": types[extname(file)], "Cache-Control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(8787, "127.0.0.1");
