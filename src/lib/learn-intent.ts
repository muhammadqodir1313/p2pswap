import { normalizeSkill, SKILL_OPTIONS } from "./skills.ts";

// A skill picked on the public landing page, carried into onboarding's "learn" step.
const KEY = "peerswap:learn-intent";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function saveLearnIntent(skill: string | null) {
  try {
    if (skill) localStorage.setItem(KEY, JSON.stringify({ skill, at: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch {
    /* Storage is optional; onboarding still works without the hint. */
  }
}

/** Returns a valid, recent landing selection once, then forgets it. */
export function takeLearnIntent(now = Date.now()): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    if (!raw) return null;
    const { skill, at } = JSON.parse(raw) as { skill?: unknown; at?: unknown };
    if (typeof skill !== "string" || typeof at !== "number" || now - at > MAX_AGE_MS) return null;
    const normalized = normalizeSkill(skill);
    return (SKILL_OPTIONS as readonly string[]).includes(normalized) ? normalized : null;
  } catch {
    return null;
  }
}
