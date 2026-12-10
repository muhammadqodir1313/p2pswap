import assert from "node:assert/strict";
import { test } from "node:test";
import { parseResume, resumePolicy, slugPattern } from "../lib/resume/service.js";

const valid = {
  headline: "  Junior SQL tahlilchi ",
  summary: "Ma'lumotlar bilan ishlayman.\nSQL va Python o'rganyapman.",
  experience: [{ title: "Stajyor", organization: "Do'kon", period: "2025", details: "" }],
  education: [{ school: "TATU", degree: "Bakalavr", period: "2022–2026" }],
  links: [{ label: "GitHub", url: "https://github.com/example" }],
};

test("a valid resume is trimmed and kept", () => {
  const resume = parseResume(valid);
  assert.equal(resume.headline, "Junior SQL tahlilchi");
  assert.equal(resume.summary, valid.summary);
  assert.equal(resume.experience[0].organization, "Do'kon");
  assert.equal(resume.links[0].url, "https://github.com/example");
});

test("empty form is allowed", () => {
  assert.deepEqual(parseResume({}), {
    headline: "",
    summary: "",
    experience: [],
    education: [],
    links: [],
  });
});

test("unknown fields and oversize text are refused", () => {
  assert.throws(() => parseResume({ ...valid, plan: "pro" }));
  assert.throws(() => parseResume({ headline: "x".repeat(resumePolicy.headline + 1) }));
  assert.throws(() =>
    parseResume({ experience: Array.from({ length: 11 }, () => ({ title: "A" })) }),
  );
  assert.throws(() => parseResume({ experience: [{ title: "" }] }));
  assert.throws(() => parseResume({ headline: "a\u0000b" }));
});

test("links must be plain https web links", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,x",
    "http://example.com",
    "https://user:pass@example.com",
    "not a url",
  ])
    assert.throws(() => parseResume({ links: [{ label: "x", url }] }), undefined, url);
});

test("public links are 128-bit hex", () => {
  assert.ok(slugPattern.test("a".repeat(32)));
  assert.ok(!slugPattern.test("../" + "a".repeat(29)));
});
