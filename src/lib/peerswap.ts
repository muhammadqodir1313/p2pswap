import { parseDirectoryProfile, type Proficiency } from "./discovery";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebase";
import { callCancelSubscription, callRequestPlanUpgrade } from "./functions";
import { weeklyPointsFromProfile } from "./weekly-points";

export type SkillKind = "teach" | "learn";

export type ProfileWithSkills = {
  id: string;
  first_name: string;
  last_name: string;
  bio: string;
  peercoins: number;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  offeredLevels?: Record<string, Proficiency>;
  teach: string[];
  learn: string[];
  onboarding_status?: "pending" | "completed" | "skipped" | undefined;
  onboarding_prompt_dismissed?: boolean | undefined;
  avatar_url?: string | undefined;
  spokenLanguages?: string[] | undefined;
  learningLanguages?: string[] | undefined;
  plan?: Plan | undefined;
};

export type SwapSession = {
  id: string;
  requester_id: string;
  partner_id: string;
  requester_teaches: string;
  partner_teaches: string;
  status: "pending" | "accepted" | "completed" | "disputed" | "needs_review" | "cancelled";
  created_at: string;
  completed_at: string | null;
  requester_confirmed?: boolean | undefined;
  requester_confirmed_at?: string | undefined;
  partner_confirmed?: boolean | undefined;
  partner_confirmed_at?: string | undefined;
  no_show?: boolean | undefined;
  no_show_reported_by?: string | undefined;
  no_show_reason?: string | undefined;
  review_reason?: string | undefined;
  flagged_for_admin?: boolean | undefined;
};

export type Plan = "free" | "premium" | "pro";
export const PLAN_ALLOWANCE: Record<Exclude<Plan, "pro">, number> = { free: 3, premium: 15 };

export type WeeklyPoints = {
  weekStart: string;
  used: number;
  allowance: number | null;
  remaining: number | null;
  plan: Plan;
  daysUntilReset: number;
};

// Realistic Uzbek demo profiles for PeerSwap with multilingual capabilities
const DEMO_PROFILES: ProfileWithSkills[] = [
  {
    id: "demo-user-1",
    first_name: "Jasur",
    last_name: "Karimov",
    bio: "Senior Python va Django dasturchi. Backend arxitekturasi va REST API yaratish bo‘yicha 4 yillik tajribaga egaman. Evaziga UI/UX dizayn o‘rganmoqchiman.",
    peercoins: 25,
    is_active: true,
    is_demo: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    teach: ["Python", "Django", "PostgreSQL", "Docker", "API dizayn"],
    learn: ["Figma", "UI/UX Dizayn", "Frontend Asoslari"],
    spokenLanguages: ["O'zbekcha", "English"],
    learningLanguages: ["Русский"],
    plan: "premium",
  },
  {
    id: "demo-user-2",
    first_name: "Nilufar",
    last_name: "Saidova",
    bio: "Product Designer (Figma, Adobe Illustrator). Mobil ilovalar va veb-saytlar dizaynini o‘rgataman. Ingliz tili IELTS 7.5 darajasiga chiqish uchun speaking mashg‘ulotlari qidiryapman.",
    peercoins: 30,
    is_active: true,
    is_demo: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    teach: ["Figma", "UI/UX Dizayn", "Mobil Dizayn", "Wireframing"],
    learn: ["Ingliz tili", "Speaking Practice", "IELTS"],
    spokenLanguages: ["O'zbekcha", "Русский"],
    learningLanguages: ["English"],
    plan: "pro",
  },
  {
    id: "demo-user-3",
    first_name: "Sardorbek",
    last_name: "Aliyev",
    bio: "IELTS 8.0 sohibi. Akademik ingliz tili, talaffuz va essay yozish bo‘yicha yordam bera olaman. O‘rniga React va Next.js bo‘yicha amaliy darslar qidirmoqdaman.",
    peercoins: 18,
    is_active: true,
    is_demo: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    teach: ["Ingliz tili", "IELTS Speaking", "Academic Writing", "Grammatika"],
    learn: ["React", "TypeScript", "Next.js"],
    spokenLanguages: ["O'zbekcha", "English", "Русский"],
    learningLanguages: ["Türkçe"],
    plan: "free",
  },
  {
    id: "demo-user-4",
    first_name: "Madina",
    last_name: "Umarova",
    bio: "Raqamli marketing va SMM bo‘yicha mutaxassis. Target reklama, kontent rejalashtirish va Reels yaratishni o‘rgataman. Ma'lumotlar tahlili (SQL va Excel) bo‘yicha hamkor qidiryapman.",
    peercoins: 15,
    is_active: true,
    is_demo: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    teach: ["SMM", "Targeting", "Kopirayting", "Instagram Strategiya"],
    learn: ["SQL", "Excel Analitika", "Python"],
    spokenLanguages: ["O'zbekcha", "Русский"],
    learningLanguages: ["English"],
    plan: "free",
  },
  {
    id: "demo-user-5",
    first_name: "Bobur",
    last_name: "Temirov",
    bio: "Fullstack React va Node.js dasturchi. Zamonaviy web loyihalar yaratish, Tailwind CSS va TypeScript bo‘yicha mahorat darslari o‘taman. Mobil dasturlash (Flutter)ni noldan o‘rganish niyatidaman.",
    peercoins: 40,
    is_active: true,
    is_demo: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    teach: ["React", "Node.js", "TypeScript", "Tailwind CSS"],
    learn: ["Flutter", "Dart", "Mobil Dasturlash"],
    spokenLanguages: ["O'zbekcha", "English"],
    learningLanguages: ["Русский"],
    plan: "premium",
  },
];

