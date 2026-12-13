"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveUser = resolveUser;
exports.setClaim = setClaim;
exports.eraseClaims = eraseClaims;
exports.learningAccess = learningAccess;
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const uidPattern = /^[A-Za-z0-9_-]{1,128}$/;
const emailPattern = /^[^\s@]{1,64}@[^\s@]{1,190}$/;
/** A moderator types a user ID or an email; anything else is refused. */
async function resolveUser(auth, who) {
    if (typeof who !== "string")
        throw (0, environment_1.learningError)("invalid-argument", "user");
    const value = who.trim();
    try {
        if (emailPattern.test(value))
            return (await auth.getUserByEmail(value.toLowerCase())).uid;
        if (uidPattern.test(value))
            return (await auth.getUser(value)).uid;
    }
    catch {
        throw (0, environment_1.learningError)("not-found", "user");
    }
    throw (0, environment_1.learningError)("invalid-argument", "user");
}
/**
 * Grants or revokes one claim. `setCustomUserClaims` replaces every claim, so the current ones are
 * read and merged. A revoke also revokes refresh tokens, so access ends at once.
 * shortcut: read-then-write is not atomic; two moderators acting on one user at the same moment
 * could lose one change. Fine for a pilot; use a per-user lock document if that ever matters.
 */
async function setClaim(auth, db, input) {
    const { actor, uid, claim, value, reason } = input;
    const user = await auth.getUser(uid);
    const current = { ...(user.customClaims ?? {}) };
    const changed = (current[claim] === true) !== value;
    if (changed) {
        if (value)
            current[claim] = true;
        else
            delete current[claim];
        await auth.setCustomUserClaims(uid, Object.keys(current).length ? current : null);
        if (!value)
            await auth.revokeRefreshTokens(uid);
    }
    const batch = db.batch();
    batch.create(db.collection("claims_audit").doc(), {
        uid,
        claim,
        value,
        changed,
        actor,
        reason: reason.slice(0, 200),
        at: firestore_1.FieldValue.serverTimestamp(),
    });
    if (claim === "learningPilot") {
        const access = db.collection("learning_access").doc(uid);
        if (value) {
            const profile = await db.collection("profiles").doc(uid).get();
            // The first name only, as everywhere in Classroom.
            const name = profile.get("first_name");
            batch.set(access, {
                uid,
                displayName: typeof name === "string" ? name.trim().slice(0, 40) : "",
                grantedBy: actor,
                grantedAt: firestore_1.FieldValue.serverTimestamp(),
            });
        }
        else
            batch.delete(access);
    }
    await batch.commit();
    return { uid, claim, value, changed };
}
/** For the account-deletion flow (not built yet): removes both claims, audited. */
async function eraseClaims(auth, db, uid) {
    for (const claim of ["learningPilot", "admin"])
        await setClaim(auth, db, { actor: "erasure", uid, claim, value: false, reason: "erasure" });
}
const accessPolicy = { list: 100 };
/** Moderators: grant, revoke or list Learning access. */
async function learningAccess(auth, db, actor, data) {
    if (!actor.isAdmin)
        throw (0, environment_1.learningError)("permission-denied", "admin");
    const input = (data ?? {});
    if (input.action === "list") {
        const docs = await db
            .collection("learning_access")
            .orderBy("grantedAt", "desc")
            .limit(accessPolicy.list)
            .get();
        return {
            items: docs.docs.map((doc) => ({
                uid: doc.id,
                displayName: String(doc.get("displayName") ?? ""),
                grantedAt: doc.get("grantedAt")?.toMillis?.() ?? null,
            })),
        };
    }
    if (input.action !== "grant" && input.action !== "revoke")
        throw (0, environment_1.learningError)("invalid-argument", "action");
    const uid = await resolveUser(auth, input.user);
    const reason = typeof input.reason === "string" ? input.reason.trim() : "";
    return setClaim(auth, db, {
        actor: actor.uid,
        uid,
        claim: "learningPilot",
        value: input.action === "grant",
        reason: reason || "moderator",
    });
}
//# sourceMappingURL=claims.js.map