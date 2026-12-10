"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugPattern = exports.resumePolicy = void 0;
exports.parseResume = parseResume;
exports.createResumeService = createResumeService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const service_1 = require("../learning/service");
const policy_1 = require("../classroom/policy");
// Resume builder (founder decisions, 10 December 2026): the learner fills a form, PeerSwap adds
// their name, bio, skills and completed courses, and they may save one PDF and publish an
// unguessable public link. Everything lives in backend-only documents under
// `profiles/{uid}/resume/*` (closed by the default-deny Rules) and `resume_links/{slug}`.
exports.resumePolicy = {
    headline: 120,
    summary: 1500,
    items: 10,
    links: 5,
    line: 120,
    period: 60,
    details: 800,
    url: 300,
};
exports.slugPattern = /^[a-f0-9]{32}$/;
function record(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
function list(raw, field, max, read) {
    if (raw === undefined || raw === null)
        return [];
    if (!Array.isArray(raw) || raw.length > max)
        throw (0, policy_1.invalid)(field);
    return raw.map((row) => read(record(row)));
}
function url(raw) {
    const value = (0, policy_1.text)(raw, "link", 1, exports.resumePolicy.url);
    let parsed;
    try {
        parsed = new URL(value);
    }
    catch {
        throw (0, policy_1.invalid)("link");
    }
    // Only plain web links: no javascript:, data: or credentials in the URL.
    if (parsed.protocol !== "https:" || parsed.username || parsed.password)
        throw (0, policy_1.invalid)("link");
    return parsed.toString();
}
/** Validates the form fields. Unknown fields are refused, so nothing else can be stored. */
function parseResume(raw) {
    const data = record(raw);
    const allowed = ["headline", "summary", "experience", "education", "links"];
    if (Object.keys(data).some((key) => !allowed.includes(key)))
        throw (0, policy_1.invalid)();
    const { line, period, details } = exports.resumePolicy;
    return {
        headline: (0, policy_1.optionalText)(data.headline, "headline", exports.resumePolicy.headline),
        summary: (0, policy_1.optionalText)(data.summary, "summary", exports.resumePolicy.summary),
        experience: list(data.experience, "experience", exports.resumePolicy.items, (row) => ({
            title: (0, policy_1.text)(row.title, "experience", 1, line),
            organization: (0, policy_1.optionalText)(row.organization, "experience", line),
            period: (0, policy_1.optionalText)(row.period, "experience", period),
            details: (0, policy_1.optionalText)(row.details, "experience", details),
        })),
        education: list(data.education, "education", exports.resumePolicy.items, (row) => ({
            school: (0, policy_1.text)(row.school, "education", 1, line),
            degree: (0, policy_1.optionalText)(row.degree, "education", line),
            period: (0, policy_1.optionalText)(row.period, "education", period),
        })),
        links: list(data.links, "links", exports.resumePolicy.links, (row) => ({
            label: (0, policy_1.text)(row.label, "link", 1, 60),
            url: url(row.url),
        })),
    };
}
const empty = { headline: "", summary: "", experience: [], education: [], links: [] };
function createResumeService(db, clock = Date.now, newSlug = () => (0, node_crypto_1.randomBytes)(16).toString("hex")) {
    const profile = (uid) => db.collection("profiles").doc(uid);
    const main = (uid) => profile(uid).collection("resume").doc("main");
    const blob = (uid, n) => profile(uid)
        .collection("resume")
        .doc("blob_" + n);
    const link = (slug) => db.collection("resume_links").doc(slug);
    /** The resume plus what PeerSwap already knows: name, bio, skills, completed courses. */
    async function compose(uid, stored, person) {
        const completed = await profile(uid)
            .collection("learning_enrollments")
            .where("status", "==", "completed")
            .limit(50)
            .get();
        const resume = stored ? parseResume(pick(stored)) : empty;
        return {
            ...resume,
            name: [person.first_name, person.last_name].filter((v) => typeof v === "string").join(" "),
            bio: typeof person.bio === "string" ? person.bio : "",
            skills: Array.isArray(person.teach)
                ? person.teach.filter((v) => typeof v === "string")
                : [],
            completedCourses: completed.docs.map((doc) => doc.id).sort(),
        };
    }
    async function owner(uid) {
        const [person, stored] = await db.getAll(profile(uid), main(uid));
        if (!(0, service_1.eligibleProfile)(person.data(), uid))
            throw (0, policy_1.invalid)("profile");
        return { person: person.data(), stored: stored.data() };
    }
    function fileMeta(stored) {
        const file = stored?.file;
        return file ? { name: file.name, size: file.size } : null;
    }
    return {
        async get(uid) {
            const { person, stored } = await owner(uid);
            return {
                resume: await compose(uid, stored, person),
                file: fileMeta(stored),
                publicSlug: stored?.publicSlug ?? null,
            };
        },
        async save(uid, raw) {
            const resume = parseResume(raw);
            await owner(uid);
            await main(uid).set({ schemaVersion: 1, ...resume, updatedAt: firestore_1.Timestamp.fromMillis(clock()) }, { merge: true });
            return { saved: true };
        },
        async upload(uid, raw) {
            const data = record(raw);
            const name = (0, policy_1.safeFileName)(data.name);
            const bytes = (0, policy_1.decodeFile)(data.data);
            if ((0, policy_1.detectFile)(name, bytes).type !== "application/pdf")
                throw (0, policy_1.invalid)("file_type");
            const { stored } = await owner(uid);
            const before = stored?.file?.chunks ?? 0;
            const chunks = Math.ceil(bytes.length / policy_1.filePolicy.chunkBytes);
            const batch = db.batch();
            for (let n = 0; n < Math.max(before, chunks); n++) {
                if (n >= chunks)
                    batch.delete(blob(uid, n));
                else
                    batch.set(blob(uid, n), {
                        data: Buffer.from(bytes.subarray(n * policy_1.filePolicy.chunkBytes, (n + 1) * policy_1.filePolicy.chunkBytes)),
                    });
            }
            const file = { name, size: bytes.length, chunks, uploadedAt: firestore_1.Timestamp.fromMillis(clock()) };
            batch.set(main(uid), { schemaVersion: 1, file }, { merge: true });
            await batch.commit();
            return { file: { name, size: bytes.length } };
        },
        async download(uid) {
            const { stored } = await owner(uid);
            const file = stored?.file;
            if (!file)
                throw (0, policy_1.invalid)("file");
            const parts = await db.getAll(...Array.from({ length: file.chunks }, (_, n) => blob(uid, n)));
            const data = Buffer.concat(parts.map((part) => part.get("data")));
            return { name: file.name, data: data.toString("base64") };
        },
        async removeFile(uid) {
            const { stored } = await owner(uid);
            const chunks = stored?.file?.chunks ?? 0;
            const batch = db.batch();
            for (let n = 0; n < chunks; n++)
                batch.delete(blob(uid, n));
            batch.set(main(uid), { schemaVersion: 1, file: null }, { merge: true });
            await batch.commit();
            return { file: null };
        },
        async setPublic(uid, raw) {
            const on = record(raw).public;
            if (typeof on !== "boolean")
                throw (0, policy_1.invalid)();
            const { stored } = await owner(uid);
            const current = stored?.publicSlug ?? null;
            if (on === Boolean(current))
                return { publicSlug: current };
            const slug = on ? newSlug() : null;
            const batch = db.batch();
            if (current)
                batch.delete(link(current));
            if (slug)
                batch.create(link(slug), { uid });
            batch.set(main(uid), { schemaVersion: 1, publicSlug: slug }, { merge: true });
            await batch.commit();
            return { publicSlug: slug };
        },
        /** Anyone with the link; only a published resume of an active, non-demo profile. */
        async view(raw) {
            const slug = record(raw).slug;
            const gone = () => (0, policy_1.invalid)("not_found");
            if (typeof slug !== "string" || !exports.slugPattern.test(slug))
                throw gone();
            const uid = (await link(slug).get()).get("uid");
            if (typeof uid !== "string")
                throw gone();
            const [person, stored] = await db.getAll(profile(uid), main(uid));
            if (!(0, service_1.eligibleProfile)(person.data(), uid) || stored.get("publicSlug") !== slug)
                throw gone();
            return { resume: await compose(uid, stored.data(), person.data()) };
        },
        /** Account deletion: the profile step removes `profiles/{uid}/resume/*`; this drops the link. */
        async eraseLink(uid) {
            const slug = (await main(uid).get()).get("publicSlug");
            if (typeof slug === "string")
                await link(slug).delete();
        },
    };
}
function pick(stored) {
    const { headline, summary, experience, education, links } = stored;
    return { headline, summary, experience, education, links };
}
//# sourceMappingURL=service.js.map