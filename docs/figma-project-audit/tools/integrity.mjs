import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const repo=path.resolve(import.meta.dirname,'../../..'),out=path.resolve(import.meta.dirname,'../evidence');
await fs.mkdir(out,{recursive:true});
const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8',maxBuffer:100*1024*1024,stdio:['ignore','pipe','pipe']});
const hash=b=>createHash('sha256').update(b).digest('hex');
const allowed=p=>p.startsWith('docs/figma-project-audit/')||p==='figma-project-audit.zip';
const paths=[...new Set(git('ls-files','--cached','--others','--exclude-standard','-z').split('\0').filter(p=>p&&!allowed(p)))].sort();
const files=[];
for(const p of paths){try{const data=await fs.readFile(path.join(repo,p));files.push({path:p,hash:hash(data)});}catch(e){if(e.code==='ENOENT')files.push({path:p,missing:true});else throw e;}}
const current={branch:git('branch','--show-current').trim(),head:git('rev-parse','HEAD').trim(),trackedDiffHash:hash(git('diff','--binary')),stagedDiffHash:hash(git('diff','--cached','--binary')),status:git('status','--porcelain=v1','--untracked-files=all').split('\n').filter(s=>s&&!allowed(s.slice(3))).join('\n'),files};
const baselinePath=path.join(out,'repository-before.json');
if(process.argv.includes('--baseline')){try{await fs.writeFile(baselinePath,JSON.stringify(current,null,2),{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;else throw Error('Baseline already exists; refusing overwrite.');}console.log(JSON.stringify({baseline:true,files:files.length,branch:current.branch,head:current.head}));}
else{const before=JSON.parse(await fs.readFile(baselinePath,'utf8'));const differences=[];for(const key of ['branch','head','trackedDiffHash','stagedDiffHash','status','files'])if(JSON.stringify(before[key])!==JSON.stringify(current[key]))differences.push(key);const result={checkedAt:new Date().toISOString(),pass:!differences.length,differences,files:files.length,branch:current.branch,head:current.head,trackedDiffHash:current.trackedDiffHash,stagedDiffHash:current.stagedDiffHash,authorizedChanges:['docs/figma-project-audit/**','figma-project-audit.zip'],scope:'All existing Git tracked and nonignored untracked files, including previous reports. Missing tracked files retained as missing. Ignored caches and dependency directories are outside scope.'};await fs.writeFile(path.join(out,'repository-integrity.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));process.exitCode=result.pass?0:1;}

