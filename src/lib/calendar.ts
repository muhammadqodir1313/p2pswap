import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  or,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "./firebase";

/** Separate namespace has no booking path; legacy history is never promoted. */
export const AVAILABILITY_COLLECTION = "calendar_mvp_availability";

export type SlotKind = "teach" | "learn" | "personal";
export type SlotStatus =
  "open" | "requested" | "confirmed" | "in_progress" | "completed" | "cancelled";

export type CalendarSlot = {
  id: string;
  owner_id: string;
  partner_id: string | null;
  kind: SlotKind;
  skill: string;
  description: string;
  is_online: boolean;
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  peerpoint_cost: number;
  created_at: string;
  owner_done: boolean;
  partner_done: boolean;
};

export const KIND_LABEL: Record<SlotKind, string> = {
  teach: "O‘rgataman",
  learn: "O‘rganaman",
  personal: "Shaxsiy",
};

export const STATUS_LABEL: Record<SlotStatus, string> = {
  open: "Ochiq",
  requested: "So‘ralgan",
  confirmed: "Tasdiqlangan",
  in_progress: "Jarayonda",
  completed: "Yakunlangan",
  cancelled: "Bekor qilingan",
};

/** Labeled slot kinds use neutral fills/patterns; booked sessions get lime emphasis. */
export function slotColor(slot: CalendarSlot) {
  if (slot.status === "cancelled") return "border-muted bg-muted/40 text-muted-foreground";
  if (slot.kind === "personal") return "border-muted-foreground/30 bg-muted/60 text-foreground";
  if (slot.partner_id) return "border-primary/50 bg-primary/10 text-foreground";
  if (slot.kind === "teach") return "border-border bg-secondary text-foreground";
  return "border-input border-dashed bg-card text-foreground";
}

function parseCalendarSlotDoc(d: {
  id: string;
  data: () => Record<string, unknown>;
}): CalendarSlot {
  const data = d.data();
  return {
    id: d.id,
    owner_id: (data["owner_id"] as string) || "",
    partner_id: (data["partner_id"] as string | null) || null,
    kind: (data["kind"] as SlotKind) || "teach",
    skill: (data["skill"] as string) || "",
    description: (data["description"] as string) || "",
    is_online: (data["is_online"] as boolean | undefined) ?? true,
    starts_at: (data["starts_at"] as string) || "",
    ends_at: (data["ends_at"] as string) || "",
    status: (data["status"] as SlotStatus) || "open",
    peerpoint_cost: (data["peerpoint_cost"] as number | undefined) ?? 1,
    created_at: (data["created_at"] as string) || new Date().toISOString(),
    owner_done: (data["owner_done"] as boolean | undefined) ?? false,
    partner_done: (data["partner_done"] as boolean | undefined) ?? false,
  };
}

export async function fetchSlots(fromISO: string, toISO: string): Promise<CalendarSlot[]> {
  const colPath = "calendar_slots";
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Jadvalni ko‘rish uchun tizimga kiring.");
  try {
    const snap = await getDocs(
      query(
        collection(db, colPath),
        or(
          where("kind", "in", ["teach", "learn"]),
          where("owner_id", "==", uid),
          where("partner_id", "==", uid),
        ),
      ),
    );
    const list: CalendarSlot[] = [];
    snap.forEach((d) => {
      const slot = parseCalendarSlotDoc(d);
      if (slot.starts_at >= fromISO && slot.starts_at < toISO) {
        list.push(slot);
      }
    });
    return list.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
  } catch (err) {
    console.warn("Error fetching authorized calendar slots:", err);
    throw err;
  }
}

