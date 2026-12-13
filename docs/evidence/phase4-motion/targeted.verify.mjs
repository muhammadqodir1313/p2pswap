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

const stage = "targeted";

const mirror = resolve("docs/evidence/phase4-motion/runtime");
const fixture = join(mirror, stage),
  out = resolve("docs/evidence/phase4-motion", stage);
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
export const createChatRequest=action('create'),acceptChatRequest=action('accept',()=>{state.request={...state.request,status:'accepted',conversationId};return{conversationId}}),rejectChatRequest=action('reject',()=>{state.request={...state.request,status:'rejected'}}),cancelChatRequest=action('cancel'),blockChatUser=action('block',()=>{state.blocked=true}),unblockChatUser=action('unblock',()=>{state.blocked=false}),acknowledgeChatNotification=action('acknowledge',()=>{if(state.failAck)throw Object.assign(Error('Fixture denied'),{code:'permission-denied'});state.read=true}),reportChatRequest=action('report'),markConversationRead=action('read'),initializeConversationReads=async()=>({ready:true});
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
import {MotionNumber} from ${source("components/workspace/MotionNumber")};import {CalendarMockPage} from ${source("components/calendar-v2/CalendarMockPage")};import {Toaster} from ${source("components/ui/sonner")};import {AppShell} from ${source("components/AppHeader")};
const cache=new QueryClient({defaultOptions:{queries:{retry:false}}});window.__cache=cache;
const layout=createRootRoute({component:()=> <QueryClientProvider client={cache}><LanguageProvider><Outlet/><Toaster position="top-center"/></LanguageProvider></QueryClientProvider>});
function CounterProbe(){const[value,set]=React.useState(100);window.__counterSet=set;return <div className='peer-app' data-workspace data-peer-theme='app-light'><MotionNumber value={value}/></div>};const routes=[createRoute({getParentRoute:()=>layout,path:'/counter-probe',component:CounterProbe}),createRoute({getParentRoute:()=>layout,path:'/dashboard',component:PersonalDashboard}),createRoute({getParentRoute:()=>layout,path:'/matches',component:PartnerDiscovery}),chats.update({getParentRoute:()=>layout,id:'/chats',path:'/chats'}),profile.update({getParentRoute:()=>layout,id:'/profile',path:'/profile'}),createRoute({getParentRoute:()=>layout,path:'/calendar',component:CalendarMockPage}),...['/partner','/'].map(path=>createRoute({getParentRoute:()=>layout,path,component:()=> <AppShell><h1>Synthetic destination</h1></AppShell>}))];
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
 const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'});
 await context.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();external.push(r.request().url());return r.abort()});
 await context.routeWebSocket('**/*',w=>{external.push(w.url());w.close()});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.__effects=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){const a=original.call(this,frames,options);window.__effects.push({classes:this.getAttribute('class'),stage:this.dataset.dashboardEnter,frames,options,time:performance.now()});return a}});
 const evidence=process.argv.includes('--focused')?JSON.parse(await readFile(join(out,'matrix-progress.json'),'utf8')).evidence:[];
 const shot=async name=>{await page.screenshot({path:join(out,name+'.png')});evidence.push({name,time:new Date().toISOString(),...await page.evaluate(()=>({width:innerWidth,y:scrollY,now:performance.now(),theme:document.querySelector('.peer-app:not([data-motion-snapshot])')?.dataset.peerTheme}))});};
 const sequence=async prefix=>{const start=Date.now();for(const t of [0,150,300,500,800]){const remaining=t-(Date.now()-start);if(remaining>0)await page.waitForTimeout(remaining);const began=Date.now()-start;await shot(prefix+'-'+t);Object.assign(evidence.at(-1),{requestedMs:t,captureStartedAfterMs:began,captureCompletedAfterMs:Date.now()-start});}};
 // The isolated probe exercises the actual component without fabricating product metrics.
 await page.goto(origin+'/counter-probe');await expect(page.locator('[data-counter-final]')).toHaveText('100');
 await page.waitForTimeout(150);const current=Number(await page.locator('[data-counter-value]').textContent());assert.ok(current>0 && current<100);
 await page.evaluate(()=>window.__counterSet(10));await expect(page.locator('[data-counter-final]')).toHaveText('10');
 assert.ok(Number(await page.locator('[data-counter-value]').textContent())>0,'counter restarted at zero');
 await expect(page.locator('[data-counter-value]')).toHaveText('10');
 await page.evaluate(()=>window.__counterSet(500));await page.waitForTimeout(50);await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('[data-counter-value]')).toHaveText('500');
 await page.evaluate(()=>window.__counterSet(null));await expect(page.locator('[data-counter-value]')).toHaveText('—');
 await page.evaluate(()=>window.__counterSet(7));await expect(page.locator('[data-counter-value]')).toHaveText('7');
 await page.emulateMedia({reducedMotion:'no-preference'});evidence.push({counter:{intermediate:current,retargetFinal:10,reducedFinal:500,unavailable:'—',loaded:7}});
 checks.push('counter initial/final/retarget/loading/reduced values and accessible final');
 const views=[['dashboard','/dashboard'],['discover','/matches'],['chats','/chats'],['notifications','/chats?tab=notifications'],['profile','/profile']];
 if(!process.argv.includes('--focused'))for(const width of [390,768,1024,1440]){
  await page.setViewportSize({width,height:1100});
  for(const dark of [false,true])for(const [name,path]of views){
   await page.goto(origin+path);await expect(page.locator('.workspace-theme')).toBeVisible();
   if((await page.locator('.workspace-theme').getAttribute('aria-pressed'))!==String(dark))await page.locator('.workspace-theme').click();
   await page.locator('.workspace-language select').selectOption(dark?'en':'uz');await page.waitForTimeout(1000);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+width);
   await shot(name+'-'+width+'-'+(dark?'dark-en':'light-uz'));
  }
 }
 await writeFile(join(out,'matrix-progress.json'),JSON.stringify({evidence},null,2));checks.push('five views at four widths in light/Uzbek and dark/English');
 await context.tracing.start({screenshots:true,snapshots:true});
 await page.goto(origin+'/dashboard');await expect(page.locator('.dashboard-name')).toBeVisible();await sequence('dashboard-interior');await page.waitForTimeout(1200);
 const heading=await page.locator('.workspace-welcome h1').innerText();assert.ok(heading.includes('Dilnoza'));
 const all=await page.evaluate(()=>window.__effects);assert.ok(all.some(e=>e.stage==='name' && e.frames[0].clipPath));
 assert.ok(all.some(e=>String(e.classes).includes('workspace-skill') && e.options.duration===280));
 const oldEffects=await page.evaluate(()=>window.__effects.length);await page.evaluate(()=>window.__emit());await page.waitForTimeout(60);assert.equal(await page.evaluate(()=>window.__effects.length),oldEffects);
 evidence.push({dashboardEffects:all.filter(e=>e.stage||e.options.duration===280||e.options.duration===1050).slice(-16)});
 await page.goto(origin+'/matches');await page.waitForTimeout(700);
 const field=page.locator('.ui-search-field input');await field.focus();await page.waitForTimeout(200);await shot('discover-focus');
 const initialCard=await page.locator('.workspace-partner-card').first().evaluate(n=>{window.__retained=n;return n.querySelector('h2').textContent});
 for(const value of ['R','Re','React','Re','']){await field.fill(value);await page.waitForTimeout(45)}
 await expect(page.locator('.workspace-partner-card')).toHaveCount(3);assert.equal(await page.evaluate(()=>window.__retained===document.querySelector('.workspace-partner-card')),true);
 await field.fill('no synthetic match');await expect(page.locator('.ui-discovery-empty')).toBeVisible();await page.waitForTimeout(550);await shot('discover-empty-trace');
 await page.locator('.workspace-filter-clear').click();await expect(page.locator('.workspace-partner-card')).toHaveCount(3);await page.waitForTimeout(650);
 await page.locator('.workspace-partner-card').first().hover();await page.waitForTimeout(250);
 const avatar=await page.locator('.ui-partner-top > div').first().evaluate(n=>getComputedStyle(n).scale);assert.equal(avatar,'1.05');await shot('partner-hover');
 checks.push('rapid filters, stable retained identity, focused search, empty SVG, avatar hover');
 await page.goto(origin+'/chats?tab=notifications');await page.waitForTimeout(700);
 const notice=page.locator('.workspace-notifications > article').first();await expect(notice.locator('.ui-notice-state')).toHaveAttribute('aria-live','polite');
 await page.evaluate(()=>window.__fixture.failAck=true);await notice.locator(':scope > div.mt-2 button').last().click();
 await expect(notice).toHaveAttribute('data-unread','true');await expect(page.locator('[role=alert]').last()).toBeVisible();await shot('notification-failed-update');
 await page.evaluate(()=>window.__fixture.failAck=false);await notice.locator(':scope > div.mt-2 button').last().click();
 await expect(notice).not.toHaveAttribute('data-unread');
 await sequence('notification-state');
 checks.push('notification failure retains unread, successful data update changes styling');
 const conversation='dm_'+'a'.repeat(64);await page.goto(origin+'/chats?conversation='+conversation);await expect(page.locator('.chat-bubble')).toHaveCount(3);await page.waitForTimeout(800);
 const before=await page.locator('.chat-bubble').allTextContents();
 await page.evaluate(()=>{window.__fixture.messages=[...window.__fixture.messages,{id:'phase4-message',sequence:4,senderId:'peer-a',text:'Phase 4 synthetic message',createdAt:{toMillis:()=>Date.now(),toDate:()=>new Date()}}];window.__emit()});
 await expect(page.locator('[data-message-sequence="4"]')).toHaveCount(1);
 await sequence('message-arrival');
 assert.equal(await page.locator('.chat-bubble').count(),4);assert.deepEqual((await page.locator('.chat-bubble').allTextContents()).slice(0,3),before);
 assert.equal(await page.locator('[data-message-sequence="1"]').evaluate(n=>n.getAnimations().length),0);
 const profileButton=page.locator('.chat-thread-header > button[aria-haspopup=dialog]');await profileButton.click();await expect(page.locator('[role=dialog]')).toBeVisible();
 await page.waitForTimeout(350);await shot('peer-profile-dialog');await page.keyboard.press('Escape');await expect(page.locator('[role=dialog]')).toHaveCount(0);assert.ok(await profileButton.evaluate(n=>n===document.activeElement));
 await page.locator('#chat-message').focus();await page.locator('#chat-message').fill('Synthetic draft retained');await page.waitForTimeout(220);await shot('composer-focus');
 checks.push('message arrival without duplicates/history replay; existing profile dialog/focus; composer');
 for(const dark of [false,true]){
  await page.goto(origin+'/dashboard');if((await page.locator('.workspace-theme').getAttribute('aria-pressed'))!==String(dark))await page.locator('.workspace-theme').click();
  await page.locator('a[href="/calendar"]').first().click();await expect(page.locator('.cv-grid')).toBeVisible();await page.reload();await expect(page.locator('.peer-app:not([data-motion-snapshot])')).toHaveAttribute('data-peer-theme',dark?'app-dark':'app-light');
 }
 for(const dark of [false,true]){await page.goto(origin+'/profile');if((await page.locator('.workspace-theme').getAttribute('aria-pressed'))!==String(dark))await page.locator('.workspace-theme').click();await page.locator('.workspace-language select').selectOption('uz');await expect(page.locator('#first')).toHaveValue('Dilnoza');await page.getByRole('button',{name:'O‘zgarishlarni saqlash',exact:true}).click();await expect(page.locator('[data-sonner-toast]').last()).toBeVisible();await page.waitForTimeout(300);const colors=await page.locator('[data-sonner-toast]').last().evaluate(n=>({background:getComputedStyle(n).backgroundColor,color:getComputedStyle(n).color}));evidence.push({toastColors:colors,dark});await shot('profile-save-toast-'+(dark?'dark':'light'));}
 await page.goto(origin+'/profile');await page.waitForTimeout(1000);const a=await new AxeBuilder({page}).analyze();assert.deepEqual(a.violations,[]);
 await page.goto(origin+'/dashboard');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(50);await expect(page.locator('[data-counter-value]').first()).toHaveText('1');await shot('reduced-dashboard');
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const path of ['/matches','/dashboard','/chats','/profile']){await page.goto(origin+path);await page.waitForTimeout(50)}await page.waitForTimeout(1000);assert.equal(await page.locator('[data-motion-snapshot]').count(),0);
 await context.tracing.stop({path:join(out,'trace.zip')});
 await page.addInitScript(()=>{Element.prototype.animate=()=>{throw Error('Fixture API failure')}});await page.goto(origin+'/dashboard');await page.waitForTimeout(1000);await expect(page.locator('[data-counter-value]').first()).toHaveText('1');assert.equal(await page.locator('.dashboard-name').evaluate(n=>getComputedStyle(n).opacity),'1');
 checks.push('Calendar theme persistence; reduction; rapid routes; failed animation API; profile axe');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await writeFile(join(out,'results.json'),JSON.stringify({synthetic:true,productionFirebase:false,checks,evidence,errors,external},null,2));console.log(JSON.stringify({checks:checks.length,screenshots:evidence.filter(e=>e.name).length,errors,external}));
}finally{await browser.close();server.close();}
