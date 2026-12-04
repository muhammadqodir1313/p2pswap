type Localized = { en: string; uz: string };

const label = (en: string, uz: string): Localized => ({ en, uz });

export const VISUALIZATIONS = {
  "cascade-selector-lab": {
    kind: "cascade",
    title: label("Which rule wins?", "Qaysi qoida ustun?"),
    instructions: label(
      "Predict the winning color. Then switch the target, reorder the rules or turn a rule off.",
      "Qaysi rang qo‘llanishini taxmin qiling. So‘ng elementni, qoidalar tartibini yoki faol qoidalarni o‘zgartiring.",
    ),
    description: label(
      "This model compares ordinary author rules in one layer. IDs, classes and element selectors are counted in that order.",
      "Bu model bitta qatlamdagi oddiy muallif qoidalarini solishtiradi. Avval ID, keyin sinf, so‘ng element selektorlari soni hisobga olinadi.",
    ),
  },
  "flex-wrap-lab": {
    kind: "flex",
    title: label("How many actions fit?", "Nechta amal sig‘adi?"),
    instructions: label(
      "Predict which actions fit on the first row. Then adjust the available width, gap, wrapping or visual order.",
      "Birinchi qatorga qaysi amallar sig‘ishini taxmin qiling. So‘ng kenglik, oraliq, qatorga o‘tish yoki ko‘rinish tartibini o‘zgartiring.",
    ),
    description: label(
      "This model uses fixed-width items in a left-to-right row with no growth or shrinking. Document order is shown separately.",
      "Bu model chapdan o‘ngga joylashgan, o‘lchami o‘zgarmaydigan elementlardan foydalanadi. Hujjat tartibi alohida ko‘rsatiladi.",
    ),
  },
} as const;

export type VisualizationId = keyof typeof VISUALIZATIONS;
export function isVisualizationId(value: string): value is VisualizationId {
  return Object.hasOwn(VISUALIZATIONS, value);
}

type Specificity = readonly [number, number, number];
export const CASCADE_RULES = [
  { id: "base", selector: "button", specificity: [0, 0, 1], color: "#485449" },
  { id: "action", selector: ".action", specificity: [0, 1, 0], color: "#12695d" },
  { id: "later", selector: ".action", specificity: [0, 1, 0], color: "#80560d" },
  { id: "featured", selector: "#register", specificity: [1, 0, 0], color: "#61449a" },
] as const satisfies ReadonlyArray<{
  id: string;
  selector: string;
  specificity: Specificity;
  color: string;
}>;

export type CascadeTarget = "register" | "details";
export type CascadeRuleId = (typeof CASCADE_RULES)[number]["id"];
export type CascadeSettings = {
  target: CascadeTarget;
  enabled: CascadeRuleId[];
  reversed: boolean;
};
export const defaultCascadeSettings: CascadeSettings = {
  target: "details",
  enabled: CASCADE_RULES.map(({ id }) => id),
  reversed: false,
};

function compareSpecificity(first: Specificity, second: Specificity) {
  return first[0] - second[0] || first[1] - second[1] || first[2] - second[2];
}

export function resolveCascade({ target, enabled, reversed }: CascadeSettings) {
  const ordered = reversed ? [...CASCADE_RULES].reverse() : CASCADE_RULES;
  const rules = ordered.map((rule, index) => ({
    ...rule,
    order: index + 1,
    enabled: enabled.includes(rule.id),
    matches: rule.id !== "featured" || target === "register",
  }));
  const applicable = rules.filter((rule) => rule.enabled && rule.matches);
  const ranked = applicable.sort(
    (first, second) =>
      compareSpecificity(second.specificity, first.specificity) || second.order - first.order,
  );
  const [winner, runnerUp] = ranked;
  const reason: "none" | "only" | "order" | "specificity" = !winner
    ? "none"
    : !runnerUp
      ? "only"
      : compareSpecificity(winner.specificity, runnerUp.specificity) === 0
        ? "order"
        : "specificity";
  return { rules, winner, reason };
}

export const FLEX_ITEMS = [
  { id: "register", width: 104, title: label("Register", "Yozilish") },
  { id: "schedule", width: 108, title: label("Schedule", "Jadval") },
  { id: "help", width: 76, title: label("Help", "Yordam") },
] as const;

export type FlexSettings = { width: number; gap: number; wrap: boolean; reordered: boolean };
export const defaultFlexSettings: FlexSettings = {
  width: 228,
  gap: 12,
  wrap: true,
  reordered: false,
};

export function packFlexRows({ width, gap, wrap, reordered }: FlexSettings) {
  const items = reordered ? [FLEX_ITEMS[2], FLEX_ITEMS[0], FLEX_ITEMS[1]] : [...FLEX_ITEMS];
  let row: { items: typeof items; used: number } = { items: [], used: 0 };
  const rows = [row];
  for (const item of items) {
    const proposed = row.used + (row.items.length ? gap : 0) + item.width;
    if (wrap && row.items.length && proposed > width) {
      row = { items: [], used: 0 };
      rows.push(row);
    }
    row.used += (row.items.length ? gap : 0) + item.width;
    row.items.push(item);
  }
  return rows.map((row) => ({ ...row, available: width - row.used }));
}
