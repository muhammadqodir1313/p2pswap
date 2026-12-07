import { runTransaction, doc, type DocumentData } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "./firebase";
export type OnboardingStatus = "pending" | "completed" | "skipped";
export const signupIntentKey = (uid: string) => `peerswap:onboarding-intent:${uid}`;
export function hasSignupIntent(uid: string) {
  try {
    return localStorage.getItem(signupIntentKey(uid)) === "pending";
  } catch {
    return false;
  }
}
export function rememberSignup(uid: string) {
  try {
    localStorage.setItem(signupIntentKey(uid), "pending");
    localStorage.removeItem("peerswap:registration-started");
  } catch {
    /* The server profile remains authoritative. */
  }
}
export async function provisionProfile(
  user: User,
  newlyCreated = false,
  name?: { first: string; last: string },
): Promise<DocumentData> {
  const pending = newlyCreated || hasSignupIntent(user.uid);
  return runTransaction(db, async (tx) => {
    const ref = doc(db, "profiles", user.uid);
    const snap = await tx.get(ref);
    if (snap.exists()) {
      const data = snap.data();
      if (pending && !data["onboarding_status"]) {
        tx.update(ref, { onboarding_status: "pending" });
        return { ...data, onboarding_status: "pending" };
      }
      // Profiles from before Classroom class-only mode gain the Discover flag once.
      if (!("class_only" in data)) {
        tx.update(ref, { class_only: false });
        return { ...data, class_only: false };
      }
      return data;
    }
    const parts = (user.displayName || "").trim().split(/\s+/);
    const data = {
      id: user.uid,
      first_name: name?.first || parts[0] || "Foydalanuvchi",
      last_name: name?.last || parts.slice(1).join(" ") || "",
      bio: "",
      teach: [],
      learn: [],
      plan: "free",
      peercoins: 10,
      weekly_lessons_used: 0,
      is_active: true,
      is_demo: false,
      class_only: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...(pending ? { onboarding_status: "pending" } : {}),
    };
    tx.set(ref, data);
    return data;
  });
}

export function beginRegistration() {
  try {
    localStorage.setItem("peerswap:registration-started", String(Date.now()));
  } catch {
    /* Optional recovery marker. */
  }
}
export function interruptedRegistration(user: User): boolean {
  try {
    const start = Number(localStorage.getItem("peerswap:registration-started"));
    const created = Date.parse(user.metadata.creationTime ?? "");
    return start > 0 && Date.now() - start < 30 * 60 * 1000 && created >= start - 5000;
  } catch {
    return false;
  }
}
