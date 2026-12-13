import { Check, X } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

import type { FeedbackState } from "./feedback-state";

export function AnswerMark({ state }: { state: FeedbackState }) {
  if (state === "correct")
    return <Check aria-hidden="true" className="assessment-mark" data-answer-icon="check" />;
  if (state === "incorrect")
    return <X aria-hidden="true" className="assessment-mark" data-answer-icon="cross" />;
  return null;
}

export function AnswerFeedback({
  state,
  detail,
  id,
}: {
  state: FeedbackState;
  detail?: string;
  id?: string;
}) {
  const { t } = useTranslation();
  const text =
    state === "error"
      ? detail
      : state === "checking" || state === "correct" || state === "incorrect"
        ? t(`learning.feedback.${state}`)
        : null;
  return (
    <p
      id={id}
      role="status"
      aria-atomic="true"
      className={
        text && state !== "checking" ? "assessment-feedback" : "assessment-feedback sr-only"
      }
      data-state={state}
    >
      {text}
    </p>
  );
}
