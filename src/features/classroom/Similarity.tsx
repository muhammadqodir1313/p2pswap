import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { classroomMessage, type ClassroomApi } from "./api";
import { Notice } from "./ClassroomUI";

/**
 * Phase 7: teachers only. Near-identical turned-in work on one practical task, as a hint for a
 * conversation. Nothing is stored and students are not told.
 */
export function SimilarityHints({
  api,
  classId,
  assignmentId,
}: {
  api: ClassroomApi;
  classId: string;
  assignmentId: string;
}) {
  const check = useMutation({ mutationFn: () => api.similarity(classId, assignmentId) });
  const result = check.data;
  return (
    <section className="cls-panel" aria-labelledby="cls-similarity-title">
      <h2 id="cls-similarity-title">O‘xshash ishlar</h2>
      <p className="cls-meta">
        Topshirilgan matn va kodlarni bir-biri bilan solishtiradi. Bu faqat maslahat: o‘xshashlik
        ko‘chirilganini anglatmaydi, avval o‘quvchi bilan gaplashing. Fayllar va havolalar
        solishtirilmaydi.
      </p>
      <Button variant="outline" disabled={check.isPending} onClick={() => check.mutate()}>
        {check.isPending ? "Tekshirilmoqda…" : "O‘xshash ishlarni tekshirish"}
      </Button>
      {check.isError && <Notice>{classroomMessage(check.error)}</Notice>}
      {result && (
        <div role="status" className="grid gap-2">
          <p className="cls-meta">
            {result.turnedIn} ta ish topshirilgan, {result.compared} tasi solishtirildi (juda qisqa
            javoblar solishtirilmaydi).
          </p>
          {result.pairs.length === 0 ? (
            <p>Juda o‘xshash ishlar topilmadi.</p>
          ) : (
            <ul className="grid gap-1">
              {result.pairs.map((pair) => (
                <li key={pair.a.uid + pair.b.uid}>
                  {pair.a.displayName} va {pair.b.displayName}:{" "}
                  <strong>{Math.round(pair.score * 100)}% o‘xshash</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
