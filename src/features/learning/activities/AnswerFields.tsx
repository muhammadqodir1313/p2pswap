import type { ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/i18n";
import type { AnswerContract, AnswerInput } from "./schema";
import { AnswerMark } from "./feedback";
import type { AnswerOutcome } from "./feedback-state";

type AnswerFieldsProps = {
  fieldId: string;
  prompt: string;
  contract: AnswerContract;
  input: AnswerInput;
  disabled: boolean;
  invalid: boolean;
  feedbackId: string;
  outcome: AnswerOutcome | undefined;
  onChange: (input: AnswerInput) => void;
};

export function AnswerFields({
  fieldId,
  prompt,
  contract,
  input,
  disabled,
  invalid,
  feedbackId,
  outcome,
  onChange,
}: AnswerFieldsProps) {
  const { t, interfaceLanguage } = useTranslation();
  const helpId = `${fieldId}-help`;
  const describedBy = invalid || outcome ? `${helpId} ${feedbackId}` : helpId;
  const accessibility = { "aria-invalid": invalid || undefined, "aria-describedby": describedBy };
  const stringInput = typeof input === "string" ? input : "";

  if (contract.format === "order") {
    const value =
      Array.isArray(input) && input.length === contract.options.length
        ? input
        : contract.options.map((option) => option.id);
    function move(index: number, direction: number) {
      const target = index + direction;
      if (target < 0 || target >= value.length) return;
      const next = [...value];
      [next[index], next[target]] = [next[target]!, next[index]!];
      onChange(next);
    }
    return (
      <fieldset
        className="learning-answer-group"
        data-answer-outcome={outcome}
        disabled={disabled}
        aria-describedby={describedBy}
      >
        <legend>{prompt}</legend>
        {outcome && <AnswerMark state={outcome} />}
        <p id={helpId} className="learning-activity-note">
          {t("learning.activities.orderHelp")}
        </p>
        <ol className="learning-order">
          {value.map((id, index) => {
            const option = contract.options.find((choice) => choice.id === id)!;
            const label = option.label[interfaceLanguage] ?? option.label["uz"];
            return (
              <li key={id}>
                <span>
                  {index + 1}. {label}
                </span>
                <button
                  type="button"
                  data-activity-answer
                  aria-label={t("learning.activities.moveUp") + " · " + label}
                  aria-disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  data-activity-answer
                  aria-label={t("learning.activities.moveDown") + " · " + label}
                  aria-disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </button>
              </li>
            );
          })}
        </ol>
      </fieldset>
    );
  }

  if (contract.format === "singleChoice" || contract.format === "multipleSelect") {
    const multiple = contract.format === "multipleSelect";
    const selected = Array.isArray(input) ? input : [];
    return (
      <fieldset
        className="learning-answer-group"
        disabled={disabled}
        aria-describedby={describedBy}
      >
        <legend>{prompt}</legend>
        <p id={helpId} className="learning-activity-note">
          {multiple
            ? t("learning.activities.chooseUpTo").replace("{max}", String(contract.maxSelections))
            : t("learning.activities.chooseOne")}
        </p>
        {contract.options.map((option) => {
          const checked = multiple ? selected.includes(option.id) : input === option.id;
          return (
            <label
              className="learning-answer-option"
              key={option.id}
              data-answer-outcome={checked ? outcome : undefined}
            >
              <input
                data-activity-answer
                type={multiple ? "checkbox" : "radio"}
                name={fieldId}
                value={option.id}
                checked={checked}
                {...accessibility}
                onChange={(event) => {
                  if (!multiple) return onChange(option.id);
                  onChange(
                    event.target.checked
                      ? [...selected, option.id]
                      : selected.filter((id) => id !== option.id),
                  );
                }}
              />
              <span>{option.label[interfaceLanguage] ?? option.label["uz"]}</span>
              {checked && outcome && <AnswerMark state={outcome} />}
            </label>
          );
        })}
      </fieldset>
    );
  }

  const change = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    onChange(event.target.value);
  const fieldProps = {
    ...accessibility,
    id: fieldId,
    disabled,
    value: stringInput,
    onChange: change,
  };
  if (contract.format === "reflection") {
    return (
      <div className="learning-answer-group">
        <label htmlFor={fieldId}>{t("learning.activities.reflection")}</label>
        <Textarea data-activity-answer {...fieldProps} rows={3} maxLength={contract.maxLength} />
        <p id={helpId} className="learning-activity-note">
          {contract.maxLength} {t("learning.activities.characterLimit")}
        </p>
      </div>
    );
  }

  return (
    <div className="learning-answer-group" data-answer-outcome={outcome}>
      <label htmlFor={fieldId}>{prompt}</label>
      {outcome && <AnswerMark state={outcome} />}
      {contract.format === "enum" ? (
        <select data-activity-answer {...fieldProps}>
          <option value="">{t("learning.activities.selectPlaceholder")}</option>
          {contract.options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label[interfaceLanguage] ?? option.label["uz"]}
            </option>
          ))}
        </select>
      ) : (
        <Input
          data-activity-answer
          {...fieldProps}
          autoComplete="off"
          inputMode={contract.format === "integer" ? "numeric" : "text"}
          maxLength={contract.format === "integer" ? 10 : contract.format === "shortText" ? 80 : 21}
        />
      )}
      <p id={helpId} className="learning-activity-note">
        {t(`learning.activities.format.${contract.format}`)}
      </p>
    </div>
  );
}
