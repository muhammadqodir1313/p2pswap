import { before, after, beforeEach, test } from "node:test";
import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import { doc, setDoc, updateDoc } from "firebase/firestore";

if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw new Error("Only the loopback Firestore emulator is permitted.");
}
let env;
const initial = {
  id: "owner",
  first_name: "Sinov",
  last_name: "Hisob",
  bio: "",
  teach: [],
  learn: [],
  plan: "free",
  peercoins: 10,
  weekly_lessons_used: 0,
  is_active: true,
  is_demo: false,
  onboarding_status: "pending",
};
const profile = (uid = "owner") =>
  doc(env.authenticatedContext(uid).firestore(), "profiles", "owner");
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-peerswap-onboarding",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await assertSucceeds(setDoc(profile(), initial));
});
after(async () => {
  await env?.cleanup();
});

test("onboarding owner can save, skip and edit skills without economy changes", async () => {
  await assertSucceeds(
    updateDoc(profile(), { teach: ["React"], learn: ["Python"], onboarding_status: "completed" }),
  );
  await assertSucceeds(
    updateDoc(profile(), { onboarding_status: "skipped", onboarding_prompt_dismissed: true }),
  );
  await assertSucceeds(updateDoc(profile(), { teach: ["React", "SQL"], learn: [] }));
});
test("onboarding rejects other users and unauthenticated writes", async () => {
  await assertFails(updateDoc(profile("outsider"), { teach: ["React"] }));
  await assertFails(
    updateDoc(doc(env.unauthenticatedContext().firestore(), "profiles", "owner"), {
      onboarding_status: "completed",
    }),
  );
});
test("onboarding validates statuses, skill types, count, length and duplicates", async () => {
  for (const patch of [
    { onboarding_status: "approved" },
    { onboarding_prompt_dismissed: "yes" },
    { teach: "React" },
    { teach: [42] },
    { learn: [""] },
    { learn: ["   "] },
    { teach: ["x".repeat(81)] },
    { teach: Array.from({ length: 31 }, (_, i) => `Skill ${i}`) },
    { teach: ["React", "React"] },
    { teach: ["React", 42] },
    { teach: ["React", ""] },
    { learn: ["React", "   ", "SQL"] },
    { learn: ["React", "x".repeat(81)] },
    { learn: ["two\nlines"] },
    { learn: [{ name: "React" }] },
  ])
    await assertFails(updateDoc(profile(), patch));
});
test("onboarding saves the largest allowed profile in one write", async () => {
  const skills = (prefix) =>
    Array.from({ length: 30 }, (_, i) => `${prefix} ${i} o‘`.padEnd(80, "я"));
  const teach = skills("T");
  await assertSucceeds(
    updateDoc(profile(), {
      first_name: "Yangi",
      last_name: "Ism",
      bio: "x".repeat(2000),
      teach,
      learn: skills("L"),
      offeredLevels: Object.fromEntries(teach.map((skill) => [skill, "beginner"])),
      spokenLanguages: Array.from({ length: 20 }, (_, i) => `Til ${i}`),
      learningLanguages: ["English"],
      onboarding_status: "completed",
      updated_at: new Date().toISOString(),
    }),
  );
});
test("onboarding cannot grant roles, plans, balances, quotas or flags", async () => {
  for (const patch of [
    { role: "admin" },
    { admin: true },
    { plan: "pro" },
    { peercoins: 999 },
    { weekly_lessons_used: 3 },
    { weekly_points_used: 3 },
    { is_demo: true },
    { is_active: false },
  ])
    await assertFails(updateDoc(profile(), patch));
  await assertFails(
    setDoc(doc(env.authenticatedContext("new").firestore(), "profiles", "new"), {
      ...initial,
      id: "new",
      role: "admin",
    }),
  );
});
test("legacy profiles remain editable without an onboarding migration", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    const { onboarding_status, ...legacy } = initial;
    await setDoc(doc(context.firestore(), "profiles", "owner"), legacy);
  });
  await assertSucceeds(updateDoc(profile(), { first_name: "Yangilangan", teach: ["Figma"] }));
});
