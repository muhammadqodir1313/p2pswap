import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  defaultCascadeSettings,
  defaultFlexSettings,
  packFlexRows,
  resolveCascade,
  VISUALIZATIONS,
} from "../../src/features/learning/v2/visualization-model.ts";

const root = new URL("../../", import.meta.url);
const load = async (relative) => JSON.parse(await readFile(new URL(relative, root), "utf8"));
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );
const heading = (en, uz) => ({ en, uz });

const style = `
:root{color-scheme:light;--ink:#20251f;--paper:#f6f7f2;--line:#dadfd3;--muted:#485246;--green:#d7f478;font:16px/1.55 system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--paper)}a{color:inherit}h1,h2,h3{line-height:1.12;letter-spacing:-.03em}h1{font-size:clamp(2rem,4vw,3.65rem);margin:.3em 0}h2{font-size:clamp(1.65rem,2.8vw,2.6rem)}
header{background:#202820;color:#f8faf5;padding:clamp(1.2rem,3.5vw,3rem) max(5vw,1rem)}header p{max-width:70ch}header small{color:#dde9ce}main{max-width:1440px;margin:auto;padding:clamp(1rem,3vw,3rem);display:grid;grid-template-columns:minmax(170px,235px) minmax(0,1fr);gap:clamp(1rem,4vw,3.5rem)}
nav{align-self:start;position:sticky;top:1rem}nav ul{padding:0;list-style:none}nav li{border-bottom:1px solid var(--line)}nav a{display:block;padding:.7rem .4rem;overflow-wrap:anywhere}label{display:inline-flex;gap:.55rem;margin:.25rem .7rem .25rem 0}fieldset{border:1px solid var(--line);border-radius:5px}
.body{min-width:0}.card{background:white;border:1px solid var(--line);border-radius:8px;padding:clamp(1rem,3vw,2rem);margin-bottom:1.5rem}.duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem}.duo>div+div{border-left:1px solid var(--line);padding-left:1.5rem}
.note{border-left:4px solid #739731;padding:.6rem 1rem;background:#edf4df}.muted{color:var(--muted)}code{overflow-wrap:anywhere}details{margin:.55rem 0;border-top:1px solid var(--line);padding:.75rem 0}summary{cursor:pointer;font-weight:650}h3{font-size:1.25rem}.tag{background:var(--green);color:#27361b;border-radius:3px;padding:.18rem .46rem;font-weight:700}.controls{margin-bottom:1rem}
body:has(#en:checked) .duo>div[lang=uz], body:has(#uz:checked) .duo>div[lang=en]{display:none}
body:has(#en:checked) .duo, body:has(#uz:checked) .duo{grid-template-columns:1fr}
body:has(#uz:checked) .duo>div[lang=uz]{border:0;padding-left:0}
input,select,summary,a{accent-color:#4c691f}a:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #4c691f;outline-offset:3px}
.sample-grid{list-style:none;padding:0}.sample-grid li{padding:.35rem .55rem;margin:.35rem 0;background:#e2efa7;border-radius:4px}.flex-demo .narrow{display:none}.flex-demo:has(input:checked) .narrow{display:block}.flex-demo:has(input:checked) .wide{display:none}
.cascade-demo output{display:block;border-radius:5px;padding:.5rem 1rem;background:#e2efa7;font-weight:bold}.cascade-demo:has(input:checked) output{background:#dbe8f9}.cascade-demo .specific{display:none}.cascade-demo:has(input:checked) .specific{display:inline}.cascade-demo:has(input:checked) .base{display:none}
@media(max-width:760px){main{grid-template-columns:1fr}nav{position:static}.duo{grid-template-columns:1fr}.duo>div+div{padding-left:0;border-left:0;border-top:1px solid var(--line);padding-top:.75rem}}
`;
const pair = (render) =>
  `<div class="duo">${["en", "uz"].map((lang) => `<div lang="${lang}">${render(lang)}</div>`).join("")}</div>`;