let isSeedingDone = false;

export async function seedDemoDataIfEmpty() {
  if (isSeedingDone) return;
  try {
    const colRef = collection(db, "profiles");
    const snapshot = await getDocs(query(colRef, where("class_only", "==", false), limit(1)));
    if (snapshot.size === 0) {
      console.log("[PeerSwap] Firestore profiles collection is empty. Seeding demo data...");
      for (const p of DEMO_PROFILES) {
        await setDoc(doc(db, "profiles", p.id), { ...p, class_only: false });
      }

      // Also seed sample swap sessions
      const sampleSessions: SwapSession[] = [
        {
          id: "demo-session-1",
          requester_id: "demo-user-1",
          partner_id: "demo-user-2",
          requester_teaches: "Python Asoslari",
          partner_teaches: "Figma UI Asoslari",
          status: "accepted",
          created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
          completed_at: null,
        },
        {
          id: "demo-session-2",
          requester_id: "demo-user-3",
          partner_id: "demo-user-5",
          requester_teaches: "IELTS Speaking Practice",
          partner_teaches: "React Component Architecture",
          status: "completed",
          created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
          completed_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        },
      ];

      for (const s of sampleSessions) {
        await setDoc(doc(db, "swap_sessions", s.id), s);
      }

      // Also seed calendar slots
      const sampleSlots = [
        {
          id: "demo-slot-1",
          owner_id: "demo-user-1",
          partner_id: null,
          kind: "teach",
          skill: "Python & REST API",
          description:
            "RESTful API tuzilmasi va ma'lumotlar bazasi integratsiyasini ko‘rib chiqamiz.",
          is_online: true,
          starts_at: new Date(Date.now() + 86400000).toISOString(),
          ends_at: new Date(Date.now() + 86400000 + 3600000).toISOString(),
          status: "open",
          peerpoint_cost: 1,
          created_at: new Date().toISOString(),
          owner_done: false,
          partner_done: false,
        },
        {
          id: "demo-slot-2",
          owner_id: "demo-user-2",
          partner_id: null,
          kind: "teach",
          skill: "Figma Autolayout & Komponentlar",
          description: "Figma-da zamonaviy dizayn tizimlari va avtomatik o‘lchamlar bilan ishlash.",
          is_online: true,
          starts_at: new Date(Date.now() + 86400000 * 2).toISOString(),
          ends_at: new Date(Date.now() + 86400000 * 2 + 3600000).toISOString(),
          status: "open",
          peerpoint_cost: 1,
          created_at: new Date().toISOString(),
          owner_done: false,
          partner_done: false,
        },
      ];

      for (const sl of sampleSlots) {
        await setDoc(doc(db, "calendar_slots", sl.id), sl);
      }

      console.log("[PeerSwap] Demo data seeding completed successfully.");
    }
    isSeedingDone = true;
  } catch (err) {
    console.warn("[PeerSwap] Note on demo seeding:", err);
  }
}

