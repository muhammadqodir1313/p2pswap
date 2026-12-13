import initSqlJs from "sql.js/dist/sql-wasm-inline.js";
import { compileQuery, resultLimit } from "./sql-query";

const sqliteHeapLimit = 8 * 1024 * 1024;
const initialization = initSqlJs();
void initialization.then(
  () => postMessage({ status: "ready" }),
  () => postMessage({ status: "unavailable" }),
);

self.onmessage = async ({ data }) => {
  if (typeof data !== "string") {
    postMessage({ status: "invalid" });
    return;
  }
  let parsed;
  try {
    parsed = compileQuery(data);
  } catch {
    postMessage({ status: "invalid" });
    return;
  }
  try {
    const sqlite = await initialization;
    const db = new sqlite.Database();
    try {
      db.run("PRAGMA hard_heap_limit = " + sqliteHeapLimit);
      const heap = db.exec("PRAGMA hard_heap_limit")[0]?.values[0]?.[0];
      if (typeof heap !== "number" || heap <= 0 || heap > sqliteHeapLimit)
        throw new Error("SQLite memory limit unavailable");
      db.run(`
        CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT, shelf TEXT);
        INSERT INTO books VALUES (1,'Clay','crafts'),(2,'Beam','crafts'),(3,'Atlas','maps'),(4,'Fern','plants');
        CREATE TABLE loans(id INTEGER PRIMARY KEY, book_id INTEGER NOT NULL, days INTEGER);
        INSERT INTO loans VALUES (1,1,3),(2,1,5),(3,2,2),(4,2,6),(5,3,NULL);
        PRAGMA query_only=ON;
      `);
      const query = db.prepare(parsed.text, parsed.values);
      try {
        const columns = query.getColumnNames();
        const rows: (number | string | null)[][] = [];
        while (rows.length < resultLimit && query.step()) {
          rows.push(
            query
              .get()
              .map((value) =>
                typeof value === "string"
                  ? value.slice(0, 128)
                  : typeof value === "number"
                    ? value
                    : null,
              ),
          );
        }
        postMessage({ status: "result", columns, rows });
      } finally {
        query.free();
      }
    } finally {
      db.close();
    }
  } catch {
    postMessage({ status: "error" });
  }
};
