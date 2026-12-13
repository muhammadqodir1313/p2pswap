"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hourKey = exports.flagHash = exports.normalizeFlag = exports.isCtfId = exports.ctfPolicy = exports.ctfChallenges = exports.ctfSalt = void 0;
exports.checkFlag = checkFlag;
exports.createCtfService = createCtfService;
const node_crypto_1 = require("node:crypto");
const environment_1 = require("./environment");
const service_1 = require("./service");
// Cybersecurity CTF (docs/cyber-ctf/). CTF points are their own score: they never become XP,
// gems or PeerPoints and never leave the CTF page. Only flag hashes live here, because the repo is public.
exports.ctfSalt = "peerswap-ctf-v1";
exports.ctfChallenges = {
    "crypto-base64": {
        points: 100,
        hash: "2c80cb4aa11b9cc653c99d62d386713755e2bbd86d0ce5046a7aea7a352df717",
    },
    "crypto-caesar": {
        points: 150,
        hash: "be86dfb5cf8b61ce765333c7df75cd013e63673042181b10f5b72e8df8162613",
    },
    "logs-bruteforce": {
        points: 150,
        hash: "cbf5560550c1a924661a42d7eb08f6092ad3dd5bed45ef76919224f26da2897b",
    },
    "forensics-metadata": {
        points: 200,
        hash: "1787aa80052b69f184e571f146af204a8d119182764b789ea1cd8f12714db256",
    },
    "web-source": {
        points: 100,
        hash: "fa10042fb71dbd716431cbe82d8c2c1444630c2c984211a9753e519e72add966",
    },
    "web-cookie": {
        points: 200,
        hash: "084bab69f2298456beb053b4e6f2779c0ac2e850b0a6486614a463f32f5b9c8b",
    },
    "traffic-http-login": {
        points: 150,
        hash: "a11c991eb9862fbbe383915e15eb5f66a1d4e6654400c83069b1e742dc5f3b3f",
    },
    "traffic-scan": {
        points: 200,
        hash: "03e7ae1f1ea86e7a7104f7aa065722bfeb0e32bb604414755d8a86e3a32f0840",
    },
};
exports.ctfPolicy = { attemptsPerHour: 30, maxFlagLength: 80 };
const ctfError = (reason) => (0, environment_1.learningError)("failed-precondition", reason);
const isCtfId = (value) => typeof value === "string" && Object.prototype.hasOwnProperty.call(exports.ctfChallenges, value);
exports.isCtfId = isCtfId;
/** Flags are case-insensitive and ignore surrounding spaces. */
const normalizeFlag = (flag) => flag.trim().toLowerCase();
exports.normalizeFlag = normalizeFlag;
const flagHash = (id, flag) => (0, node_crypto_1.createHash)("sha256")
    .update(exports.ctfSalt + ":" + id + ":" + (0, exports.normalizeFlag)(flag))
    .digest("hex");
exports.flagHash = flagHash;
function checkFlag(id, flag) {
    if (typeof flag !== "string" || flag.length === 0 || flag.length > exports.ctfPolicy.maxFlagLength)
        throw (0, environment_1.learningError)("invalid-argument", "flag");
    const expected = Buffer.from(exports.ctfChallenges[id].hash, "hex");
    return (0, node_crypto_1.timingSafeEqual)(Buffer.from((0, exports.flagHash)(id, flag), "hex"), expected);
}
/** One counter document per UTC hour. */
const hourKey = (at) => new Date(at).toISOString().slice(0, 13);
exports.hourKey = hourKey;
function createCtfService(db, clock = Date.now) {
    function enabled() {
        // Emulator only until production gets its own decision, like gems.
        if (process.env.PEERSWAP_LEARNING_CTF !== "true" || environment_1.learningTargetLoaded !== "emulator")
            throw ctfError("ctf_disabled");
    }
    const refsOf = (uid) => {
        const refs = (0, service_1.learningRefs)(db, uid);
        return {
            refs,
            solves: refs.profile.collection("learning_ctf_solves"),
            limits: refs.profile.collection("learning_ctf_limits"),
        };
    };
    async function get(uid) {
        enabled();
        const { refs, solves } = refsOf(uid);
        return db.runTransaction(async (tx) => {
            await (0, service_1.readAccess)(tx, refs, uid);
            const docs = await tx.get(solves);
            const solved = docs.docs.map((doc) => doc.id).filter(exports.isCtfId);
            const points = solved.reduce((sum, id) => sum + exports.ctfChallenges[id].points, 0);
            return { solved, points };
        });
    }
    async function submit(uid, id, flag) {
        enabled();
        if (!(0, exports.isCtfId)(id))
            throw (0, environment_1.learningError)("invalid-argument", "challenge");
        const { refs, solves, limits } = refsOf(uid);
        return db.runTransaction(async (tx) => {
            const access = await (0, service_1.readAccess)(tx, refs, uid);
            if (access && access.state !== "active")
                throw ctfError("generation");
            const now = clock();
            const counter = limits.doc((0, exports.hourKey)(now));
            const [solve, used] = await tx.getAll(solves.doc(id), counter);
            if (solve.exists)
                return { correct: true, alreadySolved: true };
            const count = used.exists ? used.get("count") : 0;
            if (!Number.isSafeInteger(count) || count >= exports.ctfPolicy.attemptsPerHour)
                throw (0, environment_1.learningError)("resource-exhausted", "ctf_rate");
            // Only the count is kept: wrong guesses are not stored.
            tx.set(counter, { count: count + 1 });
            const correct = checkFlag(id, flag);
            if (correct)
                tx.set(solves.doc(id), { points: exports.ctfChallenges[id].points, solvedAt: now });
            return { correct, alreadySolved: false };
        });
    }
    return { get, submit };
}
//# sourceMappingURL=ctf.js.map