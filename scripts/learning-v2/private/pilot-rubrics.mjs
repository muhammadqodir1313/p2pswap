// Build-time source. Never import this file from the learner application.
const verifierVersion = "structured-v1";

export const pilotRubrics = {
  "cascade-specificity": {
    verifierVersion,
    revision: "cascade-specificity-r1",
    answers: { selected: "class" },
  },
  "cascade-order": {
    verifierVersion,
    revision: "cascade-order-r1",
    answers: { selected: "later" },
  },
  "cascade-practical": {
    verifierVersion,
    revision: "cascade-practical-r1",
    answers: { winner: "panel", change: "target", reason: "specificity" },
  },
  "cascade-transfer": {
    verifierVersion,
    revision: "cascade-transfer-r1",
    answers: { winner: "last", change: "move", reason: "tie" },
  },
  "flex-width": {
    verifierVersion,
    revision: "flex-width-r1",
    answers: { selected: "carry" },
  },
  "flex-source": {
    verifierVersion,
    revision: "flex-source-r1",
    answers: { selected: "source" },
  },
  "flex-practical": {
    verifierVersion,
    revision: "flex-practical-r1",
    answers: { layout: "wrap", order: "source", calculation: "need-250" },
  },
  "flex-transfer": {
    verifierVersion,
    revision: "flex-transfer-r1",
    answers: { layout: "third-down", order: "map-first", calculation: "need-227" },
  },
};
