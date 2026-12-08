"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.archivedOnPublish = void 0;
exports.publishReleases = publishReleases;
const publication_1 = require("./publication");
const v2_pilot_1 = require("./v2-pilot");
// Course release controls (docs/learning-release-publishing/). The callables refuse a course whose
// control document is missing or carries another digest, so these must exist before Learning can
// run against a database. The v1 digests include the loaded target's project
// (`learningProject`), so a run must load the same target as the functions it serves.
/** Older courses that start archived: still readable for enrolled learners, closed to new ones. */
exports.archivedOnPublish = ["cpp-fundamentals-v1", "interface-fundamentals-v1"];
function controls({ v2 }) {
    const v1 = [...publication_1.registry.values()].map((release) => ({
        path: `learning_releases/${release.id}`,
        data: {
            schemaVersion: 1,
            manifestDigest: release.digest,
            status: exports.archivedOnPublish.includes(release.id) ? "archived" : "published",
        },
        matches: (stored) => stored.schemaVersion === 1 && stored.manifestDigest === release.digest,
    }));
    if (!v2)
        return v1;
    return [
        ...v1,
        {
            path: `learning_v2_releases/${v2_pilot_1.pilot.id}`,
            data: { schemaVersion: 2, digest: v2_pilot_1.pilot.digest, status: "published" },
            matches: (stored) => stored.schemaVersion === 2 && stored.digest === v2_pilot_1.pilot.digest,
        },
    ];
}
/**
 * Creates the missing release controls in one transaction and never changes an existing one:
 * a control with the right digest is left as it is (its status may have been changed on purpose),
 * and one with another digest aborts the whole run before anything is written.
 */
async function publishReleases(db, { dryRun = false, v2 = true } = {}) {
    const wanted = controls({ v2 });
    return db.runTransaction(async (tx) => {
        const stored = await tx.getAll(...wanted.map((control) => db.doc(control.path)));
        const created = [];
        const unchanged = [];
        const conflicts = [];
        stored.forEach((snapshot, i) => {
            const control = wanted[i];
            if (!snapshot.exists)
                created.push(control.path);
            else if (control.matches(snapshot.data()))
                unchanged.push(control.path);
            else
                conflicts.push(control.path);
        });
        if (conflicts.length)
            throw new Error(`Release controls with another digest: ${conflicts.join(", ")}`);
        if (!dryRun)
            for (const control of wanted)
                if (created.includes(control.path))
                    tx.create(db.doc(control.path), control.data);
        return { dryRun, created, unchanged };
    });
}
//# sourceMappingURL=releases.js.map