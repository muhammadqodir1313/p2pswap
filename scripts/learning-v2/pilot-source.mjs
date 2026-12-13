const pair = (en, uz) => ({ en, uz });
const option = (id, en, uz) => ({ id, label: pair(en, uz) });
const lessonIds = ["cascade", "flex"];
const competencyIds = ["web-scoped-cascade", "web-flex-fit-and-order"];
const lessonRevisions = ["cascade-r1", "flex-r1"];

const criterion = (id, label, critical) => ({ id, label, critical, points: 1 });
const field = (id, en, uz, options) => ({ id, label: pair(en, uz), options });
const activity = (id, lessonId, purpose, title, prompt, response) => ({
  id,
  revision: id + "-r1",
  lessonId,
  kind: "fields" in response ? "fields" : "choice",
  purpose,
  title,
  prompt,
  familyId: id,
  verifierVersion: "structured-v1",
  criteria:
    "fields" in response
      ? response.fields.map((item, index) => criterion(item.id, item.label, index < 2))
      : [criterion("selected", title, false)],
  ...response,
});

const activities = [
  activity(
    "cascade-specificity",
    "cascade",
    "knowledge",
    pair("Compare selector priority", "Selektorlar ustuvorligini taqqoslang"),
    pair(
      "A button has class action. Which declaration wins? .action sets blue, then button sets red. Both are ordinary rules in the same stylesheet.",
      "Tugmada action klassi bor. Bir uslub faylidagi ikkita oddiy qoidadan qaysi biri ustun? .action ko‘k, undan keyingi button esa qizil rang beradi.",
    ),
    {
      options: [
        option("class", "The class rule", "Klass qoidasi"),
        option("type", "The element rule", "Element qoidasi"),
        option("unset", "Neither rule", "Hech biri"),
      ],
    },
  ),
  activity(
    "cascade-order",
    "cascade",
    "knowledge",
    pair("Resolve a tie", "Teng ustuvorlikni hal qiling"),
    pair(
      "Two matching .notice rules in the same file set the same property. Which rule determines the value?",
      "Bir fayldagi mos keluvchi ikkita .notice qoidasi bir xususiyatga qiymat beradi. Qiymatni qaysi qoida belgilaydi?",
    ),
    {
      options: [
        option("first", "The first one", "Birinchi qoida"),
        option("later", "The later one", "Keyin yozilgan qoida"),
        option("text", "The one with the longer value", "Qiymati uzunroq qoida"),
      ],
    },
  ),
  activity(
    "cascade-practical",
    "cascade",
    "independent",
    pair("Repair a catalog button", "Katalog tugmasini tuzating"),
    pair(
      "A sale panel and a regular panel each contain a .price button. Rules in order: .sale .price { color: teal }, then .price { color: gray }. Both are normal declarations in the same CSS origin and layer. Inside the sale panel only, the button should become purple. Diagnose the current winner and choose a narrow repair.",
      "Chegirmali va oddiy panellarning har birida .price tugmasi bor. Qoidalar ketma-ketligi: .sale .price { color: teal }, so‘ng .price { color: gray }. Ikkalasi ham bir kelib chiqish va qatlamdagi oddiy CSS qoidasi. Faqat chegirmali paneldagi tugma binafsha bo‘lishi kerak. Ustun qoidani aniqlab, aniq tuzatishni tanlang.",
    ),
    {
      fields: [
        field("winner", "Winning rule inside the sale panel", "Chegirmali panelda ustun qoida", [
          option("base", ".price", ".price"),
          option("panel", ".sale .price", ".sale .price"),
          option("none", "Neither declaration", "Hech biri"),
        ]),
        field(
          "change",
          "Repair without affecting regular buttons",
          "Oddiy tugmalarga ta’sir qilmaydigan tuzatish",
          [
            option(
              "base-color",
              "Change .price to purple",
              ".price rangini binafshaga almashtiring",
            ),
            option(
              "target",
              "Change .sale .price to purple",
              ".sale .price rangini binafshaga almashtiring",
            ),
            option("delete", "Delete .sale .price", ".sale .price qoidasini o‘chiring"),
          ],
        ),
        field("reason", "Evidence for the diagnosis", "Tashxisning asosi", [
          option("file", "The first rule always wins", "Birinchi qoida doimo ustun"),
          option(
            "text",
            "The longest color name wins",
            "Rang nomi uzunroq bo‘lsa, shu qoida ustun",
          ),
          option(
            "specificity",
            "Two class selectors outweigh one",
            "Ikkita klass selektori bitta klass selektoridan ustun",
          ),
        ]),
      ],
    },
  ),
  activity(
    "cascade-transfer",
    "cascade",
    "transfer",
    pair("Restore a compact spacing override", "Ixcham oraliq qoidasini tiklang"),
    pair(
      "A library card uses the .shelf class. Its same-layer file contains .shelf { gap: 6px } followed by .shelf { gap: 14px }. The second rule is the standard default. Keep both declarations and let the compact 6 px rule win. Select a valid change and its explanation.",
      "Kutubxona kartasida .shelf klassi bor. Bir qatlamdagi faylda .shelf { gap: 6px } dan keyin .shelf { gap: 14px } yozilgan. Ikkinchi qoida standart qiymat. Ikkala qoidani saqlab, ixcham 6 px qoidani ustun qiling. Mos o‘zgarish va uning sababini tanlang.",
    ),
    {
      fields: [
        field("winner", "Winner before editing", "O‘zgartirishdan oldin ustun qoida", [
          option("early", "6 px rule", "6 px qoidasi"),
          option("last", "14 px rule", "14 px qoidasi"),
          option("inherit", "Inherited gap", "Meros bo‘lib o‘tgan oraliq"),
        ]),
        field("change", "Keep both declarations", "Ikkala qoidani saqlang", [
          option(
            "move",
            "Move the 6 px rule below the default",
            "6 px qoidasini standart qoidadan keyinga o‘tkazing",
          ),
          option("comment", "Comment out the default", "Standart qoidani izohga aylantiring"),
          option(
            "rename",
            "Rename .shelf only in the 6 px rule",
            "Faqat 6 px qoidasidagi .shelf nomini almashtiring",
          ),
        ]),
        field("reason", "Reason the change works", "O‘zgarish nega ishlaydi?", [
          option("number", "Smaller gap values are prioritized", "Kichikroq oraliq qiymati ustun"),
          option(
            "tie",
            "The selectors tie, so the later declaration wins",
            "Selektorlar teng, keyingi qoida ustun",
          ),
          option(
            "layer",
            "The element name changes its layer",
            "Element nomi qatlamni o‘zgartiradi",
          ),
        ]),
      ],
    },
  ),
  activity(
    "flex-width",
    "flex",
    "knowledge",
    pair("Budget the gap", "Oraliqni hisobga oling"),
    pair(
      "Two nonshrinking controls are 86 px and 104 px with a 12 px gap. In a 200 px box with wrapping enabled, what happens?",
      "Qisqarmaydigan tugmalar 86 px va 104 px, oraliq 12 px. 200 px kenglikdagi konteynerda qatorga o‘tkazish yoqilgan. Natija qanday?",
    ),
    {
      options: [
        option("same", "Both stay on the line", "Ikkalasi bir qatorda qoladi"),
        option("carry", "The second control wraps", "Ikkinchi tugma yangi qatorga o‘tadi"),
        option("gap-shrinks", "The gap shrinks by itself", "Oraliq o‘z-o‘zidan qisqaradi"),
      ],
    },
  ),
  activity(
    "flex-source",
    "flex",
    "knowledge",
    pair("Follow the reading order", "O‘qish tartibiga amal qiling"),
    pair(
      "For ordinary buttons without tabindex overrides, which order governs sequential keyboard focus?",
      "tabindex orqali tartibi o‘zgartirilmagan oddiy tugmalarda klaviatura fokusi qaysi ketma-ketlikka amal qiladi?",
    ),
    {
      options: [
        option("source", "Document order", "Hujjat tartibi"),
        option("flex", "The CSS order values", "CSS order qiymatlari"),
        option("size", "Button widths", "Tugma kengliklari"),
      ],
    },
  ),
  activity(
    "flex-practical",
    "flex",
    "independent",
    pair("Fix the check-in toolbar", "Qabul tugmalari panelini tuzating"),
    pair(
      "The intended order is Check ticket then Ask for help. Current HTML is reversed. The controls cannot shrink below their 117 px and 119 px text sizes. Their gap is 14 px. Compare 244 px and 280 px content boxes. Choose a CSS change, an HTML change and the total space needed for one line.",
      "Kerakli tartib: Chiptani tekshirish, so‘ng Yordam so‘rash. Hozir HTML'dagi tartib teskari. Matn sig‘ishi uchun tugmalar mos ravishda 117 px va 119 px dan toraymaydi. Oraliq 14 px. Ichki kengligi 244 px va 280 px bo‘lgan konteynerlarni solishtiring. CSS va HTML o‘zgarishini hamda bitta qator uchun jami kenglikni tanlang.",
    ),
    {
      fields: [
        field("layout", "Fit policy at both sizes", "Har ikki kenglikda joylashuv qoidasi", [
          option(
            "clip",
            "Keep one row and clip overflow",
            "Bir qatorni saqlab, ortiqcha qismni kesing",
          ),
          option(
            "wrap",
            "Enable wrap so 244 px uses two rows and 280 px uses one",
            "Qatorga o‘tkazing: 244 px da ikki, 280 px da bir qator",
          ),
          option(
            "shrink",
            "Force both labels below their minimum width",
            "Ikkala yorliqni minimal kengligidan kichraytiring",
          ),
        ]),
        field(
          "order",
          "Keep focus and visual order aligned",
          "Vizual tartib va fokus tartibini moslang",
          [
            option("reverse", "Use row-reverse only", "Faqat row-reverse ishlating"),
            option(
              "tab",
              "Give one control a positive tabindex",
              "Bitta tugmaga musbat tabindex bering",
            ),
            option(
              "source",
              "Put Check ticket before Ask for help in HTML",
              "HTML'da Chiptani tekshirishni Yordam so‘rashdan oldin yozing",
            ),
          ],
        ),
        field("calculation", "Width needed on one line", "Bitta qatorga kerakli kenglik", [
          option("need-236", "236 px", "236 px"),
          option("need-250", "250 px", "250 px"),
          option("need-264", "264 px", "264 px"),
        ]),
      ],
    },
  ),
  activity(
    "flex-transfer",
    "flex",
    "transfer",
    pair(
      "Transfer the layout rule to a trail kiosk",
      "Joylashuv qoidasini yo‘lko‘rsatkich terminaliga qo‘llang",
    ),
    pair(
      "A kiosk shows Map, Route, Alerts. Their nonshrinking sizes in that order are 64 px, 72 px and 69 px. The gap is 11 px. In a 224 px content box with wrapping, predict which controls share the first line. Preserve Map as first in both keyboard and visual order.",
      "Terminalda Xarita, Yo‘nalish, Ogohlantirishlar bor. Qisqarmaydigan kengliklari shu tartibda 64 px, 72 px va 69 px. Oraliq 11 px. Ichki kengligi 224 px bo‘lganda va qatorga o‘tkazish yoqilganda, birinchi qatordagi tugmalarni aniqlang. Xarita klaviatura va vizual tartibda birinchi bo‘lsin.",
    ),
    {
      fields: [
        field("layout", "Line break", "Qatorga bo‘linish", [
          option("all", "All three stay on the first line", "Uchala tugma birinchi qatorda qoladi"),
          option(
            "third-down",
            "Map and Route stay together, Alerts wraps",
            "Xarita va Yo‘nalish birga qoladi, Ogohlantirishlar keyingi qatorga o‘tadi",
          ),
          option(
            "last-pair",
            "Map is alone, Route and Alerts wrap together",
            "Xarita birinchi qatorda, qolgan ikkisi keyingi qatorda",
          ),
        ]),
        field("order", "Safe first control", "To‘g‘ri birinchi tugma", [
          option(
            "alerts-first",
            "Place Alerts first and reverse the row",
            "Ogohlantirishlarni avval yozib, qatorni teskari qiling",
          ),
          option(
            "map-first",
            "Map first in the document, with no visual reordering",
            "Xarita hujjatda birinchi, vizual tartib almashtirilmaydi",
          ),
          option(
            "route-first",
            "Route first in the document but Map visually first",
            "Yo‘nalish hujjatda, Xarita vizual jihatdan birinchi",
          ),
        ]),
        field("calculation", "Minimum width for one line", "Bitta qator uchun minimal kenglik", [
          option("need-205", "205 px", "205 px"),
          option("need-216", "216 px", "216 px"),
          option("need-227", "227 px", "227 px"),
        ]),
      ],
    },
  ),
];

