import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Send } from "lucide-react";
import { toast } from "sonner";

import { AppLoading, AppShell } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { fetchProfile } from "@/lib/peerswap";

/** Pro is granted by hand after the founder confirms a payment on Telegram (13 December 2026). */
export const PLAN_CONTACT = "https://t.me/muhammadqodir_7177";

// Only what a plan really unlocks today: the course certificate is the one Pro-only feature.
const PLANS = [
  {
    id: "free",
    name: "BEPUL",
    price: "0 so‘m",
    features: ["Hamkorlarni topish", "Kurslar va darslar", "Rezyume yaratish"],
  },
  {
    id: "pro",
    name: "PRO",
    price: "59 000 so‘m",
    period: "/ oyiga",
    features: ["Bepul tarifdagi hamma imkoniyatlar", "Kurs tugatish sertifikati"],
  },
] as const;

export function TelegramPlans() {
  const { user } = useRequireAuth();
  const { loading } = useAuth();
  const uid = user?.uid ?? "";
  const profile = useQuery({
    queryKey: ["profile", uid],
    queryFn: () => fetchProfile(uid),
    enabled: !!user,
  });
  if (loading) return <AppLoading />;
  if (!user) return null;
  const current = profile.data?.plan === "pro" ? "pro" : "free";
  const message = `Salom! PeerSwap Pro tarifiga o‘tmoqchiman. ID: ${uid}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      toast.success("Xabar nusxalandi.");
    } catch {
      toast.error("Nusxalab bo‘lmadi. Xabarni qo‘lda yozing.");
    }
  }

  return (
    <AppShell>
      <div className="peer-page-heading text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Tariflar</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Bepul boshlang. Pro tarifiga Telegram orqali o‘tasiz.
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-3xl gap-5 md:grid-cols-2">
        {PLANS.map((plan) => (
          <div key={plan.id} className="surface-card flex flex-col p-6">
            <h2 className="text-sm font-semibold tracking-widest text-muted-foreground">
              {plan.name}
            </h2>
            <p className="mt-3 text-3xl font-bold">
              {plan.price}
              {"period" in plan ? (
                <span className="text-sm font-normal text-muted-foreground"> {plan.period}</span>
              ) : null}
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            {plan.id === current ? (
              <Button className="mt-6" variant="outline" disabled>
                Joriy tarif
              </Button>
            ) : plan.id === "pro" ? (
              <Button className="mt-6" asChild>
                <a href={PLAN_CONTACT} target="_blank" rel="noreferrer">
                  <Send className="size-4" />
                  Telegram orqali yozish
                </a>
              </Button>
            ) : null}
          </div>
        ))}
      </div>

      {current === "free" ? (
        <div className="surface-card mx-auto mt-6 max-w-3xl space-y-3 p-5 text-sm">
          <p className="font-medium">Pro tarifiga qanday o‘tiladi</p>
          <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>Telegram'da quyidagi xabarni yuboring.</li>
            <li>To‘lov bo‘yicha javob keladi.</li>
            <li>To‘lov tasdiqlangach, Pro tarifi hisobingizda yoqiladi.</li>
          </ol>
          <div className="flex items-center gap-2 rounded-md border p-3">
            <code className="flex-1 break-all text-xs">{message}</code>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Xabarni nusxalash"
              onClick={() => void copyMessage()}
            >
              <Copy className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
