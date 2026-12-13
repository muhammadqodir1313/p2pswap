import { ChatEntry } from "./chat/directory";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import { spokenLanguageLabel } from "@/lib/i18n";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { AlertCircle, AlertTriangle, CheckCircle2, Languages, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SkillTags } from "@/components/SkillTags";
import { fullName, initials, type MatchResult, type ProfileWithSkills } from "@/lib/peerswap";
import { callCreateSwapRequest } from "@/lib/functions";
import { useTranslation } from "@/lib/i18n";

export function MatchCard({
  profile,
  match,
  meId,
  alreadyRequested,
  pointsLeft,
  onRequested,
}: {
  profile: ProfileWithSkills;
  match: MatchResult;
  meId: string;
  alreadyRequested?: boolean;
  /** null or omitted = unlimited / unknown. */
  pointsLeft?: number | null;
  onRequested?: () => void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [limitErrorMsg, setLimitErrorMsg] = useState("");
  const requestId = useRef<string | null>(null);
  const requesting = useRef(false);

  const outOfPoints = pointsLeft !== undefined && pointsLeft !== null && pointsLeft <= 0;

  async function requestSwap() {
    if (requesting.current || sent || alreadyRequested) return;
    if (outOfPoints) {
      setLimitErrorMsg(
        "Bu haftadagi barcha dars almashinuv limitingiz tugadi (Free = 3 ta dars/hafta, Premium = 15 ta dars/hafta). Cheksiz darslar uchun Pro rejaga o‘ting.",
      );
      setLimitModalOpen(true);
      return;
    }

    requesting.current = true;
    requestId.current ??= crypto.randomUUID();
    setBusy(true);

    try {
      // 1. First attempt server-side Cloud Function to enforce limits & atomic creation
      const res = await callCreateSwapRequest({
        requestId: requestId.current,
        partnerId: profile.id,
        requesterTeaches: match.iTeach.join(", ") || "Kelishiladi",
        partnerTeaches: match.theyTeach.join(", ") || "Kelishiladi",
        learnerId: meId,
        teacherId: profile.id,
      });

      setSent(true);
      toast.success(
        res.message || "Almashinuv so‘rovi yuborildi — 1 haftalik dars kvotasi ishlatildi.",
      );
      onRequested?.();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);

      // Check if server rejected due to weekly limit exhaustion
      if (
        msg.includes("limit") ||
        msg.includes("resource-exhausted") ||
        msg.includes("3 ta dars") ||
        msg.includes("15 ta")
      ) {
        setLimitErrorMsg(msg);
        setLimitModalOpen(true);
        setBusy(false);
        return;
      }

      toast.error(`Almashinuv so‘rovini yuborib bo‘lmadi: ${msg}`);
    } finally {
      requesting.current = false;
      setBusy(false);
    }
  }

  const requested = sent || alreadyRequested;

  return (
    <>
      <article className="motion-card surface-card flex flex-col gap-4 p-5 hover:border-primary/50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-foreground">
              {initials(profile)}
            </span>
            <div className="min-w-0">
              <h3 className="font-semibold">{fullName(profile)}</h3>
              <p className="line-clamp-2 text-xs text-muted-foreground">{profile.bio}</p>
            </div>
          </div>
          <div className="shrink-0 whitespace-nowrap text-right">
            <p className="text-lg font-bold text-foreground">{match.score}%</p>
            <p className="text-[11px] text-muted-foreground">{t("common.match", "Moslik")}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              {t("matching.teaches", "O‘rgata oladi")}
            </p>
            <SkillTags skills={profile.teach} tone="teach" />
          </div>
          <div>
            <p className="mb-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              {t("matching.learns", "O‘rganmoqchi")}
            </p>
            <SkillTags skills={profile.learn} tone="learn" />
          </div>
        </div>

        {/* Language information */}
        <div className="pt-2 border-t border-border/70 flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Languages className="size-3.5" />
              {t("matching.speaks", "Muloqot tillari")}:
            </span>
            <div className="flex flex-wrap gap-1 justify-end">
              {(profile.spokenLanguages || ["O'zbekcha"]).map((lang) => (
                <span
                  key={spokenLanguageLabel(lang)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    match.sharedLanguages?.includes(lang)
                      ? "bg-secondary/15 text-muted-foreground border border-border/30"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {spokenLanguageLabel(lang)}
                </span>
              ))}
            </div>
          </div>

          {/* Shared Language Compatibility Status */}
          {match.hasSharedLanguage ? (
            match.sharedLanguages && match.sharedLanguages.length > 0 ? (
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <CheckCircle2 className="size-3 flex-shrink-0" />
                <span>
                  {t("matching.sharedLanguage", "Umumiy til")}: {match.sharedLanguages.join(", ")}
                </span>
              </div>
            ) : null
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-warning font-medium bg-warning/10 px-2 py-1 rounded border border-warning/20">
              <AlertTriangle className="size-3 flex-shrink-0" />
              <span>
                {t("matching.languageBarrierWarning", "Diqqat: Umumiy muloqot tili yo‘q")}
              </span>
            </div>
          )}
        </div>

        <p className="text-xs text-foreground">{match.label}</p>

        <div className="mt-auto pt-2">
          {chatWorkspaceEnabled ? (
            <ChatEntry profile={profile} />
          ) : requested ? (
            <Button disabled variant="secondary" className="w-full">
              {t("matching.requestSent", "So‘rov yuborilgan")}
            </Button>
          ) : (
            <Button
              onClick={requestSwap}
              loading={busy}
              disabled={busy}
              className={
                "w-full " +
                (outOfPoints
                  ? "border border-warning/30 bg-warning/10 text-warning hover:bg-warning/20"
                  : "bg-brand-gradient text-primary-foreground hover:opacity-90")
              }
            >
              {busy
                ? t("common.saving", "Yuborilmoqda…")
                : outOfPoints
                  ? "Haftalik limit tugagan (Tarifni yangilang)"
                  : `${t("matching.sendRequest", "Almashinuv so‘rovini yuborish")} (1 dars)`}
            </Button>
          )}
        </div>
      </article>

      {/* Clear Weekly Limit UI Error Modal */}
      <Dialog open={limitModalOpen} onOpenChange={setLimitModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-warning">
              <AlertCircle className="size-5" />
              Haftalik dars limiti tugadi
            </DialogTitle>
            <DialogDescription className="text-foreground/90 pt-1">
              {limitErrorMsg ||
                "Siz ushbu haftaga ajratilgan dars almashinuv kvotangizdan to‘liq foydalandingiz."}
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-lg border border-border bg-secondary/40 p-4 space-y-2.5 text-xs">
            <p className="font-semibold text-foreground">Tariflar bo‘yicha haftalik limitlar:</p>
            <ul className="space-y-1.5 text-muted-foreground list-disc pl-4">
              <li>
                <strong className="text-foreground">Free:</strong> haftasiga 3 ta dars / PeerPoint
              </li>
              <li>
                <strong className="text-foreground">Premium:</strong> haftasiga 15 ta dars /
                PeerPoint
              </li>
              <li>
                <strong className="text-foreground font-semibold">Pro:</strong> Cheksiz darslar va
                ustuvor moslashuv
              </li>
            </ul>
            <p className="text-[11px] text-muted-foreground pt-1">
              Dars kvotalari har dushanba soat 00:00 da (Toshkent vaqti) avtomatik tarzda qayta
              yangilanadi.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setLimitModalOpen(false)}>
              Tushundim
            </Button>
            <Button asChild className="gap-1.5 bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/subscription">
                <Sparkles className="size-3.5" />
                Tarifni oshirish (Upgrade)
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
