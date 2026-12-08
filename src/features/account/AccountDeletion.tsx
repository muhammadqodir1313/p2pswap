import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { httpsCallable } from "firebase/functions";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { functions } from "@/lib/functions";

// Account deletion (docs/account-deletion/PLAN.md). Off unless VITE_ACCOUNT_DELETION=true.
const enabled = import.meta.env["VITE_ACCOUNT_DELETION"] === "true";

const phrase = "O‘CHIRISH";

type Status =
  | { state: "none" }
  | { state: "pending" | "running" | "blocked"; runAfter: number; reason: string | null };

const call = async <T,>(name: string, data?: unknown) =>
  (await httpsCallable<unknown, T>(functions, name, { timeout: 30_000 })(data ?? {})).data;

const reasons: Record<string, string> = {
  confirm: `Tasdiqlash uchun “${phrase}” so‘zini aynan yozing.`,
  fresh_auth: "Xavfsizlik uchun hisobingizdan chiqib, qayta kiring va 5 daqiqa ichida takrorlang.",
  owner_groups: "Avval o‘zingiz ochgan guruhlarni o‘chiring.",
  open_case: "Sizga oid shikoyat ko‘rib chiqilmoqda. U yopilgandan keyin qayta urinib ko‘ring.",
  learning_erasing:
    "O‘rganish ma’lumotlaringiz hozir o‘chirilmoqda. Tugagach qayta urinib ko‘ring.",
  running: "O‘chirish boshlangan, uni endi bekor qilib bo‘lmaydi.",
  disabled: "Akkauntni o‘chirish hozircha yoqilmagan.",
};

function message(error: unknown) {
  const reason = (error as { details?: { reason?: string } } | null)?.details?.reason;
  return (reason && reasons[reason]) || "Amalni bajarib bo‘lmadi. Birozdan keyin qayta urining.";
}

const day = (ms: number) =>
  new Intl.DateTimeFormat("uz-UZ", { day: "numeric", month: "long", year: "numeric" }).format(ms);

export function AccountDeletion() {
  return enabled ? <AccountDeletionSection /> : null;
}

function AccountDeletionSection() {
  const client = useQueryClient();
  const [typed, setTyped] = useState("");
  const status = useQuery({
    queryKey: ["account-deletion"],
    retry: false,
    queryFn: () => call<Status>("accountDeletionStatus"),
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["account-deletion"] });
  const request = useMutation({
    mutationFn: () => call<Status>("accountDeletionRequest", { confirm: typed.trim() }),
    onSuccess: refresh,
  });
  const cancel = useMutation({
    mutationFn: () => call<Status>("accountDeletionCancel"),
    onSuccess: refresh,
  });
  const data = status.data;
  if (!data) return null;
  return (
    <section
      className="surface-card mt-6 space-y-4 p-6 rounded-xl border border-border"
      aria-labelledby="account-delete-title"
    >
      <h2 id="account-delete-title" className="font-semibold text-lg">
        Akkauntni o‘chirish
      </h2>
      {data.state === "none" ? (
        <>
          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
            <li>Profilingiz, O‘rganish va guruhlardagi ma’lumotlaringiz o‘chiriladi.</li>
            <li>
              Boshqalar bilan yozishmalaringiz ularda qoladi, lekin xabarlaringiz matni o‘chadi va
              ismingiz o‘rniga “O‘chirilgan foydalanuvchi” ko‘rinadi.
            </li>
            <li>PeerPoints tarixi va shikoyatlar ismsiz holda belgilangan muddat saqlanadi.</li>
            <li>
              O‘chirish 14 kundan keyin boshlanadi. Shu vaqtgacha shu yerda bekor qilishingiz
              mumkin. Bu vaqtda profilingiz boshqalarga ko‘rinmaydi.
            </li>
          </ul>
          <Label htmlFor="account-delete-confirm">Tasdiqlash uchun “{phrase}” deb yozing</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="account-delete-confirm"
              className="max-w-xs"
              value={typed}
              autoComplete="off"
              onChange={(e) => setTyped(e.target.value)}
            />
            <Button
              variant="destructive"
              disabled={request.isPending || typed.trim() !== phrase}
              onClick={() => request.mutate()}
            >
              Akkauntni o‘chirish
            </Button>
          </div>
          {request.isError && (
            <p role="alert" className="text-sm text-destructive">
              {message(request.error)}
            </p>
          )}
        </>
      ) : data.state === "pending" ? (
        <>
          <p role="status">
            Akkauntingiz {day(data.runAfter)} kuni o‘chiriladi. Shu kungacha bekor qilishingiz
            mumkin.
          </p>
          <Button variant="outline" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            O‘chirishni bekor qilish
          </Button>
          {cancel.isError && (
            <p role="alert" className="text-sm text-destructive">
              {message(cancel.error)}
            </p>
          )}
        </>
      ) : data.state === "running" ? (
        <p role="status">Akkauntingiz o‘chirilmoqda.</p>
      ) : (
        <>
          <p role="status">O‘chirish to‘xtatildi. {(data.reason && reasons[data.reason]) || ""}</p>
          <Button variant="outline" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            So‘rovni bekor qilish
          </Button>
        </>
      )}
    </section>
  );
}
