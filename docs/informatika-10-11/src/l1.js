// ---- 1. Validation ----
const CHECKS = {
  bor: ["Mavjudlik", () => v => v !== ""],
  tur: ["Tur: faqat raqam", () => v => /^\d+$/.test(v)],
  oraliq: ["Oraliq: 6\u201318", () => v => +v >= 6 && +v <= 18],
  uzun: ["Uzunlik: 9 ta belgi", () => v => v.length === 9],
  format: ["Format: 2 harf va 7 raqam", () => v => /^[A-Z]{2}\d{7}$/.test(v)]
};
// Every check except "bor" skips an empty value, as real forms do.
LOGIC.validate = (v, on) => on.find(k => (k === "bor" || v !== "") && !CHECKS[k][1]()(v)) || null;
const VFIELDS = {
  yosh: { t: "O'quvchi yoshi", c: ["bor", "tur", "oraliq", "uzun"], d: [["15", 1], ["250", 0], ["o'n besh", 0], ["", 0], ["3", 0], ["16", 0, "aslida 15"]] },
  tel: { t: "Telefon (kodi bilan 9 raqam)", c: ["bor", "tur", "uzun", "oraliq"], d: [["901234567", 1], ["90123456", 0], ["90l234567", 0], ["", 0], ["9012345678", 0], ["901234576", 0, "aslida 901234567"]] },
  pas: { t: "Pasport seriyasi va raqami", c: ["bor", "tur", "uzun", "format"], d: [["AA1234567", 1], ["A1234567", 0], ["AAA123456", 0], ["", 0], ["1234567AA", 0], ["AA1234576", 0, "aslida AA1234567"]] }
};
LAB(1, {
  t: "Xatoni kompyuterga tuttiring",
  i: "Maydonni tanlang va tekshiruvlarni yoqing. Jadvalda qaysi qiymat ushlangani darhol ko'rinadi.",
  tasks: ["\"O'quvchi yoshi\" maydonida 4 ta yaroqsiz qiymatning hammasini ushlang.",
    "Pasport maydonida xuddi shuni faqat 2 ta tekshiruv bilan bajaring.",
    "Hech bir tekshiruv ushlay olmaydigan xatoni toping va yonidagi tugmani bosing."],
  run({ root, done, say }) {
    let f = "yosh", on = []; const opts = h("div", { class: "checks" }), out = h("div");
    const show = () => {
      const F = VFIELDS[f];
      fill(out, table(["Kiritilgan qiymat", "Tekshiruv natijasi", "Aslida", ""], F.d.map(([v, ok, real]) => {
        const e = LOGIC.validate(v, on);
        const caught = e ? h("span", { class: "good" }, "Ushlandi: " + CHECKS[e][0].split(":")[0].toLowerCase()) : "O'tkazib yuborildi";
        return [h("code", null, v || "(bo'sh)"), caught, ok ? "To'g'ri qiymat" : real ? "Yozishda xato, " + real : "Yaroqsiz",
          e ? "" : btn("Buni ushlab bo'lmaydi", () => {
            if (real) { done(2); say("Topdingiz. Qiymat qoidaga mos, lekin rost emas. Uni faqat verifikatsiya \u2014 asl manba bilan solishtirish topadi."); }
            else say(ok ? "Bu to'g'ri qiymat, uni ushlash kerak emas." : "Buni validatsiya ushlay oladi. Yana bitta tekshiruvni yoqib ko'ring.");
          }, "small")];
      })));
      const bad = F.d.filter(d => !d[1] && !d[2]), all = bad.every(d => LOGIC.validate(d[0], on)), harm = F.d.some(d => d[1] && LOGIC.validate(d[0], on));
      if (harm) say("Diqqat: bu tekshiruv to'g'ri qiymatni ham rad etyapti.");
      else if (all) { say("Hamma yaroqsiz qiymat ushlandi."); if (f === "yosh") done(0); if (f === "pas" && on.length === 2) done(1); }
      else say("");
    };
    const setup = () => { on = []; fill(opts, VFIELDS[f].c.map(k => check(CHECKS[k][0], false, v => { on = v ? [...on, k] : on.filter(x => x !== k); show(); }).box)); show(); };
    root.append(pick("Maydon", Object.entries(VFIELDS).map(([k, x]) => [k, x.t]), f, v => { f = v; setup(); }).box, opts, out);
    setup();
  }
});

