# Deploy runbook: Cloudflare + Firebase

Reja: [DEPLOY_PLAN.md](DEPLOY_PLAN.md). Bayroqlar: [FLAGS.md](FLAGS.md).
Har bir deploy buyrug‘i uchun asoschining alohida ruxsati kerak (`CLAUDE.md`).

## 1-bosqichda topilgan to‘siqlar

Bular deploy'dan oldin hal qilinishi kerak.

1. **Staging loyihasini kod hali qo‘llamaydi.**
   - Learning bog‘lanishi production loyihaga qattiq yozilgan
     (`learningProductionTarget` in `functions/src/learning/environment.ts`).
   - Sayt Firebase sozlamasini `firebase-applet-config.json` dan oladi. Bu fayl ham production loyihaga
     qarab turadi.
   - Yechim: staging loyihasi yaratilgach, uning haqiqiy ID'lari bilan `staging` target va staging
     config qo‘shiladi. Taxminan yarim kunlik ish. Loyiha ID'si hali yo‘q, shuning uchun hozir qilinmadi.
2. **Chat production build'da o‘chiq.**
   - `chatWorkspaceEnabled` (`src/lib/firebase.ts`) faqat dev va emulator rejimida yoqiladi.
   - Release A "chat-first" bo‘lishi uchun chatni production'da yoqish dizayni kerak
     (`docs/PUBLIC_BETA_RELEASE_GATES.md`).
   - Bu dizayn tayyor bo‘lmaguncha Release A chatsiz chiqadi: profil, Discover va Learning ishlaydi.
3. **Production loyihasi mavjud va unda ma'lumot bo‘lishi mumkin.**
   - `beaming-multiplexer-qsmzh` AI Studio orqali yaratilgan. Profillar nomli bazada
     (`ai-studio-p2pswap-…`) saqlanadi.
   - Har qanday production deploy'dan oldin Firestore eksporti olinadi.

## 1-bosqichda bajarilgan ishlar

- Eski Supabase loyihasiga qattiq yozilgan zaxira manzil va kalit koddan va `.env.example` dan olib
  tashlandi. `VITE_SUPABASE_*` bo‘lmasa ilova lokal rejimda qoladi.
- `.env.production.example` qo‘shildi. `.env.production` va `.env.staging` `.gitignore` ga qo‘shildi.
- Moliya callable'lari serverda o‘chiqligi mavjud test bilan isbotlangan ([FLAGS.md](FLAGS.md)).
- Kurs relizlarini yozuvchi skript allaqachon bor: `scripts/learning-publish-releases.mjs`
  (`docs/learning-release-publishing/`). Hozir u faqat emulatorda ishlaydi. Production'da ishlatish
  uchun alohida ruxsat kerak.

## Buyruqlar (staging; production uchun `-P production`)

Hammasi repo ildizidan. App uchun Node 24.22.2, Functions uchun Node 22.

```powershell
npx firebase login
```

1. Kalitlar (bir marta):

   ```powershell
   npx firebase functions:secrets:set PEERSWAP_LEARNING_KEYS -P staging
   ```

2. Indekslar:

   ```powershell
   npx firebase deploy --only firestore:indexes -P staging
   ```

3. `class_only` backfill: avval dry run, keyin haqiqiy ishga tushirish (`docs/classroom/PRODUCTION_PLAN.md` §3).
4. Rules:

   ```powershell
   npx firebase deploy --only firestore:rules -P staging
   ```

5. Functions:

   ```powershell
   npx firebase deploy --only functions -P staging
   ```

6. Kurs relizlari: `scripts/learning-publish-releases.mjs`, avval `--dry-run`. Guard ruxsat bilan
   ochiladi.
7. Sayt:

   ```powershell
   npm run build
   ```

   ```powershell
   npx wrangler deploy --config .output/server/wrangler.json --name peerswap-staging
   ```

8. Smoke test:
   - ro‘yxatdan o‘tish;
   - profil;
   - Discover;
   - bitta dars;
   - sertifikat.

## Orqaga qaytarish

| Qism | Qanday |
|---|---|
| Sayt | `npx wrangler rollback --name <worker>` |
| Functions va Rules | Oldingi commit'dan qayta deploy |
| Ma'lumotlar | Deploy oldidan olingan Firestore eksportidan tiklash |

## Staging: Firebase bepul tarif + Render (13-dekabr 2026)

Blaze uchun karta o‘tmadi, shuning uchun staging callable'lari Cloud Functions o‘rniga Render'ning
bepul Node serverida ishlaydi (`functions/server.cjs`). Faqat `onCall` eksportlari ochiladi; har biri
o‘z CORS, ID-token tekshiruvi va xato formatini saqlaydi. Rejalashtirilgan vazifalar ishlamaydi.

- Firebase loyihasi `peerswap-staging` (Spark): Firestore `(default)`, `europe-west3`; Auth email/parol.
- Indekslar va Rules yuklandi: `npx firebase deploy --config firebase.staging.json -P staging --only firestore`.
- Rules `isLearningProject` ro‘yxatiga `peerswap-staging` qo‘shildi. Rules emulator testi bu
  kompyuterda ishlamadi (Java yo‘q).
- Learning `PEERSWAP_LEARNING_TARGET=staging` bilan staging target'ga bog‘lanadi.

Render servisi:

