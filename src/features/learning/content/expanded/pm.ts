import type { ExpansionModule } from "./types.ts";

// Fictional setting: a team at the fictional Nur school sets up a new reading corner. No real
// organisation, certification body, tool, statistic or success rate is described; dates, costs
// and tasks are illustrative.
export const pmModules: ExpansionModule[] = [
  {
    id: "pm-basics",
    title: ["Loyiha boshqaruvi asoslari", "Project management basics"],
    lessons: [
      {
        id: "pm-what-is",
        title: ["Loyiha nima?", "What is a project?"],
        objective: [
          "Loyihani kundalik ishdan ajrating: uning aniq boshlanishi, oxiri va yagona natijasi bor.",
          "Tell a project apart from routine work: it has a clear start, an end and a unique result.",
        ],
        explanation: [
          "Loyiha — aniq natijaga erishish uchun vaqtincha tashkil qilingan ish. Uning boshlanish va tugash sanasi bor, natijasi esa bir martalik: yangi xona, yangi sayt yoki yangi tadbir. Kundalik ish (operatsiya) esa takrorlanadi: har kuni kitob berish yoki har hafta hisobot yozish. Xayoliy Nur maktabida kutubxona har kuni ishlaydi — bu operatsiya. Lekin «bahorgacha yangi o‘qish burchagini ochish» — loyiha: tugagach, jamoa tarqaladi, burchak esa kundalik ishga o‘tadi.",
          'A project is temporary work organised to reach a specific result. It has a start and an end date, and its result is one of a kind: a new room, a new website or a new event. Routine work (operations) repeats: lending books every day or writing a report every week. At the fictional Nur school, running the library every day is operations. But "open a new reading corner by spring" is a project: once it is done, the team disbands and the corner becomes part of daily work.',
        ],
        example: {
          caption: ["Loyiha va kundalik ish", "Project and routine work"],
          rows: [
            [
              ["Loyiha", "Project"],
              [
                "Mart oyining oxirigacha o‘qish burchagini jihozlash va ochish.",
                "Furnish and open the reading corner by the end of March.",
              ],
            ],
            [
              ["Kundalik ish", "Routine work"],
              [
                "Har kuni o‘quvchilarga kitob berish va qaytgan kitoblarni joylash.",
                "Lend books to students every day and shelve the returned ones.",
              ],
            ],
            [
              ["Farqi", "Difference"],
              [
                "Loyiha tugaydi va bitta natija beradi; kundalik ish to‘xtovsiz takrorlanadi.",
                "A project ends and delivers one result; routine work repeats without an end.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingizning yaqin ishlaringizdan ikkitasini tanlang: biri loyiha, biri kundalik ish bo‘lsin. Har biri uchun boshlanishi, oxiri va natijasini yozing.",
          "Pick two pieces of your own recent work: one project and one routine task. For each, write its start, its end and its result.",
        ],
        question: {
          prompt: ["Quyidagilardan qaysi biri loyiha?", "Which of these is a project?"],
          options: [
            [
              "Har dushanba haftalik davomat hisobotini yozish.",
              "Writing the weekly attendance report every Monday.",
            ],
            [
              "Maktab sayti uchun yangi «Kutubxona» bo‘limini may oyigacha ishga tushirish.",
              'Launching a new "Library" section on the school website by May.',
            ],
            ["Har kuni ertalab o‘qish zalini ochish.", "Opening the reading room every morning."],
          ],
          explanation: [
            "Yangi bo‘limni ishga tushirishning oxirgi sanasi va bir martalik natijasi bor. Hisobot va zalni ochish esa doimiy takrorlanadigan ish.",
            "Launching the new section has a deadline and a one-time result. The report and opening the room are work that keeps repeating.",
          ],
        },
        summary: [
          "Loyiha vaqtincha va bitta natija uchun; kundalik ish takrorlanadi.",
          "A project is temporary and aims at one result; routine work repeats.",
        ],
        minutes: 9,
      },
      {
        id: "pm-constraints",
        title: ["Ko‘lam, vaqt va xarajat", "Scope, time and cost"],
        objective: [
          "Ko‘lam, muddat va byudjet bir-biriga bog‘liqligini va bittasi o‘zgarsa, qolganlari ham o‘zgarishini tushuntiring.",
          "Explain how scope, schedule and budget depend on each other, so changing one moves the others.",
        ],
        explanation: [
          "Har bir loyihada uchta asosiy cheklov bor: ko‘lam (nima qilinadi), vaqt (qachongacha) va xarajat (qancha pul va kuch). Ular bir-biriga bog‘langan. Agar direktor o‘qish burchagiga planshetlar qo‘shishni so‘rasa, ko‘lam kattalashadi: bunga ko‘proq vaqt yoki ko‘proq pul kerak bo‘ladi. Agar ochilish sanasi oldinga surilsa, ko‘lamni qisqartirish yoki qo‘shimcha odam jalb qilish kerak. Loyiha rahbari bu o‘zgarishni oldindan ko‘rsatib beradi, shunda qaror ochiq qabul qilinadi.",
          "Every project has three main constraints: scope (what will be done), time (by when) and cost (how much money and effort). They are tied together. If the principal asks to add tablets to the reading corner, the scope grows: that needs more time or more money. If the opening date moves earlier, the team must cut scope or bring in more people. The project manager shows this trade-off up front, so the decision is made in the open.",
        ],
        example: {
          caption: ["Bitta o‘zgarish va uning ta’siri", "One change and its effect"],
          rows: [
            [
              ["So‘rov", "Request"],
              [
                "Burchakka ikkita planshet va zaryadlash joyi qo‘shilsin.",
                "Add two tablets and a charging spot to the corner.",
              ],
            ],
            [
              ["Ko‘lam", "Scope"],
              [
                "Yangi ish: elektr rozetkasi, javon, planshet sozlamalari.",
                "New work: a power socket, a shelf, setting up the tablets.",
              ],
            ],
            [
              ["Vaqt yoki xarajat", "Time or cost"],
              [
                "Yoki ochilish ikki hafta keyin, yoki elektrik uchun qo‘shimcha to‘lov.",
                "Either the opening moves two weeks later, or an extra payment for an electrician.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz bilgan bir loyihada ko‘lamga yangi talab qo‘shilgan holatni eslang. U vaqtga yoki xarajatga qanday ta’sir qildi? Bir jumlada yozing.",
          "Recall a project you know where a new requirement was added to the scope. How did it affect time or cost? Write it in one sentence.",
        ],
        question: {
          prompt: [
            "Ochilish sanasi o‘zgarmaydi va byudjet ham oshmaydi. Direktor yana bitta yangi ish qo‘shmoqchi. Nima qilish to‘g‘ri?",
            "The opening date is fixed and the budget cannot grow. The principal wants one more piece of work. What is the right move?",
          ],
          options: [
            [
              "Yangi ishni qo‘shib, hech narsani o‘zgartirmaslik.",
              "Add the new work and change nothing else.",
            ],
            [
              "Jamoaga ko‘proq ishlashni aytish va hech kimga xabar bermaslik.",
              "Tell the team to work harder and inform no one.",
            ],
            [
              "Ko‘lamdan muhimligi pastroq ishni olib tashlashni taklif qilish.",
              "Propose removing a lower-priority piece of work from the scope.",
            ],
          ],
          explanation: [
            "Vaqt va xarajat qotirilgan bo‘lsa, ko‘lamni muvozanatlash kerak: yangi ish qo‘shilsa, boshqasi olib tashlanadi. Aks holda sifat yoki muddat yashirincha buziladi.",
            "When time and cost are fixed, scope must balance: if new work comes in, other work goes out. Otherwise quality or the deadline quietly breaks.",
          ],
        },
        summary: [
          "Ko‘lam, vaqt va xarajat bog‘langan; birini o‘zgartirsangiz, qolganini qayta ko‘rib chiqing.",
          "Scope, time and cost are linked; change one and review the other two.",
        ],
        minutes: 10,
      },
      {
        id: "pm-lifecycle",
        title: ["Loyihaning hayot sikli", "The project life cycle"],
        objective: [
          "Loyiha bosqichlarini — boshlash, rejalash, bajarish va nazorat, yopish — tartib bilan ayting.",
          "Name the project phases in order: initiation, planning, execution and control, closing.",
        ],
        explanation: [
          "Ko‘p loyihalar to‘rt bosqichdan o‘tadi. Boshlashda maqsad va homiy (loyihani qo‘llab-quvvatlaydigan rahbar) aniqlanadi. Rejalashda ishlar, muddatlar, byudjet va xavflar yoziladi. Bajarish va nazoratda jamoa ishlaydi, rahbar esa rejani haqiqiy holat bilan solishtiradi. Yopishda natija topshiriladi, hujjatlar saqlanadi va jamoa nimani o‘rganganini yozadi. Bosqichlar ba’zan qisman ustma-ust tushadi, lekin rejasiz bajarishga o‘tish ko‘pincha qayta ishlashga olib keladi.",
          "Many projects pass through four phases. Initiation names the goal and the sponsor (the manager who backs the project). Planning writes down the work, dates, budget and risks. During execution and control the team works while the manager compares the plan with what is really happening. Closing hands over the result, archives the documents and records what the team learned. Phases sometimes overlap a little, but jumping into execution without a plan often leads to rework.",
        ],
        example: {
          caption: ["O‘qish burchagi bosqichlari", "Reading corner phases"],
          rows: [
            [
              ["Boshlash", "Initiation"],
              [
                "Direktor maqsadni tasdiqlaydi: bahorgacha o‘qish burchagi.",
                "The principal approves the goal: a reading corner by spring.",
              ],
            ],
            [
              ["Rejalash", "Planning"],
              [
                "Mebel, kitoblar, bo‘yoq ishlari va ochilish kuni ro‘yxati tuziladi.",
                "A list is made of furniture, books, painting and the opening day.",
              ],
            ],
            [
              ["Bajarish va yopish", "Execution and closing"],
              [
                "Jamoa ishlaydi, haftalik holat tekshiriladi; ochilishdan keyin xulosa yoziladi.",
                "The team works and status is checked weekly; after the opening a review is written.",
              ],
            ],
          ],
        },
        activity: [
          "Yaqinda tugagan bir ishingizni to‘rt bosqichga ajrating. Qaysi bosqich eng qisqa bo‘ldi va bu nimaga olib keldi?",
          "Split a piece of work you recently finished into the four phases. Which phase was the shortest, and what did that lead to?",
        ],
        question: {
          prompt: [
            "Jamoa nimani yaxshi qilgani va nimani keyingi safar boshqacha qilishini qaysi bosqichda yozadi?",
            "In which phase does the team write down what went well and what to do differently next time?",
          ],
          options: [
            ["Yopish", "Closing"],
            ["Boshlash", "Initiation"],
            ["Rejalash", "Planning"],
          ],
          explanation: [
            "Saboqlar loyiha tugaganda, yopish bosqichida yoziladi, shunda keyingi loyiha ulardan foydalanadi.",
            "Lessons learned are recorded when the project ends, in closing, so the next project can use them.",
          ],
        },
        summary: [
          "Boshlash, rejalash, bajarish va nazorat, yopish — har birining o‘z vazifasi bor.",
          "Initiation, planning, execution and control, closing: each phase has its own job.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "pm-planning",
    title: ["Rejalash", "Planning"],
    lessons: [
      {
        id: "pm-goals",
        title: ["Aniq maqsad qo‘yish", "Setting a clear goal"],
        objective: [
          "Maqsadni SMART mezonlari bilan aniq, o‘lchanadigan va muddatli qilib yozing.",
          "Write a goal that is specific, measurable and time-bound using the SMART criteria.",
        ],
        explanation: [
          "Noaniq maqsad («burchakni yaxshi qilish») jamoani har xil yo‘nalishga tortadi. SMART — maqsadni tekshirish uchun beshta savol: aniqmi (Specific), o‘lchanadimi (Measurable), erishsa bo‘ladimi (Achievable), loyihaga tegishlimi (Relevant), muddati bormi (Time-bound). «Mart oyining 28-sanasigacha 12 o‘ringa mo‘ljallangan, kamida 200 ta kitobli o‘qish burchagini ochish» — har bir savolga javob beradi. Bunday maqsad loyiha tugaganini ham aniq ko‘rsatadi.",
          'A vague goal ("make the corner nice") pulls the team in different directions. SMART is five questions to test a goal: is it Specific, Measurable, Achievable, Relevant and Time-bound? "Open a reading corner with 12 seats and at least 200 books by 28 March" answers every question. A goal like this also shows clearly when the project is done.',
        ],
        example: {
          caption: ["Noaniq va aniq maqsad", "A vague goal and a clear one"],
          rows: [
            [
              ["Noaniq", "Vague"],
              [
                "O‘quvchilar uchun qulay o‘qish joyi qilish.",
                "Make a comfortable reading place for students.",
              ],
            ],
            [
              ["Aniq", "Clear"],
              [
                "28-martgacha 12 o‘rinli, kamida 200 kitobli burchakni ochish.",
                "Open a 12-seat corner with at least 200 books by 28 March.",
              ],
            ],
            [
              ["Tekshiruv", "Check"],
              [
                "Sana, o‘rinlar soni va kitoblar soni bo‘yicha bajarilganini o‘lchash mumkin.",
                "Completion can be measured by the date, the number of seats and the number of books.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingizning bitta noaniq maqsadingizni SMART beshta savoli bo‘yicha qayta yozing.",
          "Rewrite one vague goal of your own so it answers the five SMART questions.",
        ],
        question: {
          prompt: [
            "Qaysi maqsad o‘lchanadigan va muddatli?",
            "Which goal is measurable and time-bound?",
          ],
          options: [
            ["Kutubxonani zamonaviyroq qilish.", "Make the library more modern."],
            ["O‘quvchilarni ko‘proq o‘qishga undash.", "Encourage students to read more."],
            [
              "Aprel oxirigacha 50 ta yangi kitobni katalogga kiritish.",
              "Add 50 new books to the catalogue by the end of April.",
            ],
          ],
          explanation: [
            "Faqat oxirgi maqsadda son (50 ta kitob) va muddat (aprel oxiri) bor, shuning uchun bajarilganini tekshirish mumkin.",
            "Only the last goal has a number (50 books) and a deadline (end of April), so completion can be checked.",
          ],
        },
        summary: [
          "Yaxshi maqsadda son va sana bor: u qachon bajarilganini hamma bir xil tushunadi.",
          "A good goal has a number and a date, so everyone agrees on when it is met.",
        ],
        minutes: 9,
      },
      {
        id: "pm-wbs",
        title: ["Ishni bo‘laklarga ajratish", "Breaking down the work"],
        objective: [
          "Katta natijani ishlar tuzilmasi (WBS) yordamida kichik, topshirsa bo‘ladigan ishlarga ajrating.",
          "Split a large result into small, deliverable pieces of work with a work breakdown structure (WBS).",
        ],
        explanation: [
          "Ishlar tuzilmasi (WBS — work breakdown structure) — loyiha natijasini daraxt shaklida bo‘laklarga ajratish. Yuqorida butun natija turadi, pastda esa bitta odam bir necha kunda bajara oladigan aniq ishlar. Masalan, «o‘qish burchagi» → «mebel», «kitoblar», «bezak», «ochilish». «Kitoblar» esa «ro‘yxat tuzish», «sotib olish», «katalogga kiritish» ga bo‘linadi. Eng pastki ishga baho berish, mas’ul tayinlash va bajarilganini tekshirish oson bo‘ladi.",
          'A work breakdown structure (WBS) splits a project result into pieces, like a tree. The whole result sits at the top; at the bottom are concrete tasks one person can finish in a few days. For example, "reading corner" splits into "furniture", "books", "decoration" and "opening". "Books" then splits into "make a list", "buy", "add to catalogue". The lowest tasks are easy to estimate, assign to an owner and check when done.',
        ],
        example: {
          caption: ["«Kitoblar» bo‘lagi", 'The "Books" branch'],
          rows: [
            [
              ["1-daraja", "Level 1"],
              ["O‘qish burchagi", "Reading corner"],
            ],
            [
              ["2-daraja", "Level 2"],
              ["Kitoblar", "Books"],
            ],
            [
              ["3-daraja (ishlar)", "Level 3 (tasks)"],
              [
                "Ro‘yxat tuzish · Sotib olish · Katalogga kiritish · Javonga joylash",
                "Make the list · Buy · Add to the catalogue · Shelve",
              ],
            ],
          ],
        },
        activity: [
          "«Ochilish kuni» bo‘lagini uch-to‘rtta aniq ishga ajrating. Har bir ish bitta odam bir necha kunda bajara oladigan hajmda bo‘lsin.",
          'Split the "Opening day" branch into three or four concrete tasks. Each should be small enough for one person to finish in a few days.',
        ],
        question: {
          prompt: [
            "WBS ning eng pastki darajasidagi ish qanday bo‘lishi kerak?",
            "What should a task at the lowest level of a WBS look like?",
          ],
          options: [
            [
              "Butun loyihani bitta qatorda ta’riflashi kerak.",
              "It should describe the whole project in one line.",
            ],
            [
              "Aniq, baholanadigan va bitta mas’ulga beriladigan bo‘lishi kerak.",
              "Concrete, possible to estimate and owned by one person.",
            ],
            [
              "Loyiha tugagandan keyin yozilishi kerak.",
              "It should be written after the project ends.",
            ],
          ],
          explanation: [
            "Pastki darajadagi ishlar shunchalik kichik bo‘ladiki, ularga vaqt baholash, mas’ul tayinlash va bajarilganini tekshirish mumkin.",
            "Lowest-level tasks are small enough to estimate, assign to an owner and check when they are done.",
          ],
        },
        summary: [
          "WBS katta natijani boshqariladigan kichik ishlarga ajratadi.",
          "A WBS turns a big result into small tasks you can manage.",
        ],
        minutes: 11,
      },
      {
        id: "pm-estimation",
        title: ["Vaqtni baholash", "Estimating time"],
        objective: [
          "Ish vaqtini uch nuqtali baho bilan hisoblang va noaniqlikni rejaga qo‘shing.",
          "Estimate task time with a three-point estimate and build uncertainty into the plan.",
        ],
        explanation: [
          "Bitta raqamli baho («3 kun») ko‘pincha juda optimistik bo‘ladi. Uch nuqtali bahoda uchta qiymat so‘raladi: optimistik (O), eng ehtimolli (M) va pessimistik (P). Oddiy formula: (O + 4×M + P) ÷ 6. Masalan, javonlarni bo‘yash uchun O = 2, M = 3, P = 7 kun bo‘lsa, baho (2 + 12 + 7) ÷ 6 = 3,5 kun. Bu formula bashorat emas, balki xavfni hisobga olgan o‘rtacha qiymat. Bahoni ishni bajaradigan odam bilan birga qilish uni aniqroq qiladi.",
          'A single-number estimate ("3 days") is often too optimistic. A three-point estimate asks for three values: optimistic (O), most likely (M) and pessimistic (P). A simple formula is (O + 4×M + P) ÷ 6. For painting the shelves, with O = 2, M = 3 and P = 7 days, the estimate is (2 + 12 + 7) ÷ 6 = 3.5 days. The formula is not a prediction; it is an average that takes risk into account. Estimating together with the person who will do the work makes it more accurate.',
        ],
        example: {
          caption: ["Javonlarni bo‘yash", "Painting the shelves"],
          rows: [
            [
              ["Optimistik / ehtimolli / pessimistik", "Optimistic / likely / pessimistic"],
              ["2 kun / 3 kun / 7 kun", "2 days / 3 days / 7 days"],
            ],
            [
              ["Hisob", "Calculation"],
              ["(2 + 4×3 + 7) ÷ 6 = 3,5 kun", "(2 + 4×3 + 7) ÷ 6 = 3.5 days"],
            ],
            [
              ["Nega P katta", "Why P is large"],
              [
                "Bo‘yoq qurishi uchun nam havo kutish kerak bo‘lishi mumkin.",
                "Humid weather may mean waiting for the paint to dry.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz yaqinda qilgan bir ish uchun O, M va P ni yozing va formulani hisoblang. Haqiqiy vaqt qaysi qiymatga yaqin edi?",
          "For a task you did recently, write O, M and P and compute the formula. Which value was the real time closest to?",
        ],
        question: {
          prompt: [
            "O = 1, M = 2, P = 9 kun. Uch nuqtali baho qancha?",
            "O = 1, M = 2, P = 9 days. What is the three-point estimate?",
          ],
          options: [
            ["2 kun", "2 days"],
            ["3 kun", "3 days"],
            ["4 kun", "4 days"],
          ],
          explanation: [
            "(1 + 4×2 + 9) ÷ 6 = 18 ÷ 6 = 3 kun. Katta pessimistik qiymat bahoni eng ehtimolli 2 kundan yuqoriga suradi.",
            "(1 + 4×2 + 9) ÷ 6 = 18 ÷ 6 = 3 days. The large pessimistic value pulls the estimate above the most likely 2 days.",
          ],
        },
        summary: [
          "Uch nuqtali baho noaniqlikni rejaga qo‘shadi: (O + 4×M + P) ÷ 6.",
          "A three-point estimate builds uncertainty into the plan: (O + 4×M + P) ÷ 6.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "pm-scheduling",
    title: ["Jadval tuzish", "Scheduling"],
    lessons: [
      {
        id: "pm-dependencies",
        title: ["Ishlar orasidagi bog‘liqlik", "Dependencies between tasks"],
        objective: [
          "Qaysi ish boshqasidan oldin tugashi kerakligini aniqlab, ishlar ketma-ketligini tuzing.",
          "Find which tasks must finish before others start and put the work in order.",
        ],
        explanation: [
          "Ba’zi ishlarni faqat boshqa ish tugagandan keyin boshlash mumkin. Bu bog‘liqlik deyiladi. Eng ko‘p uchraydigani «tugash — boshlash»: devor bo‘yalib bo‘lgach, javon o‘rnatiladi. Bog‘liqlikni yozib qo‘yish ikki narsani ko‘rsatadi: qaysi ishlar parallel ketishi mumkin (kitob ro‘yxatini bo‘yoq bilan bir vaqtda tuzsa bo‘ladi) va qaysi kechikish boshqa ishlarni to‘xtatadi. Bog‘liqliklar odatda strelkali diagrammada chiziladi.",
          'Some tasks can start only after another task finishes. This is called a dependency. The most common kind is "finish to start": the shelves go up after the wall is painted. Writing dependencies down shows two things: which tasks can run in parallel (the book list can be drawn up while painting) and which delay will hold up other work. Dependencies are usually drawn as a diagram with arrows.',
        ],
        example: {
          caption: ["Ishlar tartibi", "Order of tasks"],
          rows: [
            [
              ["Devorni bo‘yash", "Paint the wall"],
              ["Hech narsaga bog‘liq emas", "Depends on nothing"],
            ],
            [
              ["Javon o‘rnatish", "Install shelves"],
              ["Bo‘yash tugagach boshlanadi", "Starts after painting finishes"],
            ],
            [
              ["Kitob ro‘yxati", "Book list"],
              [
                "Bo‘yash bilan parallel ketadi; javonga joylash ikkalasini kutadi",
                "Runs in parallel with painting; shelving waits for both",
              ],
            ],
          ],
        },
        activity: [
          "Ochilish kuni uchun to‘rtta ishni yozing va har biri qaysi ishni kutishini strelka bilan belgilang.",
          "Write four tasks for the opening day and mark with an arrow which task each one waits for.",
        ],
        question: {
          prompt: [
            "Javon o‘rnatish devor bo‘yalishini kutadi. Bo‘yash uch kun kechiksa, nima bo‘ladi?",
            "Installing shelves waits for the wall to be painted. If painting is three days late, what happens?",
          ],
          options: [
            [
              "Javon o‘rnatish ham kamida uch kun keyin boshlanadi.",
              "Installing shelves also starts at least three days later.",
            ],
            [
              "Javon o‘rnatishga hech qanday ta’sir qilmaydi.",
              "It has no effect on installing shelves.",
            ],
            [
              "Javonni bo‘yashdan oldin o‘rnatish kerak bo‘ladi.",
              "The shelves must be installed before painting.",
            ],
          ],
          explanation: [
            "«Tugash — boshlash» bog‘liqligida keyingi ish oldingisi tugaguncha boshlanmaydi, shuning uchun kechikish unga ham o‘tadi.",
            'With a "finish to start" dependency the next task cannot begin until the previous one ends, so the delay passes on to it.',
          ],
        },
        summary: [
          "Bog‘liqliklar ishlar tartibini va kechikish qayerga tarqalishini ko‘rsatadi.",
          "Dependencies show the order of work and where a delay will spread.",
        ],
        minutes: 10,
      },
      {
        id: "pm-critical-path",
        title: ["Kritik yo‘l", "The critical path"],
        objective: [
          "Loyihaning eng uzun ishlar zanjirini topib, qaysi ishlar kechiksa, butun loyiha kechikishini aniqlang.",
          "Find the longest chain of tasks and identify which tasks delay the whole project if they slip.",
        ],
        explanation: [
          "Kritik yo‘l — loyihaning boshidan oxirigacha bog‘langan ishlarning eng uzun zanjiri. Uning uzunligi loyihaning eng qisqa mumkin bo‘lgan muddatiga teng. Kritik yo‘ldagi ish bir kun kechiksa, ochilish ham bir kun kechikadi. Boshqa zanjirlardagi ishlarda esa zaxira vaqt bo‘ladi: ular biroz kechiksa ham, loyiha muddati o‘zgarmaydi. Shuning uchun rahbar e’tiborni avvalo kritik yo‘ldagi ishlarga qaratadi.",
          "The critical path is the longest chain of linked tasks from the start of the project to the end. Its length equals the shortest possible duration of the project. If a task on the critical path slips by one day, the opening slips by one day too. Tasks on other chains have spare time (slack): they can run a little late without moving the project end date. That is why a manager watches the critical path first.",
        ],
        example: {
          caption: ["Ikki zanjir", "Two chains"],
          rows: [
            [
              ["A zanjir", "Chain A"],
              [
                "Bo‘yash 4 kun → Javon 3 kun → Kitob joylash 2 kun = 9 kun",
                "Paint 4 days → Shelves 3 days → Shelve books 2 days = 9 days",
              ],
            ],
            [
              ["B zanjir", "Chain B"],
              [
                "Kitob ro‘yxati 2 kun → Sotib olish 4 kun = 6 kun",
                "Book list 2 days → Buy 4 days = 6 days",
              ],
            ],
            [
              ["Xulosa", "Result"],
              [
                "A — kritik yo‘l (9 kun); B ning 3 kun zaxirasi bor.",
                "A is the critical path (9 days); B has 3 days of slack.",
              ],
            ],
          ],
        },
        activity: [
          "Misoldagi B zanjiriga «Kitobga yorliq yopishtirish 4 kun» ishini qo‘shing. Endi qaysi zanjir kritik?",
          'Add the task "Label the books, 4 days" to chain B in the example. Which chain is critical now?',
        ],
        question: {
          prompt: [
            "Misolda B zanjiridagi «Sotib olish» ishi 2 kun kechikdi. Ochilish sanasi o‘zgaradimi?",
            'In the example, the "Buy" task on chain B is 2 days late. Does the opening date change?',
          ],
          options: [
            ["Ha, har qanday kechikish ochilishni suradi.", "Yes, any delay moves the opening."],
            [
              "Ha, aynan 2 kunga, chunki B kritik yo‘l.",
              "Yes, by exactly 2 days, because B is the critical path.",
            ],
            [
              "Yo‘q, B da 3 kun zaxira bor, 2 kun kechikish undan oshmaydi.",
              "No, B has 3 days of slack and a 2-day delay does not exceed it.",
            ],
          ],
          explanation: [
            "B zanjiri 6 kun, kritik yo‘l 9 kun. 2 kun kechikish B ni 8 kunga cho‘zadi, bu hali 9 kundan qisqa, shuning uchun ochilish o‘zgarmaydi.",
            "Chain B takes 6 days and the critical path 9. A 2-day delay stretches B to 8 days, still shorter than 9, so the opening stays put.",
          ],
        },
        summary: [
          "Kritik yo‘ldagi kechikish butun loyihani kechiktiradi; boshqa zanjirlarda zaxira bor.",
          "A delay on the critical path delays the project; other chains have slack.",
        ],
        minutes: 12,
      },
      {
        id: "pm-milestones",
        title: ["Muhim nuqtalar va Gantt jadvali", "Milestones and the Gantt chart"],
        objective: [
          "Gantt jadvalini o‘qing va muhim nuqtalar (milestone) yordamida loyiha holatini tekshiring.",
          "Read a Gantt chart and use milestones to check where the project stands.",
        ],
        explanation: [
          "Gantt jadvali — ishlarni vaqt o‘qi bo‘ylab chiziqlar bilan ko‘rsatadigan jadval: har bir qator ish, chiziq uzunligi esa uning davomiyligi. Muhim nuqta (milestone) — davomiyligi yo‘q, lekin muhim voqea: «mebel yetkazildi» yoki «ochilish». Muhim nuqtalar holatni tez tekshirish uchun qulay: agar 15-martdagi «javonlar o‘rnatildi» nuqtasi o‘tib ketgan bo‘lsa-yu, ish tugamagan bo‘lsa, rahbar darhol choralar ko‘radi.",
          'A Gantt chart shows tasks as bars along a time axis: each row is a task and the bar length is its duration. A milestone has no duration but marks an important event: "furniture delivered" or "opening". Milestones make status checks quick: if the 15 March milestone "shelves installed" has passed and the work is not done, the manager acts at once.',
        ],
        example: {
          caption: ["Gantt qatorlari", "Gantt rows"],
          rows: [
            [
              ["1–4-mart", "1–4 March"],
              ["Devorni bo‘yash (chiziq)", "Paint the wall (bar)"],
            ],
            [
              ["5–7-mart", "5–7 March"],
              ["Javon o‘rnatish (chiziq)", "Install shelves (bar)"],
            ],
            [
              ["7-mart", "7 March"],
              ["◆ Javonlar tayyor (muhim nuqta)", "◆ Shelves ready (milestone)"],
            ],
          ],
        },
        activity: [
          "O‘qish burchagi uchun uchta muhim nuqta va ularning sanasini yozing. Har biri qaysi ish tugaganini bildiradi?",
          "Write three milestones with dates for the reading corner. Which finished work does each one mark?",
        ],
        question: {
          prompt: [
            "Muhim nuqta (milestone) oddiy ishdan nimasi bilan farq qiladi?",
            "How is a milestone different from a normal task?",
          ],
          options: [
            [
              "Uning davomiyligi yo‘q; u muhim voqea yoki natijani belgilaydi.",
              "It has no duration; it marks an important event or result.",
            ],
            [
              "U har doim loyihaning eng uzun ishi bo‘ladi.",
              "It is always the longest task in the project.",
            ],
            [
              "U faqat loyiha tugagandan keyin qo‘shiladi.",
              "It is added only after the project ends.",
            ],
          ],
          explanation: [
            "Muhim nuqta vaqtni egallamaydi: u bir lahzani — masalan, javonlar tayyor bo‘lgan kunni — belgilaydi va holatni tekshirishga yordam beradi.",
            "A milestone takes no time: it marks a moment, such as the day the shelves are ready, and helps check status.",
          ],
        },
        summary: [
          "Gantt jadvali ishlarni vaqtda ko‘rsatadi; muhim nuqtalar holatni tez tekshirishga yordam beradi.",
          "A Gantt chart shows work over time; milestones make status checks quick.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "pm-people",
    title: ["Odamlar va xavflar", "People and risks"],
    lessons: [
      {
        id: "pm-stakeholders",
        title: ["Manfaatdor tomonlar va rollar", "Stakeholders and roles"],
        objective: [
          "Loyihaga ta’sir qiladigan odamlarni aniqlang va RACI jadvali bilan har bir ishda kim nima qilishini yozing.",
          "Identify the people who affect the project and use a RACI chart to show who does what on each task.",
        ],
        explanation: [
          "Manfaatdor tomonlar — loyihaga ta’sir qiladigan yoki uning natijasidan ta’sirlanadigan odamlar: direktor, kutubxonachi, o‘qituvchilar, o‘quvchilar, ota-onalar. Ularni oldindan ro‘yxatga olish kutilmagan e’tirozlarning oldini oladi. RACI jadvali har bir ish uchun to‘rt rolni ko‘rsatadi: R (Responsible) — ishni bajaradi; A (Accountable) — natija uchun javob beradi, odatda bitta odam; C (Consulted) — maslahat beradi; I (Informed) — xabardor qilinadi.",
          "Stakeholders are the people who affect the project or are affected by its result: the principal, the librarian, teachers, students and parents. Listing them early prevents surprise objections. A RACI chart shows four roles for each task: R (Responsible) does the work; A (Accountable) answers for the result, usually one person; C (Consulted) gives advice; I (Informed) is kept up to date.",
        ],
        example: {
          caption: ["«Kitob tanlash» ishi uchun RACI", 'RACI for the "Choose books" task'],
          rows: [
            [
              ["R — bajaradi", "R — does it"],
              ["Kutubxonachi", "Librarian"],
            ],
            [
              ["A — javob beradi", "A — accountable"],
              ["Loyiha rahbari", "Project manager"],
            ],
            [
              ["C va I", "C and I"],
              [
                "Adabiyot o‘qituvchisi maslahat beradi; direktor xabardor qilinadi.",
                "The literature teacher is consulted; the principal is informed.",
              ],
            ],
          ],
        },
        activity: [
          "«Ochilish tadbiri» ishi uchun RACI ni to‘ldiring: kim bajaradi, kim javob beradi, kimdan maslahat so‘raladi, kim xabardor qilinadi?",
          'Fill in RACI for the "Opening event" task: who does it, who is accountable, who is consulted and who is informed?',
        ],
        question: {
          prompt: [
            "RACI da bitta ish uchun nechta «A» (javob beruvchi) bo‘lishi tavsiya qilinadi?",
            'In RACI, how many "A" (accountable) people are recommended for one task?',
          ],
          options: [
            ["Jamoadagi hamma", "Everyone on the team"],
            ["Bitta", "One"],
            ["Kamida uchta", "At least three"],
          ],
          explanation: [
            "Natija uchun bitta odam javob bersa, qaror kim qabul qilishi aniq bo‘ladi. Bir nechta «A» bo‘lsa, javobgarlik tarqalib ketadi.",
            "With one accountable person it is clear who makes the call. With several, responsibility gets diluted.",
          ],
        },
        summary: [
          "Manfaatdor tomonlarni erta aniqlang; RACI har bir ishda rollarni aniq qiladi.",
          "Identify stakeholders early; RACI makes the roles on each task clear.",
        ],
        minutes: 10,
      },
      {
        id: "pm-communication",
        title: ["Holat hisoboti", "The status report"],
        objective: [
          "Qisqa holat hisobotini yozing: nima bajarildi, keyingi qadam, muammolar va kerakli qaror.",
          "Write a short status report: what was done, what comes next, problems and decisions needed.",
        ],
        explanation: [
          "Holat hisoboti manfaatdor tomonlarga loyiha qayerda ekanini ko‘rsatadi. Yaxshi hisobot qisqa va doim bir xil tuzilishda bo‘ladi: bajarilgan ishlar, keyingi davrdagi ishlar, muammo va xavflar, rahbardan kerak bo‘lgan qarorlar. Ko‘pincha umumiy holat rang bilan belgilanadi: yashil — reja bo‘yicha, sariq — xavf bor, qizil — yordamsiz muddatga ulgurmaydi. Yomon xabarni yashirish emas, balki erta aytish va yechim taklif qilish ishonchni saqlaydi.",
          "A status report shows stakeholders where the project stands. A good report is short and always has the same structure: work done, work planned for the next period, problems and risks, and decisions needed from managers. The overall status is often shown as a colour: green means on plan, amber means at risk, red means it will miss the date without help. Raising bad news early, with a proposed fix, keeps trust; hiding it does not.",
        ],
        example: {
          caption: ["Haftalik hisobot (sariq)", "Weekly report (amber)"],
          rows: [
            [
              ["Bajarildi", "Done"],
              ["Devor bo‘yaldi, kitob ro‘yxati tasdiqlandi.", "Wall painted, book list approved."],
            ],
            [
              ["Muammo", "Problem"],
              [
                "Javon yetkazib beruvchisi 5 kun kechikishini aytdi.",
                "The shelf supplier says delivery will be 5 days late.",
              ],
            ],
            [
              ["Kerakli qaror", "Decision needed"],
              [
                "Boshqa yetkazib beruvchidan qimmatroq javon olishga ruxsat.",
                "Approval to buy pricier shelves from another supplier.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz hozir qilayotgan bir ish bo‘yicha to‘rt qatorli holat hisobotini yozing va umumiy rangni tanlang.",
          "Write a four-line status report on something you are working on now and choose its overall colour.",
        ],
        question: {
          prompt: [
            "Javon kechikishini bilgan loyiha rahbari nima qilishi kerak?",
            "The project manager learns the shelves will be late. What should they do?",
          ],
          options: [
            ["Ochilish kunigacha hech kimga aytmaslik.", "Tell no one until the opening day."],
            [
              "Hisobotda holatni yashil qoldirish, chunki hali vaqt bor.",
              "Keep the status green in the report, since there is still time.",
            ],
            [
              "Hisobotda xavfni aytib, yechim va kerakli qarorni taklif qilish.",
              "Report the risk and propose a fix and the decision needed.",
            ],
          ],
          explanation: [
            "Muammoni erta aytish rahbarga vaqtida qaror qabul qilish imkonini beradi. Yashirilgan muammo keyin kattaroq bo‘lib chiqadi.",
            "Raising the problem early gives managers time to decide. A hidden problem only comes back bigger.",
          ],
        },
        summary: [
          "Hisobot qisqa va bir xil tuzilishda bo‘lsin; yomon xabarni erta va yechim bilan ayting.",
          "Keep reports short and consistent; share bad news early, with a fix.",
        ],
        minutes: 9,
      },
      {
        id: "pm-risks",
        title: ["Xavflarni boshqarish", "Managing risks"],
        objective: [
          "Xavflar reyestrini tuzing: xavfni ehtimollik va ta’sir bo‘yicha baholang va javob rejasini yozing.",
          "Build a risk register: rate each risk by likelihood and impact and write a response plan.",
        ],
        explanation: [
          "Xavf — hali sodir bo‘lmagan, lekin sodir bo‘lsa loyihaga ta’sir qiladigan noaniq voqea. Xavflar reyestri — jadval: xavf, ehtimollik (past/o‘rta/yuqori), ta’sir (past/o‘rta/yuqori), mas’ul va javob. Javobning to‘rt turi bor: oldini olish (xavf sababini yo‘qotish), kamaytirish (ehtimollik yoki ta’sirni pasaytirish), o‘tkazish (masalan, kafolat yoki shartnoma orqali) va qabul qilish (kichik xavfni kuzatib borish). Reyestr loyiha davomida yangilanadi.",
          "A risk is an uncertain event that has not happened yet but would affect the project if it did. A risk register is a table: the risk, its likelihood (low/medium/high), its impact (low/medium/high), an owner and a response. There are four kinds of response: avoid (remove the cause), reduce (lower the likelihood or impact), transfer (for example through a warranty or contract) and accept (watch a small risk). The register is updated throughout the project.",
        ],
        example: {
          caption: ["Xavflar reyestridan bir qator", "One row of a risk register"],
          rows: [
            [
              ["Xavf", "Risk"],
              [
                "Javonlar ochilishdan oldin yetkazilmasligi mumkin.",
                "The shelves may not arrive before the opening.",
              ],
            ],
            [
              ["Ehtimollik / ta’sir", "Likelihood / impact"],
              ["O‘rta / yuqori", "Medium / high"],
            ],
            [
              ["Javob (kamaytirish)", "Response (reduce)"],
              [
                "Buyurtmani ikki hafta oldin berish va zaxira yetkazib beruvchini aniqlab qo‘yish.",
                "Order two weeks earlier and line up a backup supplier.",
              ],
            ],
          ],
        },
        activity: [
          "O‘qish burchagi uchun yana ikkita xavf yozing. Har biriga ehtimollik, ta’sir va javob turini belgilang.",
          "Write two more risks for the reading corner. Give each a likelihood, an impact and a response type.",
        ],
        question: {
          prompt: [
            "Javon uchun ikkinchi yetkazib beruvchini oldindan topib qo‘yish qaysi javob turi?",
            "Lining up a second shelf supplier in advance is which kind of response?",
          ],
          options: [
            ["Qabul qilish", "Accept"],
            ["Kamaytirish", "Reduce"],
            ["Xavfni e’tiborsiz qoldirish", "Ignore the risk"],
          ],
          explanation: [
            "Zaxira yetkazib beruvchi xavfni yo‘qotmaydi, lekin kechikish ta’sirini kamaytiradi — bu kamaytirish.",
            "A backup supplier does not remove the risk, but it lowers the impact of a delay: that is reducing it.",
          ],
        },
        summary: [
          "Xavflarni oldindan yozing, baholang va har biriga javob va mas’ul tayinlang.",
          "Write risks down early, rate them and give each a response and an owner.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "pm-agile-project",
    title: ["Moslashuvchan usullar va yakuniy loyiha", "Agile methods and final project"],
    lessons: [
      {
        id: "pm-agile",
        title: ["Agile, Scrum va Kanban", "Agile, Scrum and Kanban"],
        objective: [
          "Bosqichma-bosqich (sharshara) va moslashuvchan (Agile) yondashuvni solishtiring va qachon qaysi biri mos kelishini ayting.",
          "Compare the step-by-step (waterfall) and flexible (Agile) approaches and say when each fits.",
        ],
        explanation: [
          "Sharshara yondashuvida loyiha avval to‘liq rejalanadi, keyin bosqichma-bosqich bajariladi. Talablar barqaror bo‘lsa — masalan, ta’mirlashda — bu qulay. Agile yondashuvida ish qisqa davrlarda bajariladi va har davr oxirida natija ko‘rsatilib, reja yangilanadi. Scrum odatda 1–4 haftalik sprintlardan iborat: sprint rejasi, kunlik qisqa uchrashuv, natija namoyishi va retrospektiva. Kanban esa ishlarni «Bajarilishi kerak — Jarayonda — Tayyor» ustunlarida ko‘rsatadi va bir vaqtda jarayondagi ishlar sonini cheklaydi.",
          'In the waterfall approach a project is fully planned first and then done phase by phase. That suits stable requirements, such as a renovation. In an Agile approach the work happens in short cycles; at the end of each cycle the result is shown and the plan is updated. Scrum usually runs in sprints of one to four weeks: sprint planning, a short daily meeting, a review of the result and a retrospective. Kanban shows work in "To do, In progress, Done" columns and limits how many tasks can be in progress at once.',
        ],
        example: {
          caption: ["Ikki ish, ikki yondashuv", "Two jobs, two approaches"],
          rows: [
            [
              ["Sharshara", "Waterfall"],
              [
                "Burchakni ta’mirlash: o‘lcham va mebel oldindan ma’lum.",
                "Renovating the corner: sizes and furniture are known in advance.",
              ],
            ],
            [
              ["Agile (Scrum)", "Agile (Scrum)"],
              [
                "Kutubxona sayti: har ikki haftada o‘quvchilar fikriga qarab yangi bo‘lim.",
                "The library website: a new section every two weeks based on student feedback.",
              ],
            ],
            [
              ["Kanban", "Kanban"],
              [
                "Kitob ta’mirlash so‘rovlari: ustunlarda, bir vaqtda ko‘pi bilan 3 ta.",
                "Book repair requests: on columns, at most 3 in progress at once.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz bilgan bitta ish uchun sharshara yoki Agile ni tanlang va sababini ikki jumlada yozing.",
          "For one piece of work you know, choose waterfall or Agile and explain why in two sentences.",
        ],
        question: {
          prompt: [
            "Talablar tez-tez o‘zgaradigan va foydalanuvchi fikri muhim bo‘lgan ish uchun qaysi yondashuv mosroq?",
            "Which approach fits better when requirements change often and user feedback matters?",
          ],
          options: [
            [
              "Agile, chunki qisqa davrlarda natija ko‘rsatib, rejani yangilash mumkin.",
              "Agile, because the team shows results in short cycles and updates the plan.",
            ],
            [
              "Sharshara, chunki hamma narsa boshida bir marta rejalanadi.",
              "Waterfall, because everything is planned once at the start.",
            ],
            ["Hech qanday reja kerak emas.", "No plan is needed at all."],
          ],
          explanation: [
            "Agile o‘zgarishga moslashish uchun yaratilgan: har davrda fikr olinadi va reja yangilanadi. Sharshara barqaror talablarga mos.",
            "Agile is built to adapt to change: feedback comes in every cycle and the plan is updated. Waterfall suits stable requirements.",
          ],
        },
        summary: [
          "Barqaror talablarga sharshara, o‘zgaruvchan talablarga Agile mos; Scrum va Kanban — Agile usullari.",
          "Waterfall suits stable requirements and Agile suits changing ones; Scrum and Kanban are Agile methods.",
        ],
        minutes: 12,
      },
      {
        id: "pm-change",
        title: ["O‘zgarishlarni boshqarish", "Managing changes"],
        objective: [
          "O‘zgarish so‘rovini ko‘lam, vaqt va xarajatga ta’siri bo‘yicha baholab, qaror uchun taqdim eting.",
          "Assess a change request by its effect on scope, time and cost and bring it for a decision.",
        ],
        explanation: [
          "Loyiha davomida yangi istaklar paydo bo‘ladi. Ularni og‘zaki qabul qilish «ko‘lamning yashirin o‘sishi»ga olib keladi: ishlar ko‘payadi, muddat va byudjet esa o‘zgarmaydi. O‘zgarishlarni boshqarish oddiy tartib: so‘rov yoziladi, uning ko‘lam, vaqt, xarajat va xavflarga ta’siri baholanadi, mas’ul rahbar qaror qiladi, qaror va yangilangan reja hammaga yetkaziladi. Bu tartib o‘zgarishni taqiqlamaydi — u o‘zgarish narxini ochiq ko‘rsatadi.",
          'New wishes appear during a project. Accepting them by word of mouth leads to "scope creep": the work grows while the deadline and budget stay the same. Change control is a simple routine: the request is written down, its effect on scope, time, cost and risk is assessed, the accountable manager decides, and the decision and the updated plan are shared with everyone. The routine does not forbid change; it makes the price of change visible.',
        ],
        example: {
          caption: ["O‘zgarish so‘rovi", "A change request"],
          rows: [
            [
              ["So‘rov", "Request"],
              [
                "Ota-onalar burchakda kichik ko‘rgazma devori bo‘lishini so‘radi.",
                "Parents asked for a small display wall in the corner.",
              ],
            ],
            [
              ["Ta’sir", "Effect"],
              [
                "+2 kun ish, +1 ta panel xarajati, ochilish sanasi xavf ostida.",
                "+2 days of work, +1 panel in cost, opening date at risk.",
              ],
            ],
            [
              ["Qaror", "Decision"],
              [
                "Direktor ochilishdan keyingi ikkinchi bosqichga o‘tkazdi.",
                "The principal moved it to a second phase after the opening.",
              ],
            ],
          ],
        },
        activity: [
          "Misoldagi so‘rov uchun boshqa qaror variantini yozing va uning muddat va byudjetga ta’sirini ko‘rsating.",
          "Write a different decision for the request in the example and show its effect on the date and the budget.",
        ],
        question: {
          prompt: ["«Ko‘lamning yashirin o‘sishi» (scope creep) nima?", 'What is "scope creep"?'],
          options: [
            [
              "Loyiha muddatini rasmiy ravishda uzaytirish.",
              "Officially extending the project deadline.",
            ],
            [
              "Muddat va byudjet o‘zgarmay, rasmiylashtirilmagan yangi ishlarning qo‘shilib borishi.",
              "Unrecorded new work being added while the deadline and budget stay the same.",
            ],
            ["Loyihani rejalashdan oldin boshlash.", "Starting the project before planning."],
          ],
          explanation: [
            "Scope creep — og‘zaki qabul qilingan kichik o‘zgarishlarning yig‘ilishi. Muddat va byudjet moslashtirilmagani uchun loyiha kechikadi yoki sifat tushadi.",
            "Scope creep is small changes accepted by word of mouth piling up. Because the deadline and budget are not adjusted, the project slips or quality drops.",
          ],
        },
        summary: [
          "O‘zgarishni yozing, ta’sirini baholang, mas’ul qaror qilsin va rejani yangilang.",
          "Write the change down, assess its effect, let the accountable person decide and update the plan.",
        ],
        minutes: 10,
      },
      {
        id: "pm-project",
        title: ["Yakuniy loyiha: bir sahifalik reja", "Final project: a one-page plan"],
        objective: [
          "O‘rganganlaringizni birlashtirib, kichik loyiha uchun bir sahifalik reja tuzing.",
          "Combine what you learned into a one-page plan for a small project.",
        ],
        explanation: [
          "Bir sahifalik loyiha rejasi kichik loyihalar uchun yetarli va hamma o‘qiy oladi. Unda: SMART maqsad, asosiy natijalar (WBS ning yuqori darajasi), muhim nuqtalar va sanalar, RACI dan asosiy rollar, eng muhim uch xavf va ularga javob, hamda o‘zgarishlar qanday tasdiqlanishi yoziladi. Rejani homiy bilan birga ko‘rib chiqing: u maqsad va cheklovlarni tasdiqlasa, ishni boshlash mumkin. Loyiha oxirida xuddi shu sahifa natija bilan solishtiriladi.",
          "A one-page project plan is enough for small projects and everyone can read it. It holds the SMART goal, the main deliverables (the top level of the WBS), milestones with dates, the key roles from RACI, the three biggest risks with their responses, and how changes get approved. Review the plan with the sponsor: once they confirm the goal and the constraints, work can start. At the end of the project, the same page is compared with the result.",
        ],
        example: {
          caption: ["O‘qish burchagi — bir sahifa", "Reading corner — one page"],
          rows: [
            [
              ["Maqsad va muhim nuqtalar", "Goal and milestones"],
              [
                "28-martgacha 12 o‘rin, 200+ kitob · 7-mart javonlar · 21-mart kitoblar · 28-mart ochilish",
                "12 seats and 200+ books by 28 March · 7 March shelves · 21 March books · 28 March opening",
              ],
            ],
            [
              ["Rollar va xavflar", "Roles and risks"],
              [
                "A: loyiha rahbari · R: kutubxonachi · Xavf: javon kechikishi → zaxira yetkazib beruvchi",
                "A: project manager · R: librarian · Risk: late shelves → backup supplier",
              ],
            ],
            [
              ["O‘zgarishlar", "Changes"],
              [
                "Har bir yangi so‘rov yoziladi va direktor tasdiqlaydi.",
                "Every new request is written down and approved by the principal.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz uchun kichik loyiha tanlang (masalan, sinf tadbiri yoki shaxsiy sayt) va uning bir sahifalik rejasini oltita bo‘lim bo‘yicha yozing. Uni bir hamkasbingizga ko‘rsatib, fikr so‘rang.",
          "Pick a small project of your own (for example a class event or a personal website) and write its one-page plan with the six sections. Show it to a colleague and ask for feedback.",
        ],
        question: {
          prompt: [
            "Bir sahifalik rejani ishni boshlashdan oldin kim bilan ko‘rib chiqish kerak?",
            "Who should review the one-page plan before work starts?",
          ],
          options: [
            [
              "Hech kim bilan, reja faqat loyiha rahbari uchun.",
              "No one; the plan is only for the project manager.",
            ],
            [
              "Faqat loyiha tugagandan keyin jamoa bilan.",
              "Only with the team, after the project ends.",
            ],
            [
              "Homiy bilan: u maqsad va cheklovlarni tasdiqlaydi.",
              "With the sponsor, who confirms the goal and the constraints.",
            ],
          ],
          explanation: [
            "Homiy loyihani qo‘llab-quvvatlaydi va resurs beradi. U maqsad, muddat va byudjetni tasdiqlasa, jamoa kelishilgan reja bilan ishlaydi.",
            "The sponsor backs the project and provides resources. Once they confirm the goal, date and budget, the team works to an agreed plan.",
          ],
        },
        summary: [
          "Bir sahifalik reja maqsad, natijalar, sanalar, rollar, xavflar va o‘zgarish tartibini birlashtiradi.",
          "A one-page plan brings together goal, deliverables, dates, roles, risks and change control.",
        ],
        minutes: 14,
      },
    ],
  },
];
