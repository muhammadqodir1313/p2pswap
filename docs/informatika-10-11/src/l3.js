// ---- 14. Critical path ----
const JOBS = [["A", "Reja tuzish", 2, []], ["B", "Intervyu olish", 3, ["A"]], ["C", "Rasmga olish", 2, ["A"]], ["D", "Matn yozish", 4, ["B"]], ["E", "Sahifalash", 3, ["C", "D"]], ["F", "Chop etish", 1, ["E"]]];
LOGIC.plan = days => {
  const at = {}; JOBS.forEach(([k, , , pre], i) => { const s0 = Math.max(0, ...pre.map(p => at[p].end)); at[k] = { start: s0, end: s0 + days[i] }; });
  const total = Math.max(...Object.values(at).map(x => x.end));
  [...JOBS].reverse().forEach(([k], i) => { const d = days[JOBS.length - 1 - i], next = JOBS.filter(j => j[3].includes(k)).map(j => at[j[0]].late), le = next.length ? Math.min(...next) : total; at[k].late = le - d; at[k].slack = at[k].late - at[k].start; });
  return { at, total };
};
LAB(14, {
  t: "Maktab gazetasi necha kunda chiqadi?",
  i: "Ishlar muddatini o'zgartiring va jadvalni kuzating. Uzuq chiziq \u2014 zaxira vaqt.",
  tasks: ["Boshlang'ich holatda kritik yo'ldagi ishlarni belgilab, tekshiring.", "\"Rasmga olish\" ishini ham kritik qilib qo'ying.", "Jami ko'pi bilan 3 kun tejab, loyihani 10 kunga sig'diring."],
  run({ root, done, say }) {
    const base = JOBS.map(j => j[2]), tot = stat("Loyiha muddati"), cutS = stat("Tejaldi"), svg = s("svg", { class: "gantt", role: "img" }); let shown = false, mine = [];
    const S = JOBS.map(j => slider(`${j[0]}. ${j[1]}` + (j[3].length ? ` (${j[3].join(", ")} dan keyin)` : ""), 1, 9, 1, j[2], v => v + " kun", () => show()));
    const boxes = JOBS.map(j => check(j[0], false, v => { mine = v ? [...mine, j[0]] : mine.filter(x => x !== j[0]); }));
    const show = () => {
      const days = S.map(x => x.v), P = LOGIC.plan(days), W = 640, L = 150, u = (W - L - 10) / Math.max(14, P.total), H = JOBS.length * 34 + 26; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.replaceChildren();
      const step = P.total > 20 ? 5 : 2; for (let d = 0; d <= Math.max(14, P.total); d += step) svg.append(s("line", { x1: L + d * u, x2: L + d * u, y1: 0, y2: H - 22, class: "tick" }), s("text", { x: L + d * u, y: H - 6, class: "day" }, d));
      JOBS.forEach(([k, n], i) => { const j = P.at[k], y = i * 34 + 6, crit = shown && j.slack === 0; svg.append(s("text", { x: 0, y: y + 16 }, `${k}. ${n}`), s("rect", { x: L + j.start * u, y, width: Math.max(2, days[i] * u - 2), height: 22, rx: 4, class: crit ? "crit" : "job" })); if (j.slack) svg.append(s("line", { x1: L + j.end * u, x2: L + (j.end + j.slack) * u, y1: y + 11, y2: y + 11, class: "slack" })); });
      svg.setAttribute("aria-label", uz(`Gantt jadvali, jami ${P.total} kun. ` + JOBS.map(([k, n]) => `${n}: ${P.at[k].start}\u2013${P.at[k].end}-kun, zaxira ${P.at[k].slack}`).join("; ")));
      const saved = days.reduce((q, d, i) => q + Math.max(0, base[i] - d), 0); tot.set(P.total + " kun"); cutS.set(saved + " kun", saved > 3 ? "bad" : "");
      if (P.at.C.slack === 0) { done(1); say("Endi ikkita kritik yo'l bor: C kechiksa ham, loyiha kechikadi."); }
      if (P.total <= 10 && saved <= 3) { done(2); say("Sig'di. Kritik bo'lmagan ishni qisqartirish yordam bermasdi."); }
      return P;
    };
    root.append(svg, grid(tot.box, cutS.box), h("fieldset", null, h("legend", null, "Qaysi ishlar kritik yo'lda?"), h("div", { class: "checks" }, boxes.map(b => b.box)), row(btn("Tekshirish", () => {
      if (!mine.length) { say("Avval ishlarni belgilang."); return; }
      const P = LOGIC.plan(S.map(x => x.v)), right = JOBS.map(j => j[0]).filter(k => P.at[k].slack === 0), ok = right.length === mine.length && right.every(k => mine.includes(k)), first = S.every((x, i) => x.v === base[i]);
      if (ok) { shown = true; show(); if (first) done(0); say(`To'g'ri: ${right.join(" \u2192 ")}. Ular qizil bilan ajratildi.`); } else say("Hali emas. Har bir zanjirni boshidan oxirigacha qo'shib chiqing va eng uzunini oling.");
    }, "main"))), ...S.map(x => x.box), row(btn("Boshlang'ich holat", () => { S.forEach((x, i) => x.set(base[i])); shown = false; show(); say(""); })));
    show();
  }
});

