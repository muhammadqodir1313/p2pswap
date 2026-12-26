// Shared helpers. Lesson data: CH(). Labs: LAB(). Pure logic lives on LOGIC so test.mjs can check it.
const CHAPTERS = {}, LABS = {}, LOGIC = {};
const CH = (n, c) => { CHAPTERS[n] = c; };
const LAB = (n, l) => { LABS[n] = l; };
// Sources use the plain ' key; screens show the proper Uzbek letters.
const uz = s => String(s).replace(/([oOgG])'/g, "$1\u2018").replace(/'/g, "\u2019");
const RAW = new Set(["code", "pre", "textarea"]);
const cleanups = [];

function h(tag, at, ...kids) {
  const e = document.createElement(tag);
  for (const k in at || {}) {
    const v = at[k];
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, /^(aria-label|placeholder|title)$/.test(k) ? uz(v) : v);
  }
  add(e, kids, RAW.has(tag));
  return e;
}
function add(e, kids, raw) {
  for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : raw ? String(c) : uz(c));
  return e;
}
const fill = (e, ...kids) => { e.replaceChildren(); return add(e, kids, false); };
function s(tag, at, ...kids) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in at || {}) k.startsWith("on") ? e.addEventListener(k.slice(2), at[k]) : e.setAttribute(k, at[k]);
  return add(e, kids, false);
}
// `code` in lesson text becomes <code>.
const rich = t => t.split("`").map((x, i) => (i % 2 ? h("code", null, x) : x));
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const every = (ms, fn) => { const id = setInterval(fn, ms); const stop = () => clearInterval(id); cleanups.push(stop); return stop; };
const num = (x, d = 0) => Number(x).toLocaleString("ru-RU", { maximumFractionDigits: d });

let uid = 0;
const btn = (t, fn, cls) => h("button", { type: "button", class: "btn " + (cls || ""), onclick: fn }, t);
const row = (...k) => h("div", { class: "row" }, k);
const grid = (...k) => h("div", { class: "cards" }, k);
function slider(label, min, max, step, val, show, fn) {
  const id = "f" + ++uid, out = h("output", { for: id }, show(val));
  const el = h("input", { id, type: "range", min, max, step, value: val, oninput: () => { out.textContent = uz(show(+el.value)); fn(+el.value); } });
  const box = h("div", { class: "field" }, h("label", { for: id }, label), el, out);
  return { box, get v() { return +el.value; }, set(v) { el.value = v; out.textContent = uz(show(+el.value)); } };
}
function pick(label, opts, val, fn) {
  const id = "f" + ++uid;
  const el = h("select", { id, onchange: () => fn(el.value) }, opts.map(([v, t]) => h("option", { value: v, selected: String(v) === String(val) }, t)));
  return { box: h("div", { class: "field" }, h("label", { for: id }, label), el), get v() { return el.value; }, set(v) { el.value = v; }, el };
}
function check(label, on, fn) {
  const el = h("input", { type: "checkbox", checked: on, onchange: () => fn(el.checked) });
  return { box: h("label", { class: "check" }, el, h("span", null, label)), get v() { return el.checked; }, set(v) { el.checked = v; } };
}
function text(label, val, fn, at) {
  const id = "f" + ++uid;
  const el = h("input", { id, type: "text", value: val, autocomplete: "off", ...at, oninput: () => fn && fn(el.value) });
  return { box: h("div", { class: "field" }, h("label", { for: id }, label), el), get v() { return el.value.trim(); }, el };
}
function stat(label) {
  const b = h("b", null, "\u2013");
  return { box: h("div", { class: "stat" }, h("span", null, label), b), set(t, tone) { b.textContent = uz(t); b.className = tone || ""; } };
}
const table = (head, rows) => h("div", { class: "scroll", tabindex: 0, role: "region", "aria-label": "Jadval" },
  h("table", null, h("thead", null, h("tr", null, head.map(x => h("th", { scope: "col" }, x)))),
    h("tbody", null, rows.map(r => h("tr", { class: r.cls || null }, (r.cells || r).map(c => h("td", null, c)))))));
function canvas(height, label, draw) {
  const el = h("canvas", { role: "img", "aria-label": label, style: `height:${height}px` });
  const paint = () => {
    const w = el.clientWidth; if (!w) return;
    const d = window.devicePixelRatio || 1; el.width = w * d; el.height = height * d;
    const c = el.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, height); draw(c, w, height);
  };
  const ro = new ResizeObserver(paint); ro.observe(el); cleanups.push(() => ro.disconnect());
  return { el, paint, say(t) { el.setAttribute("aria-label", uz(t)); } };
}
// One card at a time, answer by button. item: {t, k: category index, w: why}
function sorter({ root, say, done }, items, cats, need) {
  let i = 0, right = 0; const box = h("div"); root.append(box);
  const show = () => {
    if (i === items.length) {
      fill(box, h("p", { class: "big" }, `${items.length} tadan ${right} tasi to'g'ri.`), btn("Qaytadan", () => { i = right = 0; say(""); show(); }));
      done(0); if (right >= need) done(1); return;
    }
    const it = items[i], card = h("div", { class: "msg" });
    const parts = it.t.split(/\[\[|\]\]/);
    fill(card, parts.map((p, n) => (n % 2 ? h("mark", { class: "off" }, p) : p)));
    const acts = row(cats.map((c, n) => btn(c, () => {
      const ok = n === it.k; if (ok) right++;
      card.querySelectorAll("mark").forEach(m => m.classList.remove("off"));
      say((ok ? "To'g'ri. " : `Yo'q, bu \u2014 ${cats[it.k].toLowerCase()}. `) + it.w);
      const next = btn(i + 1 === items.length ? "Natija" : "Keyingisi", () => { i++; say(""); show(); }, "main");
      fill(acts, next); next.focus();
    })));
    fill(box, h("p", { class: "note" }, `${i + 1} / ${items.length}`), card, acts);
  };
  show();
}
