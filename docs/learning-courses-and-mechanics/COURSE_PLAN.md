# Course plan: what to add after the current catalog

Date: 4 December 2026. Source research: `docs/learning-platform-research/RESEARCH.md`.

## Where PeerSwap stands

| Area | PeerSwap course (`content/expanded/`) | Lessons | Server-verified checks |
| --- | --- | --- | --- |
| Python | Python asoslari | 20 | multiple choice only; no code execution (Python earns nothing) |
| C++ | C++ asoslari | 20 | multiple choice |
| Web | HTML va CSS asoslari | 20 | multiple choice |
| SQL | SQL asoslari | 15 | multiple choice |
| Design | Interfeys dizayni asoslari | 15 | multiple choice |
| Marketing | Raqamli marketing asoslari | 15 | multiple choice |
| V2 pilot | Qulay va moslashuvchan boshqaruv elementlari (CSS) | 2 | structured, rubric-graded, mastery |

Coddy offers about 42 journeys. Measured against that catalog, the biggest gaps are **JavaScript** (the next step after HTML/CSS), **Git and the terminal** (needed by every developer), **algorithms and data structures**, **Java**, **data analysis**, **TypeScript** and **C#**.

## Proposed order

The ranking is by learner demand, then by how well the course reuses what already exists. Every course is original PeerSwap work.

| # | Course (UI title) | Why this position | Verification without code execution |
| --- | --- | --- | --- |
| 1 | **JavaScript asoslari** | The direct continuation of HTML va CSS; front-end and full-stack roles need it | trace-the-output and pick-the-fix checks; code runs later, when a runner is qualified |
| 2 | **Git va terminal** | Every course ends in a project that needs version control; short, concrete commands | command-choice and "what is the state now?" checks, fully gradable on the server |
| 3 | **Algoritmlar va ma’lumotlar tuzilmalari** | Interview preparation; the same concepts serve every language | trace tables and complexity choices, gradable without running code |
| 4 | **Java asoslari** | Large local job market (enterprise, Android) | same pattern as C++ asoslari |
| 5 | **Ma’lumotlar tahlili: jadval va SQL** | Extends SQL asoslari toward analysis for non-programmers | numeric answers, server-gradable |
| 6 | **TypeScript** | Builds on JavaScript; type errors make good objective checks | "which line fails to type-check?" |
| 7 | **C# asoslari** | Unity and .NET demand | same pattern as C++ |

Courses 1 and 2 are implemented as **skeletons** (see below). Courses 3–7 exist only as outlines in this plan.

## Implemented skeletons (flag `VITE_LEARNING_COURSE_LAB`)

`src/features/learning/content/upcoming/` holds two original course skeletons in the existing types (`Words`, `ModuleInventory`, `ExpansionLesson` from `content/expanded/types.ts`):

- **JavaScript asoslari** (`javascript.ts`): 4 modules, 16 lesson outlines, 1 fully written DEMO sample lesson.
- **Git va terminal** (`git.ts`): 4 modules, 16 lesson outlines, 1 fully written DEMO sample lesson.

The skeletons are deliberately **not** added to the published manifest. A published expanded course needs server answer keys in `functions/src/learning/expanded/`, and backend changes were out of scope for this task. Instead, the V2 catalog shows them in a section titled "Tayyorlanayotgan kurslar · DEMO". The section lists the outline, opens the sample lesson in bite-sized steps, and offers a device-only self-check that earns **0 XP · 0 gem**.

To publish one later: write the remaining lessons, add answer keys under `functions/src/learning/expanded/`, add the track to `releases.ts` and the inventory generator, and get founder approval.

## Outlines for courses 3–7 (UI in Uzbek; content may use English code)

### 3. Algoritmlar va ma’lumotlar tuzilmalari

1. **Algoritm nima?** Qadamlarni sanash · Eng yaxshi va eng yomon holat · Big-O tushunchasi · Ikki yechimni solishtirish
2. **Massiv va ro‘yxat:** Indeks orqali o‘qish · Chiziqli qidiruv · Ikkilik qidiruv · Saralangan ro‘yxatga qo‘shish
3. **Stek, navbat, lug‘at:** Stek: oxirgi kirgan birinchi chiqadi · Navbat: tartib bilan xizmat · Lug‘at bilan tez topish · Qaysi tuzilma mos?
4. **Saralash:** Pufakcha saralash izi · Birlashtirib saralash g‘oyasi · Barqaror saralash · Kutubxona navbatini saralash loyihasi

### 4. Java asoslari

1. **Boshlash:** Java dasturining tuzilishi · Tur va o‘zgaruvchi · Konsolga chiqarish · Kirish va hisob
2. **Qaror va takrorlash:** if/else · switch · for va while · Massiv bo‘ylab yurish
3. **Metodlar:** Metod e’lon qilish · Parametr va qaytuvchi qiymat · Qayta yuklash · Kichik kalkulyator
4. **Obyektlar:** Klass va obyekt · Konstruktor · Inkapsulyatsiya · Kitob ijarasi modeli

### 5. Ma’lumotlar tahlili: jadval va SQL

1. **Savoldan jadvalgacha:** Tahlil savolini yozish · Ustun turlari · Toza va iflos ma’lumot · Namuna jadval
2. **Yig‘ish va guruhlash:** COUNT, SUM, AVG · GROUP BY · HAVING · Natijani tekshirish
3. **Bog‘lash:** JOIN turlari · Yo‘qolgan qatorlar · Takroriy qatorlar · Ikki jadvaldan hisobot
4. **Xulosa chiqarish:** Foiz va o‘zgarish · Noto‘g‘ri xulosadan saqlanish · Grafik tanlash · Bir sahifalik hisobot

### 6. TypeScript

1. **Nega tur kerak?** JavaScriptdagi tur xatolari · Oddiy tur izohlari · Tur chiqarish · Kompilyator xabarini o‘qish
2. **Obyekt turlari:** interface va type · Ixtiyoriy maydon · Birlashma turlari · Torayish
3. **Funksiyalar:** Parametr va qaytish turi · Umumiy (generic) funksiya · Callback turi · Xatoni turdan topish
4. **Loyiha:** Mavjud JS faylni bosqichma-bosqich o‘tkazish · strict rejimi · Tashqi ma’lumotni tekshirish · Yakuniy tekshiruv

### 7. C# asoslari

1. **Boshlash:** Dastur tuzilishi · Tur va o‘zgaruvchi · Konsol · Satr interpolyatsiyasi
2. **Boshqaruv:** if/else · switch ifodasi · Sikllar · Ro‘yxat bilan ishlash
3. **Metod va klass:** Metod · Klass va xususiyat · Konstruktor · Inventar modeli
4. **Kolleksiyalar:** List va Dictionary · LINQ bilan filtrlash · Saralash · Kichik hisobot dasturi

## Content rules for every new course

- Original text, examples and scenarios only. Never adapt another platform's exercises, characters or reward names.
- One concept per lesson, 8–12 minutes: objective, explanation, worked example, guided task, one check, summary (as `ExpansionLesson`).
- Uzbek interface copy. Code, identifiers and English terms appear as content where natural.
- Anything placeholder is labelled `DEMO` in the UI.
- Code-execution checks wait for a qualified runner. Until then, checks are tracing or choice items gradable on the server.
