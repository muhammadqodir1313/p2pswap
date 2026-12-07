import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Flame, Gem, Target } from "lucide-react";
import { z } from "zod";
import { useLearningScope } from "../persistence/scope";

const wallet = z.object({
  streak: z.number().int().nonnegative(),
  dailyGoalMet: z.boolean(),
  gems: z.number().int().nonnegative(),
  month: z.string(),
  exchangedPoints: z.number().int().nonnegative(),
  monthlyPointCap: z.number().int().nonnegative(),
  gemsPerPoint: z.number().int().positive(),
});
const exchanged = z.object({ points: z.number(), gems: z.number(), replayed: z.boolean() });

/** Gem balance and the capped one-way gems -> PeerPoints exchange. */
export function GemWallet() {
  const scope = useLearningScope();
  const client = useQueryClient();
  const generation = scope?.session?.state === "active" ? scope.session.generation : undefined;
  const key = [...(scope?.key ?? ["learning-disabled"]), generation, "gems"];
  const query = useQuery({
    queryKey: key,
    enabled: !!scope && !!generation,
    retry: false,
    queryFn: () =>
      scope!.run(async () => {
        // Collect gems for lessons the server has already verified, then read the wallet.
        await scope!.api.call("claimLearningGems", {}, z.unknown());
        return scope!.api.call("getLearningGems", {}, wallet);
      }, generation!),
  });
  const exchange = useMutation({
    mutationFn: () =>
      scope!.run(
        () =>
          scope!.api.call(
            "exchangeLearningGems",
            { points: 1, requestId: crypto.randomUUID() },
            exchanged,
          ),
        generation!,
      ),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
  if (!scope || !generation) return null;
  const data = query.data;
  const capReached = !!data && data.exchangedPoints >= data.monthlyPointCap;
  const canExchange = !!data && data.gems >= data.gemsPerPoint && !capReached;
  return (
    <section className="lr-gems" aria-labelledby="learning-gems-title">
      <h3 id="learning-gems-title">
        <Gem aria-hidden="true" /> Gemlar
      </h3>
      {query.isError ? (
        <p role="alert">Gem balansini yuklab bo‘lmadi.</p>
      ) : !data ? (
        <p aria-busy="true">Yuklanmoqda…</p>
      ) : (
        <>
          <p className="lr-gems-balance">
            <strong>{data.gems}</strong> gem
          </p>
          <ul className="lr-gems-habits">
            <li data-active={data.streak > 0 ? "" : undefined}>
              <Flame aria-hidden="true" />
              <span>
                <span>
                  <strong>{data.streak}</strong> kun ketma-ket
                </span>
                <small>7 kun ketma-ket: +20 gem</small>
              </span>
            </li>
            <li data-active={data.dailyGoalMet ? "" : undefined}>
              <Target aria-hidden="true" />
              <span>
                <span>
                  <strong>{data.dailyGoalMet ? "Bajarildi" : "0/1 dars"}</strong> · bugungi maqsad
                </span>
                <small>Kuniga 1 ta tasdiqlangan dars: +5 gem</small>
              </span>
            </li>
          </ul>
          <p className="lr-gems-cap">
            Bu oy: {data.exchangedPoints}/{data.monthlyPointCap} PeerPoint almashtirildi
          </p>
          <button
            type="button"
            className="lr-action"
            disabled={!canExchange || exchange.isPending}
            onClick={() => exchange.mutate()}
          >
            {data.gemsPerPoint} gem <ArrowRight aria-hidden="true" /> 1 PeerPoint
          </button>
          <p role="status" className="lr-gems-cap">
            {exchange.isSuccess
              ? "1 PeerPoint hisobingizga qo‘shildi."
              : exchange.isError
                ? "Almashtirib bo‘lmadi. Limit yoki balansni tekshiring."
                : capReached
                  ? "Bu oylik limit tugadi."
                  : ""}
          </p>
        </>
      )}
      <p className="lr-course-note">
        Gem, kunlik maqsad va ketma-ket kunlar faqat server tasdiqlagan darslardan hisoblanadi. Kun
        Toshkent vaqti bilan 00:00 da tugaydi. Python mashqlari hozircha hisobga olinmaydi.
      </p>
    </section>
  );
}
