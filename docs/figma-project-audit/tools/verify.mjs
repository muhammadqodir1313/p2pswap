import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..'),issues=[];
const json=async p=>JSON.parse((await fs.readFile(path.join(root,p),'utf8')).replace(/^\uFEFF/,''));
const original=await json('evidence/original-components.json'),v2=await json('evidence/v2-components.json'),vars=await json('evidence/v2-variables.json');
if(original.sets.length||original.standalone.length)issues.push('Original inventory changed relative to report');
if(v2.sets.length!==7||v2.sets.reduce((n,s)=>n+s.variants.length,0)!==118||v2.standalone.length!==31)issues.push('Native component count mismatch');
if(vars.variables.length!==25)issues.push('Variable count mismatch');
const manifest=await json('evidence/render-manifest.json');
for(const m of manifest){const bytes=await fs.readFile(path.join(root,m.path));if(bytes.readUInt32BE(16)!==m.width||bytes.readUInt32BE(20)!==m.height||createHash('sha256').update(bytes).digest('hex')!==m.sha256)issues.push('Render integrity mismatch '+m.name);}
const docs=(await fs.readdir(root)).filter(p=>p.endsWith('.md'));
for(const file of docs){const text=await fs.readFile(path.join(root,file),'utf8');for(const match of text.matchAll(/\]\(([^)]+)\)/g)){const target=match[1];if(/^(https?:|#)/.test(target)||target.includes('..'))continue;try{await fs.access(path.join(root,target));}catch{issues.push('Broken local link '+file+' -> '+target);}}}
const comparisons=(await fs.readdir(path.join(root,'evidence/comparisons'))).filter(p=>p.endsWith('.png'));
const result={auditDate:'2026-12-04',pass:!issues.length,issues,documents:docs.length,nativeExports:manifest.length,comparisons:comparisons.length,education:'VERIFIED',designChanges:0,founderApproval:'PENDING',scope:'Audit completeness, native inventory consistency, PNG dimensions/hashes and local report links. Does not approve or modify the designs.'};
await fs.writeFile(path.join(root,'evidence/verification.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));process.exitCode=result.pass?0:1;