const lessons = [
  {
    id: lessonIds[0],
    revision: lessonRevisions[0],
    competencyId: competencyIds[0],
    title: pair("Which CSS rule wins?", "Qaysi CSS qoidasi ustun?"),
    objective: pair(
      "Predict which declaration applies and repair a local override without changing unrelated elements.",
      "Qaysi qoida qo‘llanishini aniqlang va boshqa elementlarga ta’sir qilmaydigan tuzatish kiriting.",
    ),
    prerequisite: pair(
      'Know what an HTML element and class attribute are. Try identifying the class in <a class="link"> before continuing.',
      'HTML elementi va class atributini bilish kerak. Davom etishdan oldin <a class="link"> misolida klassni toping.',
    ),
    minutes: 34,
    difficulty: "beginner",
    theory: pair(
      "First discard rules whose selectors do not match. Compare matching declarations for the same property. This lesson uses ordinary rules from one author style layer. Count specificity components in order: IDs, classes, then element selectors. A class outweighs any number of element selectors. If those counts tie, use the later declaration. Changing a narrow matching rule is safer than changing a base class used across pages. Inheritance supplies some values from the parent when no declaration sets them directly, but it does not win against a declaration on the element.",
      "Avval selektori elementga mos kelmaydigan qoidalarni chetga suring. Keyin ayni xususiyatga taalluqli qoidalarni solishtiring. Bu darsda bitta muallif qatlamidagi oddiy qoidalar ishlatiladi. Selektorning ustuvorligini ID, klass va element selektorlari soni bo‘yicha shu tartibda tekshiring. Bitta klass istalgan sondagi element selektorlaridan ustun. Sonlar teng bo‘lsa, keyin yozilgan qoida qo‘llanadi. Tor doiradagi qoidani tuzatish ko‘p sahifada ishlatiladigan umumiy klassni o‘zgartirishdan xavfsizroq. Meros ayrim qiymatlarni ota elementdan oladi. Elementning o‘zida qiymat belgilangan bo‘lsa, meros ustun kelmaydi.",
    ),
    workedExample: pair(
      "An event link with class ticket sits inside .featured. Rules are .featured .ticket { color: green } followed by .ticket { color: black }. Both match. The specific rule has two classes against one and wins. Change green to navy in the specific rule if only featured tickets need navy. Ordinary tickets still use black.",
      "ticket klassli tadbir havolasi .featured ichida. Qoidalar: .featured .ticket { color: green } va undan keyin .ticket { color: black }. Ikkalasi ham mos. Ikkita klassli qoida bir klassli qoidani yengadi. Faqat tanlangan chiptalar to‘q ko‘k bo‘lishi kerak bo‘lsa, aniq qoidadagi green qiymatini navy ga almashtiring. Oddiy chiptalar qora qoladi.",
    ),
    guidedPractice: pair(
      "Write down the winning color for a ticket outside .featured. Then make another .ticket declaration change only font-weight and explain why it leaves color alone.",
      ".featured tashqarisidagi chipta rangini yozing. Keyin boshqa .ticket qoidasida faqat font-weight qiymatini bering va rang nima sababdan o‘zgarmasligini tushuntiring.",
    ),
    commonMistakes: pair(
      "Check the property before comparing selectors. Compare source order only when precedence and specificity tie. Test the unaffected regular card as well as the targeted card.",
      "Selektorlarni solishtirishdan oldin xususiyatni tekshiring. Ustuvorlik teng bo‘lgandagina yozilish tartibini tekshiring. Nishondagi kartadan tashqari oddiy kartani ham ko‘rib chiqing.",
    ),
    summary: pair(
      "Match the element, compare the right property, then resolve specificity and source order.",
      "Elementga mos qoidani toping, tegishli xususiyatni tekshiring, so‘ng selektor ustuvorligi va yozilish tartibini solishtiring.",
    ),
    review: pair(
      "Tomorrow, predict the result for two ordinary selectors of the same specificity before viewing the style.",
      "Ertaga uslubni ko‘rishdan oldin ustuvorligi bir xil ikki oddiy selektorning natijasini taxmin qiling.",
    ),
  },
  {
    id: lessonIds[1],
    revision: lessonRevisions[1],
    competencyId: competencyIds[1],
    title: pair(
      "Wrap a toolbar without breaking focus order",
      "Fokus tartibini buzmasdan tugmalarni yangi qatorga o‘tkazing",
    ),
    objective: pair(
      "Calculate a wrapping threshold and repair visual and keyboard order in a responsive toolbar.",
      "Tugmalar yangi qatorga o‘tadigan chegarani hisoblang, moslashuvchan panelda vizual va klaviatura tartibini tuzating.",
    ),
    prerequisite: pair(
      "Master the cascade lesson first so you can tell which width, gap and wrapping rules apply.",
      "Avval kaskad darsini o‘zlashtiring. Shunda qaysi kenglik, oraliq va qator qoidalari qo‘llanishini bilasiz.",
    ),
    minutes: 55,
    difficulty: "intermediate",
    theory: pair(
      "A flex container arranges its children on a main axis. A row takes the sum of its items' outer sizes and one gap between adjacent items. For nonshrinking controls with fixed outer sizes in these exercises, compare that sum with the inner width. The next item goes to a new line once its width and the new gap no longer fit. A real component can differ because padding, minimum text size or font changes alter the actual dimensions. Keep document order equal to the intended reading and keyboard order. CSS visual reordering cannot repair incorrectly ordered HTML.",
      "Flex konteyner ichidagi elementlar asosiy o‘q bo‘ylab joylashadi. Qatorga elementlarning tashqi kengliklari va qo‘shni elementlar orasidagi oraliqlar kerak. Bu mashqlarda tugmalar qisqarmaydi va tashqi kengliklari belgilangan. Ularning yig‘indisini konteynerning ichki kengligi bilan solishtiring. Keyingi element yangi oraliq bilan sig‘masa, ikkinchi qatorga tushadi. Haqiqiy komponentda ichki bo‘shliq, minimal matn kengligi yoki shrift o‘lchamni o‘zgartirishi mumkin. Hujjat tartibini o‘qish va klaviaturada yurish tartibiga moslang. Vizual CSS tartibi noto‘g‘ri HTML tartibini tuzatmaydi.",
    ),
    workedExample: pair(
      "A clinic kiosk uses two nonshrinking controls, Register 105 px and Find room 115 px. They need 105 + 18 + 115 = 238 px. With 232 px inside, Find room wraps. With 238 px everything just fits. Put Register first in the HTML so visual order and Tab order match.",
      "Poliklinika terminalida qisqarmaydigan ikki tugma bor: Ro‘yxatdan o‘tish 105 px, Xonani topish 115 px. Jami 105 + 18 + 115 = 238 px kerak. Ichki kenglik 232 px bo‘lsa, Xonani topish keyingi qatorga o‘tadi. 238 px bo‘lsa, ikkalasi aynan sig‘adi. Tab va vizual tartib mos bo‘lishi uchun Ro‘yxatdan o‘tishni HTML'da avval yozing.",
    ),
    guidedPractice: pair(
      "Reduce the gap to 10 px and recalculate. Then make Register 132 px to model a longer label. Use formative preview to notice where the prediction diverges from real rendering.",
      "Oraliqni 10 px ga tushirib, yig‘indini qayta hisoblang. Uzunroq matnni ifodalash uchun Ro‘yxatdan o‘tish tugmasini 132 px qiling. Mashq ko‘rish oynasida taxmin haqiqiy ko‘rinishdan qayerda farq qilishini kuzating.",
    ),
    commonMistakes: pair(
      "Subtract padding when estimating the inner width. Count one fewer gaps than items on a line. Check keyboard order separately from the screen, and test the longest visible labels.",
      "Ichki kenglikni hisoblashda padding qiymatini ayiring. Qatordagi oraliqlar soni elementlar sonidan bitta kam. Klaviatura tartibini vizual ko‘rinishdan alohida tekshiring va eng uzun yorliqlarni sinang.",
    ),
    summary: pair(
      "Set source order, budget each gap and predict where the row wraps. Check actual rendering separately.",
      "Hujjat tartibini belgilang, oraliqlarni hisoblang va qator qayerda bo‘linishini taxmin qiling. Keyin haqiqiy ko‘rinishni alohida tekshiring.",
    ),
    review: pair(
      "Try three nonshrinking controls tomorrow. Find the exact width where the third fits and explain the keyboard order without looking at the example.",
      "Ertaga qisqarmaydigan uchta tugmani sinang. Uchinchi tugma sig‘adigan aniq kenglikni toping va misolga qaramay, klaviatura tartibini tushuntiring.",
    ),
  },
].map((lesson) => ({
  ...lesson,
  activityIds: activities.filter((item) => item.lessonId === lesson.id).map((item) => item.id),
}));

