import { readFile, mkdtemp, mkdir, writeFile, copyFile, rm, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, basename, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

// No application/SDK imports, network calls or server startup. Only the generated
// adapter is copied into a disposable fixture; its SSR dependency is a local stub.
const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "dist/server/server.js");
await readFile(source); // A fresh production build is a prerequisite.
const tempRoot = await realpath(tmpdir());
const fixture = await mkdtemp(join(tempRoot, "peerswap-hosting-probe-"));
try {
  await mkdir(join(fixture, "server/_ssr"), { recursive: true });
  await mkdir(join(fixture, ".output/server"), { recursive: true });
  await mkdir(join(fixture, "assets"), { recursive: true });
  await writeFile(join(fixture, "package.json"), '{"type":"module"}');
  await copyFile(source, join(fixture, "server/server.js"));
  await writeFile(
    join(fixture, "server/_ssr/ssr.mjs"),
    `export default { fetch(request) {
      if (new URL(request.url).pathname === "/server-error")
        return new Response("fixture failure", { status: 500 });
      return new Response("<html>fixture SSR</html>", { headers: { "content-type": "text/html" } });
    } };`,
  );
  const privateMarker = "synthetic-internal-build-file";
  await writeFile(join(fixture, "server/internal.mjs"), privateMarker);
  await writeFile(join(fixture, ".output/server/internal.mjs"), privateMarker);
  await writeFile(join(fixture, "assets/probe.js"), "/* synthetic public asset */");
  await writeFile(join(fixture, "index.html"), "<html>fixture fallback</html>");
  const { default: adapter } = await import(pathToFileURL(join(fixture, "server/server.js")));
  const request = (path) => adapter.fetch(new Request(`http://localhost${path}`));
  const asset = await request("/assets/probe.js");
  const exposedPaths = [];
  for (const path of ["/server/internal.mjs", "/.output/server/internal.mjs"]) {
    const response = await request(path);
    if (response.status === 200 && (await response.text()) === privateMarker)
      exposedPaths.push(path);
  }
  const failure = await request("/server-error");
  const masksSsrFailure = failure.status === 200;
  const blocked = exposedPaths.length > 0 || masksSsrFailure || asset.status !== 200;
  console.log(
    JSON.stringify(
      {
        mode: "offline-generated-adapter-fixture",
        networkAccess: false,
        applicationImported: false,
        publicAssetStatus: asset.status,
        exposedSyntheticInternalPaths: exposedPaths,
        ssrFailureResponseStatus: failure.status,
        masksSsrFailure,
        readiness: blocked ? "BLOCKED" : "REQUIRES_HOST_RUNTIME_VALIDATION",
      },
      null,
      2,
    ),
  );
  process.exitCode = blocked ? 1 : 0;
} finally {
  // Remove only the validated scratch directory created above.
  if (
    dirname(resolve(fixture)) !== resolve(tempRoot) ||
    !basename(fixture).startsWith("peerswap-hosting-probe-")
  )
    throw new Error("Refusing cleanup outside the hosting probe scratch directory.");
  await rm(fixture, { recursive: true, force: true });
}