function diagram(lesson, lang) {
  if (lesson === "cascade") {
    const meta = VISUALIZATIONS["cascade-selector-lab"];
    const outcome = (target) => {
      const { winner } = resolveCascade({ ...defaultCascadeSettings, target });
      return escape(`${winner.selector} (${winner.specificity.join(", ")}) · ${winner.color}`);
    };
    return `<fieldset class="cascade-demo"><legend>${escape(meta.title[lang])}</legend><p>${escape(meta.description[lang])}</p><label><input type="checkbox">${lang === "en" ? "Target Register instead of Details" : "Tafsilotlar o‘rniga Yozilishni tanlang"}</label><output><span class="base">${outcome("details")}</span><span class="specific">${outcome("register")}</span></output></fieldset>`;
  }
  if (lesson === "flex") {
    const meta = VISUALIZATIONS["flex-wrap-lab"];
    const rows = (mode, width) =>
      `<ol aria-label="${width} px" class="sample-grid ${mode}">${packFlexRows({
        ...defaultFlexSettings,
        width,
      })
        .map(
          ({ items, used }) =>
            `<li>${items.map(({ title }) => escape(title[lang])).join(" · ")} (${used}/${width} px)</li>`,
        )
        .join("")}</ol>`;
    return `<fieldset class="flex-demo"><legend>${escape(meta.title[lang])}</legend><p>${escape(meta.description[lang])}</p><label><input type="checkbox">${lang === "en" ? "Narrow the container" : "Konteynerni toraytirish"}</label>${rows("wide", 340)}${rows("narrow", 228)}</fieldset>`;
  }
  return "";
}

const textBlock = (title, content) =>
  content ? `<h3>${escape(title)}</h3><p>${escape(content)}</p>` : "";

function lessonCard(lesson, pilot, edition) {
  const revised = edition?.lessons?.[lesson.id];
  const requirements =
    pilot.competencies.find(({ id }) => id === lesson.competencyId)?.requires ?? [];
  const activities = pilot.activities.filter((activity) => activity.lessonId === lesson.id);
  return `<section class="card" id="lesson-${escape(lesson.id)}">
   <p class="muted"><code>${escape(lesson.revision)}</code> · ${escape(lesson.minutes)} min · <code>${escape(lesson.competencyId)}</code></p>
   <p>Prerequisites · ${requirements.map(escape).join(", ") || "Entry lesson"}</p>
   ${pair(
     (lang) => `<h2>${escape(lesson.title[lang])}</h2>
     <p><strong>${escape(lesson.objective[lang])}</strong></p>
     ${textBlock(lang === "en" ? "Theory" : "Nazariya", lesson.theory[lang])}
     ${diagram(lesson.id, lang)}
     ${textBlock(lang === "en" ? "Worked example" : "Yechilgan misol", lesson.workedExample[lang])}
     ${textBlock(lang === "en" ? "Guided practice" : "Yo‘naltirilgan mashq", lesson.guidedPractice[lang])}
     ${textBlock(lang === "en" ? "Review" : "Takrorlash", lesson.review[lang])}
     ${publicOutline(revised, lang)}`,
   )}
   ${activities
     .map(
       (
         activity,
       ) => `<details><summary>${escape(activity.title.en)} · ${escape(activity.purpose)}</summary>
     ${pair(
       (
         lang,
       ) => `<h3>${escape(activity.title[lang])}</h3><p>${escape(activity.prompt[lang])}</p><ul>
       ${activity.criteria.map((criterion) => `<li>${escape(criterion.label[lang])} · ${criterion.points} · ${criterion.critical ? (lang === "en" ? "critical" : "majburiy") : lang === "en" ? "noncritical" : "qo‘shimcha"}</li>`).join("")}</ul>`,
     )}
     <p class="muted"><code>${escape(activity.revision)}</code> · <code>${escape(activity.familyId)}</code></p></details>`,
     )
     .join("")}
 </section>`;
}

