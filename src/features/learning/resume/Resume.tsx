import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Download, Plus, Printer, Trash2, Upload } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/i18n";
import { catalog, contentCopy } from "../content/catalog";
import { learningApi } from "../persistence/api";
import { useLearningScope } from "../persistence/scope";
import { LightStrands } from "../LightStrands";
import { DrawnCheck } from "../course-ui/LessonSteps";
import "./resume.css";

const experience = z.object({
  title: z.string(),
  organization: z.string(),
  period: z.string(),
  details: z.string(),
});
const education = z.object({ school: z.string(), degree: z.string(), period: z.string() });
const link = z.object({ label: z.string(), url: z.string() });
const resume = z.object({
  headline: z.string(),
  summary: z.string(),
  experience: z.array(experience),
  education: z.array(education),
  links: z.array(link),
  name: z.string(),
  bio: z.string(),
  skills: z.array(z.string()),
  completedCourses: z.array(z.string()),
});
const file = z.object({ name: z.string(), size: z.number() }).nullable();
const mine = z.object({ resume, file, publicSlug: z.string().nullable() });
type Resume = z.infer<typeof resume>;
type Form = Pick<Resume, "headline" | "summary" | "experience" | "education" | "links">;

const publicResumeUrl = (slug: string) => window.location.origin + "/resume/" + slug;

function courseTitle(releaseId: string, language: "uz" | "en") {
  const course = catalog.success
    ? catalog.data.courses.find((entry) => entry.releaseId === releaseId)
    : undefined;
  return course ? contentCopy(course.title, language) : null;
}

