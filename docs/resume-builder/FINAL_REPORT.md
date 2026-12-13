# Resume builder — final report

Date: 10 December 2026. Branch: `fix/stage-3-2-stabilization`. Emulator only; nothing deployed.

## Founder decisions (10 December 2026)

- **How the resume is made.** From PeerSwap data plus a form. The page adds the learner's name, bio, the skills they teach and the courses they completed. The learner writes the headline, a short "about me", experience, education and links. No AI and no outside service.
- **Uploaded file.** The learner can save one PDF resume and download it later. PDF only, up to 3 MB, checked by content (`%PDF-`), not only by name. Only the owner can download it.
- **Who sees it.** The founder chose a public link. It is opt-in: the owner switches it on, gets an unguessable link (`/resume/<32 hex>`), and can switch it off at any time. Switching off breaks the link at once; switching on again gives a new link. The public page shows the resume but never the uploaded PDF. It is marked `noindex`.
- **Plan.** All plans.
- **Design.** "Boshla" was taken as approval to build the screen in code with the existing theme tokens, as for certificates.

## What changed

| File | Change |
|---|---|
| `functions/src/resume/service.ts` | New. `parseResume` validates the form (field allow-list, length limits, at most 10 experience and education rows, at most 5 links, `https://` links only, no control characters). The service gets, saves, uploads, downloads and removes the PDF, switches the public link and serves the public view. |
| `functions/src/resume/callables.ts` | New callables `resumeGet`, `resumeSave`, `resumeUpload`, `resumeDownload`, `resumeRemoveFile`, `resumeSetPublic` (signed in) and `resumePublic` (no sign-in). Emulator binding only, like Classroom. |
| `functions/src/index.ts` | Exports the callables. |
| `functions/src/account/deletion.ts` | The "roles" step now deletes the learner's public link. The "profile" step already deletes `profiles/{uid}/resume/*`. |
| `functions/lib/**` | Rebuilt. |
| `functions/test/resume.test.mjs` | New: validation, empty form, refused fields and sizes, refused links (`javascript:`, `data:`, `http:`, credentials), link format. |
| `src/features/learning/resume/Resume.tsx`, `resume.css` | New: owner page (form, PDF, public link, preview, print) and the public page. |
| `src/routes/learn.resume.tsx`, `src/routes/resume.$slug.tsx`, `src/routeTree.gen.ts` | New routes `/learn/resume` (signed in) and `/resume/<slug>` (public). |
| `src/features/learning/LearningCatalog.tsx` | "Rezyumeni tayyorlash" button on the catalog. |
| `src/lib/i18n/locales/uz.json`, `en.json` | New `resume.*` strings. |
| `e2e/learning-expansion.browser.mjs` | New steps: profile data and completed course in the preview, a refused empty experience row, save, PDF upload and download, a refused non-PDF, public link opened in a separate signed-out browser, link switched off, no `resume_links` left. |

## Data and security

- Resume data lives in `profiles/{uid}/resume/main` and `profiles/{uid}/resume/blob_<n>`, and the public link index in `resume_links/{slug}`. None of these has a Rules match, so the default-deny rule closes them to clients. Every read and write goes through the callables. **No Rules change.**
- The public view checks that the link exists, that the owner's resume still points to the same link, and that the profile is active and not a demo profile. Otherwise it answers "not found".
- Links in the resume open with `rel="noopener noreferrer nofollow"`.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | 0 |
| `npm run lint` | 0 errors (13 older warnings) |
| `npm run test:unit` | 363/363 |
| `npm --prefix functions test` | 136/136 (5 new resume tests) |
| `npm run build` | 0 |
| `node scripts/learning-demo/verify-profiles.mjs expansion` | 0 (1/1 pass), including all resume steps and the certificate steps |

Evidence in `docs/resume-builder/evidence/`: `resume.png` (owner page) and `resume-public.png` (signed-out visitor), both gitignored, plus `learning-expansion.browser.mjs.log` and `learning-expansion.test.log`.

The last profile run came after a CSS-only change that widened the form fields; typecheck, lint, unit, functions and build ran just before that change.

## Known limitations

- No upload rate limit. Each upload replaces the previous PDF, so storage does not grow, but repeated uploads cost writes.
- The public page shows the profile name, bio and teach skills as they are now; the owner cannot hide single fields.
- Uploaded PDFs are not scanned for malware. They are only served back to their owner as a download.
- Not tested on a phone or with a screen reader. Print and PDF output were checked only as page screenshots.
- No AI reading of uploaded resumes: that needs its own decision (outside service, personal data, cost).
- Production use needs a separate decision, like Classroom.

## Visual redesign (10 December 2026)

The founder asked for the resume to get the same landing-page look as the certificate.

- Builder page: an ink hero band with the landing's light strands; on screens 1180px and wider, the form on the left and a live preview on the right that stays in view while scrolling. Experience and education rows lay their fields out in two columns, with a lime edge.
- Resume document: always white paper, in every theme, so the screen matches the print. An ink name band with the strands, the name in Georgia italic and the headline in lime. Sections have lime markers, experience has a timeline rule, skills are lime chips and completed courses have check marks.
- The strands are a shared component (`src/features/learning/LightStrands.tsx`) with their own stylesheet, so they also work on the public `/resume/<slug>` page, which does not load `learning.css`. The certificate uses the same component.
- They draw in once and rest; under reduced motion and in print they don't animate. Print is A4, no margin, colours kept.
- Checks: typecheck 0, lint 0 errors, unit 363/363, build 0, `expansion` profile pass (owner page, public page, certificate). Evidence: `evidence/resume-ink.png`, `evidence/resume-public-ink.png` (gitignored).
- Not checked by eye: phone width, a real print preview, and the centred print button on the public page (added after the last screenshot).

## Phone and print check (10 December 2026)

- The `expansion` e2e now opens the owner and public resume pages at 390px, fails on sideways scroll, and saves full-page shots plus printed PDFs.
- 390px: no sideways scroll; the editor and preview stack in one column; form rows fall back to one column.
- Print bugs found and fixed: the document stretched to the full page height (large gaps between sections), the hidden form still took up height (an empty second page), the app's dark background printed under the resume, and the certificate's print rules made the owner page print blank and landscape. The resume now removes everything outside the document with `display: none` and keeps the document only as tall as its content. Its ancestors print white, and a named `@page resume` sets A4 portrait.
- Printed PDFs (owner and public): one A4 portrait page, colours kept.