// Render editorial fields as escaped text. Never interpret markup, URLs or script from the manifest.
function publicOutline(value, lang) {
  if (!value || typeof value !== "object") return "";
  if (typeof value.en === "string" && typeof value.uz === "string")
    return `<p>${escape(value[lang])}</p>`;
  return Object.values(value)
    .filter((item) => item && typeof item === "object")
    .map((item) => publicOutline(item, lang))
    .join("");
}

export async function writeReviewerPreview() {
  const started = performance.now();
  const author = fileURLToPath(new URL("scripts/learning-v2/author.mjs", root));
  const validated = execFileSync(process.execPath, [author, "check"], { encoding: "utf8" }).trim();
  const pilot = await load("src/features/learning/v2/pilot.json");
  const edition = await load("src/features/learning/v2/refinement.json").catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (edition && edition.assessmentReleaseId !== pilot.id)
    throw new Error("Reviewer: refinement assessment release does not match the locked pilot.");
  const styleHash = createHash("sha256").update(style).digest("base64");
  const label = heading("Learning reviewer", "Ta’lim materiallarini ko‘rib chiqish");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
   <meta name="viewport" content="width=device-width,initial-scale=1">
   <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'sha256-${styleHash}'; base-uri 'none'; form-action 'none'">
   <title>PeerSwap · ${escape(label.en)}</title><style>${style}</style></head><body>
   <header><small>PEERSWAP / LEARNING V2</small><h1>${escape(label.en)}</h1><p>${escape(label.uz)} · Local read-only curriculum preview</p></header>
   <main><nav aria-label="Curriculum"><strong>Curriculum</strong><ul><li><a href="#overview">Course overview</a></li>
   ${pilot.lessons.map((lesson) => `<li><a href="#lesson-${escape(lesson.id)}">${escape(lesson.title.en)}</a></li>`).join("")}
   ${edition?.project ? '<li><a href="#project">Module project</a></li>' : ""}
   </ul></nav><div class="body"><fieldset class="controls"><legend>Language display</legend>
   <label><input type="radio" name="locale" id="both" checked>Compare</label>
   <label><input type="radio" name="locale" id="en">English</label>
   <label><input type="radio" name="locale" id="uz">O‘zbekcha</label>
   </fieldset><section id="overview" class="card"><p><span class="tag">Validated</span> <code>${escape(pilot.id)}</code></p>
   ${pair(
     (
       lang,
     ) => `<h2>${escape(pilot.course.title[lang])}</h2><p>${escape(pilot.course.summary[lang])}</p>
   ${pilot.sections
     .map(
       (section) =>
         `<h3>${escape(section.title[lang])}</h3><ul>${pilot.modules
           .filter((module) => section.moduleIds.includes(module.id))
           .map((module) => `<li>${escape(module.title[lang])}</li>`)
           .join("")}</ul>`,
     )
     .join("")}`,
   )}
   <p class="note">Verifier · structured-v1. Arbitrary browser layout, assistive-technology behavior, and free-form project submission require separate qualified review.</p>
   <details><summary>Immutable revisions and validation output</summary><p><code>${escape(pilot.digest)}</code></p>
   <p><code>${escape(edition?.id)} ${escape(edition?.digest)}</code></p><pre>${escape(validated)}</pre></details>
   </section>${pilot.lessons.map((lesson) => lessonCard(lesson, pilot, edition)).join("")}
   ${edition?.project ? `<section id="project" class="card"><h2>Module project</h2>${pair((lang) => publicOutline(edition.project, lang))}<p class="note">Formative · no verified credit or rewards.</p></section>` : ""}
   </div></main></body></html>`;
  const directory = await mkdtemp(join(tmpdir(), "peerswap-reviewer-"));
  const path = join(directory, "index.html");
  await writeFile(path, html, { encoding: "utf8", flag: "wx" });
  return { url: pathToFileURL(path).href, generationMs: Math.round(performance.now() - started) };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log((await writeReviewerPreview()).url);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
