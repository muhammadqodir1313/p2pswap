import { expandedTracks } from "../content/expanded/releases.ts";

type Discipline = (typeof expandedTracks)[number]["discipline"];

/** Short label above the course title in the Crafted Journey and on its catalog card. */
const kickers: Record<Discipline, string> = {
  cpp: "C++",
  python: "Python",
  web: "HTML va CSS",
  design: "Dizayn",
  sql: "SQL",
  marketing: "Marketing",
  networks: "Tarmoqlar",
  cyber: "Kiberxavfsizlik",
  dsa: "Algoritmlar",
  prompt: "Prompt",
  pm: "Loyiha",
  physics: "Fizika",
  chemistry: "Kimyo",
};

/**
 * Published expanded paths that open in the shared Crafted Journey, every module on the map.
 * Content, lesson ids, release ids and progress stay in their existing sources.
 */
export const journeyPilots: Record<string, { discipline: Discipline; kicker: string }> =
  Object.fromEntries(
    expandedTracks.map(({ discipline, path }) => [
      path.pathId,
      { discipline, kicker: kickers[discipline] },
    ]),
  );

/**
 * Disciplines whose catalog card is a dedicated V2 course instead (the Python study course and the
 * HTML va CSS pilot). Their expanded paths still open in the Crafted Journey from a direct link.
 */
export const catalogHidden: ReadonlySet<Discipline> = new Set(["python", "web"]);
