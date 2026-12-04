// Rebuild from repository-owned authored data. No Firebase or learner code is run.
import assert from 'node:assert/strict';
import {reviewNotes} from './lesson-review-notes.mjs';
import {writeFileSync} from 'node:fs';
import {expandedTracks} from '../../../src/features/learning/content/expanded/releases.ts';
import {loadExpandedLesson} from '../../../src/features/learning/content/expanded/load.ts';
import {learningManifest} from '../../../src/features/learning/content/manifest.ts';

const recommendations = {
 cpp: ['Make an input/output trace on unfamiliar data.', 'Diagnose truncated division and a boundary case.', 'Supply a decision table and distinguish two implementations.', 'Trace an empty collection and repair the loop bound.', 'Decompose a new report and supply an input/output contract.'],
 python: ['Predict a second run after a variable changes.', 'Explain a conversion failure using a new input.', 'Construct counterexamples for adjacent branches.', 'Perform a collection transformation on an empty input.', 'Implement a reusable function and explain an unfamiliar test.'],
 web: ['Repair a broken semantic document using a keyboard.', 'Build a labeled form and test its accessible names.', 'Predict the cascade and box dimensions before preview.', 'Provide narrow and long-content layouts and explain wrapping.', 'Submit a responsive page and keyboard task evidence.'],
 design: ['Distinguish an observed obstacle from a proposed solution.', 'Explain a primary action using an unfamiliar task.', 'Demonstrate focus and contrast in an original component.', 'Draw recovery when a reservation changes mid-task.', 'Attach a prototype, observed behavior and a revision rationale.'],
 sql: ['Model a second loan using a stable identifier.', 'Predict cardinality when several rows tie.', 'Explain the difference between missing and zero values.', 'Preserve unmatched records and account for multiplicity.', 'Write a fresh report and check its output on a counterexample.'],
 marketing: ['Connect one audience constraint to an observable objective.', 'Separate observed behavior from an audience hypothesis.', 'Justify a channel and a consent boundary.', 'Recalculate the KPI and explain one source of bias.', 'Submit a brief, measurement plan and evidence-based revision.']
};
const split = new Set(['cpp-input','py-convert','web-links-images','marketing-search-email','design-contrast','sql-analysis-project']);
const projects = new Set(['cpp-project','py-project','web-landing','design-redesign','sql-analysis-project','marketing-strategy']);
const reordered = new Set(['cpp-input','sql-databases']);
const checks = {
 'cpp-input':'The sample checks stream failure before arithmetic. The text assumes readers can parse negation and an if statement before the decisions module.',
 'py-convert':'The example correctly handles ValueError. Introduce the exception path separately after learners can predict successful conversions.',
 'web-grid':'The 1rem gap leaves 32rem for two equal tracks. The explanation also identifies content wrapping as a separate requirement.',
 'design-contrast':'Normal-text thresholds and exceptions are distinguished. Verify the learner can choose a compliant replacement and preserve a non-colour cue.',
 'sql-aggregate':'The four known durations sum to 16 and average 4. Include an all-NULL group to test transfer.',
 'marketing-experiment':'Assignment and interpretation are distinguished. Ask which conclusion remains uncertain after a small sample.'
};
const dependencies={cpp:'Desktop editor and predicted output. No C++ runtime-backed grade.',python:'Desktop editor and predicted output. No Python runtime-backed grade.',web:'Isolated HTML/CSS preview supports inspection. Grading uses a choice.',sql:'Restricted local SELECT worker supports exploration. Result-set equivalence is not graded.',design:'A sketch or usability observation can be produced outside the app. No verified artifact submission.',marketing:'A plan or calculation can be produced outside the app. No verified artifact submission.'};
const rows=[];
for(const t of expandedTracks){
 const modules=(await import('../../../src/features/learning/content/expanded/'+t.discipline+'.ts'))[t.discipline+'Modules'];
 for(const [mi,m] of modules.entries()) for(const x of m.lessons){
  const loaded=await loadExpandedLesson(x.id+'-v1');
  assert.equal(loaded.assessment.kind,'single');
  assert.equal(loaded.assessment.required,true);
  assert.equal(loaded.assessment.options.length,3);
  const formative=loaded.activities[0];
  const code='source' in x.example;
  const project=projects.has(x.id);
  const points={objective:1, example:1, practice:formative?2:1, verified:1, retention:0};
  const total=Object.values(points).reduce((a,b)=>a+b,0);
  rows.push({track:t.discipline,release:t.course.releaseId,module:m.id,lesson:x.id,revision:loaded.default.revisionId,title_uz:x.title[0],title_en:x.title[1],objective_uz:x.objective[0],objective_en:x.objective[1],level:t.course.difficulty,minutes:x.minutes,theory_paragraphs:1,theory_uz_words:x.explanation[0].split(/\s+/).length,theory_en_words:x.explanation[1].split(/\s+/).length,example:x.example.caption[1],example_form:code?'source listing':'comparison table',practice_task:x.activity[1],formative:formative?.kind??'written prompt',independent_product:project?'project task described, artifact unverified':'no distinct evaluated transfer task',verification:loaded.assessment.kind,required_checks:1,options:3,assessment_prompt:x.question.prompt[1],prerequisites:'No declared course prerequisites or mastery edge. Outline position '+(mi+1)+'/5.',misconception_feedback:x.question.explanation[1],feedback_limit:loaded.publicPracticeRules.length?'specific local response plus verified success explanation':'one common verified success explanation',uz_evidence:x.summary[0],en_evidence:x.summary[1],language_review:'Paired objective, theory, example caption, task and options. Fluency and learner comprehension require speaker review.',accuracy_review:checks[x.id]??'Structurally consistent prompt and example on '+x.title[1]+'. Independent technical validation pending.',difficulty_review:project?'Multi-skill artifact described under beginner label. Transfer requires separate grading.':'Beginner course label, no calibrated item-level difficulty.',accessibility:'Structured heading, text and labeled code/table. Per-lesson assistive-technology outcome unmeasured.',completion:'One successful server-graded choice',xp_if_first_pass:35,execution:dependencies[t.discipline],score_objective:points.objective,score_example:points.example,score_practice:points.practice,score_verification:points.verified,score_retention:points.retention,score_10:total,disposition:project?'Supplement with assessed project':reordered.has(x.id)?'Reorder and expand':split.has(x.id)?'Divide into concept and application':'Retain example and expand assessment',editorial_note:reviewNotes[x.id],module_transfer_goal:recommendations[t.discipline][mi]});
 }
}
assert.ok(rows.every(r=>r.editorial_note));assert.equal(Object.keys(reviewNotes).length,105);assert.equal(rows.length,105);assert.equal(new Set(rows.map(r=>r.revision)).size,105);
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
writeFileSync(new URL('CURRENT_LESSON_INVENTORY.csv',import.meta.url),[Object.keys(rows[0]),...rows.map(Object.values)].map(a=>a.map(quote).join(',')).join('\n')+'\n');
for(const t of expandedTracks){let subset=rows.filter(r=>r.track===t.discipline); console.log(t.discipline,subset.length,subset.filter(r=>r.score_10===5).length,t.course.estimatedMinutes);}
for(const c of learningManifest.courses){if(!expandedTracks.some(t=>t.course.releaseId===c.releaseId))console.log(c.releaseId,c.status,c.estimatedMinutes, JSON.stringify(c.outline).match(/"revisionId":"[^"]+"/g));}
