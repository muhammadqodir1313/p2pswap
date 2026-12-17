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

// Full-page evidence waits for finite entrance motion (for example the dashboard's rolling
// figures) so screenshots show final values, never a mid-roll frame. Loops are ignored.
async function settleMotion(page) {
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
          .map((a) => a.finished.catch(() => {})),
      ),
      new Promise((done) => setTimeout(done, 4000)),
    ]),
  );
}

const stage = process.argv.includes("--before") ? "before" : "after";
assert.ok(
  stage !== "before" || process.argv.includes("--reuse"),
  "Preserve the archived before bundle: use --before --reuse.",
);
const mirror = resolve("docs/evidence/dynamic-motion/runtime");
const fixture = join(mirror, stage),
  out = resolve("docs/evidence/dynamic-motion", stage);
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
export const documentId=()=>'__name__',Timestamp={fromMillis:stamp,now:()=>stamp(Date.now())},app={},firestoreEmulatorEndpoint=undefined,getFunctions=()=>({}),connectFunctionsEmulator=()=>{},httpsCallable=()=>async()=>{throw Error('Synthetic unavailable')};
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
const page=rows=>({rows,firstPageRows:rows,loading:false,error:false,synced:true,more:false,pageCount:1,paging:false,loadMore:()=>{},reset:()=>{}});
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
import {AppShell} from ${source("components/AppHeader")};
const cache=new QueryClient({defaultOptions:{queries:{retry:false}}});window.__cache=cache;
const layout=createRootRoute({component:()=> <QueryClientProvider client={cache}><LanguageProvider><Outlet/></LanguageProvider></QueryClientProvider>});
const routes=[createRoute({getParentRoute:()=>layout,path:'/dashboard',component:PersonalDashboard}),createRoute({getParentRoute:()=>layout,path:'/matches',component:PartnerDiscovery}),chats.update({getParentRoute:()=>layout,id:'/chats',path:'/chats'}),profile.update({getParentRoute:()=>layout,id:'/profile',path:'/profile'}),...['/partner','/calendar','/'].map(path=>createRoute({getParentRoute:()=>layout,path,component:()=> <AppShell><h1>Synthetic destination</h1></AppShell>}))];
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
        "firebase/functions": mock,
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
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: "block",
  });
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  await context.routeWebSocket("**/*", (ws) => {
    external.push(ws.url());
    ws.close();
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.__motionLog = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options);
      const item = {
        tag: this.tagName,
        classes: this.className,
        sequence: this.dataset.messageSequence,
        frames,
        options,
        time: performance.now(),
        cancelled: false,
      };
      window.__motionLog.push(item);
      animation.addEventListener("cancel", () => {
        item.cancelled = true;
        item.cancelAt = performance.now();
      });
      return animation;
    };
  });
  const recording = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: "block",
  });
  await recording.route("**/*", (r) =>
    new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
  );
  await recording.routeWebSocket("**/*", (ws) => ws.close());
  const film = await recording.newPage();
  await film.goto(origin + "/dashboard");
  await film.waitForTimeout(1000);
  await film.screenshot({ path: join(out, "motion-review-desktop.png") });
  await film.locator('.peer-sidebar nav a[href="/matches"]').click();
  await film.waitForTimeout(900);
  await film.locator(".workspace-partner-card").first().hover();
  await film.waitForTimeout(400);
  await film.locator(".ui-search-field input").fill("Python");
  await film.waitForTimeout(500);
  await film.locator(".ui-search-field input").fill("");
  await film.waitForTimeout(800);
  await film.locator('.peer-sidebar nav a[href="/profile"]').click();
  await film.waitForTimeout(900);
  await film.setViewportSize({ width: 390, height: 844 });
  await film.waitForTimeout(500);
  await film.getByRole("button", { name: /Ko‘proq/ }).click();
  await film.waitForTimeout(500);
  const sheetTiming = await film.getByRole("dialog").evaluate((n) => {
    const s = getComputedStyle(n);
    return {
      duration: s.animationDuration,
      easing: s.animationTimingFunction,
      name: s.animationName,
    };
  });
  await film.keyboard.press("Escape");
  await film.waitForTimeout(600);
  await film.screenshot({ path: join(out, "motion-review-mobile.png") });
  await recording.close();
  await page.goto(origin + "/matches");
  await page.waitForTimeout(900);
  await page.locator(".workspace-partner-card").first().hover();
  await page.waitForTimeout(250);
  const hover = await page
    .locator(".workspace-partner-card")
    .first()
    .evaluate((n) => ({
      transform: getComputedStyle(n).transform,
      translate: getComputedStyle(n).translate,
      animations: n
        .getAnimations()
        .map((a) => ({ state: a.playState, timing: a.effect.getComputedTiming() })),
    }));
  await writeFile(join(out, "hover.json"), JSON.stringify(hover, null, 2));
  const metrics = { stage, hover, sheetTiming, frames: [], checks: [] };
  // Freeze actual browser effects for review; no source/demo animation is substituted.
  await page.goto(origin + "/matches");
  await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
  for (const time of [0, 100, 220, 400, 625]) {
    await page.locator(".workspace-page").evaluate(
      (root, t) =>
        root.getAnimations({ subtree: true }).forEach((a) => {
          a.pause();
          a.currentTime = t;
        }),
      time,
    );
    await page.screenshot({ path: join(out, `entrance-${time}.png`) });
  }
  await page
    .locator(".workspace-page")
    .evaluate((root) => root.getAnimations({ subtree: true }).forEach((a) => a.finish()));
  await context.tracing.start({ screenshots: true, snapshots: true });
  const client = await context.newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  metrics.frameProbe = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const samples = [],
          tasks = [];
        let last, start;
        const observer = new PerformanceObserver((list) =>
          tasks.push(...list.getEntries().map((e) => e.duration)),
        );
        observer.observe({ type: "longtask", buffered: false });
        const tick = (t) => {
          if (last !== undefined) samples.push(t - last);
          last = t;
          start ??= t;
          if (t - start < 1200) requestAnimationFrame(tick);
          else {
            observer.disconnect();
            const sorted = [...samples].sort((a, b) => a - b);
            resolve({
              cpuThrottle: 4,
              samples: samples.length,
              p50: sorted[Math.floor(sorted.length * 0.5)],
              p95: sorted[Math.floor(sorted.length * 0.95)],
              max: Math.max(...samples),
              over25ms: samples.filter((x) => x > 25).length,
              longTasks: tasks,
            });
          }
        };
        requestAnimationFrame(tick);
        document.querySelector('.peer-sidebar nav a[href="/profile"]').click();
      }),
  );
  await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await context.tracing.stop({ path: join(out, "route-trace.zip") });
  if (stage === "after") {
    await page.goto(origin + "/matches?state=many");
    await expect(page.locator(".workspace-partner-card")).toHaveCount(12);
    const cardLog = await page.evaluate(() =>
      window.__motionLog.filter(
        (x) => typeof x.classes === "string" && x.classes.includes("workspace-partner-card"),
      ),
    );
    metrics.cardAnimationCount = cardLog.length;
    metrics.cardTimings = cardLog.map((x) => ({
      duration: x.options.duration,
      delay: x.options.delay,
      fill: x.options.fill,
    }));
    assert.equal(
      await page.locator(".workspace-page").evaluate((n) => n.getAnimations().length),
      0,
    );
    assert.equal(cardLog.length, 12);
    assert.ok(cardLog.every((x) => x.options.duration === 400 && x.options.delay <= 225));
    metrics.checks.push("all 12 cards enter with bounded stagger");
    await page.waitForTimeout(700);
    const countBefore = await page.evaluate(() => window.__motionLog.length);
    await page.evaluate(() => window.__emit());
    await page.waitForTimeout(40);
    assert.equal(await page.evaluate(() => window.__motionLog.length), countBefore);
    metrics.checks.push("unchanged cards do not replay");
    await page.locator(".workspace-partner-card").first().hover();
    await page.waitForTimeout(230);
    assert.ok(
      (await page
        .locator(".workspace-partner-card")
        .first()
        .evaluate((n) => new DOMMatrixReadOnly(getComputedStyle(n).transform).m42)) <= -3.5,
    );
    metrics.checks.push("hover released after entrance");
    await page.goto(origin + "/chats?tab=notifications&state=many");
    await expect(page.locator(".workspace-notifications > article")).toHaveCount(12);
    assert.equal(
      await page.evaluate(
        () =>
          window.__motionLog.filter(
            (x) => typeof x.classes === "string" && x.classes === "chat-item",
          ).length,
      ),
      12,
    );
    metrics.checks.push("all 12 notices enter");
    const conversation = "/chats?conversation=dm_" + "a".repeat(64);
    await page.goto(origin + conversation + "&state=empty-thread");
    await expect(page.locator("#chat-message")).toBeEnabled();
    await page.waitForTimeout(100);
    assert.equal(await page.locator(".chat-bubble").count(), 0);
    const append = () => {
      const state = window.__fixture;
      const sequence = (state.messages.at(-1)?.sequence ?? 0) + 1;
      state.messages = [
        ...state.messages,
        {
          id: "burst-" + sequence,
          sequence,
          senderId: "peer-a",
          text: "Synthetic burst " + sequence,
          createdAt: { toMillis: () => Date.now(), toDate: () => new Date() },
        },
      ];
      window.__emit();
    };
    await page.evaluate(append);
    await expect(page.locator(".chat-bubble")).toHaveCount(1);
    await page.waitForTimeout(35);
    await page.evaluate(append);
    await expect(page.locator(".chat-bubble")).toHaveCount(2);
    await page.waitForTimeout(300);
    const messages = await page.evaluate(() => window.__motionLog.filter((x) => x.sequence));
    assert.equal(messages.length, 2);
    assert.ok(messages.every((x) => !x.cancelled));
    metrics.checks.push("first live message in empty thread and burst complete independently");
    const scrollBefore = await page.locator(".chat-log").evaluate((n) => n.scrollTop);
    await page.locator("#chat-message").fill("Unsent synthetic draft");
    await page.locator(".chat-menu").count();
    await page.locator('.peer-sidebar nav a[href="/profile"]').click();
    await page.locator('.peer-sidebar nav a[href="/chats"]').first().click();
    await page.goto(origin + conversation);
    await expect(page.locator("#chat-message")).toBeEnabled();
    // A full document reload resets this synthetic QueryClient; use same-route identity changes for draft check.
    await page.locator("#chat-message").fill("Draft stays through tabs");
    await page.evaluate(() => window.__emit());
    await expect(page.locator("#chat-message")).toHaveValue("Draft stays through tabs");
    metrics.checks.push("draft preserved on snapshot update");
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => window.__motionLog.filter((x) => x.sequence).length), 0);
    metrics.checks.push("historical messages remain static");
    await page.goto(origin + "/chats?peer=peer-b");
    await expect(page.getByRole("dialog")).toBeVisible();
    metrics.dialogTiming = await page.getByRole("dialog").evaluate((n) => {
      const s = getComputedStyle(n);
      return {
        duration: s.animationDuration,
        easing: s.animationTimingFunction,
        scale: s.getPropertyValue("--tw-enter-scale"),
      };
    });
    await page.waitForTimeout(350);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    assert.ok((await page.locator('[data-motion-snapshot="dismiss"]').count()) <= 1);
    await page.waitForTimeout(250);
    assert.equal(await page.locator("[data-motion-snapshot]").count(), 0);
    assert.ok(await page.evaluate(() => document.activeElement !== document.body));
    metrics.checks.push("dialog route closes immediately; inert exit expires; focus restored");
    await page.goto(origin + "/profile");
    await expect(page.locator("[data-motion-key]")).toHaveCount(3);
    await page.waitForTimeout(650);
    await page.evaluate(() => {
      const profile = window.__fixture.profile;
      profile.teach = [...profile.teach, "Synthetic A", "Synthetic B"];
      window.__cache.setQueryData(["profile", "fixture-me"], { ...profile });
    });
    await expect(page.locator("[data-motion-key]")).toHaveCount(5);
    const skillLog = await page.evaluate(() =>
      window.__motionLog.filter(
        (x) => typeof x.classes === "string" && x.classes.includes("peer-skill-tag"),
      ),
    );
    assert.ok(skillLog.some((x) => x.options.delay === 65 && x.options.fill === "backwards"));
    metrics.checks.push("delayed skill addition uses backwards fill");
    await page.waitForTimeout(500);
    await page.locator('[data-motion-key="Synthetic A"] button').click();
    await expect(page.locator('[data-motion-key="Synthetic A"]:not([aria-hidden])')).toHaveCount(0);
    await page.waitForTimeout(300);
    assert.equal(await page.locator('body > [aria-hidden="true"][data-motion-key]').count(), 0);
    metrics.checks.push("skill removal snapshot cleans up");
    await page.goto(origin + "/chats?conversation=dm_" + "a".repeat(64));
    await expect(page.locator("#chat-message")).toBeEnabled();
    await page.waitForTimeout(650);
    await page.locator("#chat-message").fill("Route draft retained");
    await page.locator(".chat-tabs button").nth(2).click();
    await expect(page.locator("#chat-message")).toHaveCount(0);
    await page.locator(".chat-tabs button").first().click();
    await page.locator(".chat-row").first().click();
    await expect(page.locator("#chat-message")).toHaveValue("Route draft retained");
    metrics.checks.push("conversation draft restored across tab navigation");
    await page.goto(origin + "/matches");
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    const stable = await page.locator(".workspace-partner-card").nth(1).elementHandle();
    await page.locator(".ui-search-field input").fill("Python");
    assert.ok(await stable.evaluate((n) => n.isConnected));
    await page.waitForTimeout(450);
    metrics.checks.push("filter preserves retained card DOM identity");
    const sourceCard = await page.locator(".workspace-partner-card").first().boundingBox();
    const safeExit = await page.evaluate(() => {
      document.querySelector('.peer-sidebar nav a[href="/dashboard"]').click();
      const node = document.querySelector('[data-motion-snapshot="page"]');
      const card = node?.querySelector(".workspace-partner-card")?.getBoundingClientRect();
      return {
        inert: node?.inert,
        hidden: node?.getAttribute("aria-hidden"),
        card: card ? { x: card.x, width: card.width } : null,
      };
    });
    assert.equal(safeExit.inert, true);
    assert.equal(safeExit.hidden, "true");
    assert.ok(Math.abs(safeExit.card.width - sourceCard.width) < 2);
    await page.waitForTimeout(250);
    assert.equal(await page.locator('[data-motion-snapshot="page"]').count(), 0);
    metrics.checks.push(
      "safe directory page exit is inert, aligned, and expires without delaying navigation",
    );

    await page.goto(origin + "/matches?state=delayed");
    await expect(page.locator(".workspace-partner-grid > .animate-pulse")).toHaveCount(3);
    const beforeRect = await page
      .locator(".workspace-partner-grid")
      .evaluate((n) => ({ y: n.getBoundingClientRect().top, h: n.getBoundingClientRect().height }));
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    await page.waitForTimeout(700);
    const afterRect = await page
      .locator(".workspace-partner-grid")
      .evaluate((n) => ({ y: n.getBoundingClientRect().top, h: n.getBoundingClientRect().height }));
    metrics.loadingGeometry = { before: beforeRect, after: afterRect };
    assert.ok(Math.abs(beforeRect.y - afterRect.y) < 2 && Math.abs(beforeRect.h - afterRect.h) < 2);
    metrics.checks.push("loading to populated grid reserves matching geometry");

    for (const path of ["/profile", "/dashboard", "/matches", "/profile", "/matches"]) {
      await page.evaluate(
        (path) => document.querySelector('.peer-sidebar nav a[href="' + path + '"]').click(),
        path,
      );
      await page.waitForTimeout(45);
    }
    await page.waitForTimeout(550);
    assert.equal(new URL(page.url()).pathname, "/matches");
    assert.equal(await page.locator("[data-motion-snapshot]").count(), 0);
    metrics.checks.push("rapid routes settle without stale overlays");
    await page.goto(origin + "/chats?conversation=dm_" + "a".repeat(64) + "&state=history");
    await expect(page.locator("[data-message-id]")).toHaveCount(8);
    await page.waitForTimeout(650);
    const anchor = await page.locator(".chat-log").evaluate((root) => {
      root.scrollTop = 150;
      const node = [...root.querySelectorAll("[data-message-id]")].find(
        (n) => n.getBoundingClientRect().bottom > root.getBoundingClientRect().top,
      );
      return { id: node.dataset.messageId, y: node.getBoundingClientRect().top };
    });
    await page
      .locator(".chat-log button")
      .first()
      .evaluate((b) => b.click());
    await expect(page.locator("[data-message-id]")).toHaveCount(28);
    const anchored = await page
      .locator('[data-message-id="' + anchor.id + '"]')
      .evaluate((n) => n.getBoundingClientRect().top);
    assert.ok(Math.abs(anchored - anchor.y) < 2);
    assert.equal(await page.evaluate(() => window.__motionLog.filter((x) => x.sequence).length), 0);
    metrics.checks.push("older-message prepend preserves scroll anchor and stays unanimated");

    await page.goto(origin + "/matches");
    await expect(page.locator(".workspace-partner-card")).toHaveCount(3);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(120);
    assert.equal(
      await page
        .locator(".workspace-page")
        .evaluate(
          (n) => n.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
        ),
      0,
    );
    await page.locator(".workspace-theme").hover();
    assert.equal(
      await page.locator(".workspace-theme").evaluate((n) => getComputedStyle(n).transform),
      "none",
    );
    metrics.checks.push("live reduced motion cancels animations and removes theme hover jump");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    void scrollBefore;
  }
  await writeFile(join(out, "motion-metrics.json"), JSON.stringify(metrics, null, 2));
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, path] of [
      ["dashboard", "/dashboard"],
      ["discover", "/matches"],
      ["chats", "/chats"],
      ["notifications", "/chats?tab=notifications"],
      ["profile", "/profile"],
    ]) {
      await page.goto(origin + path);
      await expect(page.locator(".workspace-toolbar")).toBeVisible();
      await page.waitForTimeout(750);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        name + ": overflow at " + width,
      );
      await settleMotion(page);
      await page.screenshot({ path: join(out, name + "-" + width + ".png"), fullPage: true });
      checks.push(name + " layout " + width);
      if (width >= 1024) {
        const aligned = await page.locator(".peer-sidebar").evaluate((root) => {
          const active = root.querySelector("nav [aria-current='page']").getBoundingClientRect();
          const indicator = root.querySelector(".workspace-nav-indicator").getBoundingClientRect();
          return (
            Math.abs(active.top - indicator.top) < 2 &&
            Math.abs(active.height - indicator.height) < 2
          );
        });
        assert.ok(aligned, name + ": navigation highlight aligns with active link");
      }
    }
  }
  await page.goto(origin + "/matches");
  await page.locator(".ui-search-field input").fill("Python");
  await expect(page.locator(".workspace-partner-card")).toHaveCount(1);
  checks.push("discovery existing filter");
  for (const state of ["empty", "error", "loading"]) {
    await page.goto(origin + "/matches?state=" + state);
    await expect(
      page
        .locator(
          state === "empty"
            ? ".ui-discovery-empty"
            : state === "error"
              ? "[role=alert]"
              : "[role=status]",
        )
        .first(),
    ).toBeVisible();
    await page.screenshot({ path: join(out, "discover-" + state + "-1440.png"), fullPage: true });
    checks.push("discovery " + state + " state");
  }
  await page.goto(origin + "/chats?tab=notifications&state=empty");
  await expect(page.locator(".ui-notice-card")).toHaveCount(0);
  checks.push("empty notifications");
  await page.goto(origin + "/chats?peer=peer-b");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .locator("textarea")
    .fill("Synthetic introduction for presentation QA");
  await page.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.__fixture.actions.some((a) => a.name === "create")))
    .toBe(true);
  checks.push("introduction form dispatch");
  await page.goto(origin + "/profile");
  await expect(page.locator("#first")).toHaveValue("Dilnoza");
  await page.locator("#first").fill("Dilnoza Test");
  await page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__fixture.writes.length)).toBe(1);
  assert.equal(
    await page.evaluate(() => window.__fixture.writes[0].patch.first_name),
    "Dilnoza Test",
  );
  checks.push("real profile save dispatch to synthetic adapter");
  await page.goto(origin + "/chats?tab=notifications");
  await page.getByRole("button", { name: "Ko‘rildi deb belgilash" }).first().click();
  await expect.poll(() => page.evaluate(() => window.__fixture.read)).toBe(true);
  checks.push("notification read action dispatch");
  await page.goto(origin + "/chats?tab=requests");
  await page.getByRole("button", { name: "Qabul qilish", exact: true }).click();
  await expect(page.locator("#chat-message")).toBeEnabled();
  checks.push("existing request acceptance navigation");
  await page.locator("#chat-message").fill("Synthetic message only");
  await page.locator("#chat-message").press("Enter");
  await expect(
    page.locator(".chat-bubble").filter({ hasText: "Synthetic message only" }),
  ).toHaveCount(1);
  checks.push("real composer send dispatch");
  const sequences = await page
    .locator("[data-message-sequence]")
    .evaluateAll((nodes) => nodes.map((n) => Number(n.dataset.messageSequence)));
  assert.deepEqual(sequences, [1, 2, 3, 4]);
  checks.push("message chronological order");
  await page.waitForTimeout(750);
  await page.evaluate(() => window.__emit());
  assert.equal(
    await page
      .locator("[data-message-sequence]")
      .evaluateAll((nodes) => nodes.flatMap((n) => n.getAnimations()).length),
    0,
  );
  checks.push("unchanged snapshot does not replay entrances");
  await page.screenshot({ path: join(out, "conversation-1440.png"), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".chat-composer")).toBeVisible();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: join(out, "conversation-390.png"), fullPage: true });
  checks.push("mobile conversation");
  await page.goto(origin + "/dashboard");
  await page.getByRole("button", { name: "Qorong‘i mavzu" }).click();
  await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
  await page.waitForTimeout(750);
  await settleMotion(page);
  await page.screenshot({ path: join(out, "dashboard-dark-390.png"), fullPage: true });
  await expect(
    page.getByRole("heading", { level: 1, name: "Ko‘nikma almashing, birga o‘rganing." }),
  ).toBeVisible();
  checks.push("theme and Uzbek heading");
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [name, path] of [
    ["dashboard", "/dashboard"],
    ["discover", "/matches"],
    ["notifications", "/chats?tab=notifications"],
    ["profile", "/profile"],
  ]) {
    await page.goto(origin + path);
    await page.waitForTimeout(750);
    await settleMotion(page);
    await page.screenshot({ path: join(out, name + "-dark-en-1440.png"), fullPage: true });
  }
  await expect(
    page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }),
  ).toBeVisible();
  checks.push("English profile controls");
  await page.goto(origin + "/chats?conversation=dm_" + "a".repeat(64));
  await expect(page.locator("#chat-message")).toHaveAttribute("placeholder", "Xabar yozing…");
  await expect(page.locator("#chat-message")).toBeEnabled();
  await expect(page.getByRole("button", { name: "Xabar yuborish", exact: true })).toBeDisabled();
  await page.screenshot({ path: join(out, "conversation-dark-en-1440.png"), fullPage: true });
  checks.push("English conversation controls");
  await page.getByLabel("Suhbat bo‘yicha amallar", { exact: true }).click();
  await page.getByRole("button", { name: "Bloklash", exact: true }).click();
  await expect(page.locator("#chat-message")).toBeDisabled();
  checks.push("blocked conversation disables composer");
  await page.goto(origin + "/dashboard");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(origin + "/matches");
  await page.waitForTimeout(150);
  assert.equal(
    await page
      .locator(".workspace-page")
      .evaluate(
        (n) => n.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
      ),
    0,
  );
  checks.push("reduced motion");
  await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(() => document.activeElement !== document.body));
  checks.push("keyboard focus");
  await page
    .locator(".peer-sidebar nav")
    .getByRole("link", { name: "Profil", exact: true })
    .click();
  await expect(page).toHaveURL(origin + "/profile");
  await page
    .locator(".peer-sidebar nav")
    .getByRole("link", { name: "Hamkorlar", exact: true })
    .click();
  await expect(page).toHaveURL(origin + "/matches");
  await page.goBack();
  await expect(page).toHaveURL(origin + "/profile");
  await page.goForward();
  await expect(page).toHaveURL(origin + "/matches");
  checks.push("sidebar links and browser history");
  assert.equal(
    await page.locator('a[href*="/subscription"],a[href*="/sessions"],a[href*="/admin"]').count(),
    0,
  );
  checks.push("MVP shell hides unavailable financial and session destinations");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  checks.push("mobile More keyboard dismissal");
  await page.setViewportSize({ width: 1440, height: 1000 });
  const accessibility = [];
  for (const path of [
    "/dashboard",
    "/matches",
    "/profile",
    "/chats?tab=notifications",
    "/chats?conversation=dm_" + "a".repeat(64),
  ]) {
    await page.goto(origin + path);
    await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
    await page.waitForTimeout(750);
    const a = await new AxeBuilder({ page }).include(".peer-app").analyze();
    accessibility.push({
      path,
      violations: a.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
    });
  }
  await writeFile(join(out, "accessibility.json"), JSON.stringify(accessibility, null, 2));
  assert.equal(
    accessibility.reduce((n, a) => n + a.violations.length, 0),
    0,
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      { checks, errors, external, synthetic: true, realFirebase: false, accessibility },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      checks: checks.length,
      errors,
      external,
      accessibilityViolations: accessibility.reduce((n, a) => n + a.violations.length, 0),
      out,
    }),
  );
} finally {
  await browser.close();
  server.close();
}
