import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { sqlLimit } from "./sql-query";

type Result = { columns: string[]; rows: (string | number | null)[][] };

export default function SqlPractice({ source }: { source: string }) {
  const { t, i18n } = useTranslation();
  const active = useRef<Worker | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result>();
  useEffect(
    () => () => {
      active.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );

  function finish(status: string, data?: Result) {
    active.current?.terminate();
    active.current = null;
    clearTimeout(timer.current);
    setWorking(false);
    setResult(data);
    setMessage(status);
  }

  function run() {
    if (active.current) return;
    if (!source.trim() || source.length > sqlLimit) {
      finish("invalid");
      return;
    }
    try {
      const worker = new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" });
      active.current = worker;
      setWorking(true);
      setMessage("loading");
      setResult(undefined);
      timer.current = window.setTimeout(() => finish("timeout"), 9500);
      worker.onerror = () => {
        if (active.current === worker) finish("unavailable");
      };
      worker.onmessage = ({ data }) => {
        if (active.current !== worker) return;
        if (data.status === "ready") {
          clearTimeout(timer.current);
          setMessage("running");
          timer.current = window.setTimeout(() => finish("timeout"), 1500);
          worker.postMessage(source);
        } else {
          finish(data.status, data.status === "result" ? data : undefined);
        }
      };
    } catch {
      finish("unavailable");
    }
  }

  return (
    <section className="immersive-output" aria-label={t("learning.workspace.sqlResults")}>
      <div className="immersive-actions">
        <Button type="button" disabled={working} onClick={run}>
          {t("learning.workspace.runQuery")}
        </Button>
        {working && (
          <Button type="button" variant="outline" onClick={() => finish("cancelled")}>
            {t("common.cancel")}
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={() => finish("reset")}>
          {t("learning.workspace.resetData")}
        </Button>
      </div>
      <details>
        <summary>{t("learning.workspace.schema")}</summary>
        <code>
          books(id, title, shelf)
          <br />
          loans(id, book_id, days)
        </code>
      </details>
      <p role="status">
        {result
          ? i18n.t("learning.workspace.sqlRows", { count: result.rows.length })
          : message
            ? t(`learning.workspace.sql.${message}`)
            : t("learning.workspace.sqlHelp")}
      </p>
      {result && (
        <div className="immersive-table-wrap">
          <table className="learning-comparison">
            <caption className="sr-only">{t("learning.workspace.sqlResults")}</caption>
            <thead>
              <tr>
                {result.columns.map((column, index) => (
                  <th scope="col" key={index}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, index) => (
                <tr key={index}>
                  {row.map((field, column) => (
                    <td key={column}>{field ?? "NULL"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