export async function fetchUpcomingSlots(userId: string): Promise<CalendarSlot[]> {
  const colPath = "calendar_slots";
  try {
    const snap = await getDocs(
      query(
        collection(db, colPath),
        or(where("owner_id", "==", userId), where("partner_id", "==", userId)),
      ),
    );
    const nowIso = new Date().toISOString();
    const list: CalendarSlot[] = [];
    snap.forEach((d) => {
      const slot = parseCalendarSlotDoc(d);
      if (
        (slot.owner_id === userId || slot.partner_id === userId) &&
        slot.ends_at >= nowIso &&
        slot.status !== "cancelled"
      ) {
        list.push(slot);
      }
    });
    return list
      .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
      .slice(0, 20);
  } catch (err) {
    console.warn("Could not query upcoming slots:", err);
    return [];
  }
}

export type NewSlot = {
  owner_id: string;
  kind: SlotKind;
  skill: string;
  description: string;
  is_online: boolean;
  starts_at: string;
  ends_at: string;
  peerpoint_cost: number;
};

export async function createSlot(slot: NewSlot): Promise<void> {
  const id = `slot_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const docPath = `${AVAILABILITY_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, AVAILABILITY_COLLECTION, id), {
      ...slot,
      id,
      partner_id: null,
      status: "open",
      starts_at: Timestamp.fromDate(new Date(slot.starts_at)),
      ends_at: Timestamp.fromDate(new Date(slot.ends_at)),
      created_at: serverTimestamp(),
      owner_done: false,
      partner_done: false,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function updateSlot(id: string, patch: Partial<NewSlot>): Promise<void> {
  const docPath = `${AVAILABILITY_COLLECTION}/${id}`;
  try {
    if (
      Object.keys(patch).some(
        (key) => !["skill", "description", "is_online", "starts_at", "ends_at"].includes(key),
      )
    ) {
      throw new Error("Only unbooked availability metadata can be edited.");
    }
    // Build only the explicit metadata allowlist; preserve identity/kind/cost.
    const metadata = {
      ...(patch.skill !== undefined ? { skill: patch.skill } : {}),
      ...(patch.description !== undefined ? { description: patch.description } : {}),
      ...(patch.is_online !== undefined ? { is_online: patch.is_online } : {}),
      ...(patch.starts_at !== undefined
        ? { starts_at: Timestamp.fromDate(new Date(patch.starts_at)) }
        : {}),
      ...(patch.ends_at !== undefined
        ? { ends_at: Timestamp.fromDate(new Date(patch.ends_at)) }
        : {}),
    };
    await updateDoc(doc(db, AVAILABILITY_COLLECTION, id), metadata);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

export async function deleteSlot(id: string): Promise<void> {
  const docPath = `${AVAILABILITY_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, AVAILABILITY_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

export async function joinSlot(id: string): Promise<void> {
  const currentUserId = auth.currentUser?.uid;
  if (!currentUserId) throw new Error("Foydalanuvchi tizimga kirmagan");
  const docPath = `calendar_slots/${id}`;
  try {
    await updateDoc(doc(db, "calendar_slots", id), {
      partner_id: currentUserId,
      status: "requested",
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

export async function setSlotStatus(id: string, status: SlotStatus): Promise<void> {
  const docPath = `calendar_slots/${id}`;
  try {
    await updateDoc(doc(db, "calendar_slots", id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

/* ---------- date helpers (local time) ---------- */

export function startOfWeek(d: Date): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day);
  return date;
}

export function addDays(d: Date, n: number): Date {
  const date = new Date(d);
  date.setDate(date.getDate() + n);
  return date;
}

export const DAY_NAMES = ["Du", "Se", "Chor", "Pay", "Jum", "Shan", "Yak"];

export function toDateInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toTimeInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function combine(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1, hh ?? 0, mm ?? 0, 0, 0);
}

export function timeRange(slot: CalendarSlot) {
  return `${toTimeInput(new Date(slot.starts_at))} – ${toTimeInput(new Date(slot.ends_at))}`;
}

export function durationMinutes(slot: CalendarSlot) {
  return Math.round(
    (new Date(slot.ends_at).getTime() - new Date(slot.starts_at).getTime()) / 60000,
  );
}

export function formatDayLabel(d: Date) {
  // Some Chromium builds lack Uzbek month names and return "M11" through Intl.
  const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
  ];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
