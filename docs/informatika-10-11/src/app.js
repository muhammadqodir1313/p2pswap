const STEPS = [["Boshlash", 5], ["Tushuntirish", 12], ["Amaliyot", 15], ["Tekshirish", 8], ["Yakun", 5]];
const ALL = Object.keys(CHAPTERS).map(Number).sort((a, b) => a - b).flatMap(c => CHAPTERS[c].L.map((l, i) => ({ c, i, l })));
const KEY = "informatika-10-11";
// Some school browsers block storage for local files; the page must still work.
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* progress is not kept */ } } };
const finished = (c, i) => !!store.get()[`${c}.${i + 1}`];
const href = (c, i) => `#/${c}/${i + 1}`;
const main = document.getElementById("main");
const labName = (c, l) => (l.lab ? LABS[c].t : null);

// The same question always shows its options in the same order, not always with the right one first.
function shuffled(q) { let x = [...q[0]].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const o = [1, 2, 3]; for (let i = 2; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = (x >>> 8) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; }

function home() {
  const n = ALL.filter(x => finished(x.c, x.i)).length;
  const next = ALL.find(x => !finished(x.c, x.i)) || ALL[0];
  fill(main, h("h1", { tabindex: -1 }, "Informatika, 10\u201311-sinf"),
    h("p", { class: "lead" }, `19 bob, ${ALL.length} ta 45 daqiqalik dars. Har darsda doska savoli, tushuntirish, amaliyot, test va uy vazifasi bor. Har bobda bitta laboratoriya bor. Internet kerak emas.`),
    h("div", { class: "row", style: "margin-top:1.2rem" }, h("a", { class: "btn main", href: href(next.c, next.i), style: "text-decoration:none;display:inline-flex;align-items:center" }, n ? `Davom etish: ${next.c}-bob, ${next.i + 1}-dars` : "Birinchi darsni boshlash"), n ? h("span", { class: "note" }, `${n} / ${ALL.length} dars yakunlangan`) : null),
    h("ol", { class: "chapters" }, Object.entries(CHAPTERS).map(([c, x]) => h("li", null, h("span", { class: "no", "aria-hidden": "true" }, c), h("div", null, h("h2", null, x.t), h("p", null, x.a),
      h("ol", null, x.L.map((l, i) => h("li", null, h("a", { href: href(c, i) }, h("span", null, `${i + 1}. ${l.t}`), l.lab || finished(c, i) ? h("span", { class: "tag" }, [l.lab ? "laboratoriya" : "", finished(c, i) ? "\u2713 yakunlandi" : ""].filter(Boolean).join(" \u00b7 ")) : null)))))))));
}

function plan() {
  fill(main, h("h1", { tabindex: -1 }, "Darslar rejasi"),
    h("p", { class: "lead noprint" }, `Birinchi bobdan oxirgisigacha ${ALL.length} ta dars, har biri 45 daqiqa: 5 boshlash, 12 tushuntirish, 15 amaliyot, 8 tekshirish, 5 yakun. Jadvalni chop etib, taqvim rejangizga moslang.`),
    h("div", { class: "row noprint", style: "margin:1rem 0" }, btn("Rejani chop etish", () => window.print(), "main")),
    h("table", { class: "plan" }, h("thead", null, h("tr", null, ["\u2116", "Mavzu", "Dars maqsadi", "Amaliyot", "Uy vazifasi"].map(x => h("th", { scope: "col" }, x)))),
      h("tbody", null, ALL.map((x, n) => [x.i === 0 ? h("tr", { class: "ch" }, h("td", { colspan: 5 }, `${x.c}-bob. ${CHAPTERS[x.c].t}`)) : null,
        h("tr", null, h("td", null, n + 1), h("td", null, h("a", { href: href(x.c, x.i) }, x.l.t)), h("td", null, rich(x.l.g)), h("td", null, x.l.lab ? `Laboratoriya: ${labName(x.c, x.l)}` : "Guruh ishi"), h("td", null, rich(x.l.w)))]))));
}

function labView(c, i) {
  const L = LABS[c], tasks = typeof L.tasks === "function" ? L.tasks(i) : L.tasks, live = h("p", { class: "say", "aria-live": "polite", "aria-atomic": "true" });
  const items = tasks.map(t => h("li", null, h("span", null, rich(t)))), root = h("div", { class: "play" });
  const ctx = { root, n: i, say: t => { live.textContent = uz(t); }, done: k => { const e = items[k]; if (e && !e.classList.contains("ok")) { e.classList.add("ok"); e.firstChild.append(h("span", null, " \u2014 bajarildi")); } } };
  const box = h("section", { class: "lab", "aria-label": "Laboratoriya" }, h("h3", null, "Laboratoriya: " + L.t), h("p", null, rich(L.i)), h("ul", { class: "todo" }, items), root, live);
  L.run(ctx); return box;
}

function quiz(l) {
  return l.q.map((q, n) => {
    const why = h("p", { class: "why", "aria-live": "polite" });
    const bs = shuffled(q).map(k => h("button", { type: "button", onclick: e => {
      if (bs[0].hasAttribute("aria-disabled")) return; const ok = k === 1;
      bs.forEach(b => b.setAttribute("aria-disabled", "true")); e.currentTarget.classList.add(ok ? "yes" : "no1"); bs.find(b => b.dataset.k === "1").classList.add("yes");
      fill(why, ok ? "To'g'ri. " : "Noto'g'ri, to'g'ri javob yashil rangda. ", rich(q[4])); why.classList.add(ok ? "good" : "bad");
    }, "data-k": k }, rich(q[k])));
    return h("fieldset", { class: "quiz" }, h("legend", null, `${n + 1}. `, rich(q[0])), h("div", { class: "opts" }, bs), why);
  });
}

let goStep = null;
function lesson(c, i) {
  const l = CHAPTERS[c].L[i], pos = ALL.findIndex(x => x.c === c && x.i === i), next = ALL[pos + 1], prev = ALL[pos - 1]; let at = 0; const seen = new Set();
  const bodies = [
    [h("div", { class: "boardbox" }, h("p", null, rich(l.h)), h("p", null, "Javobni darrov aytmang. Avval o'quvchilar taxmin qilsin."))],
    [h("ul", { class: "points" }, l.p.map(p => h("li", null, rich(p))))],
    [h("p", { class: "task" }, rich(l.a)), l.lab ? labView(c, i) : null],
    quiz(l),
    [h("h3", { style: "margin-bottom:.4rem" }, "Uy vazifasi"), h("p", { class: "task" }, rich(l.w)), h("div", { class: "row noprint" }, btn(finished(c, i) ? "Dars yakunlangan" : "Darsni yakunlash", e => { store.set({ ...store.get(), [`${c}.${i + 1}`]: 1 }); e.currentTarget.textContent = "Dars yakunlangan"; if (next) location.hash = href(next.c, next.i); else location.hash = "#/"; }, "main"), btn("Tarqatma chop etish", () => window.print()))]
  ];
  const panels = STEPS.map(([n], k) => h("section", { class: "step", hidden: k > 0 }, h("h2", { tabindex: -1 }, n), bodies[k]));
  const tabs = STEPS.map(([n, m], k) => h("button", { type: "button", onclick: () => go(k) }, n, h("small", null, `${m} daqiqa`)));
  const back = btn("\u2190 Orqaga", () => (at ? go(at - 1) : prev ? (location.hash = href(prev.c, prev.i)) : (location.hash = "#/"))), fwd = btn("Davom etish \u2192", () => go(at + 1), "main");
  const go = (k, quiet) => {
    if (k < 0 || k >= STEPS.length) return; at = k; seen.add(k); panels.forEach((p, n) => { p.hidden = n !== k; });
    tabs.forEach((t, n) => { t.classList.toggle("seen", seen.has(n)); n === k ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current"); });
    back.textContent = uz(k ? "\u2190 " + STEPS[k - 1][0] : prev ? "\u2190 Oldingi dars" : "\u2190 Mundarija"); fwd.hidden = k === STEPS.length - 1; if (!fwd.hidden) fwd.textContent = uz(STEPS[k + 1][0] + " \u2192");
    if (!quiet) { panels[k].querySelector("h2").focus({ preventScroll: true }); const y = tabs[0].getBoundingClientRect().top + scrollY - 70; if (scrollY > y) scrollTo(0, y); }
  };
  fill(main, h("p", { class: "crumb" }, `${c}-bob. ${CHAPTERS[c].t} \u00b7 ${i + 1}-dars`), h("h1", { tabindex: -1 }, l.t), h("p", { class: "goal" }, "Maqsad: ", rich(l.g)), h("p", { class: "printonly" }, "Ism: ____________________   Sinf: ________"), h("ol", { class: "steps", "aria-label": "Dars bosqichlari" }, tabs.map(t => h("li", null, t))), panels, h("div", { class: "nav" }, back, fwd));
  goStep = d => go(at + d); go(0, true);
}

function route(first) {
  cleanups.splice(0).forEach(f => f()); goStep = null;
  const m = /^#\/(\d+)\/(\d+)$/.exec(location.hash), c = m && +m[1], i = m && +m[2] - 1, isPlan = location.hash === "#/reja";
  if (m && CHAPTERS[c] && CHAPTERS[c].L[i]) lesson(c, i); else if (isPlan) plan(); else home();
  document.querySelectorAll(".top a").forEach(a => (a.getAttribute("href") === (isPlan ? "#/reja" : m ? "" : "#/") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  const t = main.querySelector("h1"); document.title = t.textContent + " \u2014 Informatika 10\u201311";
  if (first !== true) { scrollTo(0, 0); t.focus({ preventScroll: true }); }
}
const big = document.getElementById("big");
big.addEventListener("click", () => { const on = document.documentElement.classList.toggle("big"); big.setAttribute("aria-pressed", on); if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); });
document.addEventListener("keydown", e => { if (!goStep || e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input,select,textarea,canvas,.scroll")) return; if (e.key === "ArrowRight" || e.key === "PageDown") { goStep(1); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "PageUp") { goStep(-1); e.preventDefault(); } });
window.addEventListener("hashchange", route); route(true);
