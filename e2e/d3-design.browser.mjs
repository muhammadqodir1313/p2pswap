// Presentation fixtures only. No Firebase SDK, accounts, emulators or live data.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { resolve, relative, isAbsolute, extname, join } from "node:path";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { build } from "esbuild";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = resolve(process.argv[2] ?? "");
const sub = relative(tmpdir(), root);
assert.ok(sub && !isAbsolute(sub) && !sub.startsWith(".."), "OS temporary build required");
const out = join(root, "d3-fixture");
await mkdir(out, { recursive: true });
const src = (path) => JSON.stringify(join(root, "src", path).replaceAll("\\", "/"));
const mock = join(out, "mock.tsx");
await writeFile(
  mock,
  `
import React from 'react';
const state=new URLSearchParams(location.search).get('state');
const user={uid:'fixture-me'};
export const useAuth=()=>({user:["/login","/signup"].includes(location.pathname)?null:user,loading:false,isAdmin:false,onboardingStatus:state==='pending'?'pending':'completed',profileIssue:false,signOut:async()=>{}});
export const useRequireAuth=useAuth;
export const chatWorkspaceEnabled=false,emulatorSettings=undefined;
export const ChatDirectory=({children})=><>{children}</>;
export const ChatEntry=()=> <button disabled data-ui="button">Suhbatlar hozircha mavjud emas</button>;
const person=(id,name,skill)=>({id,first_name:name,last_name:'Sinov',bio:'Faqat UI sinovi uchun namuna profil.',teach:[skill],learn:['Figma'],spokenLanguages:["O'zbekcha"],offeredLevels:{[skill]:'beginner'},is_active:true,is_demo:false});
export async function fetchProfile(){return {first_name:'Dilnoza'};}
export async function ownBlockedPeers(){return new Set(['fixture-blocked']);}
export async function directoryPage(cursor){
 if(state==='error') throw Error('fixture network');
 if(state==='empty')return {rows:[],more:false};
 return {rows:cursor?[person('fixture-next','Keyingi','TypeScript')]:[person('fixture-a','Aziza','React'),person('fixture-b','Bekzod','Python'),person('fixture-blocked','Bloklangan','React')],cursor:cursor?undefined:'next',more:!cursor};
}
`,
);
await build({
  stdin: {
    contents: `
import React from 'react';import {createRoot} from 'react-dom/client';
import {createRootRoute,createRoute,createRouter,RouterProvider,Outlet} from '@tanstack/react-router';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {LanguageProvider} from ${src("lib/i18n/index")};
import {PersonalDashboard} from ${src("components/PersonalDashboard")};
import {PartnerDiscovery} from ${src("components/PartnerDiscovery")};
import {EditorialLanding} from ${src("components/landing/EditorialLanding")};
import {AuthLayout} from ${src("components/auth/AuthLayout")};
import {CalendarMockPage} from ${src("components/calendar-v2/CalendarMockPage")};
import {Route as LoginRoute} from ${src("routes/login")};
import {Route as SignupRoute} from ${src("routes/signup")};
const root=createRootRoute({component:()=> <QueryClientProvider client={client}><LanguageProvider><Outlet/></LanguageProvider></QueryClientProvider>});
const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
const routes=[['/',EditorialLanding],['/dashboard',PersonalDashboard],['/matches',PartnerDiscovery],['/login',LoginRoute.options.component],['/signup',SignupRoute.options.component],['/partner',()=> <h1>Profile destination fixture</h1>],['/profile',()=> <h1>Own profile destination fixture</h1>],['/calendar',CalendarMockPage]].map(([path,component])=>createRoute({getParentRoute:()=>root,path,component}));
createRoot(document.getElementById('root')).render(<RouterProvider router={createRouter({routeTree:root.addChildren(routes)})}/>);
`,
    loader: "tsx",
    resolveDir: root,
  },
  bundle: true,
  format: "esm",
  jsx: "automatic",
  outfile: join(out, "app.js"),
  alias: {
    "@/lib/auth": mock,
    "@/lib/firebase": mock,
    "@/lib/directory-data": mock,
    "@/lib/peerswap": mock,
    "@": join(root, "src"),
  },
  plugins: [
    {
      name: "isolated-chat-fixture",
      setup(b) {
        b.onResolve({ filter: /^\.\/chat\/directory$/ }, () => ({ path: mock }));
      },
    },
  ],
  define: {
    "import.meta.env.DEV": "false",
    "import.meta.env.PROD": "true",
    "import.meta.env.SSR": "false",
    "process.env.NODE_ENV": '"production"',
  },
});
const assets = join(root, "dist/assets");
const css = (await readdir(assets)).filter((n) => n.endsWith(".css") && n.startsWith("styles-"));
assert.ok(css.length, "Build the current production stylesheet first");
const html = `<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>D3 — isolated UI fixture</title>${css.map((n) => `<link rel="stylesheet" href="/assets/${n}">`).join("")}<link rel="stylesheet" href="/app.css"><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;
const server = createServer(async (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    if (!/\.(js|css)$/.test(path)) {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    if (!/^\/(assets\/[\w.-]+|app\.(js|css))$/.test(path)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader("Content-Type", extname(path) === ".css" ? "text/css" : "text/javascript");
    res.end(
      await readFile(path.startsWith("/assets/") ? join(root, "dist", path) : join(out, path)),
    );
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(8893, "127.0.0.1", r));
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();
await page.route("**/*", (r) =>
  new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort(),
);
let checks = 0;
try {
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const route of ["/", "/dashboard", "/matches"]) {
      await page.goto(`http://127.0.0.1:8893${route}`);
      await expect(page.locator("h1")).toBeVisible();
      if (route !== "/") await expect(page.locator(".peer-person-row")).toHaveCount(2);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} overflow at ${width}`,
      );
      checks++;
      if (route === "/") {
        const a = await page.locator(".peer-motion-toggle").boundingBox(),
          b = await page.locator(".peer-hero-actions a").first().boundingBox();
        assert.ok(
          a &&
            b &&
            !(
              a.x < b.x + b.width &&
              a.x + a.width > b.x &&
              a.y < b.y + b.height &&
              a.y + a.height > b.y
            ),
          `pause overlaps CTA at ${width}`,
        );
        checks++;
        await page.getByRole("button", { name: "Animatsiyani to‘xtatish", exact: true }).click();
        await expect(page.locator(".peer-motion-toggle")).toHaveAttribute("aria-pressed", "true");
        checks++;
      }
      await page.screenshot({
        path: join(out, `${route.slice(1) || "landing"}-${width}.png`),
        fullPage: true,
      });
    }
  }
  await page.goto("http://127.0.0.1:8893/matches");
  await expect(page.locator(".peer-person-row")).toHaveCount(2);
  await page.getByRole("textbox").fill("Python");
  await expect(page.locator(".peer-person-row")).toHaveCount(1);
  await expect(page.locator(".peer-person-row")).toContainText("Bekzod");
  checks++;
  await page.getByRole("textbox").fill("");
  await page.getByRole("button", { name: "Yana profillarni yuklash", exact: true }).click();
  await expect(page.locator(".peer-person-row")).toHaveCount(3);
  checks++;
  await page.getByRole("link", { name: "Profilni ko‘rish", exact: true }).first().press("Enter");
  await expect(page.getByRole("heading", { name: "Profile destination fixture" })).toBeVisible();
  assert.equal(new URL(page.url()).searchParams.get("user"), "fixture-a");
  checks++;
  await page.goto("http://127.0.0.1:8893/dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Salom, Dilnoza!");
  await expect(page.locator(".ui-filter-panel")).toHaveCount(0);
  checks++;
  for (const route of ["/dashboard", "/matches"])
    for (const state of ["empty", "error", "pending"]) {
      await page.goto(`http://127.0.0.1:8893${route}?state=${state}`);
      if (state === "error") await expect(page.getByRole("alert")).toBeVisible();
      else if (state === "pending") await expect(page.getByRole("status")).toBeVisible();
      else await expect(page.locator(".peer-person-row")).toHaveCount(0);
      checks++;
    }
  await page.goto("http://127.0.0.1:8893/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".peer-motion-tools")).toBeHidden();
  checks++;
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  await writeFile(join(out, "axe.json"), JSON.stringify(results.violations, null, 2));
  assert.deepEqual(
    results.violations.map((v) => v.id),
    [],
    "Landing accessibility violations",
  );
  checks++;
  for (const route of ["/dashboard", "/matches", "/login", "/signup", "/calendar"]) {
    await page.goto(`http://127.0.0.1:8893${route}`);
    await expect(page.locator("h1")).toBeVisible();
    if (["/dashboard", "/matches"].includes(route)) {
      await expect(page.locator(".peer-person-row")).toHaveCount(2);
      await expect(page.locator(".peer-app")).toHaveCSS("color-scheme", "light");
      const accessibility = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      await writeFile(
        join(out, `${route.slice(1)}-axe.json`),
        JSON.stringify(accessibility.violations, null, 2),
      );
      assert.deepEqual(
        accessibility.violations.map((v) => v.id),
        [],
        `${route} accessibility`,
      );
    } else if (route === "/calendar") {
      await expect(page.locator(".peer-app")).toHaveCSS("background-color", "rgb(11, 11, 12)");
      await page.getByRole("button", { name: "Slot qo‘shish", exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(11, 11, 12)");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    } else {
      await expect(page.locator(".peer-auth")).toHaveCSS("background-color", "rgb(11, 11, 12)");
      await expect(page.getByLabel("Elektron pochta", { exact: true })).toBeVisible();
    }
    checks++;
  }
  console.log(`D3 fixture checks passed: ${checks}. Screenshots: ${out}`);
  if (process.env.D3_KEEP_FIXTURE === "true") {
    await browser.close();
    console.log("Fixture server remains available on loopback 8893.");
    await new Promise(() => {});
  }
} finally {
  await browser.close();
  server.close();
}
