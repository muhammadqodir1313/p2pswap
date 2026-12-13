import { randomBytes } from "node:crypto";
import { type DocumentData, type Firestore, Timestamp } from "firebase-admin/firestore";
import { eligibleProfile } from "../learning/service";
import {
  decodeFile,
  detectFile,
  filePolicy,
  invalid,
  optionalText,
  safeFileName,
  text,
} from "../classroom/policy";

// Resume builder (founder decisions, 10 December 2026): the learner fills a form, PeerSwap adds
// their name, bio, skills and completed courses, and they may save one PDF and publish an
// unguessable public link. Everything lives in backend-only documents under
// `profiles/{uid}/resume/*` (closed by the default-deny Rules) and `resume_links/{slug}`.

export const resumePolicy = {
  headline: 120,
  summary: 1500,
  items: 10,
  links: 5,
  line: 120,
  period: 60,
  details: 800,
  url: 300,
} as const;

export const slugPattern = /^[a-f0-9]{32}$/;
type Data = Record<string, unknown>;

function record(raw: unknown): Data {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
}

function list<T>(raw: unknown, field: string, max: number, read: (row: Data) => T): T[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > max) throw invalid(field);
  return raw.map((row) => read(record(row)));
}

function url(raw: unknown) {
  const value = text(raw, "link", 1, resumePolicy.url);
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw invalid("link");
  }
  // Only plain web links: no javascript:, data: or credentials in the URL.
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw invalid("link");
  return parsed.toString();
}

/** Validates the form fields. Unknown fields are refused, so nothing else can be stored. */
export function parseResume(raw: unknown) {
  const data = record(raw);
  const allowed = ["headline", "summary", "experience", "education", "links"];
  if (Object.keys(data).some((key) => !allowed.includes(key))) throw invalid();
  const { line, period, details } = resumePolicy;
  return {
    headline: optionalText(data.headline, "headline", resumePolicy.headline),
    summary: optionalText(data.summary, "summary", resumePolicy.summary),
    experience: list(data.experience, "experience", resumePolicy.items, (row) => ({
      title: text(row.title, "experience", 1, line),
      organization: optionalText(row.organization, "experience", line),
      period: optionalText(row.period, "experience", period),
      details: optionalText(row.details, "experience", details),
    })),
    education: list(data.education, "education", resumePolicy.items, (row) => ({
      school: text(row.school, "education", 1, line),
      degree: optionalText(row.degree, "education", line),
      period: optionalText(row.period, "education", period),
    })),
    links: list(data.links, "links", resumePolicy.links, (row) => ({
      label: text(row.label, "link", 1, 60),
      url: url(row.url),
    })),
  };
}

type Resume = ReturnType<typeof parseResume>;
const empty: Resume = { headline: "", summary: "", experience: [], education: [], links: [] };