// ---- 15. Testing ----
const PROGRAMS = [
  { t: "1-dastur: ball", rule: "0 dan 100 gacha butun ballni qabul qiladi, qolganini rad etadi.", run: x => (/^-?\d+$/.test(x) && +x >= 0 && +x < 100 ? "Qabul qilindi" : "Rad etildi"), ok: x => (/^-?\d+$/.test(x) && +x >= 0 && +x <= 100 ? "Qabul qilindi" : "Rad etildi"), edge: [0, 100], why: "Dasturchi `<= 100` o'rniga `< 100` yozgan." },
  { t: "2-dastur: yosh", rule: "6 yoshdan 18 yoshgacha qabul qiladi, qolganini rad etadi.", run: x => (/^-?\d+$/.test(x) && +x >= 5 && +x <= 18 ? "Qabul qilindi" : "Rad etildi"), ok: x => (/^-?\d+$/.test(x) && +x >= 6 && +x <= 18 ? "Qabul qilindi" : "Rad etildi"), edge: [6, 18], why: "Dastur 5 yoshni ham qabul qilyapti: chegara bittaga adashgan." },
  { t: "3-dastur: juft yoki toq", rule: "Har qanday butun sonning juft yoki toqligini aytadi. Butun son bo'lmasa, rad etadi.", run: x => (!/^-?\d+$/.test(x) ? "Rad etildi" : +x % 2 === 1 ? "Toq" : "Juft"), ok: x => (!/^-?\d+$/.test(x) ? "Rad etildi" : +x % 2 ? "Toq" : "Juft"), edge: [0], why: "Manfiy toq sonda qoldiq 1 emas, \u22121 chiqadi. Dasturchi manfiy sonni sinamagan." }
];
LOGIC.programs = PROGRAMS;
LAB(15, {
  t: "Yashirin xatoni toping",
  i: "Dastur qoidasini o'qing, qiymat kiriting va javobini qoidaga solishtiring. Noto'g'ri javobni ko'rsangiz, \"Bu xato!\" tugmasini bosing.",
  tasks: ["1-dasturdagi xatoni toping.", "2-dasturdagi xatoni toping.", "3-dasturdagi xatoni toping."],
  run({ root, done, say }) {
    let n = 0, log = []; const rule = h("p", { class: "big" }), out = h("div"), val = text("Test qiymati", "", null, { size: 10, maxlength: 12 });
    const kind = x => { const P = PROGRAMS[n]; return !/^-?\d+$/.test(x) ? "noto'g'ri tur" : P.edge.includes(+x) ? "chegaraviy" : n === 2 ? (+x < 0 ? "manfiy" : "oddiy") : +x < P.edge[0] || +x > P.edge[1] ? "oraliqdan tashqari" : "oddiy"; };
    const show = () => fill(out, log.length ? table(["Qiymat", "Turi", "Dastur javobi", ""], log.map(x => [h("code", null, x), kind(x), PROGRAMS[n].run(x), btn("Bu xato!", () => {
      const P = PROGRAMS[n]; if (P.run(x) !== P.ok(x)) { done(n); fill(out, h("div", { class: "result good" }, `Topdingiz, ${log.length} ta test bilan. `, rich(P.why)), n < 2 ? row(btn("Keyingi dastur", () => { prog.set(n + 1); load(n + 1); }, "main")) : null); say("Xato topildi."); } else say("Bu javob qoidaga mos. Yana qidiring.");
    }, "small")])) : h("p", { class: "note" }, "Hali test yo'q."));
    const load = i => { n = i; log = []; fill(rule, PROGRAMS[n].rule); val.el.value = ""; say(""); show(); };
    const go = () => { if (val.v === "") { say("Avval qiymat yozing."); return; } if (!log.includes(val.v)) log.push(val.v); val.el.value = ""; val.el.focus(); say(log.length === 6 ? "Maslahat: oraliqning eng chetidagi va undan bitta narigi qiymatlarni sinang." : ""); show(); };
    val.el.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    const prog = pick("Dastur", PROGRAMS.map((p, i) => [i, p.t]), 0, v => load(+v)); root.append(prog.box, rule, val.box, row(btn("Sinash", go, "main")), out); load(0);
  }
});

