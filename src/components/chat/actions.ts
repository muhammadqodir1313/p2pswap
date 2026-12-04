import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { auth } from "@/lib/firebase";
export function useActive(uid: string) {
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, [uid]);
  return () => active.current && auth.currentUser?.uid === uid;
}
export function useOnline() {
  const [online, set] = useState(true);
  useEffect(() => {
    const update = () => set(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}
export function chatError(e: unknown) {
  const code = (e as { code?: string })?.code || "";
  if (code.endsWith("resource-exhausted"))
    return "Yuborish limiti tugadi. Keyinroq qayta urinib ko‘ring.";
  if (code.endsWith("permission-denied") || code.endsWith("failed-precondition"))
    return "Bu amal hozir mumkin emas. Suhbat holatini tekshiring.";
  if (code.endsWith("invalid-argument")) return "Kiritilgan ma’lumotni tekshiring.";
  return "Amal tasdiqlanmadi. Ulanishni tekshirib, qayta urinib ko‘ring.";
}
export function useAction(uid: string) {
  const cache = useQueryClient();
  const alive = useActive(uid),
    lock = useRef(false),
    keys = useRef(new Map<string, string>());
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function run(intent: string, work: (id: string) => Promise<void>) {
    if (lock.current || !alive()) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const id = keys.current.get(intent) ?? crypto.randomUUID();
    keys.current.set(intent, id);
    try {
      await work(id);
      keys.current.delete(intent);
    } catch (e) {
      if (alive()) setError(chatError(e));
    } finally {
      if (alive())
        void cache.invalidateQueries({
          predicate: (q) =>
            ["chat-entry", "chat-entry-state"].includes(String(q.queryKey[0])) &&
            q.queryKey[1] === uid,
        });
      lock.current = false;
      if (alive()) setBusy(false);
    }
  }
  return { busy, error, run };
}
