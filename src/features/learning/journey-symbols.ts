import { chapterPractice } from "./content/expanded/practice.ts";
import type { CourseRelease } from "./content/schema.ts";

export type JourneySymbol =
  | "concept"
  | "code"
  | "output"
  | "sequence"
  | "edit"
  | "choices"
  | "database"
  | "layout"
  | "scenario"
  | "project"
  | "check"
  | "lock"
  | "crest";

export function journeySymbol(course: CourseRelease, lessonId: string): JourneySymbol {
  switch (chapterPractice[lessonId]?.activity.kind) {
    case "codeOutput":
      return "output";
    case "ordering":
      return "sequence";
    case "shortAnswer":
      return "edit";
    case "multipleSelect":
      return "choices";
    case "practicalAssignment":
      return "project";
  }
  if (course.skillIds.includes("sql")) return "database";
  if (course.skillIds.includes("interface-design")) return "layout";
  if (course.skillIds.includes("digital-marketing")) return "scenario";
  if (course.categoryIds.includes("programming") || course.categoryIds.includes("web-development"))
    return "code";
  return "concept";
}

// Original raised linework, in a shared coordinate system for both scene surfaces.
export const journeySymbolStrokes: Record<JourneySymbol, number[][][]> = {
  concept: [
    [
      [-14, 10],
      [-3, 10],
      [0, 7],
      [3, 10],
      [14, 10],
      [14, -9],
      [4, -9],
      [0, -12],
      [-4, -9],
      [-14, -9],
      [-14, 10],
    ],
    [
      [0, 6],
      [0, -12],
    ],
  ],
  code: [
    [
      [-7, 8],
      [-15, 0],
      [-7, -8],
    ],
    [
      [7, 8],
      [15, 0],
      [7, -8],
    ],
    [
      [3, 12],
      [-3, -12],
    ],
  ],
  output: [
    [
      [-14, -10],
      [14, -10],
      [14, 10],
      [-14, 10],
      [-14, -10],
    ],
    [
      [-9, 4],
      [-4, 0],
      [-9, -4],
    ],
    [
      [1, -4],
      [8, -4],
    ],
  ],
  sequence: [
    [
      [-14, 8],
      [14, 8],
    ],
    [
      [-14, 0],
      [8, 0],
    ],
    [
      [-14, -8],
      [2, -8],
    ],
  ],
  edit: [
    [
      [-13, -10],
      [-9, -2],
      [6, 12],
      [13, 5],
      [-2, -10],
      [-13, -10],
    ],
    [
      [3, 8],
      [9, 2],
    ],
    [
      [5, -10],
      [14, -10],
    ],
  ],
  choices: [
    [
      [-13, 7],
      [-10, 4],
      [-5, 10],
    ],
    [
      [-1, 7],
      [14, 7],
    ],
    [
      [-13, -5],
      [-10, -8],
      [-5, -2],
    ],
    [
      [-1, -5],
      [14, -5],
    ],
  ],
  database: [
    [
      [-13, 8],
      [-8, 12],
      [0, 13],
      [8, 12],
      [13, 8],
      [8, 4],
      [0, 3],
      [-8, 4],
      [-13, 8],
      [-13, -8],
      [-8, -12],
      [0, -13],
      [8, -12],
      [13, -8],
      [13, 8],
    ],
    [
      [-13, 0],
      [-8, -4],
      [0, -5],
      [8, -4],
      [13, 0],
    ],
  ],
  layout: [
    [
      [-13, 10],
      [13, 10],
      [13, -10],
      [-13, -10],
      [-13, 10],
    ],
    [
      [-13, 3],
      [13, 3],
    ],
    [
      [-4, 3],
      [-4, -10],
    ],
  ],
  scenario: [
    [
      [-13, -9],
      [-13, 10],
    ],
    [
      [-13, -9],
      [14, -9],
    ],
    [
      [-8, -4],
      [-2, 1],
      [4, -1],
      [13, 8],
    ],
    [
      [6, 8],
      [13, 8],
      [13, 1],
    ],
  ],
  project: [
    [
      [-13, -7],
      [-13, 6],
      [0, 13],
      [13, 6],
      [13, -7],
      [0, -14],
      [-13, -7],
    ],
    [
      [-13, 6],
      [0, -1],
      [13, 6],
    ],
    [
      [0, -1],
      [0, -14],
    ],
  ],
  check: [
    [
      [-14, 0],
      [-5, -9],
      [15, 10],
    ],
  ],
  lock: [
    [
      [-10, 2],
      [-10, -12],
      [10, -12],
      [10, 2],
      [-10, 2],
    ],
    [
      [-6, 2],
      [-6, 8],
      [0, 12],
      [6, 8],
      [6, 2],
    ],
    [
      [0, -3],
      [0, -7],
    ],
  ],
  crest: [
    [
      [-13, 6],
      [-6, 6],
      [0, 12],
      [6, 6],
      [13, 6],
      [7, 0],
      [9, -8],
      [0, -5],
      [-9, -8],
      [-7, 0],
      [-13, 6],
    ],
  ],
};