export async function fetchProfiles(): Promise<ProfileWithSkills[]> {
  const colPath = "profiles";
  const snap = await getDocs(query(collection(db, colPath), where("class_only", "==", false)));
  const list: ProfileWithSkills[] = [];
  snap.forEach((d) => {
    const data = d.data();
    list.push({
      id: d.id,
      first_name: (data["first_name"] as string) || "",
      last_name: (data["last_name"] as string) || "",
      bio: (data["bio"] as string) || "",
      peercoins: typeof data["peercoins"] === "number" ? (data["peercoins"] as number) : 10,
      is_active: typeof data["is_active"] === "boolean" ? (data["is_active"] as boolean) : true,
      is_demo: typeof data["is_demo"] === "boolean" ? (data["is_demo"] as boolean) : false,
      created_at: (data["created_at"] as string) || new Date().toISOString(),
      onboarding_status: data["onboarding_status"] as ProfileWithSkills["onboarding_status"],
      onboarding_prompt_dismissed: data["onboarding_prompt_dismissed"] === true,
      teach: Array.isArray(data["teach"]) ? (data["teach"] as string[]) : [],
      offeredLevels: parseDirectoryProfile(d.id, data).offeredLevels,
      learn: Array.isArray(data["learn"]) ? (data["learn"] as string[]) : [],
      spokenLanguages: Array.isArray(data["spokenLanguages"])
        ? (data["spokenLanguages"] as string[])
        : Array.isArray(data["languages"])
          ? (data["languages"] as string[])
          : ["O'zbekcha"],
      learningLanguages: Array.isArray(data["learningLanguages"])
        ? (data["learningLanguages"] as string[])
        : [],
      plan: (data["plan"] as Plan) || "free",
    });
  });
  return list;
}

export async function fetchProfile(id: string): Promise<ProfileWithSkills | null> {
  const docPath = `profiles/${id}`;
  try {
    const snap = await getDoc(doc(db, "profiles", id));
    if (snap.exists()) {
      const data = snap.data();
      return {
        id: snap.id,
        first_name: (data["first_name"] as string) || "",
        last_name: (data["last_name"] as string) || "",
        bio: (data["bio"] as string) || "",
        peercoins: typeof data["peercoins"] === "number" ? (data["peercoins"] as number) : 10,
        is_active: typeof data["is_active"] === "boolean" ? (data["is_active"] as boolean) : true,
        is_demo: typeof data["is_demo"] === "boolean" ? (data["is_demo"] as boolean) : false,
        created_at: (data["created_at"] as string) || new Date().toISOString(),
        onboarding_status: data["onboarding_status"] as ProfileWithSkills["onboarding_status"],
        onboarding_prompt_dismissed: data["onboarding_prompt_dismissed"] === true,
        teach: Array.isArray(data["teach"]) ? (data["teach"] as string[]) : [],
        offeredLevels: parseDirectoryProfile(snap.id, data).offeredLevels,
        learn: Array.isArray(data["learn"]) ? (data["learn"] as string[]) : [],
        spokenLanguages: Array.isArray(data["spokenLanguages"])
          ? (data["spokenLanguages"] as string[])
          : Array.isArray(data["languages"])
            ? (data["languages"] as string[])
            : ["O'zbekcha"],
        learningLanguages: Array.isArray(data["learningLanguages"])
          ? (data["learningLanguages"] as string[])
          : [],
        plan: (data["plan"] as Plan) || "free",
      };
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, docPath);
  }
}

