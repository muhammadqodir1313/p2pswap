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
