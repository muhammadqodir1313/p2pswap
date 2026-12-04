const pair = (en, uz) => ({ en, uz });
const section = (en, uz, english, uzbek) => ({ title: pair(en, uz), body: pair(english, uzbek) });

export const refinementSource = {
  schemaVersion: 1,
  id: "web-layout-study-r2",
  assessmentReleaseId: "web-layout-v2-pilot-r1",
  assessmentReleaseDigest: "81c6e72db22f188be43634ee746264ff00d6bf4c39c02a8b3e855a37cdf3752e",
  title: pair("Accessible responsive controls", "Moslashuvchan va qulay boshqaruvlar"),
  lessons: {
    cascade: {
      lessonId: "cascade",
      assessmentLessonRevision: "cascade-r1",
      competencyId: "web-scoped-cascade",
      visualizationId: "cascade-selector-lab",
      theorySections: [
        section(
          "Match first",
          "Avval moslikni tekshiring",
          "A selector describes which element a rule can style. Start from the chosen element and discard selectors that do not match it. A class selector matches a token in the class attribute; a descendant selector also requires the named ancestor. Compare declarations for the same property. A border declaration cannot compete with a color declaration.",
          "Selektor qoidaning qaysi elementga ta’sir qilishini belgilaydi. Tanlangan elementdan boshlang va unga mos kelmaydigan selektorlarni chiqarib tashlang. Klass selektori class atributidagi nomga mos keladi; avlod selektori esa ko‘rsatilgan ajdod elementini ham talab qiladi. Bir xil xususiyat deklaratsiyalarini solishtiring. Chegara deklaratsiyasi rang deklaratsiyasi bilan raqobatlashmaydi.",
        ),
        section(
          "Cascade and specificity",
          "Kaskad va selektor ustuvorligi",
          "The cascade is the whole decision process. Origin, importance and layer precedence can be decided before specificity. In this lesson all matching declarations are normal author declarations in one unlayered stylesheet; there are no scoped rules or inline styles. Compare ID, class, and type counts in that order. Each column is compared separately, so one ID outranks any number of classes in this subset. Later source order breaks a tie within the same precedence.",
          "Kaskad — qiymatni aniqlashning butun jarayoni. Manba, muhimlik va qatlam ustuvorligi selektorning xoslik darajasidan oldin hal qilinishi mumkin. Bu darsda barcha mos deklaratsiyalar bitta qatlamga ajratilmagan uslub faylidagi oddiy muallif deklaratsiyalaridir; doirasi chegaralangan qoidalar va satr ichidagi uslublar yo‘q. ID, klass va teg sonini navbati bilan solishtiring. Har ustun alohida taqqoslanadi, shu doirada bitta ID istalgan sondagi klassdan ustun turadi. Ustuvorligi bir xil bo‘lsa, faylda keyin yozilgan deklaratsiya tanlanadi.",
        ),
        section(
          "Inheritance and a narrow fix",
          "Meros va chegaralangan tuzatish",
          "Color normally inherits from the parent when no declaration supplies a value on the child. A direct color declaration wins over that inherited value. Gap is not inherited. When a local action looks wrong, repair the rule that matches that context and inspect a normal sibling afterward. Adding an ID or importance to overpower every other rule can hide the actual reason and make later maintenance harder.",
          "Farzand elementda rang qiymatini beradigan deklaratsiya bo‘lmasa, rang odatda ajdoddan meros bo‘ladi. Farzandning o‘ziga yozilgan deklaratsiya meros qiymatidan ustun turadi. Gap qiymati meros bo‘lmaydi. Muayyan joydagi tugma xato ko‘rinsa, shu vaziyatga mos qoidani tuzating, keyin oddiy qo‘shni elementni ham tekshiring. Hammasidan ustun kelish uchun ID yoki muhimlik qo‘shish asl sababni yashiradi va keyingi tuzatishni qiyinlashtiradi.",
        ),
      ],
      diagram: {
        title: pair("How a declaration wins", "Deklaratsiya qanday ustun keladi"),
        description: pair(
          "Three steps connect the element to its final color in the lesson's same-origin subset.",
          "Darsdagi bir manbali misolda uch qadam elementni yakuniy rangi bilan bog‘laydi.",
        ),
        steps: [
          pair(
            "Keep selectors that match the selected element.",
            "Tanlangan elementga mos selektorlarni qoldiring.",
          ),
          pair(
            "Compare the specificity columns in order.",
            "Xoslik ustunlarini navbati bilan solishtiring.",
          ),
          pair(
            "For equal specificity, identify the later declaration.",
            "Xoslik teng bo‘lsa, keyingi deklaratsiyani toping.",
          ),
        ],
      },
      walkthrough: pair(
        "A library kiosk has a .reserve button inside .urgent and one in a regular card. In order, .urgent .reserve sets navy, button sets gray, then .reserve sets green. Inside .urgent, all three rules match; the two-class rule wins. In a regular card only the type and one-class rules match, so green wins. If a second .urgent .reserve later sets purple, the two equal selectors tie and purple wins. To change only the urgent button, edit the winning urgent rule and recheck the regular card.",
        "Kutubxona terminalida .urgent ichidagi .reserve tugmasi va oddiy kartadagi boshqa .reserve tugmasi bor. Tartib shunday: .urgent .reserve to‘q ko‘k, button kulrang, so‘ng .reserve yashil rang beradi. .urgent ichida uchalasi ham mos, ikkita klassli qoida ustun. Oddiy kartada faqat teg va bittalik klass qoidalari mos, shuning uchun yashil ustun. Keyin yozilgan yana bir .urgent .reserve binafsha rang bersa, selektorlar teng va binafsha rang ustun. Faqat shoshilinch tugma uchun ustun mahalliy qoidani o‘zgartiring va oddiy kartani qayta tekshiring.",
      ),
      guidedVariation: pair(
        "Predict both button colors before disabling the urgent rule. Then move an equal-specificity declaration earlier and explain which button changed and why.",
        "Shoshilinch qoidani o‘chirishdan avval ikkala tugma rangini taxmin qiling. Keyin xosligi teng deklaratsiyani oldinga suring va qaysi tugma nima sababdan o‘zgarganini tushuntiring.",
      ),
      commonMistakes: pair(
        "A later type selector cannot beat a matching class in this subset. A rule naming an absent ancestor never enters the comparison. Checking only the repaired context can miss a change to every button.",
        "Bu doirada keyin yozilgan teg selektori mos klass selektoridan ustun kelmaydi. Mavjud bo‘lmagan ajdodni talab qiluvchi qoida taqqoslanmaydi. Faqat tuzatilgan joyni tekshirish barcha tugmalarga ta’sir qilgan o‘zgarishni yashirishi mumkin.",
      ),
      reflection: pair(
        "Find the first decision that changes when the button moves out of its urgent card. Explain how you would confirm the fix without increasing specificity.",
        "Tugma shoshilinch kartadan tashqariga ko‘chganda qaysi qaror birinchi bo‘lib o‘zgarishini toping. Xoslikni oshirmasdan tuzatishni qanday tekshirishingizni ayting.",
      ),
    },
    flex: {
      lessonId: "flex",
      assessmentLessonRevision: "flex-r1",
      competencyId: "web-flex-fit-and-order",
      visualizationId: "flex-wrap-lab",
      theorySections: [
        section(
          "Find the axes",
          "O‘qlarni aniqlang",
          "The flex container lays out its direct children as items. Flex direction sets the main axis. In a horizontal writing mode, row runs horizontally and column vertically. Justify-content distributes spare space along the main axis. Align-items positions items across the other axis within a line. Changing alignment does not create more width.",
          "Flex konteyner bevosita ichki elementlarini flex elementlar sifatida joylaydi. Flex yo‘nalishi asosiy o‘qni belgilaydi. Gorizontal yozuvda row gorizontal, column esa vertikal ishlaydi. Justify-content bo‘sh joyni asosiy o‘q bo‘ylab taqsimlaydi. Align-items elementlarni bir qator ichida ko‘ndalang o‘q bo‘yicha joylaydi. Tekislashni o‘zgartirish kenglikni oshirmaydi.",
        ),
        section(
          "Budget space before wrapping",
          "Qatorga sig‘ishni oldindan hisoblang",
          "For the fixed-width case, compare item outer widths plus each intervening gap with the container's inner width after its own padding and borders. A line of three items has two intervening gaps. Use wrapping when the next item would exceed that line's budget. Shrinking, flexible bases, margins and minimum sizes complicate real layout; hold those fixed in this lab.",
          "O‘lchamlari o‘zgarmaydigan vaziyatda elementlarning tashqi kengligiga ular orasidagi gap qiymatlarini qo‘shing va konteynerning padding hamda chegarasi chiqarilgandan keyingi ichki kengligiga taqqoslang. Uch elementli qatorda ular orasida ikkita gap bo‘ladi. Keyingi element ajratilgan joydan oshsa, uni keyingi qatorga o‘tkazing. Real sahifada kichrayish, o‘zgaruvchan boshlang‘ich o‘lcham, tashqi bo‘shliqlar va minimal o‘lcham natijani murakkablashtiradi; mashqda ularni o‘zgartirmaymiz.",
        ),
        section(
          "Keep a logical order",
          "Mantiqiy tartibni saqlang",
          "Write the document in an order that makes sense when read as text. Flex order or a reversed direction can change what the eye sees while the default sequential keyboard order usually remains document-based. A diagram can predict the risk, but a real keyboard pass must verify focus movement and visible focus. Use wrapping without rearranging the logical sequence.",
          "Hujjatni matn sifatida o‘qiganda ham mazmunli bo‘ladigan tartibda yozing. Flex order yoki teskari yo‘nalish ko‘rinish tartibini o‘zgartirishi mumkin, odatiy klaviatura tartibi esa ko‘pincha hujjat tartibiga asoslanadi. Chizma xavfni ko‘rsatishi mumkin, lekin fokusning qayerga o‘tishi va ko‘rinishini haqiqiy klaviaturada tekshirish kerak. Mantiqiy ketma-ketlikni almashtirmasdan yangi qatorga o‘tkazing.",
        ),
      ],
      diagram: {
        title: pair("Main axis, cross axis and wrap", "Asosiy o‘q, ko‘ndalang o‘q va yangi qator"),
        description: pair(
          "The diagram relates available space and gaps to the edges of the flex items and their next line.",
          "Chizma bo‘sh joy va oraliqni flex elementlarning chegaralari hamda keyingi qatori bilan bog‘laydi.",
        ),
        steps: [
          pair(
            "Measure the container's inner span along the main axis.",
            "Konteynerning ichki o‘lchamini asosiy o‘q bo‘ylab o‘lchang.",
          ),
          pair(
            "Accumulate item sizes and intervening gaps.",
            "Element o‘lchamlari va ular orasidagi oraliqlarni qo‘shing.",
          ),
          pair(
            "Wrap the next item if it exceeds the remaining space.",
            "Joy yetmasa navbatdagi elementni yangi qatorga o‘tkazing.",
          ),
        ],
      },
      walkthrough: pair(
        "An event desk presents Search, Reserve and Cancel in that document order. Their fixed outer widths are 100 px, 120 px and 80 px. The gap is 12 px. All three need 324 px. At 320 px only Search and Reserve fit on the first line, because 100 + 12 + 120 = 232 px and adding Cancel would exceed the limit. At 324 px the last action fits exactly. Reversing the row can make a different control look first while the DOM remains Search, Reserve, Cancel.",
        "Tadbir stolida Qidirish, Band qilish va Bekor qilish tugmalari hujjatda shu tartibda. Ularning o‘zgarmas tashqi kengligi 100 px, 120 px va 80 px. Oraliq 12 px. Uchtasiga 324 px kerak. 320 px da birinchi qatorga faqat Qidirish va Band qilish sig‘adi: 100 + 12 + 120 = 232 px, Bekor qilishni qo‘shsak chegaradan oshadi. 324 px da so‘nggi amal aniq sig‘adi. Qatorni teskarilash boshqa tugmani birinchi ko‘rsatishi mumkin, lekin DOM tartibi Qidirish, Band qilish va Bekor qilish bo‘lib qoladi.",
      ),
      guidedVariation: pair(
        "Predict which action wraps just below the fit boundary, then increase the gap. Explain why moving an item is a worse fix than changing space or wrapping.",
        "Sig‘ish chegarasidan biroz pastda qaysi amal yangi qatorga o‘tishini taxmin qiling, keyin oraliqni oshiring. Element tartibini surish nima uchun bo‘sh joyni yoki o‘tishni sozlashdan yomonroq ekanini tushuntiring.",
      ),
      commonMistakes: pair(
        "Counting a gap after the last item overstates width. CSS order changes paint order along the flex line, and should never be used to repair underlying reading order. An overflowing no-wrap line may look fine only at your current width.",
        "So‘nggi elementdan keyin ham gap sanash natijani oshiradi. CSS order flex qatordagi ko‘rinish tartibini o‘zgartiradi, asosiy o‘qish tartibini tuzatish uchun ishlatilmasligi kerak. Yangi qatorga o‘tmaydigan toshuvchi qator faqat hozirgi kenglikda yaxshi ko‘rinishi mumkin.",
      ),
      reflection: pair(
        "Explain how you would preserve the action sequence when the translated labels take more space. Predict the line break, then plan a keyboard pass to check the prediction.",
        "Tarjima qilingan yorliqlar ko‘proq joy olganda amallar ketma-ketligini qanday saqlashingizni tushuntiring. Qator bo‘linishini taxmin qiling, keyin uni tekshirish uchun klaviatura sinovini rejalang.",
      ),
    },
  },
  project: {
    id: "desk-toolbar-project",
    moduleId: "module-cascade-flex",
    prerequisiteLessonIds: ["cascade", "flex"],
    verification: "formative",
    awardsXp: false,
    title: pair("Repair a community library toolbar", "Mahalla kutubxonasi panelini tuzating"),
    scenario: pair(
      "A community library needs search, reserve and cancel controls that remain usable on a small desk screen. A general button rule conflicts with the reservation accent and a no-wrap row hides the final control. Starting with the fixture, repair both problems while keeping the default keyboard sequence unchanged.",
      "Mahalla kutubxonasiga kichik ekran uchun qidirish, band qilish va bekor qilish tugmalari kerak. Umumiy rang qoidasi band qilish tugmasining ajratilgan rangiga xalaqit beradi, yangi qatorga o‘tmaydigan panel esa oxirgi tugmani yashiradi. Berilgan namuna asosida ikkala muammoni tuzating va odatiy klaviatura ketma-ketligini saqlang.",
    ),
    starterHtml:
      '<section class="library"><h2>Library / Kutubxona</h2><div class="desk"><button class="lookup">Search / Qidirish</button><button class="reserve">Reserve / Band qilish</button><button class="cancel">Cancel / Bekor qilish</button></div><p>Regular control / Oddiy amal</p><button class="reserve">Reserve / Band qilish</button></section>',
    starterCss:
      ".desk { display: flex; flex-wrap: nowrap; gap: 12px; } .desk button { flex: 0 0 auto; padding: 10px; } .reserve { background: #eeeeee; } .reserve { background: #f2d7ce; }",
    requirements: [
      pair(
        "Keep Search, Reserve and Cancel in that document order.",
        "Hujjatda Qidirish, Band qilish va Bekor qilish tartibini saqlang.",
      ),
      pair(
        "Apply a local accent to the toolbar's Reserve button. Leave the separate Reserve button unchanged.",
        "Faqat paneldagi Band qilish tugmasini ajratib ko‘rsating. Alohida tugmani o‘z holida qoldiring.",
      ),
      pair(
        "At narrow width, keep all controls reachable with wrapping and readable spacing.",
        "Tor kenglikda tugmalarni yangi qatorga o‘tkazing va oralig‘ini o‘qishga qulay saqlang.",
      ),
    ],
    criteria: [
      pair(
        "A local rule wins only for the targeted button.",
        "Mahalliy qoida faqat maqsadli tugmada ustun.",
      ),
      pair(
        "There is no horizontal clipping at the tested widths.",
        "Sinov kengliklarida gorizontal qirqilish kuzatilmaydi.",
      ),
      pair(
        "Visual reading order, visible focus and keyboard movement are checked manually.",
        "Ko‘rinish va o‘qish tartibi, fokusning ko‘rinishi va klaviatura yurishi qo‘lda tekshiriladi.",
      ),
    ],
    steps: [
      pair(
        "Identify why the later shared rule wins, then isolate a toolbar-specific selector.",
        "Keyingi umumiy qoida nega ustunligini aniqlang, so‘ng panelga xos selektor yozing.",
      ),
      pair(
        "Change wrapping and predict the fit boundary before trying a narrow preview.",
        "Yangi qatorga o‘tishni sozlang va tor ko‘rinishni ochishdan oldin sig‘ish chegarasini taxmin qiling.",
      ),
      pair(
        "Record both observed widths, the unchanged regular control and the result of a manual keyboard pass.",
        "Tekshirilgan ikkala kenglikni, o‘zgarmagan oddiy tugmani va klaviatura sinovi natijasini yozing.",
      ),
    ],
    prompts: [
      pair(
        "Which selector wins for each Reserve button after your edit? Explain the difference.",
        "Tuzatishdan keyin har bir Band qilish tugmasida qaysi selektor ustun? Farqini izohlang.",
      ),
      pair(
        "How would you accommodate a longer Uzbek label while preserving focus order?",
        "Fokus tartibini saqlagan holda uzunroq o‘zbekcha yorliqni qanday joylashtirasiz?",
      ),
    ],
    reflection: pair(
      "Keep your HTML/CSS and predictions for peer feedback. Preview success alone provides no mastery, module completion or XP. Revisit the cascade and wrapping references if your predictions differ from observation.",
      "HTML/CSS va taxminlaringizni tengdosh fikri uchun saqlang. Ko‘rinishning o‘zi o‘zlashtirish, modul yakuni yoki XP bermaydi. Taxmin va kuzatuv farq qilsa, kaskad hamda qatorga o‘tish ma’lumotnomasiga qayting.",
    ),
  },
};
