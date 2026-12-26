// Content and lab logic checks: node --test test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
const src = ["core.js", "d1.js", "d2.js", "d3.js", "l1.js", "l2.js", "l3.js"].map(f => readFileSync(new URL(f, import.meta.url), "utf8")).join("\n");
const X = vm.runInThisContext(`(()=>{${src}\nreturn {LOGIC,CHAPTERS,LABS,SCHOOLS,RULES,VFIELDS,SHEET,LINKS,PUPILS,FRUIT_TEST,JOBS,PROGRAMS,PEOPLE,WEB}})()`);
const L = X.LOGIC, ch = Object.values(X.CHAPTERS), lessons = ch.flatMap(c => c.L);

test("19 chapters, 60 complete lessons, one lab per chapter", () => {
  assert.deepEqual(Object.keys(X.CHAPTERS).map(Number), Array.from({ length: 19 }, (_, i) => i + 1));
  assert.equal(lessons.length, 60); assert.equal(Object.keys(X.LABS).length, 19);
  for (const c of ch) assert.ok(c.t && c.a && c.L.some(l => l.lab), c.t);
  for (const l of lessons) { for (const k of "tghaw") assert.ok(l[k]?.length > 5, `${l.t}: ${k}`); assert.equal(l.p.length, 5, l.t); assert.ok(l.q.length >= 2, l.t); for (const s of [l.g, l.h, l.a, l.w, ...l.p, ...l.q.flat()]) assert.equal(s.split("`").length % 2, 1, s); }
  for (const q of lessons.flatMap(l => l.q)) { assert.equal(q.length, 5, q[0]); assert.equal(new Set(q.slice(1, 4)).size, 3, q[0]); }
});
test("1: validation catches bad values but not a plausible typo", () => {
  const caught = (f, on) => X.VFIELDS[f].d.filter(d => L.validate(d[0], on));
  for (const [f, on] of [["yosh", ["bor", "oraliq"]], ["pas", ["bor", "format"]], ["tel", ["bor", "tur", "uzun"]]]) { assert.equal(caught(f, on).length, 4); assert.ok(caught(f, on).every(d => !d[1] && !d[2])); }
});
test("2: compiler lists every error, interpreter stops at the first", () => {
  assert.equal(L.translate("k", [1, 3]).filter(e => e.k === "err").length, 2); assert.ok(!L.translate("k", [1]).some(e => e.k === "run"));
  assert.deepEqual(L.translate("i", [3]).filter(e => e.out).map(e => e.out), ["10"]); assert.equal(L.translate("k", [], true).filter(e => e.k === "tr").length, 0);
});
test("3: control holds the goal in cold and heat, and fails with a stuck sensor", () => {
  const sim = (out, stuck) => { let t = 15, a = 0; for (let i = 0; i < 400; i++) { a = L.control(stuck ?? t, 22, a); t = L.heat(t, out, a); } return t; };
  assert.ok(Math.abs(sim(-5) - 22) < 2 && Math.abs(sim(45) - 22) < 2); assert.ok(Math.abs(sim(8, 15) - 22) > 8);
});
test("5, 6: budget model and transfer time", () => { assert.deepEqual(Object.values(X.SCHOOLS).map(L.best), [76, 68, 89]); assert.equal(L.reach(X.SCHOOLS.a, [10, 0, 0]), 40); assert.equal(L.seconds(100, 50, 1), 16); assert.equal(L.seconds(500, 100, 1), 40); });
test("7: forward and backward chaining agree", () => {
  const f = ["telefon suvga tushgan", "ekran yonmayapti"]; assert.deepEqual(L.forward(f, X.RULES).log, [3, 4]); assert.ok(L.backward(X.RULES[4][1], f, X.RULES).ok); assert.ok(!L.backward("ekran nosoz", f, X.RULES).ok);
  assert.ok(!L.backward("a", [], [[["b"], "a"], [["a"], "b"]]).ok);
});
test("8: formulas, references and errors", () => {
  const e = (x, more) => L.sheet({ A1: "2", A2: "3", A3: "matn", Z9: x, ...more })("Z9");
  for (const [x, y] of [["=A1+A2*4", 14], ["=-2^2", 4], ["=2^3^2", 64], ["=SUM(A1:A3)", 5], ["=AVERAGE(A1:A2)", 2.5], ["=IF(A1>1;\"ha\";1/0)", "ha"], ["=if(and(a1=2,a2=3),1,0)", 1], ["=COUNTIF(A1:A3;\">2\")", 1], ["=SUMIF(A1:A2;\">=3\")", 3], ["=VLOOKUP(3;A1:A2;1;FALSE)", 3], ["=VLOOKUP(9;A1:A2;1;FALSE)", "#N/A"], ["=1/0", "#DIV/0!"], ["=A3+1", "#VALUE!"], ["=FOO(1)", "#NAME?"], ["=(1+2", "#XATO"], ["=1 @ 2", "#XATO"], ["=Z9", "#AYLANMA"]]) assert.equal(e(x), y, x);
  assert.equal(L.shift("=$A2*B$1+\"A1\"", 1, 1), "=$A3*C$1+\"A1\""); assert.equal(L.shift("=A1", 0, -1), "=#REF!");
  const c = { ...X.SHEET, C2: "=VLOOKUP(A2;$A$8:$C$10;2;FALSE)" }; for (const r of [3, 4, 5]) c["C" + r] = L.shift(c.C2, 0, r - 2); assert.deepEqual([2, 3, 4, 5].map(r => L.sheet(c)("C" + r)), ["Daftar", "Ruchka", "Qalam", "Daftar"]);
});
test("9: AND narrows, OR widens, LIKE matches the start", () => { const a = ["ball", ">", "80"], b = ["sinf", "=", "10-A"]; assert.equal(L.query([a], "").length, 5); assert.equal(L.query([a, b], "AND").length, 2); assert.equal(L.query([a, b], "OR").length, 6); assert.deepEqual(L.query([["ism", "LIKE", "a"]], "").map(r => r[0]), ["Aziza"]); });
test("10, 16: file sizes", () => { assert.equal(L.audioBytes(44100, 16, 2, 180), 31752000); assert.equal(L.imageBytes(128, 24) / L.imageBytes(64, 24), 4); assert.ok(Math.abs(L.quant(0.3, 16) - 0.3) < 1e-4); });
test("11: good examples score 8 of 8, wrong labels break the model", () => { const good = [[0.2, 0.8, 0], [0.35, 0.7, 0], [0.3, 0.6, 0], [0.7, 0.4, 1], [0.8, 0.3, 1], [0.65, 0.2, 1]], score = p => X.FRUIT_TEST.filter(t => L.knn(p, t, 3) === t[2]).length; assert.equal(score(good), 8); assert.equal(score(good.map(([x, y, t]) => [x, y, 1 - t])), 0); });
test("13: route finds the fastest way and reacts to cuts", () => { assert.equal(L.route(X.LINKS, "A", "F").cost, 9); assert.deepEqual(L.route(X.LINKS.filter((_, i) => i !== 6), "A", "F").path, ["A", "B", "C", "E", "F"]); assert.equal(L.route(X.LINKS.filter((_, i) => i !== 6 && i !== 7), "A", "F"), null); });
test("14: critical path", () => { const P = L.plan(X.JOBS.map(j => j[2])); assert.equal(P.total, 13); assert.deepEqual(Object.entries(P.at).filter(([, v]) => !v.slack).map(([k]) => k), ["A", "B", "D", "E", "F"]); assert.equal(L.plan([2, 3, 7, 4, 3, 1]).at.C.slack, 0); assert.ok(L.plan([1, 2, 2, 3, 3, 1]).total <= 10); });
test("15: each program has a bug near its edge", () => { const bad = X.PROGRAMS.map(p => Array.from({ length: 141 }, (_, i) => i - 20).filter(x => p.run(`${x}`) !== p.ok(`${x}`))); assert.deepEqual(bad.slice(0, 2), [[100], [5]]); assert.ok(bad[2].length && bad[2].every(x => x < 0)); });
test("17, 18: tween and merge", () => { const k = [{ f: 0, x: 0, y: 0, r: 9 }, { f: 48, x: 90, y: 0, r: 9 }]; assert.equal(L.tween(k, 24, false).x, 45); assert.equal(L.tween(k, 24, true).x, 45); assert.ok(L.tween(k, 6, true).x < L.tween(k, 6, false).x); assert.equal(L.merge("\u00abIsm\u00bb: {AGAR Ball>=86: zo'r | mashq}", X.PEOPLE[1]), "Bekzod: mashq"); });
test("19: loop guard covers for, while and do", () => { const g = L.guard("<script>for(;;){} while(f(1)){} do{}while(1)</script>"); assert.equal(g.split("__n>").length - 1, 3); for (const w of X.WEB) assert.equal(w.tasks.length, w.check.length); });
