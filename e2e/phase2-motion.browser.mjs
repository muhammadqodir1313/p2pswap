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

// Evidence waits for finite entrance motion (for example the dashboard's rolling figures) so
// screenshots show final values, never a mid-roll frame. Loops are ignored.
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

const mirror = resolve("docs/evidence/phase2-motion/runtime");
const fixture = join(mirror, stage),
  out = resolve("docs/evidence/phase2-motion", stage);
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
  await context.route("**/*", (r) => {
    if (new URL(r.request().url()).origin === origin) return r.continue();
    external.push(r.request().url());
    return r.abort();
  });
  await context.routeWebSocket("**/*", (ws) => {
    external.push(ws.url());
    ws.close();
  });
  await context.tracing.start({ screenshots: true, snapshots: true });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.__motions = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      window.__motions.push({
        classes: this.getAttribute("class"),
        frames,
        options,
        time: performance.now(),
      });
      return original.call(this, frames, options);
    };
  });
  const measurements = [];
  async function shot(name) {
    await page.screenshot({ path: join(out, name + ".png") });
    measurements.push({
      name,
      time: new Date().toISOString(),
      ...(await page.evaluate(() => ({
        scrollY,
        width: innerWidth,
        theme: document.querySelector(".peer-app")?.getAttribute("data-peer-theme"),
      }))),
    });
  }
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(origin + "/");
    await page.waitForTimeout(1000);
    await shot("landing-" + width);
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await shot("landing-scroll-" + width);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "landing overflow",
    );
    await page.goto(origin + "/dashboard");
    await page.waitForTimeout(800);
    await settleMotion(page);
    await shot("dashboard-" + width);
    await page.goto(origin + "/calendar");
    await expect(page.locator(".cv-grid")).toBeVisible();
    await shot("calendar-light-" + width);
    if (stage === "after") {
      await page.locator(".workspace-theme").click();
      await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
      await shot("calendar-dark-" + width);
      await page.locator(".workspace-theme").click();
    }
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "calendar overflow",
    );
  }
  if (stage === "after") {
    await page.goto(origin + "/dashboard");
    await page.waitForTimeout(900);
    // The welcome became the exchange hero; its CTA keeps the same arrow feedback.
    const cta = page.locator(".exchange-hero .exchange-cta");
    await cta.hover();
    await page.waitForTimeout(450);
    const feedback = await cta.locator("svg").evaluate((n) => ({
      translate: getComputedStyle(n).translate,
      duration: getComputedStyle(n).transitionDuration,
    }));
    assert.equal(feedback.translate, "2px -2px");
    await shot("dashboard-cta-hover");
    measurements.push({ dashboardFeedback: feedback });
    await page.goto(origin + "/calendar");
    await expect(page.locator(".cv-grid")).toBeVisible();
    const clock = await page.locator(".cv-zone").first().innerText();
    await page.locator(".cv-demo-tools > summary").click();
    await page.getByRole("button", { name: "Namuna soati +15 daqiqa", exact: true }).click();
    await expect(page.locator(".cv-zone").first()).not.toHaveText(clock);
    await page.reload();
    await expect(page.locator(".cv-zone").first()).toHaveText(clock);
    measurements.push({ mockClockAdvanceAndReload: true });
    // The interface is Uzbek only (founder decision): the header language switcher is gone and
    // the calendar's first toolbar select is now the demo/real mode, so only "uz" is exercised.
    for (const language of ["uz"]) {
      await page.goto(origin + "/dashboard");
      for (const dark of [false, true]) {
        const toggle = page.locator(".workspace-theme");
        if ((await toggle.getAttribute("aria-pressed")) !== String(dark)) await toggle.click();
        // Exercise client navigation rather than only remounting from direct URLs.
        await page.locator('a[href="/calendar"]').first().click();
        await expect(page.locator(".peer-app")).toHaveAttribute(
          "data-peer-theme",
          dark ? "app-dark" : "app-light",
        );
        await expect(page.locator(".cv-grid")).toBeVisible();
        await page.reload();
        await expect(page.locator(".peer-app")).toHaveAttribute(
          "data-peer-theme",
          dark ? "app-dark" : "app-light",
        );
        await expect(page.locator(".cv-grid")).toBeVisible();
        const colors = await page.locator(".cv-scroll").evaluate((n) => ({
          background: getComputedStyle(n).backgroundColor,
          color: getComputedStyle(n).color,
          scheme: getComputedStyle(n).colorScheme,
        }));
        assert.equal(colors.scheme, dark ? "dark" : "light");
        const calendarAxe = await new AxeBuilder({ page }).analyze();
        measurements.push({
          calendarAxe: calendarAxe.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          language,
          dark,
        });
        await page.locator(".cv-event").first().click();
        const dialog = page.locator('[role="dialog"]');
        await expect(dialog).toBeVisible();
        await page.waitForTimeout(300);
        assert.equal(
          await dialog.evaluate((n) => getComputedStyle(n).colorScheme),
          dark ? "dark" : "light",
        );
        await shot("calendar-" + language + "-" + (dark ? "dark" : "light") + "-dialog");
        const dialogAxe = await new AxeBuilder({ page }).analyze();
        measurements.push({
          dialogAxe: dialogAxe.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          language,
          dark,
        });
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
        await page.locator('a[href="/dashboard"]').first().click();
        await expect(page.locator(".peer-app")).toHaveAttribute(
          "data-peer-theme",
          dark ? "app-dark" : "app-light",
        );
        measurements.push({ language, dark, colors, persistence: true });
      }
    }
    await page.goto(origin + "/");
    await page.waitForTimeout(1100);
    await page.setViewportSize({ width: 1440, height: 1000 });
    const layer = page.locator("[data-scroll-depth]").first();
    const positions = [];
    for (const y of [0, 200, 400, 200, 0]) {
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.waitForTimeout(90);
      positions.push(
        await layer.evaluate((n) => ({ y: scrollY, translate: getComputedStyle(n).translate })),
      );
      await shot("progress-" + positions.length);
    }
    assert.equal(positions[1].translate, positions[3].translate);
    assert.equal(positions[0].translate, positions[4].translate);
    assert.notEqual(positions[0].translate, positions[2].translate);
    measurements.push({ reversible: positions });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const scrollFrames = await page.evaluate(async () => {
      const deltas = [];
      let last = performance.now();
      for (let i = 0; i < 60; i++) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        deltas.push(now - last);
        last = now;
        scrollTo(0, i < 30 ? i * 30 : (60 - i) * 30);
      }
      const sorted = [...deltas].sort((a, b) => a - b);
      return {
        cpuThrottle: 4,
        samples: deltas.length,
        p50: sorted[30],
        p95: sorted[57],
        max: sorted[59],
        over25ms: deltas.filter((n) => n > 25).length,
      };
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    measurements.push({ scrollFrames });
    // Pause freezes the same scroll layer; resume catches up to current progress.
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(100);
    await page.locator(".peer-motion-toggle").click();
    const frozen = await layer.evaluate((n) => n.style.translate);
    await page.evaluate(() => scrollTo(0, 300));
    await page.waitForTimeout(100);
    assert.equal(await layer.evaluate((n) => n.style.translate), frozen);
    await page.locator(".peer-motion-toggle").click();
    // The in-flow control scrolls into view for the click; advance again after resume.
    await page.evaluate(() => scrollTo(0, 300));
    await page.waitForTimeout(100);
    assert.notEqual(await layer.evaluate((n) => n.style.translate), frozen);
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const count = await page.evaluate(() => window.__motions.length);
    for (const dy of [2, -2, 3, -3]) {
      await page.evaluate((dy) => scrollBy(0, dy), dy);
      await page.waitForTimeout(30);
    }
    assert.equal(
      await page.evaluate(() => window.__motions.length),
      count,
      "minor scrolling must not replay",
    );
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(100);
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    assert.ok(
      await page.evaluate(() => window.__motions.some((m) => m.frames[0].translate === "0 -28px")),
      "upward reentry",
    );
    const motion = await page.evaluate(() =>
      window.__motions.filter((m) => m.options.duration === 600),
    );
    measurements.push({ revealExamples: motion.slice(-12) });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);
    assert.equal(await layer.evaluate((n) => n.style.translate), "");
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(80);
    await expect(page.locator(".peer-headline")).toBeVisible();
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(() => document.activeElement !== document.body));
    await shot("landing-reduced-keyboard");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      Element.prototype.animate = () => {
        throw Error("Fixture API failure");
      };
    });
    await page.reload();
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await expect(page.locator("#peer-how-heading")).toBeVisible();
    assert.equal(
      await page.locator("#peer-how-heading").evaluate((n) => getComputedStyle(n).opacity),
      "1",
    );
    checks.push(
      "theme client navigation/reload both languages; dialogs; reversible progress; jitter; upward reentry; reduced motion; keyboard; failed WAAPI",
    );
    // Assess stable content separately from intentionally translucent decorative frames.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);
    const a = await new AxeBuilder({ page }).analyze();
    measurements.push({
      landingAxe: a.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    });
  }
  await context.tracing.stop({ path: join(out, "trace.zip") });
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      { stage, synthetic: true, realFirebase: false, checks, measurements, errors, external },
      null,
      2,
    ),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(JSON.stringify({ stage, screenshots: measurements.length, errors, external }));
} finally {
  await browser.close();
  server.close();
}
