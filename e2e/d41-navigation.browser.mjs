// Isolated presentation QA. Real AppShell/Dashboard/Discovery/Calendar; synthetic auth/chat adapters.
// No Firebase SDK, credentials, emulators or external requests are permitted.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { resolve, relative, isAbsolute, join, extname } from "node:path";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { build } from "esbuild";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const root = resolve(process.argv[2] ?? ""),
  sub = relative(tmpdir(), root);
assert.ok(
  sub && !isAbsolute(sub) && !sub.startsWith(".."),
  "An owned OS temporary build is required",
);
const out = join(root, "d41-fixture");
await mkdir(out, { recursive: true });
const src = (path) => JSON.stringify(join(root, "src", path).replaceAll("\\", "/"));
const mock = join(out, "mock.tsx");
await writeFile(
  mock,
  `
import React,{useEffect} from 'react';
export const chatWorkspaceEnabled=new URLSearchParams(location.search).get('workspace')!=='off';
export const emulatorSettings=undefined;
export const useAuth=()=>({user:['/','/login'].includes(location.pathname)?null:{uid:'fixture-me'},loading:false,isAdmin:false,onboardingStatus:'completed',profileIssue:false,signOut:async()=>{window.__fixtureLogout=(window.__fixtureLogout||0)+1;}});
export const useRequireAuth=useAuth;
export const useDirectory=()=>null;
export const usePeer=()=>({isPending:false,isError:false,data:null});
export const ChatDirectory=({children})=>{useEffect(()=>{window.__directoryMounts=(window.__directoryMounts||0)+1;return()=>{window.__directoryUnmounts=(window.__directoryUnmounts||0)+1}},[]);return children};
export const ChatEntry=()=> <button disabled data-ui="button">Suhbatlar namuna rejimida</button>;
const person=(id,name,skill)=>({id,first_name:name,last_name:'Sinov',bio:'Faqat UI sinovi uchun namuna profil.',teach:[skill],learn:['Figma'],spokenLanguages:["O'zbekcha"],offeredLevels:{[skill]:'beginner'},is_active:true,is_demo:false});
export async function fetchProfile(){return {first_name:'Dilnoza'};}
export async function ownBlockedPeers(){return new Set();}
export async function directoryPage(){return {rows:[person('fixture-a','Aziza','React'),person('fixture-b','Bekzod','Python')],more:false};}
`,
);
const result = await build({
  stdin: {
    contents: `
import React,{useState} from 'react'; import {createRoot} from 'react-dom/client';
import {createRootRoute,createRoute,createRouter,RouterProvider,Outlet,Link,useLocation,useNavigate} from '@tanstack/react-router';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {LanguageProvider} from ${src("lib/i18n/index")};
import {AppShell} from ${src("components/AppHeader")};
import {PersonalDashboard} from ${src("components/PersonalDashboard")};
import {PartnerDiscovery} from ${src("components/PartnerDiscovery")};
import {CalendarMockPage} from ${src("components/calendar-v2/CalendarMockPage")};
import {AuthLayout} from ${src("components/auth/AuthLayout")};
import ${src("components/chat/chat.css")};
const id='dm_'+'a'.repeat(64);
function ChatFixture(){const s=useLocation().search,n=useNavigate(),[draft,setDraft]=useState('');return <AppShell><div className={'dm-workspace '+(s.conversation===id?'dm-selected':'')}><small className="chat-environment">UI namuna · Haqiqiy chat emas</small><div className="chat-heading"><h1>Chatlar</h1></div><div className="dm-grid"><aside className="dm-list"><button className="chat-row" onClick={()=>n({to:'/chats',search:{conversation:id}})}>Aziza Sinov — suhbatni ochish</button></aside><div className="dm-detail"><section className="chat-thread" aria-label="Namuna suhbat"><header className="chat-thread-header"><button aria-label="Chatlar ro‘yxatiga qaytish" onClick={()=>n({to:'/chats',search:{}})}>←</button><h1>Aziza Sinov</h1></header><div className="chat-log"><p>Bu faqat navigatsiya maketi.</p></div><form className="chat-composer" onSubmit={e=>e.preventDefault()}><label htmlFor="draft">Namuna xabar</label><textarea id="draft" value={draft} onChange={e=>setDraft(e.target.value)} /></form></section></div></div></div></AppShell>}
function Basic(){const p=useLocation().pathname;return <AppShell><h1>{p==='/profile'?'Profil':p==='/onboarding'?'Profilni to‘ldiring':'Hamkor profili'}</h1><p>UI namuna. Firebase bilan ulanmagan.</p></AppShell>}
const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
const layout=createRootRoute({component:()=> <QueryClientProvider client={client}><LanguageProvider><Outlet/></LanguageProvider></QueryClientProvider>});
const routes=[['/',()=> <main><h1>PeerSwap — mustaqil landing maketi</h1><Link to="/dashboard">Ilovaga kirish</Link></main>],['/login',()=> <AuthLayout><h1>Kirish</h1></AuthLayout>],['/dashboard',PersonalDashboard],['/matches',PartnerDiscovery],['/chats',ChatFixture],['/profile',Basic],['/partner',Basic],['/onboarding',Basic],['/calendar',CalendarMockPage]].map(([path,component])=>createRoute({getParentRoute:()=>layout,path,component,validateSearch:s=>s}));
createRoot(document.getElementById('root')).render(<RouterProvider router={createRouter({routeTree:layout.addChildren(routes)})}/>);
`,
    loader: "tsx",
    resolveDir: root,
  },
  bundle: true,
  format: "esm",
  jsx: "automatic",
  metafile: true,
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
      name: "isolated-chat",
      setup(b) {
        b.onResolve({ filter: /^\.\/chat\/(?:directory|data)$/ }, () => ({ path: mock }));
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
assert.equal(
  Object.keys(result.metafile.inputs).some((p) =>
    /[\\/]node_modules[\\/](?:@firebase|firebase)[\\/]/.test(p),
  ),
  false,
  "Firebase must be absent from fixture",
);
const css = (await readdir(join(root, "dist/assets"))).filter(
  (n) => n.startsWith("styles-") && n.endsWith(".css"),
);
assert.ok(css.length, "Production stylesheet required first");
const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PeerSwap D4.1 — isolated UI fixture</title>${css.map((n) => `<link rel="stylesheet" href="/assets/${n}">`).join("")}<link rel="stylesheet" href="/app.css"></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    res.setHeader("Cache-Control", "no-store");
    if (!extname(path)) {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    if (!/^\/(?:assets\/[\w.-]+|app\.(?:js|css))$/.test(path)) {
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
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(8894, "127.0.0.1", resolve);
});
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "block" }),
  page = await context.newPage();
const external = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await context.route("**/*", (r) => {
  const u = new URL(r.request().url());
  if (u.origin === "http://127.0.0.1:8894") return r.continue();
  external.push(u.origin);
  return r.abort();
});
await context.routeWebSocket("**/*", (ws) => {
  external.push(new URL(ws.url()).origin);
  ws.close();
});
let checks = 0;
const widths = [320, 360, 375, 390, 430, 768, 1023, 1024, 1440];
try {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/dashboard",
      "/matches",
      "/profile",
      "/partner?user=fixture-a",
      "/chats",
      "/chats?tab=notifications",
      "/calendar",
    ]) {
      await page.goto("http://127.0.0.1:8894" + route);
      await expect(page.locator(".peer-app--adaptive")).toBeVisible();
      await expect(
        width >= 1024 ? page.locator(".peer-sidebar") : page.locator(".peer-bottom-nav"),
      ).toBeVisible();
      await expect(
        width >= 1024 ? page.locator(".peer-bottom-nav") : page.locator(".peer-sidebar"),
      ).toBeHidden();
      if (width >= 1024) {
        await expect(page.locator(".peer-sidebar")).toHaveCSS("width", "216px");
        await expect(page.locator('.peer-sidebar nav a[aria-current="page"]')).toHaveCount(1);
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} overflow at ${width}`,
      );
      await page.screenshot({
        path: join(
          out,
          `${route.replaceAll("/", "").replaceAll("?", "-").replaceAll("=", "-")}-${width}.png`,
        ),
        fullPage: true,
        animations: "disabled",
      });
      checks++;
    }
    await page.goto("http://127.0.0.1:8894/dashboard");
    if (width < 1024) {
      const trigger = page.getByRole("button", { name: /Ko‘proq/ });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("heading", { name: "Ko‘proq" })).toBeVisible();
      for (let n = 0; n < 8; n++) {
        await page.keyboard.press("Tab");
        assert.ok(
          await dialog.evaluate((el) => el.contains(document.activeElement)),
          "Sheet traps focus",
        );
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await dialog.getByRole("link", { name: "Profil", exact: true }).click();
      await expect(page).toHaveURL(/\/profile$/);
      await expect(dialog).toBeHidden();
      await page.getByRole("button", { name: /Ko‘proq/ }).click();
      await page.screenshot({ path: join(out, `more-${width}.png`), animations: "disabled" });
      await page.keyboard.press("Escape");
      checks++;
    }
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("http://127.0.0.1:8894/chats");
  await page.getByRole("button", { name: /Aziza Sinov —/ }).click();
  const dock = page.locator(".peer-bottom-nav");
  await expect(dock).toBeVisible();
  await expect(dock.locator('[aria-current="page"]')).toHaveAttribute("href", "/chats");
  await expect(
    page.locator(".peer-mobile-header").getByRole("link", { name: "Bildirishnomalar" }),
  ).toBeVisible();
  await page.locator("#draft").fill("Saqlanadigan namuna");
  const mounts = await page.evaluate(() => window.__directoryMounts);
  for (const width of [768, 1023, 1024, 390]) {
    await page.setViewportSize({ width, height: 650 });
    await expect(page.locator("#draft")).toHaveValue("Saqlanadigan namuna");
    if (width >= 1024) {
      await expect(dock).toBeHidden();
      await expect(page.locator(".peer-sidebar")).toBeVisible();
    } else {
      await expect(dock).toBeVisible();
      await expect
        .poll(async () => {
          const bar = await dock.boundingBox();
          const composer = await page.locator(".chat-composer").boundingBox();
          return !!bar && !!composer && composer.y + composer.height <= bar.y + 1;
        })
        .toBe(true);
    }
    assert.equal(await page.evaluate(() => window.__directoryMounts), mounts);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.screenshot({ path: join(out, "conversation-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish" }).click();
  await expect(page.locator(".peer-bottom-nav")).toBeVisible();
  checks++;
  await page.goto("http://127.0.0.1:8894/chats?conversation=invalid");
  await expect(page.locator(".peer-bottom-nav")).toBeVisible();
  await page.goto("http://127.0.0.1:8894/chats?workspace=off&conversation=dm_" + "a".repeat(64));
  await expect(page.locator(".peer-bottom-nav")).toBeVisible();
  checks++;
  await page.goto("http://127.0.0.1:8894/onboarding");
  await expect(page.locator(".peer-bottom-nav")).toHaveCount(0);
  await expect(page.locator(".peer-sidebar")).toHaveCount(0);
  checks++;
  await page.goto("http://127.0.0.1:8894/dashboard");
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.getByRole("dialog")).toBeHidden();
  checks++;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Escape");
  checks++;
  const axe = await new AxeBuilder({ page }).analyze();
  await writeFile(join(out, "axe.json"), JSON.stringify(axe.violations, null, 2));
  assert.deepEqual(axe.violations, [], "Shell accessibility violations");
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  const sheetAxe = await new AxeBuilder({ page }).analyze();
  await writeFile(join(out, "sheet-axe.json"), JSON.stringify(sheetAxe.violations, null, 2));
  assert.deepEqual(sheetAxe.violations, [], "Sheet accessibility violations");
  checks++;
  await page.keyboard.press("Escape");
  await page.goto("http://127.0.0.1:8894/calendar");
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await expect(page.getByRole("dialog")).toHaveAttribute("data-peer-theme", "app-light");
  await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "Profil", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: join(out, "calendar-more-390.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await page.locator(".workspace-theme").click();
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await expect(page.getByRole("dialog")).toHaveAttribute("data-peer-theme", "app-dark");
  await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(23, 23, 24)");
  await page.keyboard.press("Escape");
  await page.locator(".workspace-theme").click();
  checks++;
  await page.goto("http://127.0.0.1:8894/dashboard");
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Chiqish", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:8894/");
  assert.equal(await page.evaluate(() => window.__fixtureLogout), 1);
  checks++;
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      {
        checks,
        errors,
        external,
        authenticatedFirebase: false,
        chatThread: "presentation stand-in",
        widths,
      },
      null,
      2,
    ),
  );
  console.log(`D4.1 fixture checks passed: ${checks}; evidence: ${out}`);
  if (process.env.D41_KEEP_FIXTURE === "true") {
    await browser.close();
    console.log("Fixture remains on http://127.0.0.1:8894");
    await new Promise(() => {});
  }
} finally {
  await browser.close();
  server.close();
}
