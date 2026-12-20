import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const uz = JSON.parse(readFileSync(new URL("../src/lib/i18n/locales/uz.json", import.meta.url)));
const flat = (o, p = "") =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, `${p}${k}.`) : [p + k]));

test("every uz plural has a singular form, so count 1 never shows the raw key", () => {
  const keys = new Set(flat(uz));
  const missing = [...keys].filter(
    (k) => k.endsWith("_other") && !keys.has(k.replace(/_other$/, "_one")),
  );
  assert.deepEqual(missing, []);
});
