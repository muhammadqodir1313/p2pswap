// Offline, deterministic scenario model. No user data, network or package dependencies.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const tracks=[20,20,20,15,15,15];
const curriculum=tracks.flatMap((n,course)=>Array.from({length:n},(_,i)=>({id:i,course,moduleEnd:(i+1)%(n/5)===0,courseEnd:i+1===n})));
const cases=[
 ['casual',12,30],['regular',30,30],['dedicated',60,30],['intensive',150,30],
 ['several attempts',30,45,3],['experienced',60,18],['project maker',60,30,1,1,true],
 ['review only',15,30,1,1,false,'review'],['receipt replay',30,30,1,1,false,'repeat'],
 ['split five checks',30,30,1,5],['historical only',0,30,1,1,false,'history'],
 ['unverified practice',30,30,1,1,false,'unverified'],['short unit',30,15],['long unit',30,60],
 ['intermediate',30,30,1,1,false,'live',1],['advanced',30,30,1,1,false,'live',2],
 ['recognition only',30,10,1,1,false,'recognition']
];
const kinds=['assessment','perfect','practical','mastery','module','course','project','review'];
function credits(policy,ctx){
 const {checks,perfect,diff,transfer,moduleEnd,courseEnd,project}=ctx;
 // For P1 the published single-check gate can complete the lesson immediately.
 const eligible=policy==='P1'||transfer;
 const m=eligible&&moduleEnd, c=eligible&&courseEnd;
 switch(policy){
 case 'P1':return [10*checks,perfect?5*checks:0,0,20+10*diff,+m*50,+c*100,0,0];
 case 'A':return [Math.min(checks,2),0,transfer?1:0,transfer?2:0,+m*3,+c*6,project?6:0,0];
 case 'B':return [0,0,transfer?3:0,transfer?2:0,+m*5,+c*10,project?10:0,0];
 case 'C':return [1,perfect?1:0,transfer?2+diff:0,transfer?2:0,+m*4,+c*8,project?8:0,0];
 }
}
const output=[];
for(const [profile,minutes,unit,attempts=1,checks=1,projects=false,mode='live',diff=0] of cases){
 for(const policy of ['P1','A','B','C']){
  let carry=0, count=0, spend=0, verifiedChecks=0, bank=0, historical=0, pendingProject=false;
  const lifetime=Array(8).fill(0), month=[], daily=[];
  // Model an existing historical course with verified first-attempt evidence and no ledger yet.
  if(mode==='history'){historical=1050;bank=historical;}
  for(let day=1;day<=90;day++){
   carry+=minutes;
   let gain=0, submissions=0;
   if(['review','repeat','unverified'].includes(mode)){spend+=minutes;carry=0;}
   while(['recognition','live'].includes(mode)){
    if(pendingProject){
      if(carry<90)break;
      carry-=90;spend+=90;pendingProject=false;
      let p=policy==='P1'?0:policy==='A'?6:policy==='B'?10:8;
      lifetime[6]+=p;gain+=p;
    }
    if(count>=curriculum.length||carry<unit||submissions+checks*attempts>20)break;
    carry-=unit;spend+=unit;submissions+=checks*attempts;verifiedChecks+=checks;
    const cell=curriculum[count++];
    const vec=credits(policy,{...cell,checks,perfect:attempts===1,diff,transfer:mode==='live',project:false});
    for(let k=0;k<vec.length;k++){gain+=vec[k];lifetime[k]+=vec[k];}
    pendingProject=projects&&cell.courseEnd;
   }
   bank+=gain;daily.push(gain);month.push(bank);
   if([1,7,30,90].includes(day)){
    const week=daily.slice(7*Math.floor((day-1)/7)).reduce((a,b)=>a+b,0);
    output.push({profile,policy,day,minutes_per_day:minutes,minutes_per_unit:unit,checks_per_unit:checks,attempts_per_check:attempts,difficulty:['beginner','intermediate','advanced'][diff],unique_units:count,verified_checks:verifiedChecks,study_minutes_spent:spend,live_xp_today:gain,live_xp_in_week_to_date:week,live_xp_cumulative:bank-historical,historical_lifetime_only:historical,total_lifetime:bank,xp_per_study_hour:spend?((bank-historical)*60/spend).toFixed(2):'',xp_per_verified_check_including_milestones:verifiedChecks?((bank-historical)/verifiedChecks).toFixed(2):'',xp_per_unique_unit_including_milestones:count?((bank-historical)/count).toFixed(2):'',...Object.fromEntries(kinds.map((k,i)=>['cumulative_'+k,lifetime[i]]))});
    assert.equal(bank, historical+lifetime.reduce((a,b)=>a+b,0));
   }
  }
 }
}
function one(p,policy,day){return output.find(r=>r.profile===p&&r.policy===policy&&r.day===day);}
assert.equal(one('intensive','P1',90).total_lifetime,5775);
assert.equal(one('intensive','B',90).total_lifetime,735);
assert.equal(one('split five checks','B',30).total_lifetime,one('regular','B',30).total_lifetime);
assert.equal(one('receipt replay','C',90).total_lifetime,0);
assert.equal(one('historical only','B',90).live_xp_in_week_to_date,0);
const csv=[Object.keys(output[0]),...output.map(Object.values)].map(r=>r.join(',')).join('\n')+'\n';
writeFileSync(new URL('./XP_SIMULATION_RESULTS.csv',import.meta.url),csv);
for(const [name] of cases)console.log(name,...['P1','A','B','C'].map(p=>[1,7,30,90].map(d=>one(name,p,d).total_lifetime).join('/')));
