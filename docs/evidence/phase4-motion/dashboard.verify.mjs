// Presentation QA: real views, inert synthetic service adapters. No SDK/auth/emulator.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, resolve, extname } from "node:path";
import { build } from "esbuild";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const stage = process.argv.includes("--before") ? "before" : "after";

const mirror = resolve("docs/evidence/phase4-motion/dashboard/runtime");
const fixture = join(mirror, stage),
  out = resolve("docs/evidence/phase4-motion/dashboard", stage);
await mkdir(fixture, { recursive: true });
await mkdir(out, { recursive: true });
const mock = join(fixture, "mock.tsx");
await writeFile(
  mock,
  `
import React,{useSyncExternalStore} from 'react';
const stamp=n=>({toMillis:()=>n,toDate:()=>new Date(n)}),now=Date.parse('2026-11-17T09:30:00Z');
export const conversationId='dm_'+'a'.repeat(64),requestId='req_'+'b'.repeat(64);
const person=(id,first,last,skill,level,bio)=>({id,first_name:first,last_name:last,bio,teach:[skill],learn:['Figma'],spokenLanguages:['English',"O'zbekcha"],learningLanguages:['English'],offeredLevels:{[skill]:level},is_active:true,is_demo:false,onboarding_status:'completed'});
const people=[person('peer-a','Aziza','Rahimova','React','advanced','Frontend muhandis. Bilimni amaliy mashqlar orqali ulashaman.'),person('peer-b','Bekzod','Karimov','Python','intermediate','Python va ma’lumotlar bilan ishlayman. Dizaynni o‘rganmoqchiman.'),person('peer-c','Madina','Aliyeva','English','advanced','Muloqot va til o‘rganishni yaxshi ko‘raman.')];
const state={profile:{...person('fixture-me','Dilnoza','Akbarova','Figma','intermediate','Mahsulot dizayneri. React o‘rganaman, dizayn tajribamni ulashaman.'),learn:['React','English']},messages:[{id:'m1',sequence:1,senderId:'peer-a',text:'Salom! Figma va React haqida bilim almashsak bo‘ladimi?',createdAt:stamp(now-120000)},{id:'m2',sequence:2,senderId:'fixture-me',text:'Albatta! Komponentlar bilan ishlashdan boshlasak yaxshi bo‘ladi.',createdAt:stamp(now-60000)},{id:'m3',sequence:3,senderId:'peer-a',text:'Ajoyib, men React komponentlari haqida tushuntirib beraman.',createdAt:stamp(now)}],request:{id:requestId,senderId:'peer-a',recipientId:'fixture-me',status:'pending',introduction:'Salom! React o‘rgataman, Figma bo‘yicha tajribangizni o‘rganmoqchiman.',createdAt:stamp(now-300000)},blocked:false,read:false,actions:[],writes:[]};
let version=0;const emit=()=>{version++;window.dispatchEvent(new Event('fixture-update'));};
if(new URLSearchParams(location.search).get('state')==='empty-thread')state.messages=[];
if(new URLSearchParams(location.search).get('state')==='history')state.messages=Array.from({length:8},(_,i)=>({id:'history-'+(51+i),sequence:51+i,senderId:'peer-a',text:'Synthetic history '+(51+i)+' � '.repeat(30),createdAt:stamp(now+i*60000)}));
window.__fixture=state;window.__emit=emit;
const useFixture=()=>useSyncExternalStore(fn=>{window.addEventListener('fixture-update',fn);return()=>window.removeEventListener('fixture-update',fn)},()=>version);
const mode=()=>new URLSearchParams(location.search).get('state');
export const auth={currentUser:{uid:'fixture-me'}},db={},emulatorSettings=undefined,chatWorkspaceEnabled=true;
export const useAuth=()=>({user:{uid:'fixture-me',displayName:'Dilnoza Akbarova'},loading:false,isAdmin:false,onboardingStatus:'completed',profileIssue:false,signOut:async()=>{state.actions.push('logout')}}),useRequireAuth=useAuth;
export const OperationType={UPDATE:'update'},handleFirestoreError=e=>{throw e};
export async function fetchProfile(id){if(mode()==='error')throw Error('Synthetic unavailable');return id==='fixture-me'?{...state.profile}:people.find(p=>p.id===id)};
export async function directoryPage(){if(mode()==='loading')return new Promise(()=>{});if(mode()==='delayed')await new Promise(r=>setTimeout(r,650));if(mode()==='error')throw Error('Synthetic unavailable');return{rows:mode()==='empty'?[]:mode()==='many'?Array.from({length:12},(_,i)=>({...people[i%3],id:'many-'+i})):people,more:false}};
export async function ownBlockedPeers(){return new Set()};
export const doc=(_db,...parts)=>({path:parts.join('/')}),collection=doc,where=(...a)=>a,orderBy=(...a)=>a,limit=n=>n,query=(ref,...args)=>({...ref,args}),startAfter=x=>x;
export const arrayUnion=(...values)=>({union:values}),arrayRemove=(...values)=>({remove:values});
export async function updateDoc(ref,patch){state.writes.push({path:ref.path,patch});for(const [k,v]of Object.entries(patch)){state.profile[k]=v?.union?[...(state.profile[k]??[]),...v.union]:v?.remove?(state.profile[k]??[]).filter(x=>!v.remove.includes(x)):v}emit()};
export const getDocFromServer=async ref=>({exists:()=>true,data:()=>ref.path.startsWith('chat_requests')?state.request:state.profile,get:k=>(ref.path.startsWith('chat_requests')?state.request:state.profile)[k]});
export const getDocsFromServer=async()=>({docs:mode()==='history'?Array.from({length:20},(_,i)=>({id:'history-'+(31+i),data:()=>({sequence:31+i,senderId:'peer-a',text:'Older synthetic message '+(31+i),createdAt:stamp(now-i*60000)})})):[]});
export function usePeer(_uid,peer){useFixture();const p=people.find(p=>p.id===peer)??people[0];return{data:{name:p.first_name+' '+p.last_name,bio:p.bio,teach:p.teach,learn:p.learn,eligible:true},isPending:false,isError:false}};
export async function readChatPeer(peer){const p=people.find(p=>p.id===peer)??people[0];return{name:p.first_name+' '+p.last_name}};
const page=rows=>({rows,loading:false,error:false,synced:true,more:false,pageCount:1,paging:false,loadMore:()=>{},reset:()=>{}});
export function useDirectory(){useFixture();return{uid:'fixture-me',chats:page(mode()==='empty'?[]:[{id:conversationId,peerUid:'peer-a',lastMessageAt:stamp(now),lastMessagePreview:state.messages.at(-1)?.text??'',readVersion:1,unreadCount:1}]),incoming:page(mode()==='empty'?[]:[state.request]),outgoing:page([]),notices:'notices',retry:()=>{}}};
export const useDirectoryData=useDirectory,Directory=React.createContext(null);
export function useRecord(ref){useFixture();const value=ref.path.includes('chat_blocks')?{blocked:state.blocked}:ref.path.startsWith('chat_requests')?state.request:{participantIds:['fixture-me','peer-a'],consent:'accepted',originRequestId:requestId,lastSequence:state.messages.at(-1)?.sequence??0,readState:{version:1,target:state.messages.at(-1)?.sequence??0,through:state.messages.at(-1)?.sequence??0,readSequence:[0,2]}};return{value,loaded:true,synced:true,error:false}};
export const conversationRef=id=>doc(db,'private_conversations',id);
export function useRows(){useFixture();return{rows:state.messages,loading:false,error:false,synced:true}};
export function usePagedRows(){useFixture();return page(mode()==='many'?Array.from({length:12},(_,i)=>({id:'notice-'+i,kind:'chat_request_accepted',conversationId,createdAt:stamp(now-i*60000),readAt:null})):mode()==='empty'?[]:[{id:'notice1',kind:'chat_request',requestId,createdAt:stamp(now),readAt:state.read?stamp(now):null},{id:'notice2',kind:'chat_request_accepted',conversationId,createdAt:stamp(now-60000),readAt:stamp(now)}])};
export const statuses={pending:'Javob kutilmoqda',accepted:'Qabul qilindi',rejected:'Rad etildi',cancelled:'Bekor qilindi'};
export async function resolveChatEntry(_uid,peer){return peer==='peer-a'?{incoming:requestId}:{}};
export const normalizeChatIntroduction=text=>text.trim();
const action=(name,work=()=>({}))=>async(...args)=>{state.actions.push({name,args});const result=work(...args);emit();return result};
export const createChatRequest=action('create'),acceptChatRequest=action('accept',()=>{state.request={...state.request,status:'accepted',conversationId};return{conversationId}}),rejectChatRequest=action('reject',()=>{state.request={...state.request,status:'rejected'}}),cancelChatRequest=action('cancel'),blockChatUser=action('block',()=>{state.blocked=true}),unblockChatUser=action('unblock',()=>{state.blocked=false}),acknowledgeChatNotification=action('acknowledge',()=>{state.read=true}),reportChatRequest=action('report'),markConversationRead=action('read'),initializeConversationReads=async()=>({ready:true});
export const sendPrivateMessage=action('send',payload=>{state.messages=[...state.messages,{id:'m'+(state.messages.length+1),sequence:state.messages.length+1,senderId:'fixture-me',text:payload.text,createdAt:stamp(now+60000)}];return{success:true}});
`,
);
const source = (path) => JSON.stringify(resolve("src", path).replaceAll("\\", "/"));
const reuse = process.argv.includes("--reuse");
const result = reuse
  ? {
      metafile: {
        inputs: Object.fromEntries(
          JSON.parse(await readFile(join(out, "build-inputs.json"), "utf8")).map((p) => [p, {}]),
        ),
      },
    }
  : await build({
      stdin: {
        contents: `
import React from 'react';import {createRoot} from 'react-dom/client';import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {createRootRoute,createRoute,createRouter,RouterProvider,Outlet} from '@tanstack/react-router';
import {LanguageProvider} from ${source("lib/i18n/index")};
import {PersonalDashboard} from ${source("components/PersonalDashboard")};import {PartnerDiscovery} from ${source("components/PartnerDiscovery")};
import {Route as chats} from ${source("routes/chats")};import {Route as profile} from ${source("routes/profile")};
import {CalendarMockPage} from ${source("components/calendar-v2/CalendarMockPage")};import {EditorialLanding} from ${source("components/landing/EditorialLanding")};import {AppShell} from ${source("components/AppHeader")};
const cache=new QueryClient({defaultOptions:{queries:{retry:false}}});window.__cache=cache;
const layout=createRootRoute({component:()=> <QueryClientProvider client={cache}><LanguageProvider><Outlet/></LanguageProvider></QueryClientProvider>});
const routes=[createRoute({getParentRoute:()=>layout,path:'/dashboard',component:PersonalDashboard}),createRoute({getParentRoute:()=>layout,path:'/matches',component:PartnerDiscovery}),chats.update({getParentRoute:()=>layout,id:'/chats',path:'/chats'}),profile.update({getParentRoute:()=>layout,id:'/profile',path:'/profile'}),createRoute({getParentRoute:()=>layout,path:'/calendar',component:CalendarMockPage}),createRoute({getParentRoute:()=>layout,path:'/',component:EditorialLanding}),...['/partner'].map(path=>createRoute({getParentRoute:()=>layout,path,component:()=> <AppShell><h1>Synthetic destination</h1></AppShell>}))];
createRoot(document.getElementById('root')).render(<RouterProvider router={createRouter({routeTree:layout.addChildren(routes)})}/>);
`,
        loader: "tsx",
        resolveDir: process.cwd(),
      },
      outfile: join(fixture, "app.js"),
      bundle: true,
      format: "esm",
      jsx: "automatic",
      metafile: true,
      alias: {
        "@/lib/auth": mock,
        "@/lib/firebase": mock,
        "@/lib/peerswap": mock,
        "@/lib/directory-data": mock,
        "@/lib/chat-requests": mock,
        "@/components/chat/data": mock,
        "@/components/chat/usePagedRows": mock,
        "firebase/firestore": mock,
        "@": resolve("src"),
      },
      plugins: [
        {
          name: "synthetic-services",
          setup(b) {
            b.onResolve(
              { filter: /^(?:\.\/chat\/data|(?:\.\/|\.\.\/chat\/)(?:data|usePagedRows))$/ },
              () => ({ path: mock }),
            );
            b.onResolve({ filter: /^\.\/entry-data$/ }, () => ({ path: mock }));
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
assert.ok(
  !Object.keys(result.metafile.inputs).some((p) =>
    /node_modules[\\/](?:@firebase|firebase)[\\/]|src[\\/]lib[\\/](?:auth|firebase)\.tsx?$/.test(p),
  ),
  "Real Firebase/auth must not enter the fixture",
);
await writeFile(
  join(out, "build-inputs.json"),
  JSON.stringify(Object.keys(result.metafile.inputs), null, 2),
);
const compiler = await compile(await readFile("src/styles.css", "utf8"), {
  base: resolve("src"),
  from: resolve("src/styles.css"),
  onDependency: () => {},
});
const scanner = new Scanner({
  sources: [{ base: resolve("src"), pattern: "**/*", negated: false }],
});
if (!reuse) await writeFile(join(fixture, "base.css"), compiler.build(scanner.scan()));
const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/base.css"><link rel="stylesheet" href="/app.css"><title>PeerSwap · Synthetic motion review</title></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    if (!extname(path)) {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    if (!/^\/(?:base\.css|app\.(?:js|css))$/.test(path)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader("Content-Type", path.endsWith(".css") ? "text/css" : "text/javascript");
    res.end(await readFile(join(fixture, path)));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true }),
  errors = [],
  external = [],
  checks = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    serviceWorkers: "block",
  });
  await context.route("**/*", (r) => {
    if (new URL(r.request().url()).origin === origin) return r.continue();
    external.push(r.request().url());
    return r.abort();
  });
  await context.routeWebSocket("**/*", (w) => {
    external.push(w.url());
    w.close();
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.__motion = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const a = animate.call(this, frames, options);
      window.__motion.push({
        classes: this.className,
        stage: this.dataset.dashboardEnter,
        frames,
        options,
        time: performance.now(),
      });
      return a;
    };
  });
  const evidence = [];
  const screenshot = async (name) => {
    await page.screenshot({ path: join(out, name + ".png"), fullPage: true });
    evidence.push({
      name,
      time: new Date().toISOString(),
      ...(await page.evaluate(() => ({
        width: innerWidth,
        scrollY,
        theme: document.querySelector(".peer-app").dataset.peerTheme,
      }))),
    });
  };
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1100 });
    for (const dark of [false, true])
      for (const language of ["uz", "en"]) {
        await page.goto(origin + "/dashboard");
        await page.locator(".workspace-language select").selectOption(language);
        if ((await page.locator(".workspace-theme").getAttribute("aria-pressed")) !== String(dark))
          await page.locator(".workspace-theme").click();
        await page.waitForTimeout(950);
        await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          "horizontal overflow",
        );
        await screenshot("dashboard-" + width + "-" + (dark ? "dark" : "light") + "-" + language);
      }
  }
  if (stage === "after") {
    await context.tracing.start({ screenshots: true, snapshots: true });
    for (const state of ["loading", "empty", "error", "delayed"]) {
      await page.goto(origin + "/dashboard?state=" + state);
      if (state === "delayed") {
        const initial = await page.locator(".workspace-partner-grid").boundingBox();
        await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
        const loaded = await page.locator(".workspace-partner-grid").boundingBox();
        assert.ok(
          initial &&
            loaded &&
            Math.abs(initial.y - loaded.y) < 1 &&
            Math.abs(initial.height - loaded.height) < 1,
        );
        evidence.push({ loadingGeometry: { initial, loaded } });
      }
      await page.waitForTimeout(state === "delayed" ? 1000 : 250);
      if (state === "loading")
        await expect(page.locator(".workspace-partner-grid .animate-pulse")).toHaveCount(3);
      if (state === "empty") await expect(page.locator(".workspace-empty")).toBeVisible();
      if (state === "error") await expect(page.locator('[role="alert"]').last()).toBeVisible();
      await screenshot("state-" + state);
    }
    await page.goto(origin + "/dashboard");
    await page.waitForTimeout(1000);
    await expect(page.locator(".dashboard-skill-count [data-counter-final]")).toHaveText([
      "1",
      "2",
    ]);
    await expect(page.locator(".dashboard-name")).toContainText("Dilnoza");
    const updateCount = await page.evaluate(
      () =>
        window.__motion.filter(
          (m) => m.stage || String(m.classes).includes("workspace-partner-card"),
        ).length,
    );
    await page.evaluate(() =>
      window.__cache.setQueryData(["profile", "fixture-me"], (old) => ({
        ...old,
        teach: [...old.teach, "Python"],
      })),
    );
    await expect(page.locator(".dashboard-skill-count [data-counter-final]")).toHaveText([
      "2",
      "2",
    ]);
    assert.equal(
      await page.evaluate(
        () =>
          window.__motion.filter(
            (m) => m.stage || String(m.classes).includes("workspace-partner-card"),
          ).length,
      ),
      updateCount,
      "ordinary profile data update replayed",
    );
    await page.locator(".workspace-welcome a").click();
    await expect(page).toHaveURL(/\/matches$/);
    await page.goBack();
    await expect(page.locator(".workspace-dashboard")).toBeVisible();
    await page.waitForTimeout(900);
    await page.locator(".workspace-partner-card").first().hover();
    await page.waitForTimeout(240);
    const hover = await page
      .locator(".workspace-partner-card")
      .first()
      .evaluate((n) => ({
        transform: getComputedStyle(n).transform,
        animations: n.getAnimations().length,
      }));
    assert.notEqual(hover.transform, "none");
    evidence.push({ hover });
    const old = await page.evaluate(() => window.__motion.length);
    await page.evaluate(() => window.__emit());
    await page.waitForTimeout(100);
    assert.equal(
      await page.evaluate(() => window.__motion.length),
      old,
      "rerender replays entrances",
    );
    for (const dark of [false, true]) {
      if ((await page.locator(".workspace-theme").getAttribute("aria-pressed")) !== String(dark))
        await page.locator(".workspace-theme").click();
      // Inspect settled theme contrast separately from deliberately transparent
      // entrance frames and the moving navigation indicator.
      await page.locator(".peer-app:not([data-motion-snapshot])").evaluate(async (node) => {
        await Promise.all(
          node.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})),
        );
      });
      const a = await new AxeBuilder({ page }).analyze();
      evidence.push({
        axe: a.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
        dark,
      });
      assert.deepEqual(a.violations, []);
      await page.locator('a[href="/calendar"]').first().click();
      await expect(page.locator(".cv-grid")).toBeVisible();
      await expect(page.locator(".peer-app:not([data-motion-snapshot])")).toHaveAttribute(
        "data-peer-theme",
        dark ? "app-dark" : "app-light",
      );
      await page.reload();
      await expect(page.locator(".peer-app:not([data-motion-snapshot])")).toHaveAttribute(
        "data-peer-theme",
        dark ? "app-dark" : "app-light",
      );
      await page.locator('a[href="/dashboard"]').first().click();
      await expect(page.locator(".workspace-dashboard")).toBeVisible();
    }
    await page.waitForTimeout(900);
    const entries = await page.evaluate(() => window.__motion);
    const cards = entries
      .filter((e) => String(e.classes).includes("workspace-partner-card"))
      .slice(-3);
    assert.deepEqual(
      cards.map((e) => e.options.delay),
      [180, 260, 340],
    );
    assert.ok(
      cards.every(
        (e) =>
          e.options.duration === 500 &&
          e.frames[0].translate === "0 24px" &&
          e.frames[0].scale === 0.97,
      ),
    );
    assert.ok(
      !entries.some((e) => e.classes === "workspace-welcome"),
      "competing welcome parent entrance",
    );
    evidence.push({ entries });
    // Reorder retained cards mid-entrance: the new reflow must begin at the
    // currently painted scale, rather than jumping to full size on cancellation.
    await page.reload();
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    const interrupted = await page
      .locator(".workspace-partner-card")
      .first()
      .evaluate((node) => {
        window.__retainedCard = node;
        const a = node.getAnimations()[0];
        a.pause();
        a.currentTime = 250;
        return getComputedStyle(node).scale;
      });
    await page.evaluate(() =>
      window.__cache.setQueryData(["dashboard-directory", "fixture-me"], (old) => ({
        ...old,
        rows: [...old.rows].reverse(),
      })),
    );
    await expect(page.locator(".workspace-partner-card").first().locator("h2")).toContainText(
      "Madina",
    );
    const reflowScale = await page.evaluate(
      () => window.__retainedCard.getAnimations()[0].effect.getKeyframes()[0].scale,
    );
    assert.ok(Math.abs(Number(reflowScale) - Number(interrupted)) < 0.001);
    evidence.push({ interruptedScale: interrupted, reflowScale });
    await page.reload();
    await expect(page.locator(".workspace-welcome a")).toBeVisible();
    await page.locator(".workspace-welcome a").focus();
    assert.equal(
      await page.locator(".workspace-welcome a").evaluate((n) => getComputedStyle(n).opacity),
      "1",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect
      .poll(() =>
        page
          .locator(".workspace-dashboard")
          .evaluate(
            (n) =>
              n.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
          ),
      )
      .toBe(0);
    await page.reload();
    await page.waitForTimeout(150);
    assert.equal(
      await page.evaluate(
        () =>
          document
            .querySelector(".workspace-dashboard")
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running").length,
      ),
      0,
    );
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(() => document.activeElement !== document.body));
    await screenshot("reduced-keyboard");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const p of ["/matches", "/dashboard", "/calendar", "/dashboard"]) {
      await page.goto(origin + p);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(900);
    assert.equal(await page.locator("[data-motion-snapshot]").count(), 0);
    await context.tracing.stop({ path: join(out, "trace.zip") });
    // Freeze actual WAAPI effects at authored timestamps for visual sequence review.
    await page.addInitScript(() => {
      window.__freeze = true;
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        const a = animate.apply(this, args);
        a.pause();
        a.currentTime = 0;
        return a;
      };
    });
    await page.reload();
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    for (const time of [0, 100, 240, 400, 650, 900]) {
      await page.evaluate(
        (t) =>
          document
            .querySelector(".workspace-dashboard")
            .getAnimations({ subtree: true })
            .forEach((a) => {
              a.pause();
              a.currentTime = t;
            }),
        time,
      );
      await screenshot("sequence-" + time);
    }
    await page.addInitScript(() => {
      Element.prototype.animate = () => {
        throw Error("Fixture animation API failure");
      };
    });
    await page.reload();
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    assert.equal(
      await page.locator(".workspace-welcome h1").evaluate((n) => getComputedStyle(n).opacity),
      "1",
    );
    checks.push(
      "responsive, themes, languages, states, hover, stable rerenders, Calendar persistence, keyboard, reduction, rapid routes, sequence frames, failed API",
    );
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      { stage, synthetic: true, realFirebase: false, evidence, checks, errors, external },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({ stage, screenshots: evidence.filter((e) => e.name).length, errors, external }),
  );
} finally {
  await browser.close();
  server.close();
}
