// ---- 8. Spreadsheet ----
LOGIC.sheet = cells => {
  const cache = {}, busy = new Set();
  const colN = c => c.charCodeAt(0) - 65;
  const val = a => {
    if (a in cache) return cache[a];
    if (busy.has(a)) throw Error("#AYLANMA");
    const raw = String(cells[a] ?? "").trim(); busy.add(a); let v;
    try { v = raw[0] === "=" ? parse(raw.slice(1)) : raw === "" ? "" : isNaN(raw.replace(",", ".")) ? raw : +raw.replace(",", "."); } finally { busy.delete(a); }
    return (cache[a] = v);
  };
  const range = (a, b) => { const [c1, c2] = [colN(a), colN(b)].sort((x, y) => x - y), [r1, r2] = [+a.slice(1), +b.slice(1)].sort((x, y) => x - y), rows = []; for (let r = r1; r <= r2; r++) { const q = []; for (let c = c1; c <= c2; c++) q.push(val(String.fromCharCode(65 + c) + r)); rows.push(q); } return rows; };
  const N = v => { if (v === "") return 0; if (typeof v !== "number") throw Error("#VALUE!"); return v; };
  const flat = xs => xs.flatMap(x => (Array.isArray(x) ? x.flat() : [x]));
  const nums = xs => flat(xs).filter(v => typeof v === "number");
  const same = (a, b) => (typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b);
  const cmp = (a, o, b) => (o === "=" ? same(a, b) : o === "<>" ? !same(a, b) : typeof a !== typeof b ? false : o === "<" ? a < b : o === ">" ? a > b : o === "<=" ? a <= b : a >= b);
  const crit = c => { const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)), x = m[2] !== "" && !isNaN(m[2]) ? +m[2] : m[2]; return v => cmp(v, m[1] || "=", x); };
  const FN = {
    SUM: a => nums(a).reduce((x, y) => x + y, 0), MIN: a => Math.min(...nums(a)), MAX: a => Math.max(...nums(a)), COUNT: a => nums(a).length,
    AVERAGE: a => { const n = nums(a); if (!n.length) throw Error("#DIV/0!"); return n.reduce((x, y) => x + y, 0) / n.length; },
    ROUND: a => { const p = 10 ** (a[1] === undefined ? 0 : N(a[1])); return Math.round(N(a[0]) * p) / p; }, AND: a => flat(a).every(Boolean), OR: a => flat(a).some(Boolean),
    COUNTIF: a => flat([a[0]]).filter(crit(a[1])).length,
    SUMIF: a => { const k = crit(a[1]), s = flat([a[2] ?? a[0]]); return flat([a[0]]).reduce((t, v, i) => t + (k(v) && typeof s[i] === "number" ? s[i] : 0), 0); },
    VLOOKUP: a => { if (!Array.isArray(a[1])) throw Error("#VALUE!"); const n = N(a[2]), near = a[3] === undefined || (a[3] !== false && a[3] !== 0); let hit = null; for (const r of a[1]) { if (same(r[0], a[0])) { hit = r; if (!near) break; } else if (near && typeof r[0] === typeof a[0] && r[0] < a[0]) hit = r; } if (!hit) throw Error("#N/A"); if (n < 1 || n > hit.length) throw Error("#REF!"); return hit[n - 1]; }
  };
  const parse = src => {
    const tok = src.match(/\s*("[^"]*"|\$?[A-Za-z]\$?\d+|[A-Za-z]+|\d+(?:\.\d+)?|<=|>=|<>|[-+*/^()=<>;,:&%])/g) || [];
    if (tok.join("").replace(/\s/g, "") !== src.replace(/\s/g, "")) throw Error("#XATO");
    const t = tok.map(x => x.trim()); let i = 0;
    const eat = x => { if (t[i] !== x) throw Error("#XATO"); i++; };
    const prim = () => {
      const x = t[i++]; if (x === undefined) throw Error("#XATO");
      if (x === "(") { const v = comp(); eat(")"); return v; }
      if (x === "-") return -N(pct()); if (x === "+") return N(pct()); // as in Excel: -2^2 is 4
      if (x[0] === '"') return x.slice(1, -1); if (/^\d/.test(x)) return +x;
      if (/^\$?[A-Za-z]\$?\d+$/.test(x)) { const a = x.replace(/\$/g, "").toUpperCase(); if (t[i] === ":") { i++; const b = (t[i++] || "").replace(/\$/g, "").toUpperCase(); if (!/^[A-Z]\d+$/.test(b)) throw Error("#XATO"); return range(a, b); } return val(a); }
      const f = x.toUpperCase(); if (f === "TRUE") return true; if (f === "FALSE") return false;
      if (f === "IF") { eat("("); const args = split(); if (args.length < 2) throw Error("#XATO"); const on = sub(args[0]); return on ? sub(args[1]) : args[2] ? sub(args[2]) : false; }
      if (!FN[f]) throw Error("#NAME?"); eat("("); const args = []; if (t[i] !== ")") { args.push(comp()); while (t[i] === ";" || t[i] === ",") { i++; args.push(comp()); } } eat(")"); return FN[f](args);
    };
    // IF evaluates only the chosen branch, so its arguments are kept as token ranges.
    const split = () => { const out = [[]]; for (let d = 0; ; i++) { const x = t[i]; if (x === undefined) throw Error("#XATO"); if (x === ")" && d === 0) { i++; return out; } if (x === "(") d++; if (x === ")") d--; if ((x === ";" || x === ",") && d === 0) out.push([]); else out[out.length - 1].push(x); } };
    const sub = q => parse(q.join(" "));
    const pct = () => { let v = prim(); while (t[i] === "%") { i++; v = N(v) / 100; } return v; };
    const pow = () => { let v = pct(); while (t[i] === "^") { i++; v = N(v) ** N(pct()); } return v; };
    const mul = () => { let v = pow(); while (t[i] === "*" || t[i] === "/") { const o = t[i++], b = N(pow()); if (o === "/" && b === 0) throw Error("#DIV/0!"); v = o === "*" ? N(v) * b : N(v) / b; } return v; };
    const sum = () => { let v = mul(); while (t[i] === "+" || t[i] === "-") { const o = t[i++], b = N(mul()); v = o === "+" ? N(v) + b : N(v) - b; } return v; };
    const cat = () => { let v = sum(); while (t[i] === "&") { i++; v = String(v) + String(sum()); } return v; };
    const comp = () => { let v = cat(); while (/^(=|<>|<|>|<=|>=)$/.test(t[i] || "")) { const o = t[i++]; v = cmp(v, o, cat()); } return v; };
    const v = comp(); if (i < t.length) throw Error("#XATO"); return Array.isArray(v) ? v[0][0] : v;
  };
  return a => { try { const v = val(a.toUpperCase()); return typeof v === "number" && !isFinite(v) ? "#NUM!" : v; } catch (e) { return e instanceof RangeError ? "#AYLANMA" : e.message; } };
};
// Moves relative references, keeps the $ ones, skips quoted text.
LOGIC.shift = (f, dc, dr) => (f[0] !== "=" ? f : f.split(/("[^"]*")/).map((p, i) => (i % 2 ? p : p.replace(/(\$?)([A-Za-z])(\$?)(\d+)/g, (m, a, c, b, r) => { const nc = a ? c.toUpperCase() : String.fromCharCode(c.toUpperCase().charCodeAt(0) + dc), nr = b ? r : +r + dr; return nc < "A" || nc > "Z" || nr < 1 ? "#REF!" : a + nc + b + nr; }))).join(""));
const SHEET = {
  A1: "Kod", B1: "Soni", C1: "Nomi", D1: "Narxi", E1: "Jami", F1: "Izoh", A2: "D1", B2: "10", A3: "R2", B3: "4", A4: "Q3", B4: "2", A5: "D1", B5: "6",
  A7: "Kod", B7: "Nomi", C7: "Narx", A8: "D1", B8: "Daftar", C8: "4000", A9: "R2", B9: "Ruchka", C9: "3000", A10: "Q3", B10: "Qalam", C10: "2500"
};
LAB(8, {
  t: "Maktab do'koni jadvali",
  i: "Katakni bosing, formula yozing va Enter bosing. \"Pastga nusxalash\" tanlangan formulani 5-qatorgacha ko'chiradi. Ajratuvchi: `;` yoki `,`.",
  tasks: ["C2 ga VLOOKUP yozing: A2 dagi kod bo'yicha nomi A8:C10 jadvalidan chiqsin.", "C2 ni C5 gacha nusxalang. Hammasi to'g'ri chiqsin (`$` esdan chiqmasin).", "D2:D5 ga narxni, E2:E5 ga soni × narxini chiqaring.",
    "E6 ga jami summani SUM bilan hisoblang.", "F2:F5 da IF ishlating: jami 10000 dan katta bo'lsa \"Chegirma\", aks holda \"-\"."],
  run({ root, done, say }) {
    let cells = { ...SHEET }, cur = "C2"; const cols = ["A", "B", "C", "D", "E", "F"], R = 10, tds = {};
    const name = h("b", { class: "cellname" }), bar = h("input", { type: "text", "aria-label": "Tanlangan katak formulasi", spellcheck: "false", autocomplete: "off" });
    const grid = h("table", { class: "sheet" }, h("thead", null, h("tr", null, h("td"), cols.map(c => h("th", { scope: "col" }, c)))), h("tbody", null, Array.from({ length: R }, (_, i) => h("tr", null, h("th", { scope: "row" }, i + 1), cols.map(c => { const a = c + (i + 1); return h("td", null, tds[a] = h("button", { type: "button", onclick: () => pickCell(a, true) })); })))));
    const show = () => {
      const get = LOGIC.sheet(cells);
      for (const a in tds) { const v = get(a), b = tds[a]; b.textContent = typeof v === "number" ? num(v, 2) : v === true ? "TRUE" : v === false ? "FALSE" : uz(v); b.className = (typeof v === "number" ? "n " : "") + (String(v)[0] === "#" ? "bad " : "") + (a === cur ? "cur" : ""); b.setAttribute("aria-label", a + ": " + (b.textContent || uz("bo'sh"))); }
      test(get);
    };
    const pickCell = (a, focus) => { cur = a; name.textContent = a; bar.value = cells[a] ?? ""; show(); if (focus) bar.focus(); };
    const has = (a, w) => new RegExp(w, "i").test(cells[a] || "");
    const test = get => {
      const goods = { D1: ["Daftar", 4000], R2: ["Ruchka", 3000], Q3: ["Qalam", 2500] }, rs = [2, 3, 4, 5], info = r => goods[get("A" + r)];
      const nm = r => has("C" + r, "^=.*vlookup") && info(r) && get("C" + r) === info(r)[0], tot = r => info(r) && get("E" + r) === info(r)[1] * get("B" + r) && (cells["E" + r] || "")[0] === "=";
      if (nm(2)) done(0); if (rs.every(nm)) done(1);
      if (rs.every(r => info(r) && has("D" + r, "^=") && get("D" + r) === info(r)[1] && tot(r))) done(2);
      if (rs.every(tot) && has("E6", "^=.*sum") && get("E6") === rs.reduce((q, r) => q + get("E" + r), 0)) done(3);
      if (rs.every(r => tot(r) && has("F" + r, "^=.*if") && get("F" + r) === (get("E" + r) > 10000 ? "Chegirma" : "-"))) done(4);
    };
    const hint = { "#N/A": "Topilmadi: kod birinchi ustunda bormi va qidiruv jadvali siljib ketmadimi?", "#NAME?": "Bunday funksiya yo'q. Nomini tekshiring.", "#XATO": "Formula to'liq emas: qavs, qo'shtirnoq va ajratuvchini tekshiring.", "#VALUE!": "Matn bilan arifmetik amal qilib bo'lmaydi.", "#DIV/0!": "Nolga bo'lib bo'lmaydi.", "#REF!": "Bunday ustun yoki katak yo'q.", "#AYLANMA": "Formula o'ziga o'zi murojaat qilyapti." };
    const save = () => { cells[cur] = bar.value; show(); const v = LOGIC.sheet(cells)(cur); say(hint[v] || (/^=/.test(bar.value) ? `${cur} = ${v === "" ? "bo'sh" : typeof v === "number" ? num(v, 2) : v}` : "")); };
    bar.addEventListener("keydown", e => { if (e.key === "Enter") { save(); const n = +cur.slice(1); if (n < R && !/^#/.test(LOGIC.sheet(cells)(cur))) pickCell(cur[0] + (n + 1), true); } });
    bar.addEventListener("change", save);
    root.append(h("div", { class: "fbar" }, name, bar), h("div", { class: "scroll" }, grid), row(btn("Pastga nusxalash", () => {
      const r = +cur.slice(1); cells[cur] = bar.value; if (!/^=/.test(cells[cur])) { say("Avval formula yozilgan katakni tanlang."); return; } if (r >= 5) { say("2\u20134-qatordagi katakni tanlang, nusxa 5-qatorgacha ketadi."); return; }
      for (let i = r + 1; i <= 5; i++) cells[cur[0] + i] = LOGIC.shift(cells[cur], 0, i - r); show(); say(`${cur} formulasi ${cur[0]}5 gacha nusxalandi. ${cur[0]}${r + 1} da endi: ${cells[cur[0] + (r + 1)]}`);
    }, "main"), btn("Jadvalni tozalash", () => { cells = { ...SHEET }; pickCell("C2"); say(""); })));
    pickCell("C2");
  }
});

// ---- 9. Queries ----
const PUPILS = [["Aziza", "10-A", 92, "Shaxmat"], ["Bekzod", "10-A", 67, "Futbol"], ["Charos", "10-B", 88, "Robototexnika"], ["Dilshod", "11-A", 54, "Futbol"], ["Elyor", "10-B", 73, "Futbol"], ["Feruza", "11-A", 95, "Robototexnika"], ["Gulnoza", "10-A", 81, "Robototexnika"], ["Husan", "11-B", 49, "Shaxmat"], ["Iroda", "11-B", 90, "Futbol"], ["Jasur", "10-B", 58, "Shaxmat"]];
const COLS = { ism: ["Ism", 0], sinf: ["Sinf", 1], ball: ["Ball", 2], togarak: ["To'garak", 3] };
LOGIC.where = (r, [f, op, v]) => { const x = r[COLS[f][1]]; if (op === "LIKE") return String(x).toLowerCase().startsWith(String(v).toLowerCase()); const a = typeof x === "number" ? x : x.toLowerCase(), b = typeof x === "number" ? +v : String(v).trim().toLowerCase(); return op === "=" ? a === b : op === "<>" ? a !== b : op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b; };
LOGIC.query = (conds, join) => PUPILS.filter(r => !conds.length || (join === "OR" ? conds.some(c => LOGIC.where(r, c)) : conds.every(c => LOGIC.where(r, c))));
LAB(9, {
  t: "Bazadan javob toping",
  i: "Shartni tanlang va so'rovni bajaring. Pastda xuddi shu so'rovning SQL ko'rinishi yoziladi. Ismlar o'ylab topilgan (DEMO).",
  tasks: ["Bali 80 dan yuqori o'quvchilarni toping.", "10-A sinfdagi, bali 80 dan yuqori o'quvchilarni toping (AND).", "Futbol yoki shaxmatga boradiganlarni toping (OR).", "Ismi A harfi bilan boshlanganlarni toping (LIKE)."],
  run({ root, done, say }) {
    const goals = [r => r[2] > 80, r => r[1] === "10-A" && r[2] > 80, r => r[3] === "Futbol" || r[3] === "Shaxmat", r => r[0][0] === "A"], out = h("div"), sql = h("pre", { class: "screen" });
    const vals = f => (f === "ism" ? [] : f === "ball" ? [] : [...new Set(PUPILS.map(r => r[COLS[f][1]]))].sort());
    const cond = (n, f0, v0) => {
      const f = pick(`${n}-shart: maydon`, Object.entries(COLS).map(([k, c]) => [k, c[0]]), f0, () => { box.replaceChildren(field()); }), op = pick("Taqqoslash", [["=", "= teng"], ["<>", "<> teng emas"], [">", "> katta"], ["<", "< kichik"], [">=", ">= katta yoki teng"], ["<=", "<= kichik yoki teng"], ["LIKE", "LIKE: shunday boshlanadi"]], "=", () => {});
      let v; const box = h("div"), field = () => { const o = vals(f.v); v = o.length ? pick("Qiymat", o.map(x => [x, x]), o[0], () => {}) : text("Qiymat", f.v === "ball" ? "80" : "", null, { size: 10 }); return v.box; };
      box.append(field()); return { box: h("div", { class: "cond" }, f.box, op.box, box), get: () => [f.v, op.v, v.v] };
    };
    const a = cond(1, "ball"), b = cond(2, "sinf"), join = pick("Ikkinchi shart", [["", "yo'q"], ["AND", "AND \u2014 ikkalasi ham"], ["OR", "OR \u2014 kamida bittasi"]], "", v => { b.box.hidden = !v; }); b.box.hidden = true;
    const run = () => {
      const cs = [a.get(), ...(join.v ? [b.get()] : [])];
      for (const c of cs) { if (c[2] === "") { say("Qiymatni yozing."); return; } if (c[0] === "ball" && (isNaN(c[2]) || c[1] === "LIKE")) { say("Ball \u2014 son. Uni =, <, > kabi belgilar va son bilan solishtiring."); return; } }
      const res = LOGIC.query(cs, join.v), q = c => `${c[0]} ${c[1]} ${c[0] === "ball" ? c[2] : `'${c[2]}${c[1] === "LIKE" ? "%" : ""}'`}`;
      sql.textContent = `SELECT * FROM oquvchi\nWHERE ${cs.map(q).join(`\n  ${join.v} `)};`;
      fill(out, table(Object.values(COLS).map(c => c[0]), res)); say(`${res.length} ta yozuv topildi.`);
      goals.forEach((g, i) => { const want = PUPILS.filter(g); if (want.length === res.length && want.every(r => res.includes(r)) && (i !== 3 || cs.some(c => c[1] === "LIKE"))) done(i); });
    };
    root.append(a.box, join.box, b.box, row(btn("So'rovni bajarish", run, "main"), btn("Hamma yozuv", () => { sql.textContent = "SELECT * FROM oquvchi;"; fill(out, table(Object.values(COLS).map(c => c[0]), PUPILS)); say("10 ta yozuv."); })), sql, out);
    sql.textContent = "SELECT * FROM oquvchi;"; fill(out, table(Object.values(COLS).map(c => c[0]), PUPILS));
  }
});

// ---- 10. Sampling ----
LOGIC.audioBytes = (hz, bit, ch, sec) => (hz * bit * ch * sec) / 8;
LOGIC.quant = (v, bit) => { const n = 2 ** bit - 1; return (Math.round(((v + 1) / 2) * n) / n) * 2 - 1; };
LAB(10, {
  t: "To'lqinni raqamga aylantiring",
  i: "Kulrang chiziq \u2014 asl tovush, yashil pog'ona \u2014 kompyuter yozib olgani. Chastota va razryadni o'zgartirib, tovushni eshiting (avval balandlikni pasaytiring).",
  tasks: ["Eng past va eng yuqori chastotada tovushni eshitib solishtiring.", "Razryadni 2 bit qilib eshiting: shovqinni sezdingizmi?", "3 daqiqalik stereo yozuv hajmini 40 MB dan kam, 20 MB dan ko'p qilib sozlang."],
  run({ root, done, say }) {
    const rates = [4000, 8000, 11025, 22050, 44100], heard = new Set(); let ac = null, node = null;
    const r = slider("Diskretlash chastotasi", 0, 4, 1, 1, i => num(rates[i]) + " Hz", () => show()), b = slider("Razryad", 1, 16, 1, 4, v => `${v} bit (${num(2 ** v)} daraja)`, () => show()), ch = pick("Kanal", [[1, "Mono"], [2, "Stereo"]], 1, () => show()), sec = slider("Davomiyligi", 10, 300, 10, 180, v => (v >= 60 ? Math.floor(v / 60) + " daq " : "") + (v % 60 ? (v % 60) + " s" : ""), () => show());
    const wave = t => 0.62 * Math.sin(2 * Math.PI * 440 * t) + 0.3 * Math.sin(2 * Math.PI * 1320 * t), size = stat("Siqilmagan fayl hajmi"), form = h("p", { class: "formula" });
    const cv = canvas(210, "Tovush to'lqini", (c, w, H) => {
      const span = 0.0046, y = v => H / 2 - v * (H / 2 - 12), hz = rates[r.v], n = Math.max(1, Math.round(span * hz));
      c.lineWidth = 1.5; c.strokeStyle = css("--soft"); c.beginPath(); for (let i = 0; i <= w; i++) { const v = y(wave((i / w) * span)); i ? c.lineTo(i, v) : c.moveTo(i, v); } c.stroke();
      c.strokeStyle = css("--board"); c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < n; i++) { const v = y(LOGIC.quant(wave(i / hz), b.v)); i ? c.lineTo((i / n) * w, v) : c.moveTo(0, v); c.lineTo(((i + 1) / n) * w, v); } c.stroke();
    });
    const show = () => { const hz = rates[r.v], B = LOGIC.audioBytes(hz, b.v, +ch.v, sec.v); size.set(num(B / 1e6, 1) + " MB"); fill(form, `${num(hz)} \u00d7 ${b.v} bit \u00d7 ${ch.v} kanal \u00d7 ${sec.v} s \u00f7 8 = ${num(B)} bayt`); cv.paint(); cv.say(`Tovush to'lqini: ${num(hz)} Hz, ${b.v} bit`); if (sec.v === 180 && ch.v === "2" && B < 40e6 && B > 20e6) done(2); };
    const off = () => { if (node) { try { node.stop(); } catch { /* already stopped */ } node = null; } };
    const play = orig => {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { say("Bu brauzer tovush chiqara olmaydi. Grafikdan foydalaning."); return; }
      ac = ac || new AC(); ac.resume(); off(); const hz = rates[r.v], len = Math.floor(ac.sampleRate * 1.2), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) { const t = i / ac.sampleRate, e = Math.min(1, t * 30, (1.2 - t) * 30); d[i] = 0.25 * e * (orig ? wave(t) : LOGIC.quant(wave(Math.floor(t * hz) / hz), b.v)); }
      node = ac.createBufferSource(); node.buffer = buf; node.connect(ac.destination); node.start();
      if (!orig) { heard.add(r.v); if (heard.has(0) && heard.has(4)) done(0); if (b.v === 2) done(1); }
      say(orig ? "Asl tovush." : `${num(hz)} Hz, ${b.v} bit yozuv.`);
    };
    cleanups.push(() => { off(); if (ac) ac.close(); });
    root.append(r.box, b.box, cv.el, row(btn("Yozuvni eshitish", () => play(false), "main"), btn("Aslini eshitish", () => play(true))), ch.box, sec.box, form, grid(size.box)); show();
  }
});

// ---- 11. Nearest neighbours ----
LOGIC.knn = (pts, p, k) => { const near = pts.map(q => [Math.hypot(q[0] - p[0], q[1] - p[1]), q[2]]).sort((a, b) => a[0] - b[0]).slice(0, k), n = near.filter(x => x[1] === 0).length; return near.length ? (n * 2 === near.length ? near[0][1] : n * 2 > near.length ? 0 : 1) : null; };
const FRUIT_TEST = [[0.2, 0.75, 0], [0.32, 0.85, 0], [0.28, 0.6, 0], [0.4, 0.7, 0], [0.7, 0.35, 1], [0.82, 0.25, 1], [0.62, 0.2, 1], [0.75, 0.48, 1]];
LAB(11, {
  t: "Modelni o'zingiz o'qiting",
  i: "Meva turini tanlang va maydonni bosib misol qo'shing. Fon rangi model qarorini ko'rsatadi. \"Sinash\" 8 ta yangi mevada tekshiradi. Mevalar o'ylab topilgan (DEMO).",
  tasks: ["Kamida 6 ta misol qo'shib, sinovda 8 tadan 8 ta to'g'ri natija oling.", "Ataylab noto'g'ri misollar qo'shib, natijani 5 ta yoki undan pastga tushiring."],
  run({ root, done, say }) {
    const names = ["Olma", "Nok"]; let pts = [], tested = false, kx = 0.5, ky = 0.5, keys = false;
    const cls = pick("Qo'shiladigan misol", [[0, "Olma (doira)"], [1, "Nok (uchburchak)"]], 0, () => {}), k = pick("Nechta qo'shniga qaraydi", [[1, "1"], [3, "3"], [5, "5"]], 3, () => cv.paint()), n = stat("Misollar"), acc = stat("Sinov natijasi");
    const mark = (c, x, y, t, r) => { c.beginPath(); if (t === 0) c.arc(x, y, r, 0, 7); else { c.moveTo(x, y - r); c.lineTo(x + r, y + r); c.lineTo(x - r, y + r); c.closePath(); } };
    const cv = canvas(320, "Mevalar xaritasi", (c, w, H) => {
      const g = 16; if (pts.length) for (let x = 0; x < w; x += g) for (let y = 0; y < H; y += g) { const t = LOGIC.knn(pts, [(x + g / 2) / w, 1 - (y + g / 2) / H], +k.v); c.fillStyle = t === 0 ? css("--tintA") : css("--tintB"); c.fillRect(x, y, g, g); }
      c.fillStyle = css("--ink"); c.font = "14px sans-serif"; c.fillText(uz("og'irroq \u2192"), w - 78, H - 10); c.fillText("\u2191 shirinroq", 8, 18);
      for (const [x, y, t] of pts) { mark(c, x * w, (1 - y) * H, t, 8); c.fillStyle = t === 0 ? css("--red") : css("--board"); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); }
      if (tested) for (const [x, y, t] of FRUIT_TEST) { const ok = LOGIC.knn(pts, [x, y], +k.v) === t; mark(c, x * w, (1 - y) * H, t, 11); c.strokeStyle = css("--ink"); c.lineWidth = 2; c.stroke(); c.fillStyle = css("--ink"); c.font = "bold 16px sans-serif"; c.fillText(ok ? "\u2713" : "\u2717", x * w + 13, (1 - y) * H + 6); }
      if (keys) { c.strokeStyle = css("--ink"); c.lineWidth = 2; c.beginPath(); c.moveTo(kx * w - 12, (1 - ky) * H); c.lineTo(kx * w + 12, (1 - ky) * H); c.moveTo(kx * w, (1 - ky) * H - 12); c.lineTo(kx * w, (1 - ky) * H + 12); c.stroke(); }
    });
    cv.el.classList.add("click"); cv.el.tabIndex = 0; cv.el.setAttribute("role", "application");
    const put = (x, y) => { pts.push([x, y, +cls.v]); tested = false; upd(); say(`${names[+cls.v]} qo'shildi: og'irlik ${Math.round(x * 100)}, shirinlik ${Math.round(y * 100)}.`); };
    const upd = () => { n.set(`${pts.filter(p => !p[2]).length} olma, ${pts.filter(p => p[2]).length} nok`); if (!tested) acc.set("\u2013"); cv.paint(); cv.say(`Mevalar xaritasi, ${pts.length} ta misol. Strelkalar bilan nuqtani suring, Enter bilan qo'shing.`); };
    cv.el.addEventListener("click", e => { const r = cv.el.getBoundingClientRect(); if (e.detail === 0) return; put((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); });
    cv.el.addEventListener("keydown", e => { const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (d) { kx = Math.min(1, Math.max(0, kx + d[0])); ky = Math.min(1, Math.max(0, ky + d[1])); keys = true; e.preventDefault(); e.stopPropagation(); cv.paint(); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); keys = true; put(kx, ky); } });
    root.append(cls.box, k.box, cv.el, row(btn("Sinash", () => { if (!pts.some(p => p[2] === 0) || !pts.some(p => p[2] === 1)) { say("Avval ikkala mevadan ham misol qo'shing."); return; } tested = true; const ok = FRUIT_TEST.filter(q => LOGIC.knn(pts, q, +k.v) === q[2]).length; acc.set(`${ok} / 8`, ok < 6 ? "bad" : "good"); upd(); if (ok === 8 && pts.length >= 6) done(0); if (ok <= 5 && pts.length >= 2) done(1); say(ok === 8 ? "Model hamma yangi mevani topdi. Endi uni noto'g'ri misollar bilan adashtirib ko'ring." : `Model ${8 - ok} ta mevada adashdi. O'sha joyga to'g'ri misol qo'shib ko'ring.`); }, "main"), btn("Oxirgisini olish", () => { pts.pop(); tested = false; upd(); }), btn("Tozalash", () => { pts = []; tested = false; upd(); say(""); })), grid(n.box, acc.box)); upd();
  }
});

// ---- 12. Impact ----
const IMPACT = [
  { t: "Shahar banki filiallarini yopib, ilovaga o'tdi. Navbatda turish kerak emas, to'lov tunda ham ishlaydi.", k: 0, w: "Mijoz vaqtini tejaydi va xizmatdan istalgan payt foydalanadi." },
  { t: "Filialda ishlagan 12 kassirning ish o'rni qisqardi.", k: 3, w: "Bu xodimga zarar. Yechimi: yangi kasbga qayta o'qitish." },
  { t: "Telefonidan foydalana olmaydigan nafaqaxo'r endi to'lovni o'zi qila olmayapti.", k: 1, w: "Mijozlar bir xil emas: bittasiga qulaylik, boshqasiga to'siq." },
  { t: "Dasturchi uyidan turib ishlayapti va yo'lga ketadigan 2 soatini tejayapti.", k: 2, w: "Masofaviy ishning xodimga foydasi." },
  { t: "Onlayn do'kondan olingan poyabzal kichik chiqdi, qaytarish esa bir hafta oldi.", k: 1, w: "Xaridor mahsulotni kiyib ko'ra olmaydi. Shuning uchun qaytarish sharti oldindan o'qiladi." },
  { t: "Uydan ishlaydigan xodimga kechqurun ham xabar kelaveradi, u dam ola olmayapti.", k: 3, w: "Ish va shaxsiy vaqt chegarasi yo'qoldi." },
  { t: "Qishloqdagi hunarmand internetda sahifa ochib, buyumlarini butun mamlakatga sota boshladi.", k: 2, w: "Ishlab daromad qilayotgan odam uchun bozor kengaydi." },
  { t: "Xaridor uch do'kon narxini bir daqiqada solishtirib, arzonini tanladi.", k: 0, w: "Tanlov va narx shaffofligi mijozga foyda." }
];
LAB(12, {
  t: "Kimga foyda, kimga zarar?",
  i: "Vaziyatni o'qing. U kimga ta'sir qilyapti va foydami yoki zararmi? Vaziyatlar o'ylab topilgan (DEMO).",
  tasks: ["8 ta vaziyatning hammasini ajrating.", "Kamida 7 tasini to'g'ri toping."],
  run(ctx) { sorter(ctx, IMPACT, ["Mijozga foyda", "Mijozga zarar", "Ishlovchiga foyda", "Ishlovchiga zarar"], 7); }
});

// ---- 13. Routing ----
const NODES = { A: [60, 130, "Maktab"], B: [200, 50, "R1"], C: [200, 210, "R2"], D: [360, 50, "R3"], E: [360, 210, "R4"], F: [520, 130, "Server"] };
const LINKS = [["A", "B", 2], ["A", "C", 4], ["B", "C", 1], ["B", "D", 7], ["C", "E", 3], ["D", "E", 2], ["D", "F", 1], ["E", "F", 5]];
LOGIC.route = (links, from, to) => {
  const dist = { [from]: 0 }, prev = {}, open = new Set([from]), shut = new Set();
  while (open.size) { const u = [...open].sort((a, b) => dist[a] - dist[b])[0]; open.delete(u); shut.add(u); for (const [a, b, w] of links) { const v = a === u ? b : b === u ? a : null; if (!v || shut.has(v)) continue; if (dist[u] + w < (dist[v] ?? Infinity)) { dist[v] = dist[u] + w; prev[v] = u; open.add(v); } } }
  if (!(to in dist)) return null; const path = [to]; while (path[0] !== from) path.unshift(prev[path[0]]); return { path, cost: dist[to] };
};
LAB(13, {
  t: "Paketni manzilga yetkazing",
  i: "Chiziqni bosib aloqani uzing yoki tiklang. Raqam \u2014 kechikish, millisekundda. Router eng tez yo'lni tanlaydi.",
  tasks: ["Paketni yuboring va eng tez yo'l vaqtini ko'ring.", "Tanlangan yo'ldagi bitta aloqani uzib, paketni boshqa yo'ldan yetkazing.", "Eng kam sondagi aloqani uzib, serverni butunlay ajrating."],
  run({ root, done, say }) {
    const cut = new Set(), svg = s("svg", { viewBox: "0 0 580 260", class: "net", role: "group", "aria-label": "Tarmoq xaritasi" }), dot = s("circle", { r: 9, class: "pkt", cx: 60, cy: 130, visibility: "hidden" }), t = stat("Eng tez yo'l"), ms = stat("Kechikish"); let stop = null;
    const live = () => LINKS.filter((_, i) => !cut.has(i)), els = LINKS.map(([a, b, w], i) => {
      const [x1, y1] = NODES[a], [x2, y2] = NODES[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, flip = () => { cut.has(i) ? cut.delete(i) : cut.add(i); show(); const r = LOGIC.route(live(), "A", "F"); say(r ? `Aloqa ${cut.has(i) ? "uzildi" : "tiklandi"}. Eng tez yo'l: ${r.cost} ms.` : "Serverga yo'l qolmadi."); if (!r && cut.size === 2) done(2); };
      return s("g", { class: "link", tabindex: 0, role: "button", onclick: flip, onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } } }, s("line", { x1, y1, x2, y2, class: "hit" }), s("line", { x1, y1, x2, y2, class: "wire" }), s("rect", { x: mx - 14, y: my - 12, width: 28, height: 24, rx: 6 }), s("text", { x: mx, y: my + 5 }, w));
    });
    svg.append(...els, ...Object.values(NODES).map(([x, y, n], i) => s("g", { class: "node" }, s("circle", { cx: x, cy: y, r: i === 0 || i === 5 ? 34 : 24 }), s("text", { x, y: y + 5 }, n))), dot);
    const show = () => { const r = LOGIC.route(live(), "A", "F"), on = new Set(); if (r) r.path.slice(1).forEach((v, i) => { const u = r.path[i]; on.add(LINKS.findIndex(l => (l[0] === u && l[1] === v) || (l[0] === v && l[1] === u))); }); els.forEach((e, i) => { e.setAttribute("class", "link" + (cut.has(i) ? " cut" : on.has(i) ? " on" : "")); e.setAttribute("aria-label", `${NODES[LINKS[i][0]][2]} \u2013 ${NODES[LINKS[i][1]][2]}, ${LINKS[i][2]} ms, ${cut.has(i) ? "uzilgan" : "ishlayapti"}`); }); t.set(r ? r.path.map(p => NODES[p][2]).join(" \u2192 ") : "Yo'l yo'q", r ? "" : "bad"); ms.set(r ? r.cost + " ms" : "\u2013"); return r; };
    const send = () => { const r = show(); if (stop) stop(); if (!r) { say("Paket yetib bormadi: hamma yo'l uzilgan."); return; } let i = 0, p = 0; dot.setAttribute("visibility", "visible"); stop = every(30, () => { const a = NODES[r.path[i]], b = NODES[r.path[i + 1]]; p += 0.06; if (p > 1) p = 1; dot.setAttribute("cx", a[0] + (b[0] - a[0]) * p); dot.setAttribute("cy", a[1] + (b[1] - a[1]) * p); if (p === 1) { i++; p = 0; if (i === r.path.length - 1) { stop(); say(`Paket ${r.cost} ms da yetib keldi: ${r.path.map(q => NODES[q][2]).join(", ")}.`); done(0); if (cut.size) done(1); } } }); };
    root.append(svg, grid(t.box, ms.box), row(btn("Paketni yuborish", send, "main"), btn("Hamma aloqani tiklash", () => { cut.clear(); show(); say(""); }))); show();
  }
});
