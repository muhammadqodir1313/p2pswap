import { test, expect, type BrowserContext } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";
import { resolve, relative } from "node:path";

if (process.env["PEERSWAP_WORKERS_CERTIFICATION"] !== "local")
  throw new Error("Start this suite through the guarded local Workers launcher.");
const publicRoot = resolve(".output/public");
const app = JSON.parse(await readFile("firebase-applet-config.json", "utf8"));
async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    expect(entry.isSymbolicLink()).toBe(false);
    const path = resolve(directory, entry.name);
    files.push(...(entry.isDirectory() ? await filesIn(path) : [path]));
  }
  return files;
}

async function isolate(context: BrowserContext) {
  const evidence = { namedDatabaseObserved: false, blockedRequests: 0 };
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1" && url.port === "8787") return route.continue();
    // Observe configuration without sending requests to the configured live services.
    const decoded = decodeURIComponent(url.href);
    if (decoded.includes(`projects/${app.projectId}/databases/${app.firestoreDatabaseId}`))
      evidence.namedDatabaseObserved = true;
    evidence.blockedRequests++;
    await route.abort("blockedbyclient");
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
  return evidence;
}

test("worker configuration, public asset boundary and credential signatures", async () => {
  const config = JSON.parse(await readFile(".output/server/wrangler.json", "utf8"));
  expect(config.main).toBe("index.mjs");
  expect(resolve(".output/server", config.assets.directory)).toBe(publicRoot);
  expect(config.assets.binding).toBe("ASSETS");
  expect(config.compatibility_date).toBe("2026-11-02");
  expect(config.compatibility_flags).toContain("nodejs_compat");
  const rules = JSON.parse(await readFile("firebase.json", "utf8"));
  expect(rules.firestore[0].database).toBe(app.firestoreDatabaseId);
  const secret =
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sb_secret_[a-zA-Z0-9_-]{12,}|"type"\s*:\s*"service_account"/;
  for (const path of await filesIn(publicRoot)) {
    const name = relative(publicRoot, path).replaceAll("\\", "/");
    expect(name).not.toMatch(
      /(^|\/)(?:server|functions|\.output)(?:\/|$)|(^|\/)\.(?:env|dev\.vars)(?:\..*)?$|\.map$/,
    );
    const content = await readFile(path, "utf8");
    // Assert booleans so a failed credential scan never prints matching values.
    expect(secret.test(content), `credential signature in ${name}`).toBe(false);
    expect(content.includes("firebase-admin"), `Admin SDK in ${name}`).toBe(false);
    expect(
      content.includes("SUPABASE_SERVICE_ROLE_KEY"),
      `privileged key reference in ${name}`,
    ).toBe(false);
  }
});

test("actual Workers entry returns route-specific TanStack SSR and module scripts", async ({
  request,
}) => {
  const bodies = [];
  for (const path of ["/", "/login", "/signup", "/calendar", "/sessions"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    const body = await response.text();
    expect(body).toContain('type="module"');
    expect(body).not.toContain('<div id="root"></div>');
    bodies.push(body);
  }
  expect(new Set(bodies).size).toBe(bodies.length);
  expect(bodies[1]).toContain('id="password"');
  expect(bodies[2]).toContain('id="firstName"');
});

test("static JavaScript, CSS and favicon are served from the dedicated asset binding", async ({
  request,
}) => {
  const html = await (await request.get("/login")).text();
  const paths = [...html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:js|css))"/g)].map(
    (m) => m[1]!,
  );
  expect(paths.some((path) => path.endsWith(".js"))).toBe(true);
  expect(paths.some((path) => path.endsWith(".css"))).toBe(true);
  for (const path of [...new Set(paths), "/favicon.svg"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(await response.body()).toEqual(await readFile(resolve(publicRoot, path.slice(1))));
    if (path.startsWith("/assets/"))
      expect(response.headers()["cache-control"]).toContain("immutable");
  }
});

test("invalid routes, internal modules and backend operation paths return 404", async ({
  request,
}) => {
  for (const path of [
    "/not-a-peerswap-route",
    "/server/server.js",
    "/.output/server/index.mjs",
    "/.env",
    "/functions/lib/index.js",
    "/api/adminResolveSession",
    "/confirmCalendarSessionAttendance",
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text()).toContain("Sahifa topilmadi");
    expect(response.headers()["access-control-allow-origin"]).not.toBe("*");
  }
});

test("HEAD and invalid POST preserve HTTP semantics in the Workers runtime", async ({
  request,
}) => {
  const head = await request.head("/login");
  expect(head.status()).toBe(200);
  expect((await head.body()).length).toBe(0);
  const response = await request.post("/api/adminResolveSession", { data: {} });
  expect(response.status()).toBe(404);
});

test("browser hydrates, navigates with React and refreshes a deep link", async ({
  context,
  page,
}) => {
  await isolate(context);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (/hydration|Minified React error #(418|423)/i.test(message.text()))
      errors.push("hydration error");
  });
  await page.goto("/login");
  await expect(page.locator("#email")).toBeEnabled();
  await page.evaluate(() => {
    (window as unknown as Record<string, unknown>)["workersNavigationMarker"] = true;
  });
  await page.locator('a[href="/signup"]').first().click();
  await expect(page).toHaveURL(/\/signup$/);
  await expect(page.locator("#firstName")).toBeEnabled();
  expect(
    await page.evaluate(
      () => (window as unknown as Record<string, unknown>)["workersNavigationMarker"],
    ),
  ).toBe(true);
  await page.reload();
  await expect(page.locator("#firstName")).toBeEnabled();
  expect(errors).toEqual([]);
});

test("Firebase Auth initializes anonymously and Firestore selects the intended named database", async ({
  context,
  page,
}) => {
  const evidence = await isolate(context);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login");
  await expect(page.locator('button[type="submit"]')).toBeEnabled();
  await expect.poll(() => evidence.namedDatabaseObserved).toBe(true);
  expect(evidence.blockedRequests).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
