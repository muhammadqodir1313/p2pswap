/**
 * Paths that open in the shared Crafted Journey, and which of their modules are drawn on the
 * map. Other modules stay reachable as plain lesson links. To extend the pilot, add a module id.
 * Content, lesson ids, release ids and progress stay in their existing sources.
 */
export const journeyPilots: Record<
  string,
  { discipline: "sql"; kicker: string; mapModules: readonly string[] }
> = {
  "sql-foundations": {
    discipline: "sql",
    kicker: "SQL",
    mapModules: ["relational-data", "reading-data", "aggregation"],
  },
};
