// Test-only verification of real frontend components; never starts Firebase or a backend.
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { resolve, join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const root = process.cwd(), out = resolve("docs/evidence/dynamic-motion/ffmpeg-followup");
const { root: sandbox } = JSON.parse(await readFile(join(out, "sandbox.json"), "utf8"));
const fixture = join(sandbox, "fixture");
await mkdir(fixture, { recursive: true });
const mock = join(fixture, "inert-services.ts");
await writeFile(mock, `export const emulatorSettings=undefined;
const deny=async()=>{throw Error('Authentication operations are excluded from this fixture')};
export const useAuth=()=>({user:null,onboardingStatus:null,profileIssue:false,loading:false,signInWithGoogle:deny,signInWithEmail:deny,signUpWithEmail:deny});`);
const source = (p) => JSON.stringify(join(root, "src", p).replaceAll("\\", "/"));
const built = await build({
  stdin: { contents: `import React from 'react';import {createRoot} from 'react-dom/client';
import {createRootRoute,createRoute,createRouter,RouterProvider,Outlet} from '@tanstack/react-router';
import {LanguageProvider} from ${source("lib/i18n/index")};
import {Route as home} from ${source("routes/index")};import {Route as login} from ${source("routes/login")};import {Route as signup} from ${source("routes/signup")};
const layout=createRootRoute({component:()=> <LanguageProvider><Outlet/></LanguageProvider>});
const routes=[[home,'/'],[login,'/login'],[signup,'/signup']].map(([r,path])=>r.update({getParentRoute:()=>layout,id:path,path}));
createRoot(document.getElementById('root')).render(<RouterProvider router={createRouter({routeTree:layout.addChildren(routes)})}/>);`, loader: "tsx", resolveDir: root },
  outfile: join(fixture, "app.js"), bundle: true, format: "esm", jsx: "automatic", metafile: true,
  alias: { "@/lib/auth": mock, "@/lib/firebase": mock, "@": join(root, "src") },
  define: { "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.SSR": "false", "process.env.NODE_ENV": '"production"' },
});
const inputs = Object.keys(built.metafile.inputs);
assert.ok(!inputs.some(p=>/node_modules[\\/](?:@firebase|firebase)[\\/]|src[\\/]lib[\\/](?:auth|firebase)\.tsx?$/.test(p)));
await writeFile(join(out, "fixture-inputs.json"), JSON.stringify({synthetic:true,realFirebase:false,inputs},null,2));
const css = await compile(await readFile(join(root, "src/styles.css"), "utf8"), {base:join(root,"src"),from:join(root,"src/styles.css"),onDependency:()=>{}});
await writeFile(join(fixture,"base.css"),css.build(new Scanner({sources:[{base:join(root,"src"),pattern:"**/*",negated:false}]}).scan()));
const html='<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/base.css"><link rel="stylesheet" href="/app.css"></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>';
function server() { return createServer(async(req,res)=>{
  try {
    const p=new URL(req.url,"http://127.0.0.1").pathname;
    if(["/","/login","/signup"].includes(p)){res.setHeader("Content-Type","text/html");res.end(html);return;}
    let file;
    if(["/app.js","/app.css","/base.css"].includes(p))file=join(fixture,p.slice(1));
    else if(p.startsWith("/landing/")){file=resolve(root,"public","."+decodeURIComponent(p));if(!file.startsWith(resolve(root,"public","landing")+sep))throw Error('Invalid asset');}
    else {res.writeHead(404).end();return;}
    res.setHeader("Content-Type",p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'image/webp');res.end(await readFile(file));
  } catch {res.writeHead(404).end();}
}); }
const servers=[server(),server()];
const guard=join(out,"guard.mjs"), attempts=join(out,"ffmpeg-attempts.jsonl");
await writeFile(attempts,"");
await writeFile(guard, `import child from 'node:child_process';import {syncBuiltinESMExports} from 'node:module';import {appendFileSync} from 'node:fs';
for(const method of ['spawn','spawnSync','execFile','execFileSync']){const original=child[method];child[method]=function(command,...args){if(/(^|[\\\\/])ffmpeg[^\\\\/]*$/i.test(String(command))){appendFileSync(${JSON.stringify(attempts)},JSON.stringify({method,command})+'\\n');throw Error('FFmpeg invocation prohibited by test guard');}return original.call(this,command,...args);};}syncBuiltinESMExports();`);
// Adapt only demoBrowser for this UI-only run; do not impersonate a real emulator identity.
const adapter=join(fixture,"browser-adapter.mjs");
await writeFile(adapter, `import {createRequire} from 'node:module';const {chromium}=createRequire(${JSON.stringify(join(root,'package.json'))})('@playwright/test');
export async function demoBrowser(){const browser=await chromium.launch({headless:true});const original=browser.newContext.bind(browser);browser.newContext=async options=>{if(options?.recordVideo)throw Error('Unexpected video recording');return original(options);};return{browser};}`);
const loader=join(fixture,"recorder-adapter.mjs");
await writeFile(loader, `import {registerHooks} from 'node:module';registerHooks({resolve(specifier,context,next){if(specifier==='../scripts/demo-tools.mjs'&&context.parentURL?.endsWith('/e2e/ui-motion-recording.mjs'))return{url:${JSON.stringify(pathToFileURL(adapter).href)},shortCircuit:true};return next(specifier,context);}});`);
const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>['path','systemroot','comspec','pathext','temp','tmp','userprofile','localappdata','appdata'].includes(key.toLowerCase())));
Object.assign(env,{CI:'1',NODE_OPTIONS:'--import='+pathToFileURL(guard).href,PEERSWAP_WORKERS_CERTIFICATION:'local'});
async function run(name,args,cwd){return new Promise(resolveRun=>{
  const child=spawn(process.execPath,args,{cwd,env,windowsHide:true});let log='';
  child.stdout.on('data',b=>{log+=b;process.stdout.write(b)});child.stderr.on('data',b=>{log+=b;process.stderr.write(b)});
  child.on('close',async code=>{await writeFile(join(out,name+'.log'),log);resolveRun({name,exitCode:code});});
});}
const results=[];
try {
  await new Promise((ok,fail)=>servers[0].once('error',fail).listen(8787,'127.0.0.1',ok));
  await new Promise((ok,fail)=>servers[1].once('error',fail).listen(3000,'127.0.0.1',ok));
  if (process.argv.includes('--recorder-only')) results.push({name:'natural-motion',exitCode:0,previousResult:'natural-results.json'});
  else results.push(await run('natural-motion',[join(root,'node_modules/playwright/cli.js'),'test','--config',join(sandbox,'e2e/run.config.ts')],sandbox));
  results.push(await run('ui-motion-screenshots',['--import',pathToFileURL(loader).href,join(root,'e2e/ui-motion-recording.mjs')],root));
  await cp(join(sandbox,'e2e/artifacts/natural-motion'),join(out,'natural-screenshots'),{recursive:true});
  const ffmpegAttempts=(await readFile(attempts,'utf8')).trim();
  await writeFile(join(out,'run-results.json'),JSON.stringify({results,ffmpegAttempts:ffmpegAttempts?ffmpegAttempts.split('\n'):[],synthetic:true,realFirebase:false},null,2));
  assert.ok(!ffmpegAttempts,'FFmpeg must never be invoked');
  if(results.some(r=>r.exitCode!==0))process.exitCode=1;
} finally {await Promise.all(servers.map(s=>new Promise(ok=>s.close(ok))));}
