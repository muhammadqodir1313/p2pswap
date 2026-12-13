import type { Firestore } from "firebase-admin/firestore";
import { registry } from "./publication";
import { pilot } from "./v2-pilot";

// Course release controls (docs/learning-release-publishing/). The callables refuse a course whose
// control document is missing or carries another digest, so these must exist before Learning can
// run against a database. The v1 digests include the loaded target's project
// (`learningProject`), so a run must load the same target as the functions it serves.

/** Older courses that start archived: still readable for enrolled learners, closed to new ones. */
export const archivedOnPublish = ["cpp-fundamentals-v1", "interface-fundamentals-v1"];

type Control = { path: string; data: Record<string, unknown>; matches(stored: object): boolean };

function controls({ v2 }: { v2: boolean }): Control[] {
  const v1 = [...registry.values()].map((release) => ({
    path: `learning_releases/${release.id}`,
    data: {
      schemaVersion: 1,
      manifestDigest: release.digest,
      status: archivedOnPublish.includes(release.id) ? "archived" : "published",
    },
    matches: (stored: Record<string, unknown>) =>
      stored.schemaVersion === 1 && stored.manifestDigest === release.digest,
  }));
  if (!v2) return v1;
  return [
    ...v1,
    {
      path: `learning_v2_releases/${pilot.id}`,
      data: { schemaVersion: 2, digest: pilot.digest, status: "published" },
      matches: (stored: Record<string, unknown>) =>
        stored.schemaVersion === 2 && stored.digest === pilot.digest,
    },
  ];
}

/**
 * Creates the missing release controls in one transaction and never changes an existing one:
 * a control with the right digest is left as it is (its status may have been changed on purpose),
 * and one with another digest aborts the whole run before anything is written.
 */
export async function publishReleases(
  db: Firestore,
  { dryRun = false, v2 = true }: { dryRun?: boolean; v2?: boolean } = {},
) {
  const wanted = controls({ v2 });
  return db.runTransaction(async (tx) => {
    const stored = await tx.getAll(...wanted.map((control) => db.doc(control.path)));
    const created: string[] = [];
    const unchanged: string[] = [];
    const conflicts: string[] = [];
    stored.forEach((snapshot, i) => {
      const control = wanted[i]!;
      if (!snapshot.exists) created.push(control.path);
      else if (control.matches(snapshot.data()!)) unchanged.push(control.path);
      else conflicts.push(control.path);
    });
    if (conflicts.length)
      throw new Error(`Release controls with another digest: ${conflicts.join(", ")}`);
    if (!dryRun)
      for (const control of wanted)
        if (created.includes(control.path)) tx.create(db.doc(control.path), control.data);
    return { dryRun, created, unchanged };
  });
}