export function createResumeService(
  db: Firestore,
  clock = Date.now,
  newSlug = () => randomBytes(16).toString("hex"),
) {
  const profile = (uid: string) => db.collection("profiles").doc(uid);
  const main = (uid: string) => profile(uid).collection("resume").doc("main");
  const blob = (uid: string, n: number) =>
    profile(uid)
      .collection("resume")
      .doc("blob_" + n);
  const link = (slug: string) => db.collection("resume_links").doc(slug);

  /** The resume plus what PeerSwap already knows: name, bio, skills, completed courses. */
  async function compose(uid: string, stored: DocumentData | undefined, person: DocumentData) {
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
        ? person.teach.filter((v: unknown) => typeof v === "string")
        : [],
      completedCourses: completed.docs.map((doc) => doc.id).sort(),
    };
  }

  async function owner(uid: string) {
    const [person, stored] = await db.getAll(profile(uid), main(uid));
    if (!eligibleProfile(person.data(), uid)) throw invalid("profile");
    return { person: person.data()!, stored: stored.data() };
  }

  function fileMeta(stored: DocumentData | undefined) {
    const file = stored?.file;
    return file ? { name: file.name as string, size: file.size as number } : null;
  }

  return {
    async get(uid: string) {
      const { person, stored } = await owner(uid);
      return {
        resume: await compose(uid, stored, person),
        file: fileMeta(stored),
        publicSlug: (stored?.publicSlug as string | null | undefined) ?? null,
      };
    },

    async save(uid: string, raw: unknown) {
      const resume = parseResume(raw);
      await owner(uid);
      await main(uid).set(
        { schemaVersion: 1, ...resume, updatedAt: Timestamp.fromMillis(clock()) },
        { merge: true },
      );
      return { saved: true };
    },

    async upload(uid: string, raw: unknown) {
      const data = record(raw);
      const name = safeFileName(data.name);
      const bytes = decodeFile(data.data);
      if (detectFile(name, bytes).type !== "application/pdf") throw invalid("file_type");
      const { stored } = await owner(uid);
      const before = (stored?.file?.chunks as number | undefined) ?? 0;
      const chunks = Math.ceil(bytes.length / filePolicy.chunkBytes);
      const batch = db.batch();
      for (let n = 0; n < Math.max(before, chunks); n++) {
        if (n >= chunks) batch.delete(blob(uid, n));
        else
          batch.set(blob(uid, n), {
            data: Buffer.from(
              bytes.subarray(n * filePolicy.chunkBytes, (n + 1) * filePolicy.chunkBytes),
            ),
          });
      }
      const file = { name, size: bytes.length, chunks, uploadedAt: Timestamp.fromMillis(clock()) };
      batch.set(main(uid), { schemaVersion: 1, file }, { merge: true });
      await batch.commit();
      return { file: { name, size: bytes.length } };
    },

    async download(uid: string) {
      const { stored } = await owner(uid);
      const file = stored?.file;
      if (!file) throw invalid("file");
      const parts = await db.getAll(
        ...Array.from({ length: file.chunks as number }, (_, n) => blob(uid, n)),
      );
      const data = Buffer.concat(parts.map((part) => part.get("data") as Buffer));
      return { name: file.name as string, data: data.toString("base64") };
    },

    async removeFile(uid: string) {
      const { stored } = await owner(uid);
      const chunks = (stored?.file?.chunks as number | undefined) ?? 0;
      const batch = db.batch();
      for (let n = 0; n < chunks; n++) batch.delete(blob(uid, n));
      batch.set(main(uid), { schemaVersion: 1, file: null }, { merge: true });
      await batch.commit();
      return { file: null };
    },

    async setPublic(uid: string, raw: unknown) {
      const on = record(raw).public;
      if (typeof on !== "boolean") throw invalid();
      const { stored } = await owner(uid);
      const current = (stored?.publicSlug as string | null | undefined) ?? null;
      if (on === Boolean(current)) return { publicSlug: current };
      const slug = on ? newSlug() : null;
      const batch = db.batch();
      if (current) batch.delete(link(current));
      if (slug) batch.create(link(slug), { uid });
      batch.set(main(uid), { schemaVersion: 1, publicSlug: slug }, { merge: true });
      await batch.commit();
      return { publicSlug: slug };
    },

    /** Anyone with the link; only a published resume of an active, non-demo profile. */
    async view(raw: unknown) {
      const slug = record(raw).slug;
      const gone = () => invalid("not_found");
      if (typeof slug !== "string" || !slugPattern.test(slug)) throw gone();
      const uid = (await link(slug).get()).get("uid");
      if (typeof uid !== "string") throw gone();
      const [person, stored] = await db.getAll(profile(uid), main(uid));
      if (!eligibleProfile(person.data(), uid) || stored.get("publicSlug") !== slug) throw gone();
      return { resume: await compose(uid, stored.data(), person.data()!) };
    },

    /** Account deletion: the profile step removes `profiles/{uid}/resume/*`; this drops the link. */
    async eraseLink(uid: string) {
      const slug = (await main(uid).get()).get("publicSlug");
      if (typeof slug === "string") await link(slug).delete();
    },
  };
}

function pick(stored: DocumentData) {
  const { headline, summary, experience, education, links } = stored;
  return { headline, summary, experience, education, links };
}