// ---- 16. Bitmap and vector ----
LOGIC.imageBytes = (px, bit) => (px * px * bit) / 8;
LAB(16, {
  t: "Rastr va vektorni kattalashtiring",
  i: "Ikkala rasmda bitta barg chizilgan. Kattalashtirib, chetlariga qarang.",
  tasks: ["Rasmni kamida 8 marta kattalashtirib, piksellarni ko'ring.", "O'lcham 2 baravar oshsa, fayl necha baravar oshadi? Topib, javobni kiriting.", "4 ta ishga mos rasm turini to'g'ri tanlang."],
  run({ root, done, say }) {
    const shape = (c, k) => { c.save(); c.scale(k, k); c.fillStyle = "#1f7a55"; c.beginPath(); c.moveTo(12, 88); c.bezierCurveTo(8, 40, 40, 8, 90, 10); c.bezierCurveTo(94, 60, 62, 94, 12, 88); c.fill(); c.strokeStyle = "#f2c94c"; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 88); c.quadraticCurveTo(40, 50, 78, 24); c.stroke(); c.fillStyle = "#c43d2e"; c.beginPath(); c.arc(56, 62, 7, 0, 7); c.fill(); c.restore(); };
    const sizes = [16, 32, 64, 128, 256], px = slider("Rastr o'lchami", 0, 4, 1, 2, i => `${sizes[i]} \u00d7 ${sizes[i]} piksel`, () => show()), bit = pick("Rang chuqurligi", [[1, "1 bit: 2 rang"], [3, "3 bit: 8 rang"], [8, "8 bit: 256 rang"], [24, "24 bit: 16,7 mln rang"]], 24, () => show()), z = slider("Kattalashtirish", 1, 16, 1, 1, v => v + "\u00d7", () => show());
    const size = stat("Rastr hajmi (siqilmagan)"), S = 260, view = (c, w, H, draw) => { const k = Math.min(w, H), f = z.v; c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); c.translate(w / 2 - k * f * (0.5 + 0.0 * f), H / 2 - k * f * 0.5); if (f > 1) { const o = 0.28 * k * f * (1 - 1 / f); c.translate(-o * 0.6, o * 0.2); } draw(c, k * f); c.restore(); };
    const R = canvas(S, "Rastr rasm", (c, w, H) => { const n = sizes[px.v], t = document.createElement("canvas"); t.width = t.height = n; const g = t.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); shape(g, n / 100); const im = g.getImageData(0, 0, n, n), d = im.data, b = +bit.v, q = (v, l) => Math.round((v / 255) * l) * (255 / l); for (let i = 0; i < d.length; i += 4) { if (b === 1) { const v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 > 150 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = v; } else if (b === 3) for (const j of [0, 1, 2]) d[i + j] = q(d[i + j], 1); else if (b === 8) { d[i] = q(d[i], 7); d[i + 1] = q(d[i + 1], 7); d[i + 2] = q(d[i + 2], 3); } } g.putImageData(im, 0, 0); view(c, w, H, (x, k) => { x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, k, k); }); });
    const V = canvas(S, "Vektor rasm", (c, w, H) => view(c, w, H, (x, k) => { x.fillStyle = "#fff"; x.fillRect(0, 0, k, k); shape(x, k / 100); }));
    const show = () => { const B = LOGIC.imageBytes(sizes[px.v], +bit.v); size.set(B < 1000 ? num(B) + " bayt" : num(B / 1000, 1) + " KB"); R.paint(); V.paint(); R.say(`Rastr rasm, ${sizes[px.v]} piksel, ${z.v} marta kattalashgan`); V.say(`Vektor rasm, ${z.v} marta kattalashgan, chetlari tiniq`); if (z.v >= 8) { done(0); say("Rastrda kataklar ko'rindi, vektor esa har safar qaytadan chiziladi va tiniq qoladi."); } };
    const ans = text("O'lcham 2 baravar oshsa, hajm necha baravar oshadi?", "", null, { inputmode: "numeric", size: 6 }), J = [["Sayohat fotosurati", "r"], ["Do'kon peshtaxtasi uchun logotip", "v"], ["Yo'l belgisi chizmasi", "v"], ["Kameradan olingan portret", "r"]], P = J.map(([n]) => pick(n, [["", "tanlang"], ["r", "Rastr"], ["v", "Vektor"]], "", () => {}));
    root.append(px.box, bit.box, z.box, h("div", { class: "two" }, h("figure", null, R.el, h("figcaption", null, "Rastr")), h("figure", null, V.el, h("figcaption", null, "Vektor"))), grid(size.box), ans.box,
      row(btn("Javobni tekshirish", () => { if (ans.v === "") { say("Avval son yozing."); return; } if (ans.v === "4") { done(1); say("To'g'ri: eni ham, bo'yi ham 2 baravar, demak 2 \u00d7 2 = 4 baravar."); } else say("Hajm raqamini 64 va 128 pikselda solishtiring."); })), h("hr"), ...P.map(p => p.box),
      row(btn("Tanlovni tekshirish", () => { const bad = J.filter((j, i) => P[i].v !== j[1]); if (P.some(p => !p.v)) say("Hammasini tanlang."); else if (bad.length) say(`Qayta o'ylang: ${bad.map(b => b[0].toLowerCase()).join(", ")}.`); else { done(2); say("Hammasi to'g'ri. Foto \u2014 rastr, turli o'lchamda chiqadigan chizma \u2014 vektor."); } }, "main"))); show();
  }
});

