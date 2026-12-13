# Release A bayroqlari

Release A: asosiy ilova va Learning konsept kurslari (Journey, qadamli darslar, sertifikat, rezyume).
Guruh, XP, gem, CTF, Python bajarish, to‘lovlar va hisobni o‘chirish o‘chiq qoladi.

## Sayt (build vaqtida, `.env.production`)

Namuna: [`.env.production.example`](../../.env.production.example). Haqiqiy `.env.production`
va `.env.staging` fayllari `.gitignore` da, commit qilinmaydi.

| Bayroq | Release A | Izoh |
|---|---|---|
| `VITE_LEARNING_PRODUCTION` | `true` | Production yo‘lini yoqadi. Dev va emulator build'larida bu yo‘l hech qachon ishlamaydi. |
| `VITE_LEARNING_PREVIEW` | `true` | Learning bo‘limi. |
| `VITE_LEARNING_PERSISTENCE` | `true` | Progress serverda saqlanadi. |
| `VITE_LEARNING_WORKSPACE` | `true` | Dars ish maydoni. |
| `VITE_LEARNING_V2` | `true` | Crafted Journey (yagona Journey). |
| `VITE_LEARNING_LESSON_MECHANICS` | `true` | Qadamli darslar. |
| `VITE_CLASSROOM` | `false` | Guruh: Release B. |
| `VITE_ACCOUNT_DELETION` | `false` | Alohida qaror kerak. |
| `VITE_LEARNING_RUNNER` | `false` | Python bajarilmaydi (runner gate'lari o‘tmagan). |
| `VITE_LEARNING_XP` | `false` | Production build uni baribir o‘chiradi (`preview.ts`). |
| `VITE_LEARNING_GEMS` | `false` | Production build uni baribir o‘chiradi. |
| `VITE_LEARNING_CTF` | `false` | Production build uni baribir o‘chiradi. |
| `VITE_LEARNING_COURSE_LAB` | `false` | Production build uni baribir o‘chiradi. |
| `VITE_FIREBASE_EMULATORS` | o‘rnatilmaydi | `true` bo‘lsa `npm run build` to‘xtaydi (`scripts/check-production-env.mjs`). |
| `VITE_CHAT_WORKSPACE`, `VITE_LOCAL_DEMO_PROJECT`, `VITE_D4_QA` | o‘rnatilmaydi | Faqat emulator. |
| `VITE_SUPABASE_*` | bo‘sh | Supabase faqat o‘chiq sessiya yozuvlariga xizmat qiladi. Bo‘sh bo‘lsa ilova lokal rejimda qoladi. |

## Functions (server, deploy vaqtida)

| O‘zgaruvchi | Release A | Izoh |
|---|---|---|
| `PEERSWAP_LEARNING_TARGET` | `production` | Learning'ni production loyihaga bog‘laydi (`functions/src/learning/environment.ts`). |
| `PEERSWAP_LEARNING_V2` | `true` | V2 callable'lari. |
| `PEERSWAP_LEARNING_KEYS`, `PEERSWAP_LEARNING_ACTIVE_KEY` | Secret Manager | Urinish imzolash kalitlari. Hech qachon faylda yoki chatda saqlanmaydi. |
| `PEERSWAP_ACCOUNT_DELETION` | o‘rnatilmaydi | O‘chiq. |
| `PEERSWAP_LEARNING_GEMS`, `PEERSWAP_LEARNING_CTF` | o‘rnatilmaydi | Kod ularni production target'da baribir rad etadi. |

## Moliya callable'lari

Sessiya va to‘lov callable'lari serverda o‘chiq, yoqish yo‘li yo‘q
(`functions/src/session-availability.ts`). Buni `functions/test/session-availability.test.mjs`
isbotlaydi:

- har bir callable (`completeSession`, `createSwapRequest`, `cancelSubscription`,
  `adminSetUserPlan` va boshqalar) bazaga tegmasdan rad etadi;
- runtime, mijoz yoki admin bayrog‘i ularni yoqa olmaydi.
