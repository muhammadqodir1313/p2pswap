# PeerSwap: so‘rovnoma va o‘zbekcha ilova

## Natija

- Yangi Firebase akkauntidan so‘ng ikki bosqichli `/onboarding`: mavjud katalog, qidirish, maxsus ko‘nikma, tanlash/olib tashlash, ikkala bosqichda tashlab ketish.
- `teach`, `learn`, `onboarding_status` (`pending`, `completed`, `skipped`) profilga saqlanadi. `onboarding_prompt_dismissed` ixtiyoriy boolean. Eski profillarni ommaviy migratsiya qilish talab etilmaydi.
- UID bo‘yicha mahalliy qoralama yangilashdan keyin tiklanadi; muvaffaqiyatli yakunda tozalanadi. Akkaunt yaratilganidan keyingi profil xatosi qayta ro‘yxatdan o‘tkazmaydi. Aniqlangan tiklanish xatosi — profil tayyorlanishidan oldingi bo‘sh so‘rov keshda qolishi — yuklash ketma-ketligi va keshni yangilash orqali tuzatildi.
- Eski foydalanuvchilar majburan so‘rovnomaga yuborilmaydi. Yakunlangan/tashlab ketilgan so‘rovnoma keyingi kirishda takrorlanmaydi.
- Interfeys faqat o‘zbekcha; eski cookie/localStorage til tanlovlari almashtiriladi. Profilning muloqot/o‘rganish tillari o‘zgartirilmaydi, faqat standart nomlar o‘zbekcha ko‘rsatiladi.
- Ichki ilova yorug‘ neytral, navigatsiya to‘q, asosiy amallar lime. Dashboard ism, haqiqiy ko‘nikmalar va keyingi amallar bilan boshlanadi. Profil sarlavhasi, bo‘sh holatlar, mobil navigatsiya va yuklanish karkaslari yangilandi.
- Mobil sessions/admin tablari sahifani kengaytirayotgani tuzatildi. Chromium’dagi `M11` oy nomi o‘rniga o‘zbekcha oy nomlari beriladi; vaqt zonasi hisoblashlari saqlandi.
- Yangilashdan keyin autentifikatsiya holati tiklanayotganda yuklanish sarlavhasidagi “Chiqish” tugmasi vaqtincha o‘chiriladi. Bu ilk tiklanish bilan chiqish amalining bir vaqtda ishlashiga yo‘l qo‘ymaydi. Takroriy kirish testlari chiqish navigatsiyasi tugashini kutadi.
- Landing va autentifikatsiya to‘q animatsiyali ko‘rinishda qoladi. Landing’da bir marta “O‘rganganingizni boshqalarga tushuntiring — bilimingizni mustahkamlang” bo‘limi qo‘shildi.

## Xavfsizlik

`firestore.rules`: profilni egasi yangilaydi; ko‘nikmalar ro‘yxati 30 tagacha, har biri 1–80 belgi, bo‘sh yoki aynan takroriy elementlar rad etiladi. Status va eslatma turi tekshiriladi. Mijoz rol, admin belgisi, tarif, balans, haftalik sarf yoki tizim bayroqlarini yangilay olmaydi. Klient ko‘nikma registri/bo‘shliqlarini kanonik shaklga keltiradi. Avvalgi server iqtisodiyoti va administrator vakolatlari saqlandi. Qoidalar deploy qilinmadi.

## Tekshiruvlar

- `npm test`: 47 ta Functions testi va 28 ta frontend/unit testi o‘tdi.
- Lokal Firestore emulyatorida `test/firestore-rules.test.mjs` + `test/onboarding-rules.test.mjs`: 23 ta test o‘tdi. Boshqa profilga yozish, noto‘g‘ri status/ko‘nikma, rol/tarif/balans hujumlari va eski profilni tahrirlash tekshirildi.
- `e2e/onboarding.playwright.config.ts` bilan 7 ta haqiqiy Auth/Firestore emulyator brauzer testi: yakunlash, ikkala bosqichdan tashlab ketish, qoralamani tiklash, offline xatosi va qayta urinish, eski akkaunt, eski til sozlamasi, profil yaratishdan tiklanish, mobil klaviatura, logout/login, ikki ko‘nikma guruhini tahrirlash.
- `npm run typecheck`: o‘tdi.
- `npm run lint`: 0 xato; 13 ta qolgan React Refresh/hook ogohlantirishi.
- `npm run build`: o‘tdi. `npm run test:workers`: production build va 13 ta lokal Workers/public UI testi o‘tdi. Hostingga yuborilmadi.
- `playwright-cli`: dashboard, profile, matches, calendar, sessions, subscription, admin — 1440px va 390px; o‘zbekcha til, mos mavzu, gorizontal chiqish yo‘q, konsol xatosi yo‘q. Admin faqat lokal emulyatordagi test profili bilan ko‘rildi.
- Asl `http://127.0.0.1:3000/`, `/login`, `/signup`: desktop/mobile, to‘q mavzu, o‘zbekcha, gorizontal chiqish va runtime xatosi yo‘q. Bu manzillarda haqiqiy hisob yaratilmagan.
- Reduced motion, ko‘rinadigan formalar va klaviatura Tab bilan ism → familiya tekshirildi. Public suite FAQ klaviaturasi, pause/resume, reduced motion va input holati barqarorligini tekshiradi.
- Hisoblangan rang kontrasti: asosiy matn/oq 19.67:1; ikkilamchi matn/oq 6.52:1; olive havola/oq 7.99:1; qora/lime 15.35:1; xato matni/oq 6.85:1; input chegarasi/oq 3.66:1; focus/oq 6.60:1. Bu barcha foydalanuvchi kontenti uchun to‘liq accessibility sertifikati emas.