// ---- 17. Keyframes ----
LOGIC.tween = (keys, f, ease) => {
  const K = [...keys].sort((a, b) => a.f - b.f); if (f <= K[0].f) return K[0]; const last = K[K.length - 1]; if (f >= last.f) return last;
  const i = K.findIndex(k => k.f > f), a = K[i - 1], b = K[i]; let t = (f - a.f) / (b.f - a.f); if (ease) t = t * t * (3 - 2 * t);
  return { f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r: a.r + (b.r - a.r) * t };
};
LAB(17, {
  t: "To'pni jonlantiring",
  i: "Kadrni tanlang, to'pni joylashtiring va \"Kalit kadr qo'yish\" ni bosing. Oradagi kadrlarni kompyuter o'zi chizadi. Animatsiya 48 kadr, 24 fps \u2014 2 soniya.",
  tasks: ["48-kadrga ikkinchi kalit kadr qo'yib, to'pni chapdan o'ngga yuboring va o'ynating.", "O'rtaga kalit kadr qo'shib, to'pni sakrating.", "Tezlanishni yoqib, qayta o'ynating va izlar orasidagi farqni ko'ring."],
  run({ root, done, say }) {
    let keys = [{ f: 0, x: 10, y: 0, r: 9 }], stop = null;
    const F = slider("Kadr", 0, 48, 1, 0, v => v + "-kadr", v => { const p = LOGIC.tween(keys, v, ease.v); X.set(p.x); Y.set(p.y); Z.set(p.r); draw(); }), X = slider("Gorizontal o'rni", 5, 95, 1, 10, v => Math.round(v) + " %", () => draw(true)), Y = slider("Balandligi", 0, 80, 1, 0, v => Math.round(v) + " %", () => draw(true)), Z = slider("To'p kattaligi", 4, 16, 1, 9, v => Math.round(v), () => draw(true)), ease = check("Tezlanish: asta boshlanib, asta to'xtaydi", false, () => draw()), skin = check("Oraliq kadrlar izini ko'rsatish", true, () => draw());
    let live = false; const draw = own => { live = !!own; cv.paint(); }, list = h("div", { class: "row keys" });
    const cv = canvas(260, "Animatsiya sahnasi", (c, w, H) => {
      const g = H - 22, ball = (p, fillc, a) => { const r = p.r * 2.1; c.globalAlpha = a; c.beginPath(); c.arc((p.x / 100) * w, g - r - (p.y / 100) * (g - 40), r, 0, 7); if (fillc) { c.fillStyle = fillc; c.fill(); } else { c.strokeStyle = css("--board"); c.lineWidth = 1.5; c.stroke(); } c.globalAlpha = 1; };
      c.fillStyle = css("--line"); c.fillRect(0, g, w, 3); if (skin.v && keys.length > 1) for (let f = 0; f <= 48; f += 3) ball(LOGIC.tween(keys, f, ease.v), null, 0.5); ball(live ? { x: X.v, y: Y.v, r: Z.v } : LOGIC.tween(keys, F.v, ease.v), css("--red"), 1);
    });
    const show = () => { fill(list, h("span", { class: "note" }, "Kalit kadrlar:"), keys.map(k => btn(`${k.f}`, () => { F.set(k.f); X.set(k.x); Y.set(k.y); Z.set(k.r); draw(); }, "small"))); draw(); };
    const play = btn("O'ynatish", () => { if (stop) stop(); if (keys.length < 2) { say("Harakat uchun kamida ikkita kalit kadr kerak. Kadrni 48 ga suring, to'pni ko'chiring va kalit kadr qo'ying."); return; } let f = 0; stop = every(1000 / 24, () => { F.set(f); draw(); if (f++ >= 48) { stop(); const K = [...keys].sort((a, b) => a.f - b.f), a = K[0], z = K[K.length - 1]; if (z.x - a.x >= 30) done(0); if (K.slice(1, -1).some(k => k.y >= a.y + 20 && k.y >= z.y + 20)) done(1); if (ease.v && z.x - a.x >= 30) done(2); say(ease.v ? "Izlar chetlarda zich, o'rtada siyrak: to'p asta boshlab, tezlashib, yana sekinlashdi." : "Izlar bir xil oraliqda: tezlik o'zgarmadi."); } }); }, "main");
    root.append(cv.el, F.box, X.box, Y.box, Z.box, row(btn("Kalit kadr qo'yish", () => { keys = keys.filter(k => k.f !== F.v); keys.push({ f: F.v, x: X.v, y: Y.v, r: Z.v }); keys.sort((a, b) => a.f - b.f); show(); say(`${F.v}-kadrga kalit kadr qo'yildi.`); }), play, btn("Qaytadan", () => { if (stop) stop(); keys = [{ f: 0, x: 10, y: 0, r: 9 }]; F.set(0); X.set(10); Y.set(0); Z.set(9); show(); say(""); })), list, h("div", { class: "checks" }, ease.box, skin.box)); show();
  }
});

