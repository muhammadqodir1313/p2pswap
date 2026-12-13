import { useId, useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import type { ExpandedLanguage } from "./content/expanded/types";

const cppTokens =
  /("(?:\\.|[^"\\])*"|\/\/[^\r\n]*|#include|\b(?:int|if|else|return|main|std|cout)\b|\b\d+\b)/g;

const tokenizers: Record<ExpandedLanguage, RegExp> = {
  cpp: cppTokens,
  python:
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\r\n]*|\b(?:def|for|while|if|elif|else|return|print|True|False|None|in|range|import|and|or|not)\b|\b\d+(?:\.\d+)?\b)/g,
  html: /(<!--[^]*?-->|<\/?[a-zA-Z][\w-]*|\b[\w-]+(?==)|"[^"]*")/g,
  css: /(\/\*[^]*?\*\/|@[a-z-]+|#[\w-]+|[\w-]+(?=\s*:)|\b\d+(?:\.\d+)?(?:rem|em|px|%|fr)?)/g,
  sql: /('--'|'(?:''|[^'])*'|--[^\r\n]*|\b(?:SELECT|FROM|WHERE|ORDER BY|GROUP BY|HAVING|JOIN|ON|AS|LIMIT|COUNT|AVG|SUM|NULL|IN|AND|OR|LEFT|INNER|WITH|CREATE|INSERT|VALUES)\b|\b\d+\b)/gi,
};
const languageNames: Record<ExpandedLanguage, string> = {
  cpp: "C++",
  python: "Python",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
};

export function LearningCode({
  language,
  source,
  caption,
}: {
  language: ExpandedLanguage | "text";
  source: string;
  caption: string;
}) {
  const { t } = useTranslation();
  const label = useId();
  const [status, setStatus] = useState<"copiedCode" | "copyUnavailable">();
  return (
    <figure className="learning-code">
      <figcaption>
        <span id={label}>
          {language === "text" ? "" : languageNames[language] + " · "}
          {caption}
        </span>
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source);
              setStatus("copiedCode");
            } catch {
              setStatus("copyUnavailable");
            }
          }}
        >
          <Copy size={16} aria-hidden="true" />
          {t("learning.copyCode")}
        </Button>
      </figcaption>
      <pre tabIndex={0} role="region" aria-labelledby={label}>
        <code>
          {language === "text"
            ? source
            : source.split(tokenizers[language]).map((part, index) =>
                index % 2 === 0 ? (
                  part
                ) : (
                  <span
                    key={index}
                    className={
                      part.startsWith('"') || part.startsWith("//")
                        ? "learning-syntax-literal"
                        : "learning-syntax-symbol"
                    }
                  >
                    {part}
                  </span>
                ),
              )}
        </code>
      </pre>
      {status && (
        <p className="learning-code-status" role="status">
          {t("learning." + status)}
        </p>
      )}
    </figure>
  );
}
