# PeerSwap deploy rejasi: Cloudflare + Firebase

Tuzilgan sana: 13-dekabr 2026. Asos: `docs/project-status/STATUS_2026-12-11.md` va
`docs/PUBLIC_BETA_RELEASE_GATES.md`. Bu reja hech narsani ishga tushirmaydi. Har bir deploy
qadami uchun alohida ruxsat kerak (`CLAUDE.md`).

## Arxitektura

| Qism | Qayerda | Nega |
|---|---|---|
| Sayt (TanStack Start, SSR) | **Cloudflare Workers** | Build allaqachon Cloudflare uchun chiqadi (`.output/server/wrangler.json`). Bepul tarif yetadi. |
| Backend: Functions, Firestore, Auth, Rules | **Firebase** | Butun backend shunga yozilgan. Functions uchun **Blaze** tarifi kerak (foydalanishga qarab to‘lanadi). |
| Domen | Cloudflare DNS | Sayt bilan bir joyda boshqariladi. |

Ikkita muhit bo‘ladi:
- **staging:** yangi Firebase loyihasi va Cloudflare'dagi `peerswap-staging` worker.
- **production:** `beaming-multiplexer-qsmzh` va `peerswap` worker.

Har bir reliz avval staging'da sinaladi.

## 0-bosqich. Siz hal qiladigan qarorlar (texnik ish emas)

| # | Qaror | Tavsiya |
|---|---|---|
| D1 | Birinchi relizga nima kiradi | **Release A**: asosiy ilova (chat-first) va Learning kurslari, Journey, sertifikat, rezyume. Guruh, XP, gem, CTF, Python bajarish va to‘lovlar **o‘chiq** qoladi. |
| D2 | Staging Firebase loyihasi | Siz yaratasiz, masalan `peerswap-staging`, va Blaze tarifini yoqasiz. |
| D3 | Domen | Masalan `peerswap.uz`. Staging uchun `staging.peerswap.uz`. |
| D4 | Birinchi admin va moderatorlar | 1–2 ta ishonchli hisob. |
| D5 | Maxfiylik siyosati matni | Release A dan oldin yangilanadi. |
| D6 | Kuzatuv egasi | Xatolar, xarajat va shikoyatlarni kim ko‘radi, orqaga qaytarishni kim qiladi. |
| D7 | Supabase | Kodda hali eski Supabase qismlari bor (`session-room.ts`, `auth-attacher.ts`). Release A da ular kerakmi yoki olib tashlanadimi. |

## 1-bosqich. Kodni tayyorlash (men, 2–3 kun)

1. PR `muhammadqodir1313/p2pswap#1` ni `main` ga merge qilish (sizning tugmangiz bilan).
2. **Production bayroqlari ro‘yxati.** Har bir `VITE_*` va `PEERSWAP_*` bayrog‘ining Release A dagi
   qiymatlari bir jadvalda. Hammasi yashirin qiymat emas: `.env.production.example`.
3. **Kurs relizlarini yozish.** Kurs relizlari production bazaga ko‘rib chiqilgan bitta skript
   orqali yoziladi. Hozir ularni emulator seed yozadi.
4. **Moliya callable'lari.** Ular serverda ham o‘chiq bo‘lishi kerak, buni test isbotlaydi
   (`MVP1_FINANCIAL_SESSION_DISABLED`).
5. **Chat gate faollashtirish dizayni** (`PUBLIC_BETA_RELEASE_GATES.md`).
6. **D7 qarori bo‘yicha Supabase:** olib tashlash yoki sozlash.
7. **`DEPLOY_RUNBOOK.md`:** aniq buyruqlar, tartib va orqaga qaytarish.

## 2-bosqich. Staging (birga, 3–5 kun)

Tartib qat'iy (`docs/classroom/PRODUCTION_PLAN.md` §3), aks holda Discover bo‘shab qoladi.

1. Siz: staging loyihasini `.firebaserc` ga `staging` alias sifatida qo‘shishga ruxsat berasiz.
2. Secret Manager: attempt-signing kalitlari (`PEERSWAP_LEARNING_KEYS`).
3. Firestore **indekslari**: `firebase deploy --only firestore:indexes -P staging`.
4. `class_only` backfill: avval dry run, keyin haqiqiy ishga tushirish.
5. **Rules**: `firebase deploy --only firestore:rules -P staging`.
6. **Functions**: `firebase deploy --only functions -P staging` (Node 22).
7. **Sayt:**
   - Build: `npm run build` (staging `VITE_*` qiymatlari bilan).
   - Deploy: `npx wrangler deploy --config .output/server/wrangler.json --name peerswap-staging`.
8. Sinov hisoblar bilan barcha brauzer testlari staging'da o‘tkaziladi. Qo‘shimcha tekshiruvlar:
   - telefon va 390 px ekran;
   - ekran o‘quvchi bilan bitta o‘tish.
9. Bir hafta kuzatuv: xatolar, xarajat, sekin sahifalar.

## 3-bosqich. Production (siz ruxsat bergandan keyin, 1 kun)

1. Firestore eksporti, ya'ni zaxira nusxa olinadi.
2. 2-bosqichdagi 2–7 qadamlar xuddi shu tartibda `-P production` bilan bajariladi.
3. Domen Cloudflare worker'ga ulanadi.
4. Smoke test:
   - ro‘yxatdan o‘tish;
   - profil;
   - Discover;
   - chat so‘rovi;
   - bitta dars;
   - sertifikat.
5. **Orqaga qaytarish:**
   - Sayt: `wrangler rollback`, bir daqiqada.
   - Functions va Rules: oldingi versiyani qayta deploy qilish.
   - Ma'lumotlar: 1-qadamdagi eksport.

## 4-bosqich. Kuzatuv

- Firebase va Cloudflare'da **byudjet ogohlantirishlari**. Masalan, oyiga $10 dan oshsa xat keladi.
- Cloud Functions xatolari va Cloudflare Workers loglari.
- Shikoyatlar (report) navbatini haftada bir ko‘rib chiqish.

## Keyingi relizlar

| Reliz | Tarkibi | Shart |
|---|---|---|
| B | Guruh (1–2 o‘quv markazi, 16+) | Cloud Storage va virus skaneri (yoki yuklash o‘chiq), huquqiy ko‘rik |
| C | CTF va laboratoriya ballari | Production qarori va reyting bo‘yicha maxfiylik qarori |
| D | XP, gem, PeerPoints almashinuvi, to‘lovlar | Mahsulot, huquq va to‘lov provayderi qarorlari |

## Xarajat (taxminiy, kichik yuklamada)

| Xizmat | Narx |
|---|---|
| Cloudflare Workers | Bepul (kuniga 100 ming so‘rovgacha) |
| Firebase Blaze | Kichik yuklamada **$0–5/oy**. Bepul kvotalar katta. Byudjet ogohlantirishi shart. |
| Domen `.uz` | Yiliga taxminan 100–200 ming so‘m |

## Muddat

D1–D7 qarorlari qabul qilingandan keyin taxminan **1–2 hafta**. Ularning 1 haftasi staging'da
kuzatuvga ketadi.
