import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Zap } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { type LearningXpAward } from "../persistence/api";
import { useLearningScope } from "../persistence/scope";
import { LearningPersistence } from "../persistence/session";
import "./learning-xp.css";

export default function LearningXp({
  placement,
  award,
}: {
  placement: "learning" | "workspace" | "profile";
  award?: LearningXpAward | undefined;
}) {
  const scope = useLearningScope();
  const { t, i18n, interfaceLanguage } = useTranslation();
  const cache = useQueryClient();
  const generation =
    scope?.session?.state === "active" && !scope.closing ? scope.session.generation : undefined;
  const queryKey = [...(scope?.key ?? ["learning-disabled"]), generation, "xp"];
  const balance = useQuery({
    queryKey,
    enabled: Boolean(generation),
    queryFn: () => scope!.run(() => scope!.api.xp(generation!), generation!),
    retry: false,
    staleTime: 30_000,
  });
  const reconcile = useMutation({
    mutationFn: () => scope!.run(() => scope!.api.reconcileXp(generation!), generation!),
    onSuccess: () => cache.invalidateQueries({ queryKey, exact: true }),
  });
  const unavailable =
    scope?.closing ||
    scope?.session?.state === "erasing" ||
    Boolean(scope?.error) ||
    balance.isError;
  const loading = !unavailable && !balance.data;
  const value =
    balance.data && !unavailable && generation
      ? new Intl.NumberFormat(interfaceLanguage).format(balance.data.lifetimeXp)
      : undefined;
  const history = value !== undefined && !balance.data?.reconciled && placement === "learning";
  const awardId =
    award && value !== undefined && balance.data!.lifetimeXp >= award.lifetimeXp
      ? award.rewards.at(-1)?.id
      : undefined;
  return (
    <aside
      className="learning-xp"
      data-xp-placement={placement}
      data-xp-history={history || undefined}
      aria-label={t("learning.xp.title")}
    >
      <div
        className="learning-xp-chip"
        key={awardId ?? "idle"}
        data-xp-pulse={awardId ? true : undefined}
      >
        <Zap size={16} aria-hidden="true" />
        <div>
          <span className="learning-xp-label">{t("learning.xp.title")}</span>
          <strong data-xp-balance={value !== undefined ? balance.data?.lifetimeXp : undefined}>
            {value !== undefined
              ? i18n.t("learning.xp.value", { value })
              : t(loading ? "learning.xp.loading" : "learning.xp.unavailable")}
          </strong>
          {value !== undefined && !balance.data?.reconciled && placement !== "learning" && (
            <span className="sr-only">{t("learning.xp.history")}</span>
          )}
        </div>
      </div>
      {history && (
        <div className="learning-xp-history">
          <p role="status">
            {t(reconcile.isPending ? "learning.xp.updating" : "learning.xp.history")}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={reconcile.isPending}
            onClick={() => reconcile.mutate()}
          >
            {t(balance.data?.processed ? "learning.xp.resume" : "learning.xp.reconcile")}
          </Button>
          {reconcile.isError && <p role="status">{t("learning.xp.retry")}</p>}
        </div>
      )}
    </aside>
  );
}

export function ProfileLearningXp() {
  return (
    <LearningPersistence>
      <LearningXp placement="profile" />
    </LearningPersistence>
  );
}

export function QuizXp({ award }: { award: LearningXpAward }) {
  const { t, i18n } = useTranslation();
  const assessment = award.rewards.find(({ kind }) => kind === "assessment");
  const element = useRef<HTMLDivElement>(null);
  const animated = useRef<string | undefined>(undefined);
  const id = assessment?.id;
  useEffect(() => {
    if (!element.current || !id || id === animated.current) return;
    animated.current = id;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.current.animate(
      [
        { opacity: 0.55, transform: "translateY(5px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 320, easing: "ease-out" },
    );
  }, [id]);
  if (!assessment) return null;
  return (
    <div className="learning-xp-quiz" role="status" ref={element}>
      <Zap size={15} aria-hidden="true" />
      <strong>{i18n.t("learning.xp.plus", { amount: assessment.total })}</strong>
      {assessment.perfect > 0 && (
        <span>
          {t("learning.xp.perfect")} · {i18n.t("learning.xp.plus", { amount: assessment.perfect })}
        </span>
      )}
    </div>
  );
}

export function CompletionXp({ award }: { award: LearningXpAward }) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  return (
    <section className="learning-xp-completion" aria-label={t("learning.xp.earned")}>
      <div className="learning-xp-token" aria-hidden="true">
        <Zap size={30} />
      </div>
      <div className="learning-xp-completion-summary">
        <strong>{i18n.t("learning.xp.plus", { amount: award.earned })}</strong>
        <span>
          {i18n.t("learning.xp.total", {
            value: new Intl.NumberFormat(interfaceLanguage).format(award.lifetimeXp),
          })}
        </span>
      </div>
      <dl>
        {award.rewards.flatMap((reward) =>
          (
            [
              [reward.kind, reward.base],
              ["perfect", reward.perfect],
              ["difficulty", reward.difficulty],
            ] as const
          )
            .filter(([, amount]) => amount > 0)
            .map(([label, amount]) => (
              <div key={reward.id + label}>
                <dt>{t(`learning.xp.${label}`)}</dt>
                <dd>{i18n.t("learning.xp.plus", { amount })}</dd>
              </div>
            )),
        )}
      </dl>
    </section>
  );
}