| Sozlama | Qiymat |
|---|---|
| Root directory | `functions` |
| Build | `npm ci && npm run build` |
| Start | `node server.cjs` |
| Health check | `/healthz` |
| Env | `PEERSWAP_LEARNING_TARGET=staging`, `PEERSWAP_LEARNING_V2=true`, `PEERSWAP_LEARNING_REGION=us-central1`, `GCLOUD_PROJECT=peerswap-staging`, `FIRESTORE_DATABASE_ID=(default)`, `FIREBASE_CONFIG={"projectId":"peerswap-staging"}`, `GOOGLE_APPLICATION_CREDENTIALS=/etc/secrets/service-account.json`, `NODE_VERSION=22.23.4` |
| Maxfiy (asoschi kiritadi) | `PEERSWAP_LEARNING_ACTIVE_KEY`, `PEERSWAP_LEARNING_KEYS`, secret file `service-account.json` |

Sayt build'i: `VITE_FIREBASE_TARGET=staging`, `VITE_FUNCTIONS_URL=https://<render-servis>.onrender.com`.

## Staging manzili (13-dekabr 2026)

- Sayt: https://peerswap-staging.peerswap.workers.dev (Cloudflare Worker `peerswap-staging`, subdomain `peerswap.workers.dev`).
- API: https://peerswap-staging-api.onrender.com.
- Deploy: `.env.production.example` + `VITE_FIREBASE_TARGET=staging` va `VITE_FUNCTIONS_URL` bilan `npm run build`, keyin `npx wrangler deploy --config .output/server/wrangler.json --name peerswap-staging`.
- Worker bepul tarif chegarasiga yaqin: gzip 2.94 MB, chegara 3 MB.

### Chat on staging (13 December 2026)

Chat opens only on staging, behind two switches: `CHAT_REQUESTS_STAGING_ENABLED=true` on Render and `VITE_CHAT_STAGING=true` in the staging build env. Production stays locked.

### Site on Render (13 December 2026)

`*.workers.dev` does not open in Chrome on the founder's network (likely ISP filtering), so the staging site also runs on Render: service `peerswap-staging-web`, Free plan, Frankfurt, https://peerswap-staging-web.onrender.com.

- Build: `cp .env.production.example .env.production && npm ci && npm run build`
- Start: `node .output/server/index.mjs`
- Env: `NITRO_PRESET=node-server`, `NODE_VERSION=24.22.2`, `VITE_FIREBASE_TARGET=staging`, `VITE_FUNCTIONS_URL=https://peerswap-staging-api.onrender.com`, `VITE_CHAT_STAGING=true`
- The domain is in Firebase Auth authorized domains. The free instance sleeps after 15 minutes idle.

### Site and callables on Google AI Studio (16 December 2026)

The site runs on Google AI Studio (Cloud Run) at https://peerswap.ai.studio. Cloud Run in our own Google Cloud project needs billing, which is blocked, so the callables run inside the site's own Node process instead of on Render. `serve.mjs` mounts `functions/server.cjs` at `/api/callable` and hands every other request to the Nitro site.

- Build: `NITRO_PRESET=node-middleware npm run build` (exports `middleware` from `.output/server/index.mjs`; this preset serves no static files, so `serve.mjs` serves `.output/public`).
- Start: `node serve.mjs` (`npm run start:node`).
- Python runner (founder decision 17 December 2026): build env `VITE_LEARNING_RUNNER=true` turns on the in-browser Pyodide runner on this staging build only (`VITE_FIREBASE_TARGET=staging`); formative practice, no grading, XP, gems or mastery. Pyodide adds about 12 MB of assets.
- `functions/lib` is committed and is what runs: rebuild it with `npm --prefix functions run build` after changing `functions/src`.
- Build env: Release A flags, `VITE_FIREBASE_TARGET=staging`, `VITE_FUNCTIONS_URL=https://peerswap.ai.studio` (a bare origin: Learning's endpoint guard in `src/features/learning/persistence/binding.ts` refuses a path, so `serve.mjs` also answers callables at the root, for POST or OPTIONS to an exported `onCall` name only), `VITE_CHAT_STAGING=true`.
- Runtime env: `PEERSWAP_LEARNING_TARGET=staging`, `PEERSWAP_LEARNING_V2=true`, `PEERSWAP_LEARNING_REGION=us-central1`, `FIRESTORE_DATABASE_ID=(default)`, `FIREBASE_CONFIG={"projectId":"peerswap-staging"}`, `CHAT_REQUESTS_STAGING_ENABLED=true`.
- On AI Studio the runtime env lives in the workspace's own `package.json` `start` script, not this repository's. It must carry `FIRESTORE_DATABASE_ID='(default)'` and `FIREBASE_CONFIG='{"projectId":"peerswap-staging"}'`: without them every chat callable (send, edit, delete, read, requests) answers 500, because `getDb()` falls back to a named database that staging does not have (fixed 18 December 2026).
- Secrets (founder enters): `FIREBASE_SERVICE_ACCOUNT` (the whole service-account JSON on one line), `PEERSWAP_LEARNING_ACTIVE_KEY`, `PEERSWAP_LEARNING_KEYS`.
- `serve.mjs` writes `FIREBASE_SERVICE_ACCOUNT` to a temporary file for `GOOGLE_APPLICATION_CREDENTIALS` and sets `GCLOUD_PROJECT` and `GOOGLE_CLOUD_PROJECT` from its `project_id`, because the host's own identity belongs to another project.
- Cloud Run stops idle instances; the first request after a pause takes a few seconds, not Render's 30–60 s.
- A page request (at most once in 5 minutes) and the server start call `warmUp` in `functions/server.cjs`: it fetches Google's sign-in keys and runs the reads of `getLearningSession` and `getLearningV2` for a learner who does not exist (`warmLearning`, about 26 document reads, no writes). One plain document read was not enough: measured on 22 December 2026, both callables stayed about 1 s slower on a new process. `Server-Timing` shows `app`, `cpu`, `up` (process age, seconds) and the last `warm-keys` and `warm-db`.
- Do not name the entry `server.mjs`: Nitro v3 takes a root `server.*` file as its own server entry.