// ---- 18. Mail merge ----
const PEOPLE = [["Aziza", "10-A", 92], ["Bekzod", "10-A", 47], ["Charos", "11-B", 78], ["Dilshod", "11-B", 51], ["Elyor", "10-A", 88], ["Feruza", "11-B", 64]].map(([Ism, Sinf, Ball]) => ({ Ism, Sinf, Ball }));
LOGIC.merge = (tpl, r) => tpl.replace(/\{AGAR\s+Ball\s*(>=|<=|>|<)\s*(\d+)\s*:([^|{}]*)\|([^{}]*)\}/g, (m, o, n, a, b) => ((o === ">=" ? r.Ball >= +n : o === "<=" ? r.Ball <= +n : o === ">" ? r.Ball > +n : r.Ball < +n) ? a : b).trim()).replace(/\u00ab(Ism|Sinf|Ball)\u00bb/g, (m, k) => r[k]);
LAB(18, {
  t: "Bitta matndan ko'p xat",
  i: "Matnga maydon qo'ying va xatlarni varaqlab ko'ring. Shartli gap: {AGAR Ball>=86: matn | boshqa matn}. Bu soddalashtirilgan ko'rinish, Word da xuddi shu ish IF maydoni bilan qilinadi. Ismlar o'ylab topilgan (DEMO).",
  tasks: ["Xatga \u00abIsm\u00bb va \u00abBall\u00bb maydonlarini qo'yib, kamida 2 ta xatni ko'ring.", "Filtr bilan faqat 55 dan past ball olganlarni qoldiring va birlashtiring.", "Shartli gap qo'shing: u ikki o'quvchida har xil chiqsin."],
  run({ root, done, say }) {
    let i = 0; const seen = new Set(), id = "f" + ++uid, ta = h("textarea", { id, rows: 6, spellcheck: "false", oninput: () => { seen.clear(); show(); } }, uz("Hurmatli o'quvchi!\nTest natijangiz tayyor.\n\nHurmat bilan, informatika o'qituvchisi"));
    const put = t => { const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText(t, a, b, "end"); ta.focus(); seen.clear(); show(); }, letter = h("div", { class: "letter" }), pos = h("p", { class: "note" }), all = h("div"), flt = pick("Filtr", [["", "Hammasi"], ["<55", "Ball 55 dan past"], [">=86", "Ball 86 va undan yuqori"], ["10-A", "Faqat 10-A"], ["11-B", "Faqat 11-B"]], "", () => { i = 0; seen.clear(); show(); });
    const people = () => PEOPLE.filter(p => !flt.v || (flt.v === "<55" ? p.Ball < 55 : flt.v === ">=86" ? p.Ball >= 86 : p.Sinf === flt.v)), left = t => /[\u00ab\u00bb{}]/.test(t);
    const show = () => { const P = people(); i = Math.min(i, P.length - 1); const t = LOGIC.merge(ta.value, P[i]); letter.textContent = t; fill(pos, `${i + 1} / ${P.length} xat \u2014 ${P[i].Ism}`); all.replaceChildren(); seen.add(P[i].Ism); if (/\u00abIsm\u00bb/.test(ta.value) && /\u00abBall\u00bb/.test(ta.value) && seen.size >= 2) done(0); if (/\{AGAR/.test(ta.value) && !left(t)) { const cond = (ta.value.match(/\{AGAR[^{}]*\}/g) || []).join(""); if (new Set(PEOPLE.map(p => LOGIC.merge(cond.replace(/\u00ab\w+\u00bb/g, ""), p))).size > 1) done(2); } if (left(t)) say("Diqqat: xatda ochilmagan maydon qoldi. Yozilishini tekshiring."); else say(""); };
    root.append(table(["Ism", "Sinf", "Ball"], PEOPLE.map(p => [p.Ism, p.Sinf, p.Ball])), h("label", { for: id, class: "note" }, "Asosiy hujjat"), ta, row(btn("\u00abIsm\u00bb", () => put("\u00abIsm\u00bb"), "small"), btn("\u00abSinf\u00bb", () => put("\u00abSinf\u00bb"), "small"), btn("\u00abBall\u00bb", () => put("\u00abBall\u00bb"), "small"), btn("Shartli gap", () => put(uz("{AGAR Ball>=86: Tabriklaymiz! | Ko'proq mashq qiling.}")), "small")), flt.box, pos, letter,
      row(btn("\u2190 Oldingi", () => { i = (i - 1 + people().length) % people().length; show(); }), btn("Keyingi \u2192", () => { i = (i + 1) % people().length; show(); }), btn("Birlashtirish", () => { const P = people(), L = P.map(p => LOGIC.merge(ta.value, p)); fill(all, h("div", { class: "letters" }, L.map(t => { const e = h("div", { class: "letter" }); e.textContent = t; return e; }))); if (flt.v === "<55") done(1); say(L.some(left) ? "Xatlarda ochilmagan maydon bor, yuborishdan oldin tuzating." : `${L.length} ta xat tayyor bo'ldi.`); }, "main")), all); show();
  }
});

// ---- 19. JavaScript playground ----
// check: source of a function that runs inside the sandboxed page and returns true when the task is solved.
const WEB = [
  { tasks: ["Sarlavhadagi \"Salom!\" matnini o'zingizniki bilan almashtiring.", "Tugma bosilganda sarlavha rangi ham o'zgarsin (`style.color`)."],
    code: `<h1 id="sarlavha">Salom!</h1>\n<button id="tugma">Bos</button>\n\n<script>\nconst tugma = document.getElementById("tugma");\nconst sarlavha = document.getElementById("sarlavha");\n\ntugma.onclick = function () {\n  sarlavha.textContent = "Bosildi";\n};\n</script>`,
    check: ["()=>{const t=$('sarlavha').textContent.trim();return t!==''&&t!=='Salom!'}", "()=>{$('tugma').click();return $('sarlavha').style.color!==''}"] },
  { tasks: ["5000 va 3 uchun natija 15000 chiqsin.", "Natija oldida \"Jami: \" so'zi tursin."],
    code: `<p>Narx: <input id="narx" value="5000"></p>\n<p>Soni: <input id="soni" value="3"></p>\n<button id="hisob">Hisoblash</button>\n<p id="natija"></p>\n\n<script>\ndocument.getElementById("hisob").onclick = function () {\n  const narx = document.getElementById("narx").value;\n  const soni = document.getElementById("soni").value;\n  document.getElementById("natija").textContent = narx + soni;\n};\n</script>`,
    check: ["()=>{$('narx').value='5000';$('soni').value='3';$('hisob').click();const a=/(^|\\D)15000$/.test($('natija').textContent.trim());$('narx').value='200';$('soni').value='4';$('hisob').click();return a&&/(^|\\D)800$/.test($('natija').textContent.trim())}", "()=>{$('narx').value='5000';$('soni').value='3';$('hisob').click();return /^Jami:\\s*15000$/.test($('natija').textContent.trim())}"] },
  { tasks: ["86 va undan yuqori ball uchun \"A'lo\", 55\u201385 uchun \"Yaxshi\", qolganiga \"Qayta topshiring\" chiqsin.", "7 ning ko'paytirish jadvali 10 qatorgacha chiqsin."],
    code: `<p>Ball: <input id="ball" value="90"></p>\n<button id="tekshir">Tekshirish</button>\n<p id="natija"></p>\n<ul id="jadval"></ul>\n\n<script>\ndocument.getElementById("tekshir").onclick = function () {\n  const ball = Number(document.getElementById("ball").value);\n  let javob = "Qayta topshiring";\n  if (ball >= 55) {\n    javob = "Yaxshi";\n  }\n  document.getElementById("natija").textContent = javob;\n};\n\nconst jadval = document.getElementById("jadval");\nfor (let i = 1; i <= 3; i++) {\n  const qator = document.createElement("li");\n  qator.textContent = "7 x " + i + " = " + 7 * i;\n  jadval.append(qator);\n}\n</script>`,
    check: ["()=>[[86,/^a.?lo$/i],[100,/^a.?lo$/i],[85,/^yaxshi$/i],[55,/^yaxshi$/i],[54,/^qayta topshiring$/i]].every(([b,r])=>{$('ball').value=b;$('tekshir').click();return r.test($('natija').textContent.trim())})", "()=>{const l=[...document.querySelectorAll('#jadval li')];return l.length===10&&/(^|\\D)70$/.test(l[9].textContent.trim())}"] },
  { tasks: ["`ortacha` funksiyasi massivning o'rtacha qiymatini qaytarsin.", "`engYuqori` nomli funksiya yozing: eng katta ballni qaytarsin."],
    code: `<p id="natija"></p>\n\n<script>\nconst ballar = [80, 65, 92, 47, 73];\n\nfunction ortacha(royxat) {\n  let yigindi = 0;\n  for (const b of royxat) {\n    yigindi = yigindi + b;\n  }\n  return yigindi;\n}\n\n// Bu yerga engYuqori funksiyasini yozing\n\ndocument.getElementById("natija").textContent =\n  "O'rtacha: " + ortacha(ballar);\n</script>`,
    check: ["()=>ortacha([2,4,6])===4&&ortacha([80,65,92,47,73])===71.4", "()=>engYuqori([3,9,4])===9&&engYuqori([-5,-2,-8])===-2"] },
  { tasks: ["Ism bo'sh bo'lsa, `xabar` da xato chiqsin va \"Qabul qilindi\" yozilmasin.", "Yosh 6 dan 18 gacha bo'lmasa, xato chiqsin.", "Telefon aynan 9 ta raqam bo'lmasa, xato chiqsin. To'g'ri ma'lumotda \"Qabul qilindi\" tursin."],
    code: `<p>Ism: <input id="ism"></p>\n<p>Yosh: <input id="yosh"></p>\n<p>Telefon: <input id="tel" placeholder="901234567"></p>\n<button id="yubor">Yuborish</button>\n<p id="xabar"></p>\n\n<script>\ndocument.getElementById("yubor").onclick = function () {\n  const ism = document.getElementById("ism").value;\n  const yosh = Number(document.getElementById("yosh").value);\n  const tel = document.getElementById("tel").value;\n  const xabar = document.getElementById("xabar");\n\n  // Bu yerga tekshiruvlarni yozing. Namuna:\n  // if (shart) { xabar.textContent = "Xato matni"; return; }\n\n  xabar.textContent = "Qabul qilindi";\n};\n</script>`,
    check: ["()=>T('Ali','15','901234567')&&F('','15','901234567')&&F('   ','15','901234567')", "()=>T('Ali','6','901234567')&&T('Ali','18','901234567')&&F('Ali','5','901234567')&&F('Ali','19','901234567')", "()=>T('Ali','15','901234567')&&F('Ali','15','90123456')&&F('Ali','15','9012345678')&&F('Ali','15','90123456a')"] }
];
// shortcut: guards only loops that use { }, enough for these exercises; use a worker if longer programs are needed.
LOGIC.guard = src => src.replace(/<script>([\s\S]*?)<\/script>/gi, (m, js) => "<script>" + js.replace(/\b(for|while)(\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*)\{|\bdo\s*\{/g, x => x + "if(++window.__n>200000)throw Error(\"Sikl to'xtamayapti. Shartni tekshiring.\");") + "</script>");
LOGIC.page = (src, checks, token) => `<!DOCTYPE html><meta charset="utf-8"><style>body{font:18px "Segoe UI",sans-serif;margin:14px;color:#14231e;background:#fff}input,button{font:inherit;padding:4px 10px}</style><script>window.__n=0;(()=>{const P=m=>parent.postMessage({lab:${token},...m},"*");window.onerror=(e,u,l)=>{P({err:String(e).replace("Uncaught ","")});return true};const L=console.log;console.log=(...a)=>{P({log:a.map(String).join(" ")});L(...a)}})()</script>${LOGIC.guard(src)}` + (checks ? `<script>(()=>{const $=i=>document.getElementById(i),S=(a,b,c)=>{$('ism').value=a;$('yosh').value=b;$('tel').value=c;$('xabar').textContent='';$('yubor').click();return $('xabar').textContent.trim()},T=(a,b,c)=>/^Qabul qilindi/.test(S(a,b,c)),F=(a,b,c)=>{const t=S(a,b,c);return t!==''&&!/^Qabul qilindi/.test(t)};const r=[${checks.map(c => `(()=>{window.__n=0;try{return !!(${c})()}catch(e){return false}})()`).join(",")}];parent.postMessage({lab:${token},res:r},"*")})()</script>` : "");
LAB(19, {
  t: "JavaScript ustaxonasi",
  i: "Kodni o'zgartiring va \"Ishga tushirish\" ni bosing. Natija va xatolar shu yerda chiqadi, topshiriqlar o'zi tekshiriladi.",
  tasks: n => WEB[n].tasks,
  run({ root, done, say, n }) {
    const W = WEB[n], id = "f" + ++uid, ta = h("textarea", { id, class: "editor", rows: 18, spellcheck: "false", autocapitalize: "off", wrap: "off" }, W.code), log = h("pre", { class: "screen", hidden: true }), view = h("iframe", { sandbox: "allow-scripts", title: "Natija", class: "page" }), hid = h("iframe", { sandbox: "allow-scripts", title: "Tekshiruv", hidden: true });
    let token = 0, failed = false;
    const run = () => { token = Date.now(); failed = false; log.hidden = true; log.textContent = ""; say("Tekshirilmoqda\u2026"); view.srcdoc = LOGIC.page(ta.value, null, token); hid.srcdoc = LOGIC.page(ta.value, W.check, token); };
    const hear = e => {
      const d = e.data; if (!d || d.lab !== token) return;
      if (e.source === view.contentWindow) { const line = d.err ? "Xato: " + d.err : d.log; if (line !== undefined) { log.hidden = false; log.textContent += line + "\n"; } if (d.err) { failed = true; say("Kodda xato bor, matni pastda. Qavs, qo'shtirnoq va nomlarni tekshiring."); } }
      else if (e.source === hid.contentWindow && d.res) { d.res.forEach((ok, i) => ok && done(i)); const k = d.res.filter(Boolean).length; if (!failed) say(k === d.res.length ? "Hamma topshiriq bajarildi!" : `${d.res.length} ta topshiriqdan ${k} tasi bajarildi.`); }
    };
    window.addEventListener("message", hear); cleanups.push(() => window.removeEventListener("message", hear));
    // Tab inserts spaces; Escape then Tab leaves the editor, so keyboard users are not trapped.
    let free = false; ta.addEventListener("keydown", e => { if (e.key === "Escape") { free = true; return; } if (e.key === "Tab" && !free && !e.shiftKey) { e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); } else if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); run(); } free = false; });
    root.append(h("label", { for: id, class: "note" }, "Kod (Ctrl+Enter \u2014 ishga tushirish, Esc keyin Tab \u2014 maydondan chiqish)"), ta, row(btn("Ishga tushirish", run, "main"), btn("Boshlang'ich kod", () => { ta.value = W.code; run(); })), h("p", { class: "note" }, "Natija"), view, log, hid); view.srcdoc = LOGIC.page(W.code, null, -1);
  }
});
