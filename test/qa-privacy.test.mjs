import { test, before, after } from "node:test";
import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, getDocs, query, collection, where, or } from "firebase/firestore";
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080")
  throw new Error("Loopback emulator only.");
let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-peerswap-qa-privacy",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const fixture = context.firestore();
    const base = {
      owner_id: "owner",
      partner_id: null,
      status: "open",
      owner_done: false,
      partner_done: false,
      skill: "Maxfiy shaxsiy reja",
      description: "Faqat egasi uchun",
      starts_at: "2026-11-05T10:00:00Z",
      ends_at: "2026-11-05T10:30:00Z",
    };
    await assertSucceeds(
      setDoc(doc(fixture, "calendar_slots", "private"), {
        ...base,
        kind: "personal",
        peerpoint_cost: 0,
      }),
    );
    await assertSucceeds(
      setDoc(doc(fixture, "calendar_slots", "public"), {
        ...base,
        skill: "React",
        kind: "teach",
        peerpoint_cost: 1,
      }),
    );
  });
});
after(async () => env?.cleanup());
test("personal calendar records cannot be read by another ordinary account", async () => {
  const other = env.authenticatedContext("other").firestore();
  await assertFails(getDoc(doc(other, "calendar_slots", "private")));
  await assertFails(getDocs(collection(other, "calendar_slots")));
});
test("public discovery and owner agenda queries remain authorized", async () => {
  const other = env.authenticatedContext("other").firestore(),
    owner = env.authenticatedContext("owner").firestore();
  await assertSucceeds(getDoc(doc(owner, "calendar_slots", "private")));
  await assertSucceeds(
    getDocs(
      query(
        collection(other, "calendar_slots"),
        or(
          where("kind", "in", ["teach", "learn"]),
          where("owner_id", "==", "other"),
          where("partner_id", "==", "other"),
        ),
      ),
    ),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(owner, "calendar_slots"),
        or(where("owner_id", "==", "owner"), where("partner_id", "==", "owner")),
      ),
    ),
  );
});
