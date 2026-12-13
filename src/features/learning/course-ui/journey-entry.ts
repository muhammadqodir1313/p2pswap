import { BookOpen, Bug, Code2, Flag, Lightbulb, ListOrdered } from "lucide-react";
import type { LessonKind, NodeState } from "./lesson-kind";

/** A lesson in the existing route: `/learn/courses/$courseId/lessons/$lessonId`. */
export type LessonLink = {
  courseId: string;
  lessonId: string;
  search?: { release?: string; edition?: "web-layout-study-r2" };
};

/**
 * What the shared Journey renders for one lesson. Each course adapter builds these from its own
 * content and progress source; the Journey never reads a course or a progress store itself.
 */
export type JourneyEntry = {
  id: string;
  title: string;
  /** One sentence of purpose for the preview. Omit when the course has none. */
  objective?: string;
  /** Shown only when backed by course metadata. */
  minutes?: number;
  kind: LessonKind;
  state: NodeState;
  stateLabel: string;
  kindLabel: string;
  actionLabel: string;
  /** Shown instead of the action when the state is `locked`. */
  lockReason?: string;
  project?: boolean;
  /** Draws the connector into this node as travelled. */
  reached: boolean;
  /** Position shown on the node (course-wide or per module). */
  number: number;
  link: LessonLink;
};

export const kindIcon: Record<LessonKind, typeof BookOpen> = {
  theory: BookOpen,
  practice: Lightbulb,
  code: Code2,
  order: ListOrdered,
  debug: Bug,
  project: Flag,
};

// Lateral offset (in node widths) along the winding path; repeats every eight lessons.
export const pathShift = [0, 0.9, 1.4, 0.9, 0, -0.9, -1.4, -0.9];

/** First sentence of an objective, so previews stay one line of purpose. */
export function firstSentence(text: string) {
  const match = /^.*?[.!?](\s|$)/.exec(text);
  return (match ? match[0] : text).trim();
}

export const finishedState = (state: NodeState) => state === "practiced" || state === "verified";
