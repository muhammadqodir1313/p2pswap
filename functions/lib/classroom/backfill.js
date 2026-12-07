"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.backfillClassOnly = backfillClassOnly;
const firestore_1 = require("firebase-admin/firestore");
const class_only_1 = require("./class-only");
/**
 * Phase 7 (founder decision, 7 December 2026): gives every older profile the `class_only` field
 * that Discover now filters on. A profile with a class-only guard gets `true`, every other one
 * `false`. Profiles that already have the field are left alone, so it is safe to run again.
 *
 * Each write is conditional on the profile not having changed since it was read, so a guard sync
 * running at the same time cannot be overwritten; a batch that loses that race fails and the
 * next run picks the profiles up again.
 *
 * Emulator only for now: running it against production needs its own decision.
 */
async function backfillClassOnly(db, { pageSize = 300, dryRun = false } = {}) {
    let scanned = 0;
    let written = 0;
    let shielded = 0;
    let last;
    for (;;) {
        let query = db.collection("profiles").orderBy(firestore_1.FieldPath.documentId()).limit(pageSize);
        if (last)
            query = query.startAfter(last);
        const page = await query.get();
        scanned += page.size;
        const missing = page.docs.filter((doc) => typeof doc.get("class_only") !== "boolean");
        if (missing.length) {
            const guards = await db.getAll(...missing.map((doc) => (0, class_only_1.guardRef)(db, doc.id)));
            const batch = db.batch();
            missing.forEach((doc, i) => {
                const on = guards[i].exists;
                if (on)
                    shielded++;
                batch.update(doc.ref, { class_only: on }, { lastUpdateTime: doc.updateTime });
            });
            if (!dryRun)
                await batch.commit();
            written += missing.length;
        }
        if (page.size < pageSize)
            break;
        last = page.docs[page.docs.length - 1].id;
    }
    return { scanned, written, shielded, dryRun };
}
//# sourceMappingURL=backfill.js.map