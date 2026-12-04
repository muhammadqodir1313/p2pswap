import { serviceCheck, demoBrowser } from "./demo-tools.mjs";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join, dirname, resolve, sep, basename } from "node:path";
import { pathToFileURL } from "node:url";
import { demoConfig } from "./demo-config.mjs";
export async function backupDemo(config) {
  await serviceCheck(config);
  const session = await demoBrowser(config);
  await session.browser.close();
  const directory = join(dirname(config.state), "exports", config.project + "-" + Date.now());
  await mkdir(dirname(directory), { recursive: true });
  await mkdir(directory, { recursive: true });
  // Installed Firebase export contract via native loopback fetch.
  // CLI proxy transport ignores NO_PROXY; preserve the dead remote proxy.
  const firestore = await fetch(
    "http://127.0.0.1:8287/emulator/v1/projects/" + config.project + ":export",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        database: "projects/" + config.project + "/databases/(default)",
        export_directory: directory,
        export_name: "firestore_export",
      }),
      signal: AbortSignal.timeout(60000),
    },
  );
  if (!firestore.ok) throw Error("FAIL local Firestore snapshot; preserve running services.");
  const authDirectory = join(directory, "auth_export");
  await mkdir(authDirectory, { recursive: true });
  for (const [file, path] of [
    [
      "accounts.json",
      "/identitytoolkit.googleapis.com/v1/projects/" +
        config.project +
        "/accounts:batchGet?maxResults=-1",
    ],
    ["config.json", "/emulator/v1/projects/" + config.project + "/config"],
  ]) {
    const response = await fetch("http://127.0.0.1:9297" + path, {
      headers: { Authorization: "Bearer owner" },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error("FAIL local Auth snapshot; preserve running services.");
    await writeFile(join(authDirectory, file), await response.text(), { mode: 0o600 });
  }
  await writeFile(
    join(directory, "firebase-export-metadata.json"),
    JSON.stringify({
      version: "15.34.2",
      firestore: {
        version: "1.22.0",
        path: "firestore_export",
        metadata_file: "firestore_export/firestore_export.overall_export_metadata",
      },
      auth: { version: "15.34.2", path: "auth_export" },
    }),
  );
  await writeFile(
    join(directory, "peerswap-demo.json"),
    JSON.stringify({ project: config.project, database: config.database }),
  );
  await writeFile(config.state + ".export", directory);
  console.log("PASS local Auth/Firestore snapshot saved outside the repository.");
}
export async function previousExport(config) {
  let path;
  try {
    path = (await readFile(config.state + ".export", "utf8")).trim();
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
  const root = resolve(dirname(config.state), "exports");
  if (!resolve(path).startsWith(root + sep) || !basename(path).startsWith(config.project + "-"))
    throw Error("FAIL export path outside owned project directory.");
  const marker = JSON.parse(await readFile(join(path, "peerswap-demo.json"), "utf8"));
  if (marker.project !== config.project || marker.database !== config.database)
    throw Error("FAIL export project/database mismatch.");
  return path;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  backupDemo(demoConfig()).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
