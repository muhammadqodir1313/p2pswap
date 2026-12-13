// Decode the user's reference using Chromium's media stack; never invoke FFmpeg.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
const bytes=await readFile('D:/for_work/taqdimotlar/SaveVid_Net_AQO6seuMhOg1fQ7GaR_3OGnzGj6gbMgDcRv_cDpXUX_RIu18RDz.mp4');
const server=createServer((req,res)=>{
  if(req.url==='/reference.mp4'){res.setHeader('Content-Type','video/mp4');res.end(bytes);return;}
  res.setHeader('Content-Type','text/html');res.end('<video src="/reference.mp4" muted preload="auto"></video>');
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({serviceWorkers:'block'});
 await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const page=await context.newPage();await page.goto(origin);
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
 const metadata=await page.evaluate(()=>{const v=document.querySelector('video');return{duration:v.duration,width:v.videoWidth,height:v.videoHeight}});
 const times=[0,.35,.7,1.1,1.6,2.2,3,4,5,6,8].filter(t=>t<metadata.duration);
 for(const t of times){
  const data=await page.evaluate(async time=>{const v=document.querySelector('video');if(Math.abs(v.currentTime-time)>.001){await new Promise(ok=>{v.addEventListener('seeked',ok,{once:true});v.currentTime=time;});}const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);return c.toDataURL('image/png').split(',')[1]},t);
  await writeFile('docs/evidence/phase3-dashboard/reference-'+t+'.png',Buffer.from(data,'base64'));
 }
 await writeFile('docs/evidence/phase3-dashboard/reference.json',JSON.stringify({...metadata,times,nativeBrowserDecoding:true,ffmpeg:false},null,2));console.log(JSON.stringify(metadata));
}finally{await browser.close();server.close();}
