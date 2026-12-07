import type { DebugTask } from "../content/course/types";
import type { Words } from "../content/expanded/types";

/** Uzbek-first labels for the seven authored bug kinds. */
export const bugNames: Record<DebugTask["bug"], Words> = {
  syntax: ["Sintaksis xatosi", "Syntax error"],
  indentation: ["Chekinish xatosi", "Indentation error"],
  variable: ["Noto‘g‘ri nom", "Wrong variable"],
  "off-by-one": ["Bittaga adashish", "Off-by-one"],
  condition: ["Noto‘g‘ri shart", "Wrong condition"],
  loop: ["Sikl xatosi", "Loop mistake"],
  return: ["Qaytarish xatosi", "Wrong return value"],
};