/** The printable resume, used by the owner preview and the public page. */
export function ResumeDocument({ data, draft = false }: { data: Resume; draft?: boolean }) {
  const { t, interfaceLanguage } = useTranslation();
  const courses = data.completedCourses
    .map((id) => courseTitle(id, interfaceLanguage))
    .filter((title): title is string => Boolean(title));
  // Owner preview only: show where empty parts will go. Never printed or public.
  const hint = (text: string) => draft && <p className="resume-placeholder">{text}</p>;
  const section = (title: string, children: ReactNode) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
  return (
    <article className="resume-document" aria-label={t("resume.document")}>
      <header className="resume-document-head">
        <LightStrands className="resume-document-art" />
        <h1>{data.name}</h1>
        {data.headline ? (
          <p className="resume-headline">{data.headline}</p>
        ) : (
          draft && <p className="resume-headline resume-placeholder">{t("resume.hintHeadline")}</p>
        )}
        {data.links.length > 0 && (
          <p className="resume-links">
            {data.links.map((item) => (
              <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer nofollow">
                {item.label}
              </a>
            ))}
          </p>
        )}
      </header>
      {data.summary || data.bio
        ? section(t("resume.summary"), <p className="resume-text">{data.summary || data.bio}</p>)
        : draft && section(t("resume.summary"), hint(t("resume.hintSummary")))}
      {data.experience.length === 0 &&
        draft &&
        section(t("resume.experience"), hint(t("resume.hintExperience")))}
      {data.experience.length > 0 &&
        section(
          t("resume.experience"),
          data.experience.map((item, i) => (
            <div key={i} className="resume-item">
              <h3>{[item.title, item.organization].filter(Boolean).join(" — ")}</h3>
              {item.period && <p className="resume-period">{item.period}</p>}
              {item.details && <p className="resume-text">{item.details}</p>}
            </div>
          )),
        )}
      {data.education.length === 0 &&
        draft &&
        section(t("resume.education"), hint(t("resume.hintEducation")))}
      {data.education.length > 0 &&
        section(
          t("resume.education"),
          data.education.map((item, i) => (
            <div key={i} className="resume-item">
              <h3>{[item.school, item.degree].filter(Boolean).join(" — ")}</h3>
              {item.period && <p className="resume-period">{item.period}</p>}
            </div>
          )),
        )}
      {data.skills.length > 0 &&
        section(
          t("resume.skills"),
          <ul className="resume-tags">
            {data.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>,
        )}
      {courses.length > 0 &&
        section(
          t("resume.courses"),
          <ul className="resume-courses">
            {courses.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>,
        )}
    </article>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  max: number;
}) {
  const id = useId();
  return (
    <div className="resume-field">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input id={id} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function Rows<T>({
  title,
  rows,
  blank,
  max,
  update,
  render,
}: {
  title: string;
  rows: T[];
  blank: T;
  max: number;
  update: (rows: T[]) => void;
  render: (row: T, set: (row: T) => void) => ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <fieldset className="resume-rows">
      <legend className="sr-only">{title}</legend>
      {rows.map((row, i) => (
        <div key={i} className="resume-row">
          {render(row, (next) => update(rows.map((old, j) => (j === i ? next : old))))}
          <Button
            type="button"
            variant="ghost"
            onClick={() => update(rows.filter((_, j) => j !== i))}
          >
            <Trash2 aria-hidden="true" />
            {t("resume.remove")}
          </Button>
        </div>
      ))}
      {rows.length < max && (
        <Button type="button" variant="outline" onClick={() => update([...rows, blank])}>
          <Plus aria-hidden="true" />
          {t("resume.add")}
        </Button>
      )}
    </fieldset>
  );
}

const asBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const errorReasons = [
  "experience",
  "education",
  "link",
  "headline",
  "summary",
  "file_type",
  "file_size",
];

export function ResumeBuilder() {
  const { t, i18n } = useTranslation();
  const scope = useLearningScope();
  const client = useQueryClient();
  const key = [...(scope?.key ?? ["learning-disabled"]), "resume"];
  const query = useQuery({
    queryKey: key,
    queryFn: () => scope!.api.call("resumeGet", {}, mine),
    enabled: Boolean(scope),
    // The free staging API sleeps when idle; the first call may fail while it wakes.
    retry: 2,
  });
  const [form, setForm] = useState<Form | null>(null);
  const [notice, setNotice] = useState("");
  // Upload feedback: a ring while the PDF is sent (no byte progress is known), then a check.
  const [upload, setUpload] = useState<"busy" | "done">();
  useEffect(() => {
    if (query.data && !form) {
      const { headline, summary, experience, education, links } = query.data.resume;
      setForm({ headline, summary, experience, education, links });
    }
  }, [query.data, form]);
  const action = useMutation({
    mutationFn: async (work: () => Promise<string>) => setNotice(await work()),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
    onError: (error) => {
      const reason = (error as { details?: { reason?: string } }).details?.reason ?? "";
      setNotice(errorReasons.includes(reason) ? t("resume.errors." + reason) : t("resume.failed"));
    },
  });
  const call = (name: string, data: unknown) => scope!.api.call(name, data, z.unknown());

  if (!scope) return <p role="status">{t("resume.unavailable")}</p>;
  if (query.isError)
    return (
      <div role="alert" className="grid justify-items-start gap-3">
        <p>{t("resume.unavailable")}</p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          {t("resume.retry")}
        </Button>
      </div>
    );
  if (!query.data || !form) return <p role="status">{t("resume.loading")}</p>;
  const { file: saved, publicSlug } = query.data;
  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch });

  const saved_ = query.data.resume;
  const dirty =
    JSON.stringify(form) !==
    JSON.stringify({
      headline: saved_.headline,
      summary: saved_.summary,
      experience: saved_.experience,
      education: saved_.education,
      links: saved_.links,
    });

  return (
    <div className="resume-page">
      <header className="resume-bar">
        <div>
          <p className="resume-kicker">PeerSwap</p>
          <h1>{t("resume.title")}</h1>
        </div>
        <p className="resume-state" data-dirty={dirty || undefined} role="status">
          {action.isPending
            ? t("resume.saving")
            : dirty
              ? t("resume.unsaved")
              : t("resume.allSaved")}
        </p>
        <div className="resume-bar-actions">
          <Button variant="ghost" asChild>
            <Link to="/profile">{t("resume.back")}</Link>
          </Button>
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            {t("resume.print")}
          </Button>
          <Button type="submit" form="resume-form" disabled={action.isPending || !dirty}>
            {t("resume.save")}
          </Button>
        </div>
      </header>

      <div className="resume-layout">
        <div className="resume-editor">
          <p className="resume-intro">{t("resume.intro")}</p>
          <form
            id="resume-form"
            className="resume-sections"
            onSubmit={(event) => {
              event.preventDefault();
              action.mutate(async () => (await call("resumeSave", form), t("resume.saved")));
            }}
          >
            <Section title={t("resume.basics")} open>
              <Field
                label={t("resume.headline")}
                value={form.headline}
                max={120}
                onChange={(headline) => set({ headline })}
              />
              <Field
                label={t("resume.summary")}
                value={form.summary}
                max={1500}
                multiline
                onChange={(summary) => set({ summary })}
              />
              <p className="learning-muted">{t("resume.auto")}</p>
            </Section>
            <Section title={t("resume.experience")} count={form.experience.length}>
              <Rows
                title={t("resume.experience")}
                rows={form.experience}
                blank={{ title: "", organization: "", period: "", details: "" }}
                max={10}
                update={(experience) => set({ experience })}
                render={(row, put) => (
                  <>
                    <Field
                      label={t("resume.role")}
                      value={row.title}
                      max={120}
                      onChange={(title) => put({ ...row, title })}
                    />
                    <Field
                      label={t("resume.organization")}
                      value={row.organization}
                      max={120}
                      onChange={(organization) => put({ ...row, organization })}
                    />
                    <Field
                      label={t("resume.period")}
                      value={row.period}
                      max={60}
                      onChange={(period) => put({ ...row, period })}
                    />
                    <Field
                      label={t("resume.details")}
                      value={row.details}
                      max={800}
                      multiline
                      onChange={(details) => put({ ...row, details })}
                    />
                  </>
                )}
              />
            </Section>
            <Section title={t("resume.education")} count={form.education.length}>
              <Rows
                title={t("resume.education")}
                rows={form.education}
                blank={{ school: "", degree: "", period: "" }}
                max={10}
                update={(education) => set({ education })}
                render={(row, put) => (
                  <>
                    <Field
                      label={t("resume.school")}
                      value={row.school}
                      max={120}
                      onChange={(school) => put({ ...row, school })}
                    />
                    <Field
                      label={t("resume.degree")}
                      value={row.degree}
                      max={120}
                      onChange={(degree) => put({ ...row, degree })}
                    />
                    <Field
                      label={t("resume.period")}
                      value={row.period}
                      max={60}
                      onChange={(period) => put({ ...row, period })}
                    />
                  </>
                )}
              />
            </Section>
            <Section title={t("resume.links")} count={form.links.length}>
              <Rows
                title={t("resume.links")}
                rows={form.links}
                blank={{ label: "", url: "https://" }}
                max={5}
                update={(links) => set({ links })}
                render={(row, put) => (
                  <>
                    <Field
                      label={t("resume.linkLabel")}
                      value={row.label}
                      max={60}
                      onChange={(label) => put({ ...row, label })}
                    />
                    <Field
                      label={t("resume.linkUrl")}
                      value={row.url}
                      max={300}
                      onChange={(url) => put({ ...row, url })}
                    />
                  </>
                )}
              />
            </Section>
          </form>

          <div className="resume-sections">
            <Section title={t("resume.file")} count={saved ? 1 : 0}>
              <p className="learning-muted">
                {saved ? i18n.t("resume.fileSaved", { name: saved.name }) : t("resume.fileNone")}
              </p>
              <label className="resume-drop" data-busy={upload === "busy" || undefined}>
                <input
                  type="file"
                  className="sr-only"
                  accept="application/pdf,.pdf"
                  aria-describedby="resume-file-rule"
                  onChange={(event) => {
                    const chosen = event.target.files?.[0];
                    event.target.value = "";
                    if (!chosen) return;
                    if (chosen.size > 3 * 1024 * 1024) return setNotice(t("resume.tooLarge"));
                    setUpload("busy");
                    action.mutate(
                      async () => {
                        await call("resumeUpload", {
                          name: chosen.name,
                          data: await asBase64(chosen),
                        });
                        return t("resume.uploaded");
                      },
                      {
                        onSuccess: () => setUpload("done"),
                        onError: () => setUpload(undefined),
                      },
                    );
                  }}
                  disabled={upload === "busy"}
                />
                <Upload aria-hidden="true" />
                <span>{saved ? t("resume.replacePdf") : t("resume.choosePdf")}</span>
                <small id="resume-file-rule">{t("resume.fileRule")}</small>
              </label>
              {upload && (
                <p
                  className="resume-upload"
                  data-state={upload}
                  role="status"
                  aria-hidden={upload === "done" || undefined}
                >
                  <span className="resume-upload-mark">
                    {upload === "done" ? <DrawnCheck /> : <span className="resume-upload-ring" />}
                  </span>
                  {upload === "done" ? t("resume.uploaded") : t("resume.uploading")}
                </p>
              )}
              {saved && (
                <div className="learning-certificate-actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      action.mutate(async () => {
                        const got = await scope.api.call(
                          "resumeDownload",
                          {},
                          z.object({ name: z.string(), data: z.string() }),
                        );
                        const bytes = Uint8Array.from(atob(got.data), (c) => c.charCodeAt(0));
                        const url = URL.createObjectURL(
                          new Blob([bytes], { type: "application/pdf" }),
                        );
                        const anchor = document.createElement("a");
                        anchor.href = url;
                        anchor.download = got.name;
                        anchor.click();
                        URL.revokeObjectURL(url);
                        return t("resume.downloaded");
                      })
                    }
                  >
                    <Download aria-hidden="true" />
                    {t("resume.download")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setUpload(undefined);
                      action.mutate(
                        async () => (await call("resumeRemoveFile", {}), t("resume.fileRemoved")),
                      );
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                    {t("resume.removeFile")}
                  </Button>
                </div>
              )}
            </Section>

            <Section title={t("resume.public")} count={publicSlug ? 1 : 0}>
              <div className="resume-switch">
                <Switch
                  id="resume-public-switch"
                  checked={Boolean(publicSlug)}
                  disabled={action.isPending}
                  onCheckedChange={(on) =>
                    action.mutate(async () => {
                      await call("resumeSetPublic", { public: on });
                      return on ? t("resume.publicOn") : t("resume.publicOff");
                    })
                  }
                />
                <Label htmlFor="resume-public-switch">{t("resume.publicLabel")}</Label>
              </div>
              <p className="learning-muted">{t("resume.publicRule")}</p>
              {publicSlug && (
                <p className="resume-public-link">
                  <a href={publicResumeUrl(publicSlug)} target="_blank" rel="noopener noreferrer">
                    {publicResumeUrl(publicSlug)}
                  </a>
                </p>
              )}
            </Section>
          </div>

          <p role="status" aria-live="polite" className="resume-notice">
            {notice}
          </p>
        </div>

        <aside className="resume-preview" aria-labelledby="resume-preview-title">
          <h2 id="resume-preview-title" className="resume-preview-title">
            {t("resume.preview")}
          </h2>
          <div className="resume-paper">
            <ResumeDocument data={{ ...query.data.resume, ...form }} draft />
          </div>
        </aside>
      </div>
    </div>
  );
}

/** One collapsible part of the editor; the count says what is already filled. */
function Section({
  title,
  count,
  open = false,
  children,
}: {
  title: string;
  count?: number;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="resume-section" open={open}>
      <summary>
        <span>{title}</span>
        {count !== undefined && count > 0 && <span className="resume-count">{count}</span>}
        <ChevronDown aria-hidden="true" className="resume-chevron" />
      </summary>
      <div className="resume-section-body">{children}</div>
    </details>
  );
}

export function PublicResume({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ["public-resume", slug],
    queryFn: async () => {
      const api = learningApi();
      if (!api) throw new Error("unavailable");
      return api.call("resumePublic", { slug }, z.object({ resume }));
    },
    retry: false,
  });
  if (query.isPending) return <p role="status">{t("resume.loading")}</p>;
  if (query.isError) return <p role="alert">{t("resume.notFound")}</p>;
  return (
    <div className="resume-page resume-page-public">
      <ResumeDocument data={query.data.resume} />
      <div className="learning-certificate-actions">
        <Button type="button" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {t("resume.print")}
        </Button>
      </div>
    </div>
  );
}
