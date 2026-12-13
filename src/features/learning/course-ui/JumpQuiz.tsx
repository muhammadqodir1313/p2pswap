import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { local, useLanguage } from "../v2/client";

export type JumpQuestion = {
  id: string;
  prompt: string;
  code?: string | undefined;
  choices: string[];
  /** Resolves true when the choice is correct. Server courses check on the server. */
  check: (choice: number) => Promise<boolean>;
};

/**
 * Jump quiz: one question at a time. It stops at the first wrong answer, because on server
 * courses every answer uses one of the lesson check's limited attempts.
 */
export function JumpQuiz({
  title,
  questions,
  onPass,
  onClose,
}: {
  title: string;
  questions: JumpQuestion[];
  onPass: () => void;
  onClose: () => void;
}) {
  const t = local(useLanguage());
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [status, setStatus] = useState<"idle" | "checking" | "wrong" | "error" | "passed">("idle");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const question = questions[index];

  async function submit() {
    if (!question || choice === undefined || status === "checking") return;
    setStatus("checking");
    try {
      if (!(await question.check(choice))) return setStatus("wrong");
      setChoice(undefined);
      if (index + 1 < questions.length) {
        setIndex(index + 1);
        setStatus("idle");
      } else setStatus("passed");
    } catch {
      setStatus("error");
    }
  }

  return (
    <dialog
      ref={dialog}
      className="lr-jump-quiz"
      aria-labelledby="lr-jump-title"
      onClose={onClose}
      onCancel={onClose}
    >
      <header>
        <p className="lr-kicker">
          {t("Jump here", "Shu yerga o‘tish")} · {Math.min(index + 1, questions.length)}/
          {questions.length}
        </p>
        <h2 id="lr-jump-title">{title}</h2>
        <button
          type="button"
          className="lr-action"
          aria-label={t("Close", "Yopish")}
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
      </header>
      {status === "passed" ? (
        <div className="lr-jump-result" role="status">
          <Check aria-hidden="true" />
          <p>{t("Passed. This section is open.", "O‘tdingiz. Bu bo‘lim ochildi.")}</p>
          <button
            type="button"
            className="lv2-button"
            onClick={() => {
              onPass();
              dialog.current?.close();
            }}
          >
            {t("Open section", "Bo‘limni ochish")}
          </button>
        </div>
      ) : status === "wrong" ? (
        <div className="lr-jump-result" role="status">
          <X aria-hidden="true" />
          <p>
            {t(
              "Not quite. Go through the earlier lessons, then try again.",
              "Javob noto‘g‘ri. Oldingi darslarni o‘tib, keyin qayta urinib ko‘ring.",
            )}
          </p>
          <button type="button" className="lv2-button" onClick={() => dialog.current?.close()}>
            {t("Back to journey", "O‘quv yo‘liga qaytish")}
          </button>
        </div>
      ) : question ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <p className="lr-jump-prompt">{question.prompt}</p>
          {question.code && (
            <pre className="lr-jump-code">
              <code>{question.code}</code>
            </pre>
          )}
          <fieldset disabled={status === "checking"}>
            <legend className="sr-only">{question.prompt}</legend>
            {question.choices.map((label, i) => (
              <label className="lv2-answer" key={question.id + i}>
                <input
                  type="radio"
                  name={"jump-" + question.id}
                  checked={choice === i}
                  onChange={() => setChoice(i)}
                />{" "}
                {label}
              </label>
            ))}
          </fieldset>
          {status === "error" && (
            <p className="lv2-feedback" role="alert">
              {t(
                "Could not check the answer. Try again.",
                "Javobni tekshirib bo‘lmadi. Qayta urining.",
              )}
            </p>
          )}
          <button
            type="submit"
            className="lv2-button"
            disabled={choice === undefined || status === "checking"}
          >
            {status === "checking" ? t("Checking…", "Tekshirilmoqda…") : t("Check", "Tekshirish")}
          </button>
        </form>
      ) : null}
    </dialog>
  );
}