## Fayllar

Asosiy oqim va ma’lumotlar:
`src/routes/onboarding.tsx`, `src/lib/profile-provisioning.ts`, `src/lib/async-deadline.ts`, `src/lib/skills.ts`, `src/lib/auth.tsx`, `src/lib/auth-errors.ts`, `src/lib/peerswap.ts`, `src/routes/login.tsx`, `src/routes/signup.tsx`, `src/routeTree.gen.ts`, `firestore.rules`.

Ilova mavzusi va sahifalar:
`src/styles.css`, `src/components/app-theme.css`, `src/components/AppHeader.tsx`, `src/routes/dashboard.tsx`, `src/routes/profile.tsx`, `src/routes/matches.tsx`, `src/routes/calendar.tsx`, `src/routes/sessions.tsx`, `src/routes/subscription.tsx`, `src/routes/admin.tsx`, `src/lib/calendar.ts`, `src/components/UserDashboardSwapsAndSkills.tsx`, `src/components/SkillSearchFilter.tsx`, `src/components/MatchCard.tsx`.

O‘zbekcha resurslar/public:
`src/lib/i18n/i18n.ts`, `src/lib/i18n/index.tsx`, `src/lib/i18n/locales/uz.json`, `src/components/landing/copy.ts`, `src/components/landing/EditorialLanding.tsx`, `src/components/landing/ExchangeWorkflow.tsx`, `src/components/landing/landing.css`. Olib tashlangan: `src/lib/i18n/locales/en.json`, `src/lib/i18n/locales/ru.json`, `src/components/LanguageSwitcher.tsx`.

Umumiy primitivlar va light-surface matn ranglari:
`src/components/ui/button.tsx`, `calendar.tsx`, `chart.tsx`, `command.tsx`, `context-menu.tsx`, `dropdown-menu.tsx`, `radio-group.tsx`, `select.tsx`, `tabs.tsx`, `toggle.tsx`, `dialog.tsx`, `sheet.tsx`, `carousel.tsx`, `pagination.tsx`, `breadcrumb.tsx`, `sidebar.tsx`, `sonner.tsx` (barchasi `src/components/ui/` ichida). Shuningdek `src/components/DashboardAgenda.tsx`, `RealtimeSessionChat.tsx`, `SessionReviewModal.tsx`, `VideoSessionModal.tsx`, `TestimonialsSection.tsx` matn tokeniga moslandi.

Testlar/hujjatlar:
`test/onboarding.unit.test.mjs`, `test/onboarding-rules.test.mjs`, `test/auth-errors.unit.test.mjs`, `e2e/onboarding.regression.ts`, `e2e/onboarding.playwright.config.ts`, `e2e/fixtures.ts`, `e2e/auth.regression.ts`, `e2e/peerswap.spec.ts`, `e2e/landing.visual.ts`, `package.json`, `DESIGN.md`, `PRODUCT.md`, `docs/peerswap-positioning-uz.md`, ushbu hisobot.

Ishchi daraxtda oldingi vazifalardan boshqa o‘zgarishlar ham bor; ular qaytarilmadi yoki commit qilinmadi.

## Dalillar va chegaralar

Skrinshot va WebM: `e2e/artifacts/onboarding/`. `onboarding-{desktop,mobile}.png`, `dashboard-{desktop,mobile}.png`, `profile-{desktop,mobile}.png`, qolgan route suratlari, `onboarding-flow.webm`. CLI natijalari `cli-review.log`, `route-review.log`, `public-review.log`; avtomatik test natijalari `e2e.log`, `rules.log`, `unit.log`, `workers.log`, `build.log`, `typecheck.log`, `lint.log`.

Haqiqiy production login/Google OAuth, email xat yetkazilishi, to‘lov, AI xizmati va jonli videoqo‘ng‘iroq bu tekshiruvda bajarilmadi. Functions callable iqtisodiyoti lokal qoidalar/transaction testlari bilan tekshirildi; barcha tashqi integratsiyalarni to‘liq E2E tekshirish deb talqin qilinmasin. Production akkauntlari va ma’lumotlari o‘zgartirilmadi. Yangi Firestore qoidalari ishlab turgan serverga chiqarilmaguncha production’da qo‘llanmaydi. Deploy qilinmadi.