export async function fetchMySessions(userId: string): Promise<SwapSession[]> {
  const colPath = "swap_sessions";
  try {
    const [q1, q2] = await Promise.all([
      getDocs(query(collection(db, colPath), where("requester_id", "==", userId))),
      getDocs(query(collection(db, colPath), where("partner_id", "==", userId))),
    ]);

    const seen = new Set<string>();
    const list: SwapSession[] = [];

    const addDoc = (d: { id: string; data: () => Record<string, unknown> }) => {
      if (seen.has(d.id)) return;
      seen.add(d.id);
      const data = d.data();
      list.push({
        id: d.id,
        requester_id: (data["requester_id"] as string) || "",
        partner_id: (data["partner_id"] as string) || "",
        requester_teaches: (data["requester_teaches"] as string) || "",
        partner_teaches: (data["partner_teaches"] as string) || "",
        status: (data["status"] as SwapSession["status"]) || "pending",
        created_at: (data["created_at"] as string) || new Date().toISOString(),
        completed_at: (data["completed_at"] as string | null) || null,
      });
    };

    q1.forEach(addDoc);
    q2.forEach(addDoc);

    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (err) {
    console.warn("Could not query swap_sessions, returning empty list:", err);
    return [];
  }
}

export async function fetchWeeklyPoints(userId: string): Promise<WeeklyPoints> {
  // Read the counters from Firestore rather than the public profile projection,
  // which intentionally omits economy usage. Read failures must not invent quota.
  const snapshot = await getDoc(doc(db, "profiles", userId));
  return weeklyPointsFromProfile(snapshot.data() ?? {});
}

/**
 * Safe subscription plan update.
 * In accordance with PeerSwap security model:
 * - Paid plans (premium, pro) require verified payment/admin authorization and CANNOT be self-activated by client.
 * - Attempting an upgrade registers a pending request via callRequestPlanUpgrade without modifying profile.
 * - Downgrading to free calls callCancelSubscription to safely revert.
 */
export async function updateMyPlan(_userId: string, plan: Plan): Promise<void> {
  if (plan !== "free") {
    await callRequestPlanUpgrade(plan);
    return;
  }
  await callCancelSubscription();
}

export async function spendPeerPoint(): Promise<number> {
  throw Object.assign(new Error("Session and financial operations are unavailable in MVP-1."), {
    code: "functions/failed-precondition",
    details: { reason: "MVP1_FINANCIAL_SESSION_DISABLED" },
  });
}

export type MatchResult = {
  score: number;
  label: string;
  iTeach: string[];
  theyTeach: string[];
  sharedLanguages: string[];
  languageScore: number;
  hasSharedLanguage: boolean;
  languageNote?: string | undefined;
};

const norm = (s: string) => s.trim().toLowerCase();

export function matchScore(
  me: Pick<ProfileWithSkills, "teach" | "learn" | "spokenLanguages" | "learningLanguages">,
  other: Pick<ProfileWithSkills, "teach" | "learn" | "spokenLanguages" | "learningLanguages">,
): MatchResult {
  const myLearn = me.learn.map(norm);
  const otherLearn = other.learn.map(norm);
  const theyTeach = other.teach.filter((s) => myLearn.includes(norm(s)));
  const iTeach = me.teach.filter((s) => otherLearn.includes(norm(s)));

  const bothSkills = theyTeach.length > 0 && iTeach.length > 0;
  const oneSkill = theyTeach.length > 0 || iTeach.length > 0;

  // Language Compatibility Analysis
  const mySpoken = (
    me.spokenLanguages && me.spokenLanguages.length > 0 ? me.spokenLanguages : ["O'zbekcha"]
  ).map(norm);
  const otherSpoken = (
    other.spokenLanguages && other.spokenLanguages.length > 0
      ? other.spokenLanguages
      : ["O'zbekcha"]
  ).map(norm);

  // Exact shared spoken languages (for direct lesson instruction)
  const sharedSpoken = (other.spokenLanguages || ["O'zbekcha"]).filter((lang) =>
    mySpoken.includes(norm(lang)),
  );

  // Cross language exchange: me speaks what other wants to learn, OR other speaks what me wants to learn
  const otherLearning = (other.learningLanguages || []).map(norm);
  const myLearning = (me.learningLanguages || []).map(norm);
  const crossLangExchange =
    otherLearning.some((l) => mySpoken.includes(l)) ||
    myLearning.some((l) => otherSpoken.includes(l));

  // Shared English fallback
  const bothEnglish =
    mySpoken.some((l) => l.includes("ingliz") || l.includes("english")) &&
    otherSpoken.some((l) => l.includes("ingliz") || l.includes("english"));

  let languageScore = 0;
  let languageNote = "";

  if (sharedSpoken.length > 0) {
    // Direct fluent shared language
    languageScore = 30 + Math.min(5, (sharedSpoken.length - 1) * 2);
    languageNote = `Umumiy muloqot tili: ${sharedSpoken.join(", ")}`;
  } else if (bothEnglish) {
    languageScore = 20;
    languageNote = "Xalqaro ingliz tili orqali umumiy muloqot";
  } else if (crossLangExchange) {
    languageScore = 15;
    languageNote = "Til amaliyoti almashinuvi orqali moslik";
  } else {
    // Communication barrier penalty
    languageScore = -25;
    languageNote = "Diqqat: umumiy muloqot tili topilmadi";
  }

  // Base skill score:
  // Reciprocal skill match: 60 pts
  // One-way skill match: 40 pts
  // None: 0 pts
  const baseSkillScore = bothSkills ? 60 : oneSkill ? 40 : 0;

  let totalScore = 0;
  let label = "Moslik yo‘q";

  if (baseSkillScore > 0) {
    totalScore = Math.max(15, Math.min(99, baseSkillScore + languageScore));
    if (bothSkills && sharedSpoken.length > 0) {
      label = "Ajoyib o‘zaro moslik va umumiy til";
    } else if (bothSkills) {
      label =
        sharedSpoken.length === 0
          ? "O‘zaro ko‘nikma mosligi (til to‘sig‘i)"
          : "O‘zaro ko‘nikma mosligi";
    } else {
      label = "Bir tomonlama moslik";
    }
  } else if (crossLangExchange && sharedSpoken.length > 0) {
    totalScore = 65;
    label = "Til o‘rganish bo‘yicha o‘zaro hamkorlik";
  }

  return {
    score: totalScore,
    label,
    iTeach,
    theyTeach,
    sharedLanguages: sharedSpoken,
    languageScore,
    hasSharedLanguage: sharedSpoken.length > 0 || bothEnglish,
    languageNote,
  };
}

export function rankMatches(me: ProfileWithSkills, everyone: ProfileWithSkills[]) {
  return everyone
    .filter((p) => p.id !== me.id && p.is_active)
    .map((p) => ({ profile: p, match: matchScore(me, p) }))
    .filter((m) => m.match.score > 0)
    .sort((a, b) => b.match.score - a.match.score);
}

export function fullName(p: { first_name: string; last_name: string }) {
  return `${p.first_name} ${p.last_name}`.trim() || "PeerSwap a’zosi";
}

export function initials(p: { first_name: string; last_name: string }) {
  return `${p.first_name[0] ?? "P"}${p.last_name[0] ?? ""}`.toUpperCase();
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