export const pilotSource = {
  schemaVersion: 2,
  id: "web-layout-v2-pilot-r1",
  localeParityVersion: 1,
  locales: ["en", "uz"],
  xpPolicyVersion: 2,
  track: { id: "html-css", title: pair("HTML & CSS", "HTML va CSS") },
  course: {
    id: "web-layout-v2-pilot",
    revision: "web-layout-v2-course-r1",
    title: pair("Accessible responsive controls", "Qulay va moslashuvchan boshqaruv elementlari"),
    summary: pair(
      "A local two-lesson pilot. Trace CSS precedence and solve responsive layout problems from fixed constraints.",
      "Ikki darsli mahalliy sinov kursi. CSS ustuvorligini aniqlang va belgilangan shartlardan foydalanib moslashuvchan joylashuv masalalarini yeching.",
    ),
    completion: "not-offered-without-capstone",
    assetRefs: [],
  },
  sections: [
    {
      id: "section-controls",
      title: pair("Responsive controls", "Moslashuvchan boshqaruv"),
      moduleIds: ["module-cascade-flex"],
    },
  ],
  modules: [
    {
      id: "module-cascade-flex",
      revision: "module-cascade-flex-r1",
      title: pair("Cascade and wrapping", "Kaskad va qatorga o‘tkazish"),
      lessonIds,
      completion: "not-offered-without-checkpoint",
    },
  ],
  lessons,
  units: lessons.map((lesson) => ({
    id: lesson.id + "-study",
    type: "lesson-study",
    lessonRevision: lesson.revision,
    activityIds: lesson.activityIds,
  })),
  activities,
  competencies: lessons.map((lesson, i) => ({
    id: lesson.competencyId,
    lessonRevision: lesson.revision,
    trackId: "html-css",
    requires: i ? [competencyIds[0]] : [],
    objective: lesson.objective,
    verifierVersions: ["structured-v1"],
    independentRequired: true,
    transferRequired: true,
    noncriticalThreshold: 80,
    xpEligible: true,
  })),
  provenance: {
    author: "PeerSwap content research",
    basis:
      "Phase 2B.4.4.1A web-flex concept and glossary. Original examples, bilingual rewrites and fixtures.",
    status: "local-pilot",
  },
};