// ---- 2. Compiler and interpreter ----
const PROG = [["a = 6"], ["b = 4"], ["chiqar a + b", "10"], ["chiqar a * b", "24"], ["chiqar \"Tayyor\"", "Tayyor"]];
LOGIC.translate = (mode, errs, ready) => {
  const ev = [];
  if (mode === "k") {
    if (!ready) PROG.forEach((_, i) => ev.push({ i, k: errs.includes(i) ? "err" : "tr" }));
    if (errs.length) return ev;
    PROG.forEach((p, i) => ev.push({ i, k: "run", out: p[1] }));
  } else for (let i = 0; i < PROG.length; i++) {
    if (errs.includes(i)) { ev.push({ i, k: "err" }); break; }
    ev.push({ i, k: "tr" }, { i, k: "run", out: PROG[i][1] });
  }
  return ev;
};
LAB(2, {
  t: "Ikki tarjimon poygasi",
  i: "Qatorga xato qo'ying, tarjimonni tanlang va bajaring. Kompilyator avval hammasini tarjima qiladi, interpretator qatorma-qator yuradi.",
  tasks: ["Xatosiz dasturni ikkala tarjimonda ham oxirigacha bajaring.",
    "Faqat 4-qatorga xato qo'yib, interpretator nimalarni chiqarib ulgurganini ko'ring.",
    "Ikkita xato qo'yib, kompilyatordan xatolar ro'yxatini oling."],
  run({ root, done, say }) {
    let errs = [], stop = null, ready = false; const ok = new Set();
    const lines = PROG.map((p, i) => {
      const code = h("code", null, p[0]), st = h("span", { class: "note" });
      const c = check("xato", false, v => { errs = v ? [...errs, i].sort() : errs.filter(x => x !== i); ready = false; code.textContent = v ? p[0].replace(/[=+*"]/, "?") : p[0]; clear(); });
      return { el: h("li", null, code, st, c.box), st };
    });
    const out = h("pre", { class: "screen" }), a = stat("Tarjima qadami"), b = stat("Bajarish qadami");
    const clear = () => { if (stop) stop(); lines.forEach(l => { l.el.className = ""; l.st.textContent = ""; }); out.textContent = ""; a.set("0"); b.set("0"); };
    const mode = pick("Tarjimon", [["i", "Interpretator"], ["k", "Kompilyator"]], "i", () => { ready = false; clear(); say(""); });
    const go = btn("Bajarish", () => {
      clear(); say(""); const m = mode.v, ev = LOGIC.translate(m, errs, ready && m === "k"); let n = 0, tr = 0, rn = 0; const now = errs.slice();
      stop = every(330, () => {
        const e = ev[n++];
        if (!e) {
          stop(); const bad = now.length;
          if (m === "k") {
            if (bad) { say(`Kompilyator ${bad} ta xato topdi (${now.map(x => x + 1).join(", ")}-qator). Dastur umuman ishga tushmadi.`); if (bad >= 2) done(2); }
            else { say(ready ? "Tayyor fayl bor edi, shuning uchun tarjima takrorlanmadi." : "Tarjima bir marta qilindi va tayyor fayl saqlandi. Yana bir marta bajarib, tarjima qadamini solishtiring."); ready = true; ok.add("k"); }
          } else if (bad) { say(`Interpretator ${now[0] + 1}-qatorda to'xtadi. Undan oldingi qatorlar bajarilib bo'lgan.`); if (bad === 1 && now[0] === 3) done(1); }
          else { say("Bajarildi. Interpretator har safar qaytadan tarjima qiladi."); ok.add("i"); }
          if (ok.size === 2) done(0);
          return;
        }
        const L = lines[e.i]; lines.forEach(l => l.el.classList.remove("cur")); L.el.classList.add("cur");
        if (e.k === "err") { L.el.classList.add("bad"); L.st.textContent = " xato"; tr++; }
        else if (e.k === "tr") { L.st.textContent = " tarjima qilindi"; tr++; }
        else { L.st.textContent = " bajarildi"; rn++; if (e.out) out.textContent += e.out + "\n"; }
        a.set(tr); b.set(rn);
      });
    }, "main");
    root.append(mode.box, h("ol", { class: "code" }, lines.map(l => l.el)), row(go), grid(a.box, b.box), h("p", { class: "note" }, "Ekranga chiqqan natija:"), out);
    clear();
  }
});

// ---- 3. Greenhouse ----
LOGIC.control = (t, goal, act) => (t < goal - 1 ? 1 : t > goal + 1 ? -1 : (act === 1 && t >= goal) || (act === -1 && t <= goal) ? 0 : act);
LOGIC.heat = (t, out, act) => t + 0.04 * (out - t) + act * 1.3;
LAB(3, {
  t: "Issiqxonani kompyuter boshqaradi",
  i: "\"Boshlash\" ni bosing va grafikni kuzating. Qizil chiziq \u2014 haqiqiy harorat, uzuq chiziq \u2014 kerakli harorat.",
  tasks: ["Tashqarida 0 \u00b0C yoki sovuqroq qiling va tizim haroratni me'yorda ushlashini kuting.",
    "Datchikni buzib, haqiqiy haroratni kerakligidan kamida 8 \u00b0C uzoqlashtiring.",
    "Datchikni tuzatib, harorat o'zi me'yorga qaytishini ko'ring."],
  run({ root, done, say }) {
    let T, act, stuck, hist, stop = null, good = 0, broke = false;
    const o = slider("Tashqaridagi harorat", -5, 45, 1, 8, v => v + " \u00b0C", () => { good = 0; upd(); }), g = slider("Kerakli harorat", 16, 30, 1, 22, v => v + " \u00b0C", () => { good = 0; upd(); });
    const A = stat("1. Datchik o'lchaydi"), B = stat("2. Mikroprotsessor solishtiradi"), C = stat("3. Qurilma ishlaydi");
    const cv = canvas(200, "Harorat grafigi", (c, w, H) => {
      const y = v => H - 8 - ((v + 15) / 95) * (H - 16), x = i => 38 + (i / 139) * (w - 44);
      c.font = "13px sans-serif"; c.lineWidth = 1;
      for (const v of [0, 20, 40, 60]) { c.strokeStyle = css("--line"); c.beginPath(); c.moveTo(38, y(v)); c.lineTo(w - 6, y(v)); c.stroke(); c.fillStyle = css("--soft"); c.fillText(v + "\u00b0", 4, y(v) + 4); }
      const line = (k, col, dash) => { c.strokeStyle = col; c.lineWidth = 2.5; c.setLineDash(dash); c.beginPath(); hist.forEach((p, i) => (i ? c.lineTo(x(i), y(p[k])) : c.moveTo(x(i), y(p[k])))); c.stroke(); c.setLineDash([]); };
      line(1, css("--board"), [7, 5]); line(0, css("--red"), []);
    });
    const upd = () => {
      const q = stuck ?? T; act = LOGIC.control(q, g.v, act); const r = Math.round(q);
      A.set(r + " \u00b0C" + (stuck != null ? " (qotgan)" : ""), stuck != null ? "bad" : "");
      B.set(q < g.v - 1 ? `Sovuq: ${r} < ${g.v}` : q > g.v + 1 ? `Issiq: ${r} > ${g.v}` : "Me'yorda");
      C.set(act === 1 ? "Isitkich yoniq" : act === -1 ? "Sovitkich yoniq" : "Hammasi o'chiq");
    };
    const tick = () => {
      upd(); T = LOGIC.heat(T, o.v, act); hist.push([T, g.v]); if (hist.length > 140) hist.shift(); cv.paint();
      cv.say(`Harorat grafigi: ichkarida ${Math.round(T)} \u00b0C, kerakli ${g.v} \u00b0C`);
      const near = Math.abs(T - g.v) < 2; good = near && stuck == null ? good + 1 : 0;
      if (good === 30 && o.v <= 0) { done(0); say("Tashqarida sovuq, ichkarida me'yor. Isitkich yonib-o'chib, haroratni ushlab turibdi."); }
      if (stuck != null && Math.abs(T - g.v) >= 8) { if (!broke) say(`Ichkarida ${Math.round(T)} \u00b0C, lekin kompyuter hamon ${Math.round(stuck)} \u00b0C deb o'ylayapti.`); broke = true; done(1); }
      if (broke && good === 20) { done(2); say("Datchik tuzalgach, teskari aloqa tiklandi va harorat me'yorga qaytdi."); }
    };
    const run = btn("Boshlash", () => { if (stop) { stop(); stop = null; run.textContent = "Davom ettirish"; } else { stop = every(120, tick); run.textContent = uz("To'xtatish"); } }, "main");
    const fault = btn("Datchikni buzish", () => { stuck = stuck == null ? T : null; good = 0; fault.textContent = stuck == null ? "Datchikni buzish" : "Datchikni tuzatish"; say(stuck == null ? "Datchik tuzatildi." : `Datchik ${Math.round(T)} \u00b0C da qotdi. Endi tashqi haroratni keskin o'zgartiring.`); upd(); });
    const init = () => { T = 15; act = 0; stuck = null; hist = [[T, g.v]]; good = 0; broke = false; fault.textContent = "Datchikni buzish"; upd(); cv.paint(); };
    root.append(o.box, g.box, grid(A.box, B.box, C.box), cv.el, row(run, fault, btn("Qaytadan", () => { init(); say(""); })));
    init();
  }
});

// ---- 4. Phishing ----
const MAIL = [
  { t: "[[Tabriklaymiz, telefon yutdingiz!]] [[10 daqiqa ichida]] sovga-yutuq.example saytiga kirib, [[karta raqamingizni yozing]].", k: 1, w: "Kutilmagan yutuq, shoshirish va karta raqamini so'rash \u2014 uchta belgi birdan." },
  { t: "Ertaga 10-A sinfda 3-dars o'rniga informatika bo'ladi. Savol bo'lsa, sinf rahbaringizdan so'rang.", k: 0, w: "Hech narsa so'ramayapti, shoshirmayapti va tekshirish yo'lini aytyapti." },
  { t: "Bank xavfsizlik xizmati: [[hisobingiz bloklandi!]] Ochish uchun hozir kelgan [[SMS kodni shu raqamga yuboring]].", k: 1, w: "Bank SMS kodni hech qachon so'ramaydi. Qo'rqitish esa o'ylashga vaqt qoldirmaslik uchun." },
  { t: "Siz olgan kitobning muddati 3-mart kuni tugaydi. Kutubxonaga kelib uzaytirishingiz mumkin.", k: 0, w: "Havola ham, maxfiy ma'lumot so'rovi ham yo'q." },
  { t: "Salom, bu men, [[yangi raqamim]]. [[Zudlik bilan pul kerak]], keyin tushuntiraman. [[Hech kimga aytma]].", k: 1, w: "Do'stingizning eski raqamiga qo'ng'iroq qilib tekshiring. Sir saqlashni so'rash ham belgi." },
  { t: "Parolingiz 2 daqiqa oldin o'zgartirildi. Buni siz qilmagan bo'lsangiz, ilovani o'zingiz ochib, parolni yangilang.", k: 0, w: "Xabar havolaga undamayapti, ilovani o'zingiz ochishni aytyapti. Baribir ilovada tekshirib ko'rish to'g'ri." }
];
LAB(4, {
  t: "Soxta xabarni toping",
  i: "Har bir xabarni o'qing va qaror qiling. Javobdan keyin shubhali joylar bo'yaladi. Xabarlar o'quv uchun o'ylab topilgan.",
  tasks: ["6 ta xabarning hammasini ajrating.", "Kamida 5 tasini to'g'ri toping."],
  run(ctx) { sorter(ctx, MAIL, ["Xavfsiz", "Soxta"], 5); }
});

// ---- 5. Digital divide ----
const SCHOOLS = { a: ["1-maktab", 70, 40, 60], b: ["2-maktab", 30, 80, 50], c: ["3-maktab", 90, 85, 35] };
LOGIC.reach = (sch, add) => Math.min(...sch.slice(1).map((v, i) => Math.min(100, v + add[i] * 6)));
LOGIC.best = sch => { let m = 0; for (let a = 0; a <= 10; a++) for (let b = 0; a + b <= 10; b++) m = Math.max(m, LOGIC.reach(sch, [a, b, 10 - a - b])); return m; };
LAB(5, {
  t: "10 ball mablag'ni taqsimlang",
  i: "Onlayn darsga ulanish uchun qurilma, internet va ko'nikma birga kerak. Har ball bitta shartni 6 % ga oshiradi. Sonlar o'ylab topilgan (DEMO).",
  tasks: ["Hamma 10 ballni qurilmaga berib, natija o'zgargan-o'zgarmaganini ko'ring.", "Bitta maktabda eng yaxshi natijaga yeting.", "Boshqa maktabda ham eng yaxshi natijaga yeting."],
  run({ root, done, say }) {
    let k = "a"; const won = new Set(), names = ["Qurilma", "Internet", "Ko'nikma"], left = stat("Qolgan ball"), res = stat("Darsga ulandi");
    const dots = h("div", { class: "dots", role: "img" }), S = names.map((n, i) => slider(n, 0, 10, 1, 0, v => v + " ball", v => { const over = S.reduce((q, x) => q + x.v, 0) - 10; if (over > 0) S[i].set(v - over); show(); }));
    const bars = names.map(stat);
    const show = () => {
      const sch = SCHOOLS[k], a = S.map(x => x.v), rest = 10 - a[0] - a[1] - a[2], r = LOGIC.reach(sch, a), v = sch.slice(1).map((x, i) => Math.min(100, x + a[i] * 6)), low = v.indexOf(Math.min(...v));
      left.set(rest); res.set(r + " / 100"); bars.forEach((b, i) => b.set(v[i] + " %", i === low ? "bad" : ""));
      dots.setAttribute("aria-label", uz(`100 o'quvchidan ${r} nafari ulandi`)); dots.replaceChildren(...Array.from({ length: 100 }, (_, i) => h("i", { class: i < r ? "on" : null })));
      if (rest) { say(`Eng zaif shart: ${names[low].toLowerCase()}. Yana ${rest} ball bor.`); return; }
      if (k === "a" && a[0] === 10) done(0);
      if (r === LOGIC.best(sch)) { won.add(k); done(1); if (won.size > 1) done(2); say("Bu 10 ball bilan eng yaxshi natija. Uchala shart deyarli tenglashdi."); }
      else say(`Yanada yaxshiroq bo'lishi mumkin. Natijani ${names[low].toLowerCase()} cheklab turibdi.`);
    };
    root.append(pick("Maktab", Object.entries(SCHOOLS).map(([q, x]) => [q, x[0]]), k, v => { k = v; S.forEach(x => x.set(0)); show(); }).box, ...S.map(x => x.box), grid(left.box, ...bars.map(b => b.box), res.box), dots);
    show();
  }
});

// ---- 6. Transfer time ----
LOGIC.seconds = (mb, mbit, users) => (mb * 8 * users) / mbit;
LAB(6, {
  t: "Fayl necha soniyada keladi?",
  i: "Fayl, tezlik va foydalanuvchilar sonini o'zgartiring. Pastdagi masalani avval daftarda yeching, keyin javobni kiriting.",
  tasks: ["Modelda yuklash vaqtini aynan 40 soniya qilib sozlang.", "Bitta masalani to'g'ri yeching.", "Jami 3 ta masalani to'g'ri yeching."],
  run({ root, done, say }) {
    const time = stat("Yuklash vaqti"), real = stat("Bir kishiga tezlik"), f = h("p", { class: "formula" }), bar = h("div", { class: "bar" }, h("i")); let stop = null;
    const show = () => { const t = LOGIC.seconds(m.v, +sp.v, u.v); time.set(num(t, 1) + " s"); real.set(num(+sp.v / u.v, 1) + " Mbit/s"); fill(f, `${m.v} MB \u00d7 8 \u00f7 ${sp.v} Mbit/s` + (u.v > 1 ? ` \u00d7 ${u.v} kishi` : "") + ` = ${num(t, 1)} soniya`); if (stop) stop(); bar.firstChild.style.width = 0; if (t === 40) done(0); };
    const m = slider("Fayl hajmi", 25, 1000, 25, 100, v => v + " MB", () => show()), sp = pick("Tezlik", [[10, "10 Mbit/s"], [50, "50 Mbit/s"], [100, "100 Mbit/s"], [500, "500 Mbit/s"]], 50, () => show()), u = slider("Bir vaqtda yuklayotganlar", 1, 20, 1, 1, v => v + " kishi", () => show());
    const go = btn("Yuklashni ko'rish (10 baravar tez)", () => { if (stop) stop(); const t = LOGIC.seconds(m.v, +sp.v, u.v); let p = 0; stop = every(50, () => { p += 0.5 / t; bar.firstChild.style.width = Math.min(100, p * 100) + "%"; if (p >= 1) stop(); }); });
    let Q, solved = 0; const task = h("p", { class: "big" }), ans = text("Javob, soniyada", "", null, { inputmode: "numeric", size: 8 });
    const ask = () => { const a = [50, 100, 200, 250, 500][Math.floor(Math.random() * 5)], b = [10, 20, 40, 50, 100][Math.floor(Math.random() * 5)]; Q = [a, b]; fill(task, `Fayl ${a} MB, tezlik ${b} Mbit/s, bitta foydalanuvchi. Necha soniya?`); ans.el.value = ""; };
    const chk = () => {
      if (!/^\d+([.,]\d+)?$/.test(ans.v)) { say("Avval javobni son bilan yozing."); return; }
      const r = LOGIC.seconds(Q[0], Q[1], 1), v = +ans.v.replace(",", ".");
      if (Math.abs(v - r) < 0.05) { solved++; done(1); if (solved >= 3) done(2); say(`To'g'ri: ${Q[0]} \u00d7 8 \u00f7 ${Q[1]} = ${num(r, 1)}. Yechilgan masalalar: ${solved}.`); ask(); }
      else say(Math.abs(v - r / 8) < 0.05 ? "8 ga ko'paytirish esdan chiqdi: fayl baytda, tezlik bitda." : "Hali emas. Formula: MB \u00d7 8 \u00f7 Mbit/s.");
    };
    ans.el.addEventListener("keydown", e => { if (e.key === "Enter") chk(); });
    root.append(m.box, sp.box, u.box, f, grid(time.box, real.box), bar, row(go), h("hr"), task, ans.box, row(btn("Tekshirish", chk, "main"), btn("Boshqa masala", () => { ask(); say(""); })));
    show(); ask();
  }
});

// ---- 7. Expert system ----
const FACTS = ["ekran yonmayapti", "tebranish seziladi", "zaryadga qo'ysa, belgi chiqadi", "zaryadga qo'ysa, belgi chiqmaydi", "rozetka va kabel ishlaydi", "telefon suvga tushgan"];
const RULES = [[["ekran yonmayapti", "tebranish seziladi"], "ekran nosoz"], [["ekran yonmayapti", "zaryadga qo'ysa, belgi chiqadi"], "batareya zaryadi tugagan"],
  [["zaryadga qo'ysa, belgi chiqmaydi", "rozetka va kabel ishlaydi"], "batareya yoki zaryad uyasi nosoz"], [["telefon suvga tushgan", "ekran yonmayapti"], "ichiga suv kirgan"], [["ichiga suv kirgan"], "yoqmasdan ustaga olib borish kerak"]];
LOGIC.forward = (facts, rules) => { const known = [...facts], log = []; for (let more = true; more;) { more = false; rules.forEach((r, i) => { if (!known.includes(r[1]) && r[0].every(c => known.includes(c))) { known.push(r[1]); log.push(i); more = true; } }); } return { known, log }; };
LOGIC.backward = (goal, facts, rules, seen = []) => {
  if (facts.includes(goal)) return { goal, ok: true, by: null, need: [] };
  let first = null;
  for (let i = 0; i < rules.length; i++) if (rules[i][1] === goal && !seen.includes(i)) { const need = rules[i][0].map(c => LOGIC.backward(c, facts, rules, [...seen, i])), t = { goal, ok: need.every(n => n.ok), by: i, need }; if (t.ok) return t; first = first || t; }
  return first || { goal, ok: false, by: null, need: [] };
};
LAB(7, {
  t: "\"Telefon nega yonmayapti?\" ekspert tizimi",
  i: "Dalillarni belgilang. To'g'ri zanjir dalildan xulosaga boradi, teskari zanjir taxmindan dalilga qaytadi.",
  tasks: ["Shunday dalillarni belgilangki, tizim \"yoqmasdan ustaga olib borish kerak\" desin.", "Teskari zanjirda \"ekran nosoz\" taxminini tasdiqlang.", "O'z qoidangizni qo'shing va u ishga tushsin."],
  run({ root, done, say }) {
    const rules = RULES.map(r => [r[0].slice(), r[1]]); let facts = [], mode = "f";
    const list = h("ol", { class: "rules" }), out = h("div", { class: "result" }), goal = pick("Taxmin", [], "", () => show()); goal.box.hidden = true;
    const goals = () => { const v = goal.v; fill(goal.el, [...new Set(rules.map(r => r[1]))].map(g => h("option", { value: g }, g))); if (v) goal.set(v); };
    const tree = t => h("li", { class: t.ok ? "good" : "bad" }, `${t.goal}: ${t.ok ? "tasdiqlandi" : "tasdiq yo'q"}` + (t.by != null ? ` (${t.by + 1}-qoida)` : ""), t.need.length ? h("ul", null, t.need.map(tree)) : null);
    const show = () => {
      const F = LOGIC.forward(facts, rules), T = mode === "b" ? LOGIC.backward(goal.v, facts, rules) : null;
      fill(list, rules.map((r, i) => h("li", { class: mode === "f" && F.log.includes(i) ? "good" : null }, h("b", null, "AGAR "), r[0].join(" VA "), h("b", null, " BO'LSA, U HOLDA "), r[1])));
      if (T) { fill(out, h("ul", { class: "tree" }, tree(T))); if (goal.v === "ekran nosoz" && T.ok) done(1); }
      else fill(out, F.log.length ? h("ol", null, F.log.map(i => h("li", null, `${i + 1}-qoida ishladi: ${rules[i][1]}`))) : "Hozircha hech bir qoida ishlamadi: shartlarning hammasi bajarilishi kerak.");
      if (mode === "f") { if (F.known.includes(RULES[4][1])) done(0); if (F.log.some(i => i >= RULES.length)) done(2); }
    };
    const m = pick("Usul", [["f", "To'g'ri zanjir: dalildan xulosaga"], ["b", "Teskari zanjir: taxmindan dalilga"]], "f", v => { mode = v; goal.box.hidden = v === "f"; show(); });
    const opts = [["", "(yo'q)"], ...FACTS.map(f => [f, f])], c1 = pick("AGAR", opts.slice(1), FACTS[0], () => {}), c2 = pick("VA", opts, "", () => {}), th = text("U HOLDA", "", null, { maxlength: 60, placeholder: "masalan: zaryadlab ko'ring" });
    root.append(h("p", { class: "note" }, "Dalillar"), h("div", { class: "checks" }, FACTS.map(f => check(f, false, v => { facts = v ? [...facts, f] : facts.filter(x => x !== f); show(); }).box)), m.box, goal.box, out,
      h("p", { class: "note" }, "Bilimlar bazasi"), list, h("p", { class: "note" }, "Yangi qoida"), c1.box, c2.box, th.box,
      row(btn("Qoidani qo'shish", () => { if (!th.v) { say("Avval xulosani yozing."); th.el.focus(); return; } rules.push([[...new Set([c1.v, c2.v].filter(Boolean))], th.v]); th.el.value = ""; goals(); show(); say(`${rules.length}-qoida qo'shildi. Endi uning shartlarini belgilang.`); }, "main")));
    goals(); show();
  }
});
