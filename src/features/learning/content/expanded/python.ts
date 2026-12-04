import type { ExpansionModule } from "./types.ts";

export const pythonModules: ExpansionModule[] = [
  {
    id: "py-start",
    title: ["Python bilan boshlash", "Getting started"],
    lessons: [
      {
        id: "py-basics",
        title: ["Python qanday ishlaydi?", "What Python does"],
        objective: [
          "Oddiy Python skriptida ko‘rsatmalar tartibini kuzating.",
          "Trace the order of instructions in a simple Python script.",
        ],
        explanation: [
          "Python kundalik ishlarni avtomatlashtirish uchun ishlatiladi. Skript muayyan vazifa uchun yozilgan ko‘rsatmalar ketma-ketligidir. Bu misolda buyurtmalar avval sanaladi, so‘ng hisobot chiqariladi.",
          "Python can automate everyday work. A script is a sequence of instructions for a task. In this example, the script counts orders before printing a report.",
        ],
        example: {
          caption: ["Ombordagi buyurtmalar hisoboti", "A short order report"],
          source:
            'morning_orders = 4\nevening_orders = 5\ntotal = morning_orders + evening_orders\nprint("Total orders:", total)',
        },
        activity: [
          "Ertalab 3, kechqurun 9 buyurtma bo‘lsa, o‘zgaradigan satrlarni belgilang va chiqishni yozing.",
          "Mark which lines would change for three morning orders and nine evening orders. Write the expected output.",
        ],
        question: {
          prompt: [
            "Python ushbu skriptda total qiymatini belgilashdan avval print ni bajaradimi?",
            "Does Python run print before assigning total in this script?",
          ],
          options: [
            ["Yo‘q, tenglamadan keyin bajaradi", "No, the calculation comes first"],
            ["Ha, print har doim birinchi bajariladi", "Yes, print always runs first"],
            ["Python barcha satrlarni bir vaqtda bajaradi", "Python runs all lines at once"],
          ],
          explanation: [
            "Satrlar yuqoridan pastga bajariladi. O‘zgaruvchidan foydalanishdan oldin uning qiymati belgilanishi kerak.",
            "The statements run from top to bottom. A name needs a value before a later statement uses it.",
          ],
        },
        summary: [
          "Kichik skriptni qadamlar bo‘yicha kuzatish vazifa qanday yechilishini ko‘rsatadi.",
          "Tracing a short script reveals the steps it takes to solve a task.",
        ],
        minutes: 8,
      },
      {
        id: "py-print",
        title: ["Print va asosiy yozuv qoidalari", "Print and basic syntax"],
        objective: [
          "Matn va o‘zgaruvchi qiymatini to‘g‘ri sintaksis bilan chiqaring.",
          "Print text and a variable value with valid syntax.",
        ],
        explanation: [
          "print funksiyasi qiymatlarni ekranga chiqaradi. Uning argumentlari qavs ichida vergul bilan ajratiladi. Tirnoq ichidagi nom matn bo‘ladi, tirnoqsiz nom esa o‘zgaruvchi sifatida qidiriladi.",
          "The print function displays values. Separate its arguments with commas inside parentheses. A name in quotes is literal text. An unquoted name is looked up as a variable.",
        ],
        example: {
          caption: ["Kitob nomi va sonini chiqarish", "Print the label and book count"],
          source: 'book_count = 3\nprint("Books:", book_count)',
        },
        activity: [
          'book_count ni 7 ga o‘zgartiring. print("book_count", book_count) va print("Books:", book_count) chiqishlarini solishtiring.',
          'Set book_count to 7. Compare the output of print("book_count", book_count) with print("Books:", book_count).',
        ],
        question: {
          prompt: [
            'print("book_count") qo‘llansa, nima chiqadi?',
            'What appears when print("book_count") runs?',
          ],
          options: [
            ["3", "3"],
            ["book_count", "book_count"],
            ["Kitoblar soni o‘zgaradi", "The book count changes"],
          ],
          explanation: [
            "Tirnoqlar matnning chegarasini bildiradi. O‘zgaruvchining qiymatini ko‘rsatish uchun uning nomini tirnoqsiz bering.",
            "Quotes delimit a string. Pass the name without quotes to display the value it refers to.",
          ],
        },
        summary: [
          "Qavs, vergul va tirnoq print ichida turli vazifalarni bajaradi.",
          "Parentheses, commas, and quotes do different jobs in a print call.",
        ],
        minutes: 9,
      },
      {
        id: "py-variables",
        title: ["O‘zgaruvchilar va qayta tayinlash", "Variables and reassignment"],
        objective: [
          "Qiymat o‘zgarganda har bir satrdan keyingi holatni yozing.",
          "Track the value after each line when an assignment changes it.",
        ],
        explanation: [
          "= belgisi o‘ngdagi ifodani hisoblab, natijaga chapdagi nomni bog‘laydi. Eski qiymat o‘ng tomonda ishlatilishi mumkin. Bunda Python avval hisoblaydi, keyin nomning qiymatini yangilaydi.",
          "An assignment evaluates the right-hand expression, then binds its result to the name on the left. The right side can use the old value. Python computes first and updates the name afterward.",
        ],
        example: {
          caption: ["Kutubxona navbatini yangilash", "Update a library waiting list"],
          source: "queue = 6\nqueue = queue + 2\nqueue = queue - 4\nprint(queue)  # 4",
        },
        activity: [
          "Navbat 6 dan boshlanadi. 2 kishi qo‘shilib 4 kishi chiqsa, har qadamdan keyingi queue qiymatini yozing.",
          "A queue starts at six. Two people join and four leave. Write the queue value after each step.",
        ],
        question: {
          prompt: [
            "Misolda dastlab queue 6 bo‘lsa, queue = queue + 2 bajarilgach qiymat nechaga teng?",
            "If queue starts at 6, what is its value immediately after queue = queue + 2?",
          ],
          options: [
            ["2", "2"],
            ["6", "6"],
            ["8", "8"],
          ],
          explanation: [
            "O‘ng tomonda eski son ishlatiladi. Yangi yig‘indi keyin o‘sha nomga yoziladi.",
            "The right side uses the existing count. Its sum is then assigned to the same name.",
          ],
        },
        summary: [
          "Qayta tayinlashni kuzatish uchun eski va yangi qiymatni alohida yozing.",
          "Write the old and new values separately when tracing reassignment.",
        ],
        minutes: 10,
      },
      {
        id: "py-types",
        title: ["Asosiy qiymat turlari", "Basic data types"],
        objective: [
          "Matn, butun son, kasr son va mantiqiy qiymatni ajrating.",
          "Distinguish text, whole numbers, fractional values, and Booleans.",
        ],
        explanation: [
          'Python turini qiymatga qarab belgilaydi. 4 int, 4.0 float, "4" str va True bool qiymatidir. Xona kodi raqamga o‘xshasa ham, boshidagi nolni saqlash uchun uni matn sifatida yozish mumkin.',
          'Python values have types. The values 4, 4.0, "4", and True are int, float, str, and bool respectively. A room code can look numeric yet need a string to preserve a leading zero.',
        ],
        example: {
          caption: ["Xona kodi va sig‘imini ajratish", "Separate room code from capacity"],
          source:
            'room_code = "04"\ncapacity = 5\narea = 12.5\nopen_today = False\nprint(room_code, capacity, area, open_today)',
        },
        activity: [
          '"04" kodi, 5 kishilik sig‘im va yopiq holatni ifodalang. Har bir qiymat turini toping.',
          'Represent code "04", a capacity of five, and a closed room. Identify each value’s type.',
        ],
        question: {
          prompt: [
            "Boshidagi nolni saqlash uchun xona kodini qanday yozgan ma’qul?",
            "How should you store a room code to keep its leading zero?",
          ],
          options: [
            ["4", "4"],
            ['"04"', '"04"'],
            ["4.0", "4.0"],
          ],
          explanation: [
            "Kod hisoblanadigan miqdor emas. Matn turi uning belgilarini, jumladan boshidagi nolni, saqlab qoladi.",
            "A code is an identifier. Text preserves its characters, including a leading zero.",
          ],
        },
        summary: [
          "Son ko‘rinishidagi identifikatorga ham matn turi mos kelishi mumkin.",
          "An identifier made of digits can belong in a string.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "py-data",
    title: ["Ma’lumotlar bilan ishlash", "Working with data"],
    lessons: [
      {
        id: "py-input",
        title: ["Input orqali ma’lumot o‘qish", "Receiving user input"],
        objective: [
          "Kiritilgan qiymatni oling va matn ekanini tekshiring.",
          "Read an input value and identify the type it starts with.",
        ],
        explanation: [
          'input so‘rov matnini ko‘rsatadi va kiritilgan satrni qaytaradi. Foydalanuvchi 8 raqamini yozsa ham natija "8" matni bo‘ladi. Son bilan hisoblash uchun keyin turini o‘zgartirish kerak.',
          'input shows a prompt and returns the line the user types as text. Entering 8 still returns the string "8". Convert it before doing arithmetic.',
        ],
        example: {
          caption: ["O‘quvchi ismini o‘qish", "Read a learner’s name"],
          source:
            'name = input("Learner name: ")\nprint("Welcome,", name)\nprint(type(name).__name__)',
        },
        activity: [
          "Ikki kiritishni tasavvur qiling: Lola va 123. Har bir natijaning qiymati va turini yozing, keyin aniqroq so‘rov matnini sinab ko‘ring.",
          "Trace two inputs, Lola and 123. Write the resulting values and types, then try a clearer prompt.",
        ],
        question: {
          prompt: [
            "Foydalanuvchi 123 kiritsa input qanday turdagi qiymat qaytaradi?",
            "What type does input return when someone enters 123?",
          ],
          options: [
            ["int", "int"],
            ["bool", "bool"],
            ["str", "str"],
          ],
          explanation: [
            "input bosilgan belgilarni satr sifatida oladi. Raqamlardan iborat satr ham matn bo‘lib qoladi.",
            "input reads the characters as a string. A line of digits is still text.",
          ],
        },
        summary: [
          "Kirishni o‘qish va uni son sifatida talqin qilish alohida qadamlardir.",
          "Reading an entry and interpreting it as a number are separate steps.",
        ],
        minutes: 11,
      },
      {
        id: "py-convert",
        title: ["Matnni songa aylantirish", "Type conversion"],
        objective: [
          "Matndan butun son oling va mos kelmagan matnda nima sodir bo‘lishini tushuntiring.",
          "Convert an integer string and explain what happens when the text is unsuitable.",
        ],
        explanation: [
          'int("12") son hosil qiladi. int("twelve") ValueError beradi, chunki matn raqam shaklida emas. Quyidagi misolda try aylantirishga urinadi, except ValueError esa shu xatoni foydali xabar bilan ko‘rsatadi.',
          'int("12") produces a number. int("twelve") raises ValueError because the text is not in integer form. Here try attempts the conversion, and except ValueError turns that specific error into a helpful message.',
        ],
        example: {
          caption: ["Ishtirokchilarni butun son sifatida olish", "Read a whole attendance count"],
          source:
            'raw = "12"\ntry:\n    attendance = int(raw)\n    print("Including trainer:", attendance + 1)\nexcept ValueError:\n    print("Enter a whole attendance count.")',
        },
        activity: [
          'Misolni avval 12, keyin "twelve", keyin "12.5" bilan kuzating. Qaysi holatda son bilan hisoblash mumkinligini belgilang.',
          'Trace the code with 12, then "twelve", then "12.5". Identify when the program can do integer arithmetic.',
        ],
        question: {
          prompt: ['int("12") + 1 ning natijasi nima?', 'What is the result of int("12") + 1?'],
          options: [
            ["13", "13"],
            ['"121"', '"121"'],
            ["ValueError", "ValueError"],
          ],
          explanation: [
            "int kiritilgan raqamlar matnini songa o‘giradi. Keyingi + amali sonlarni qo‘shadi.",
            "int converts the digit string to an integer. The following + adds numbers.",
          ],
        },
        summary: [
          "Kirish matni son formatiga mos bo‘lmasa, hisoblashni boshlamang.",
          "Handle unusable input before calculating.",
        ],
        minutes: 12,
      },
      {
        id: "py-arithmetic",
        title: ["Arifmetik ifodalar", "Arithmetic operations"],
        objective: [
          "Butun guruhlar, qoldiq va kasrli natijani ajrating.",
          "Distinguish full groups, remainders, and a fractional quotient.",
        ],
        explanation: [
          "Musbat butun sonlarda // to‘liq guruhlar sonini, % esa qolgan miqdorni beradi. / haqiqiy bo‘lish natijasini float sifatida qaytaradi. Masalan, 26 ta rasmni beshtadan joylasak, beshta sahifa to‘ladi va bitta rasm qoladi.",
          "With positive integers, // counts full groups and % returns what remains. The / operator returns a floating-point quotient. For example, arranging 26 pictures five per page fills five pages and leaves one picture.",
        ],
        example: {
          caption: ["Albom sahifalarini hisoblash", "Work out album page capacity"],
          source:
            'pictures, per_page = 26, 5\nprint("Full pages:", pictures // per_page)\nprint("Pictures left:", pictures % per_page)\nprint("Unrounded quotient:", pictures / per_page)',
        },
        activity: [
          "28 ta rasmni 6 tadan joylang. To‘liq sahifalar, qolgan rasmlar va kerakli jami sahifalarni yozing.",
          "Arrange 28 pictures six per page. Record the full pages, leftover pictures, and total pages needed.",
        ],
        question: {
          prompt: ["28 // 6 qanday qiymat beradi?", "What is the value of 28 // 6?"],
          options: [
            ["4", "4"],
            ["4.666…", "4.666…"],
            ["5", "5"],
          ],
          explanation: [
            "Butun bo‘lish faqat to‘liq bo‘lgan guruhlarni sanaydi. Qoldiqni alohida toping.",
            "Floor division counts the complete groups in this example. Calculate the leftover pieces separately.",
          ],
        },
        summary: [
          "Natijani qaysi birlikda va qanday shaklda kerakligini bilib, operatorni tanlang.",
          "Choose an operator according to the result and units you need.",
        ],
        minutes: 11,
      },
      {
        id: "py-format",
        title: ["Matn va f-string", "Strings and formatting"],
        objective: [
          "O‘qilishi oson xabarga dinamik qiymatlarni joylang.",
          "Put dynamic values into a readable message.",
        ],
        explanation: [
          "f prefiksli satrda figurali qavs ichidagi ifoda hisoblanib, matnga qo‘shiladi. :.1f formatida kasr qismi bir xonada ko‘rinadi. Qiymatning o‘zi o‘zgarmaydi, faqat ko‘rinishi formatlanadi.",
          "In an f-string, expressions inside braces are evaluated and inserted into the text. The :.1f format displays one decimal digit. This changes the display while preserving the original value.",
        ],
        example: {
          caption: ["O‘simlik bo‘yini yozib boring", "Format a plant-height reading"],
          source: 'plant = "Basil"\nheight = 12.34\nprint(f"{plant}: {height:.1f} cm")',
        },
        activity: [
          "plant ni Mint, height ni 9.37 qiling. Bir va ikki kasr xonali chiqishlarni yozing va qay biri o‘lchov aniqligiga mosligini izohlang.",
          "Set plant to Mint and height to 9.37. Write the one- and two-decimal outputs and explain which fits the measurement precision.",
        ],
        question: {
          prompt: [
            'height = 12.34 bo‘lsa f"{height:.1f}" qaysi matnni beradi?',
            'If height = 12.34, what text does f"{height:.1f}" produce?',
          ],
          options: [
            ["12.34", "12.34"],
            ["12.3", "12.3"],
            ["12", "12"],
          ],
          explanation: [
            "Format bir kasr xonasi so‘raydi. Qiymatni ko‘rsatish bilan saqlanayotgan qiymatni o‘zgartirishni ajrating.",
            "The format requests one decimal place. Displaying a formatted value and changing the stored number are separate operations.",
          ],
        },
        summary: [
          "f-string yordamida yorliq, qiymat va birlikni bitta satrda birlashtiring.",
          "Use an f-string to keep the label, value, and unit together.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "py-decisions-module",
    title: ["Shartli qarorlar", "Decisions"],
    lessons: [
      {
        id: "py-compare",
        title: ["Sonlarni taqqoslash", "Comparisons"],
        objective: [
          "Yosh chegarasi bilan natijani taqqoslang va tenglikni qamrab oling.",
          "Compare an age with a threshold and account for equality.",
        ],
        explanation: [
          ">= ifodasi chapdagi son o‘ngdagi sondan katta yoki unga teng bo‘lsa True beradi. == aniq tenglikni, != teng emasligini tekshiradi. == ni qiymat tayinlovchi = bilan aralashtirmang.",
          "A >= comparison returns True when the value on the left is greater than or equal to the one on the right. Use == for equality and != for inequality. Keep == distinct from assignment with =.",
        ],
        example: {
          caption: ["Kutubxona tadbiriga yosh talabi", "Check an age requirement for an event"],
          source: "age = 12\nprint(age >= 12)\nprint(age == 12)",
        },
        activity: [
          "Yoshni avval 11, keyin 12, oxirida 13 qilib, ikkala taqqoslash natijasini yozing.",
          "Trace both comparisons at ages 11, 12, and 13.",
        ],
        question: {
          prompt: [
            "Tadbir 12 yosh va undan kattalar uchun. 12 yoshli qatnashuvchi uchun age >= 12 nimani qaytaradi?",
            "An event admits ages 12 and up. What does age >= 12 return for a 12-year-old?",
          ],
          options: [
            ["False", "False"],
            ["12", "12"],
            ["True", "True"],
          ],
          explanation: [
            "Katta yoki teng taqqoslash chegara qiymatini ham qabul qiladi. Natija son emas, mantiqiy qiymat bo‘ladi.",
            "A greater-or-equal comparison includes the boundary. Its result is a Boolean.",
          ],
        },
        summary: [
          "Har bir chegara uchun teng qiymatni alohida sinang.",
          "Test the exact threshold as its own case.",
        ],
        minutes: 10,
      },
      {
        id: "py-boolean",
        title: ["Mantiqiy ifodalar", "Boolean expressions"],
        objective: [
          "and, or va not qaysi qoida uchun kerakligini aniqlang.",
          "Match the operators and, or, and not to the intended rule.",
        ],
        explanation: [
          "and ikkala shart rost bo‘lganda ishlaydi. or kamida bittasi rost bo‘lsa yetadi. not bitta shart natijasini teskarisiga aylantiradi. Band qilinmagan va sig‘imi yetarli xonani tanlash ikki tekshiruvni talab qiladi.",
          "and needs both conditions to be true. or needs at least one. not negates a condition. Choosing a room that is both free and large enough takes two checks.",
        ],
        example: {
          caption: ["Guruh uchun xona topish", "Check availability for a group"],
          source:
            'free = True\nenough_space = False\nprint("Can book:", free and enough_space)\nprint("Must reject:", not free or not enough_space)',
        },
        activity: [
          "free va enough_space uchun to‘rtta qiymat juftligini yozing. Ikkala talab qaysi juftlikda bajarilishini belgilang.",
          "List the four possible pairs for free and enough_space. Mark the pair that satisfies both requirements.",
        ],
        question: {
          prompt: [
            "Xona band bo‘lsa yoki sig‘imi yetmasa, rad etish kerak. Qaysi ifoda rad etishni to‘g‘ri ifodalaydi?",
            "Reject a room if it is booked or too small. Which expression represents rejection?",
          ],
          options: [
            ["not free or not enough_space", "not free or not enough_space"],
            ["free and enough_space", "free and enough_space"],
            ["not free and not enough_space", "not free and not enough_space"],
          ],
          explanation: [
            "Bitta to‘siqning o‘zi yetarli. Har bir sababni alohida tekshirib, natijalarini mantiqiy YOKI bilan birlashtiring.",
            "A single obstacle is enough. Check each reason separately and combine the results using logical OR.",
          ],
        },
        summary: [
          "Qoidani rost va yolg‘on holatlarda yozib tekshirish noto‘g‘ri operatorni ochadi.",
          "Tracing true and false cases exposes the wrong logical operator.",
        ],
        minutes: 11,
      },
      {
        id: "py-branch",
        title: ["If, elif va else bloklari", "If, elif, and else"],
        objective: [
          "Bir-birini istisno qiluvchi holatlarni to‘g‘ri tartibda tekshiring.",
          "Check mutually exclusive outcomes in the correct order.",
        ],
        explanation: [
          "Python birinchi rost bo‘lgan tarmoqni bajaradi. Qolgan elif va else tanalari o‘tkazib yuboriladi. Har bir blok uchun ichkariga surish qaysi satrlar shu tarmoqqa tegishli ekanini ko‘rsatadi.",
          "Python executes the first true branch and skips the remaining elif or else bodies. Indentation shows which statements belong to each branch.",
        ],
        example: {
          caption: ["Bo‘sh o‘rin raqamiga mos xabar", "Choose a message for the remaining seats"],
          source:
            'free_seats = 1\nif free_seats == 0:\n    print("No seats left")\nelif free_seats == 1:\n    print("One seat left")\nelse:\n    print("Several seats left")',
        },
        activity: [
          "free_seats uchun 0, 1 va 4 ni kuzating. Har holatda qaysi tarmoq tanlanishidan oldin qanday shartlar tekshirilishini yozing.",
          "Trace free_seats values 0, 1, and 4. For each case, record the conditions checked before Python chooses a branch.",
        ],
        question: {
          prompt: [
            "free_seats 1 bo‘lsa, qaysi satr chiqadi?",
            "Which line prints when free_seats is 1?",
          ],
          options: [
            ["No seats left", "No seats left"],
            ["One seat left", "One seat left"],
            ["Several seats left", "Several seats left"],
          ],
          explanation: [
            "Avval nolni tekshiruvchi tarmoq o‘tiladi. Keyingi shart aynan bitta joyni topadi va shu blok ishga tushadi.",
            "The zero-seat condition is skipped. The next condition matches one seat and runs its block.",
          ],
        },
        summary: [
          "Umumiy holatga o‘tishdan oldin maxsus shartlarni tekshiring.",
          "Check specific cases before the general fallback.",
        ],
        minutes: 12,
      },
      {
        id: "py-decisions",
        title: ["Amaliy qaror va chegaralar", "Practical decision-making"],
        objective: [
          "Bir ish qoidasi uchun odatiy va chegara holatlaridan iborat testlar tuzing.",
          "Build test cases that cover ordinary inputs and decision boundaries.",
        ],
        explanation: [
          "Bosmaxona 25 ta yoki ko‘proq nusxada guruh narxini beradi. 24, 25 va 26 qiymatlari qoidaning ikki tomoni va aynan chegarasini qamraydi. Shartni ishlab chiqishda kutiladigan yorliqni avval yozish foydali.",
          "A print shop offers a group rate from 25 copies upward. Values 24, 25, and 26 cover both sides and the boundary itself. Decide the expected label before testing the condition.",
        ],
        example: {
          caption: ["Bosmaxona tarifini hisoblash", "Decide which print rate applies"],
          source:
            'copies = 25\nif copies >= 25:\n    rate = "Group rate"\nelse:\n    rate = "Standard rate"\nprint(rate)',
        },
        activity: [
          "25 dan 30 ga o‘zgargan chegara uchun yangi testlar yozing. Eski testdan qaysi biri yangi qoidani farqlashini belgilang.",
          "Write tests for a change from a threshold of 25 to 30. Identify an old test that separates the old rule from the new one.",
        ],
        question: {
          prompt: [
            ">= 25 o‘rniga > 25 yozilgan xatoni qaysi kiritish aniq ko‘rsatadi?",
            "Which input reveals the mistake of using > 25 in place of >= 25?",
          ],
          options: [
            ["24", "24"],
            ["26", "26"],
            ["25", "25"],
          ],
          explanation: [
            "Ikkala shart ham chegaradan past qiymatni rad etadi va undan kattasini qabul qiladi. Aynan teng qiymat ikki natijani farqlaydi.",
            "Both conditions reject below the threshold and accept above it. Equality is what separates them.",
          ],
        },
        summary: [
          "Test jadvalida kirish va kutilgan natijani yonma-yon yozing.",
          "Put the input and expected result next to each other in a test table.",
        ],
        minutes: 13,
      },
    ],
  },
  {
    id: "py-collections",
    title: ["Takrorlash va to‘plamlar", "Loops and collections"],
    lessons: [
      {
        id: "py-for",
        title: ["For va range", "For loops"],
        objective: [
          "range bo‘yicha yurib, stop qiymatining kiritilmasligini kuzating.",
          "Iterate over a range and trace its excluded stop.",
        ],
        explanation: [
          "for ketma-ketlikdan qiymatlarni navbat bilan oladi. range(1, 4) 1 dan boshlanadi, 4 ga yetmasdan to‘xtaydi. Har aylanishda day uchun yangi qiymat beriladi.",
          "A for loop takes one value at a time from an iterable. range(1, 4) starts at 1 and stops before 4. Each iteration gives day a new value.",
        ],
        example: {
          caption: ["Uch kun uchun chiqish", "Print a three-day schedule"],
          source: 'for day in range(1, 4):\n    print("Day", day)',
        },
        activity: [
          "1 dan 5 gacha bo‘lgan besh kunlik reja yozing. stop qiymati nima uchun oxirgi ko‘rsatiladigan kundan bitta katta bo‘lishini izohlang.",
          "Write output for days 1 to 5. Explain why stop is one larger than the last displayed day.",
        ],
        question: {
          prompt: [
            "range(2, 5) qaysi qiymatlarni beradi?",
            "Which values does range(2, 5) produce?",
          ],
          options: [
            ["2, 3, 4", "2, 3, 4"],
            ["2, 3, 4, 5", "2, 3, 4, 5"],
            ["0, 1, 2, 3, 4", "0, 1, 2, 3, 4"],
          ],
          explanation: [
            "Birinchi argument kiritiladi, ikkinchi argument esa chegara hisoblanadi va natijaga kirmaydi.",
            "The start is included. The stop is a boundary and is excluded.",
          ],
        },
        summary: [
          "Siklni yozayotganda yozuvlar soni bilan oxirgi qiymatni farqlang.",
          "Distinguish the number of iterations from the last displayed value.",
        ],
        minutes: 11,
      },
      {
        id: "py-while",
        title: ["While va holat yangilanishi", "While loops"],
        objective: [
          "Qolgan ish miqdoriga qarab siklni davom ettiring yoki to‘xtating.",
          "Use a changing amount of work to continue or stop a loop.",
        ],
        explanation: [
          "while sharti rost bo‘lib turganida tana takrorlanadi. Har qadamda qolgan ishni kamaytirish siklni tugatadi. Boshlang‘ich miqdor nol bo‘lsa, tana biror marta ham bajarilmaydi.",
          "A while loop repeats while its condition is true. Reducing the work remaining on each pass leads to termination. If the starting count is zero, the body never runs.",
        ],
        example: {
          caption: ["Qolgan ishlar hisoblagichi", "A count of remaining tasks"],
          source: 'tasks = 3\nwhile tasks > 0:\n    print("Remaining:", tasks)\n    tasks -= 1',
        },
        activity: [
          "tasks uchun 2 va 0 ni alohida kuzating. Har aylanish boshidagi qiymat va chiqish satrini yozing.",
          "Trace tasks starting at 2 and then at 0. Record the value and output at the start of each iteration.",
        ],
        question: {
          prompt: [
            "tasks -= 1 olib tashlansa, tasks 3 dan boshlanganda nima bo‘ladi?",
            "What happens with tasks starting at 3 if tasks -= 1 is removed?",
          ],
          options: [
            ["Sikl uch martada tugaydi", "The loop stops after three passes"],
            ["Sikl o‘z-o‘zidan tugamaydi", "The loop does not terminate on its own"],
            ["Sikl umuman boshlanmaydi", "The loop never begins"],
          ],
          explanation: [
            "Chiqish operatori tasks ni o‘zgartirmaydi. Shartga ta’sir qiladigan yangilanish olib tashlansa, u rost bo‘lib qoladi.",
            "Printing does not change tasks. Without the update, the condition remains true.",
          ],
        },
        summary: [
          "Holatga bog‘liq siklda tugashga yaqinlashtiradigan amalni ko‘rsating.",
          "Identify the step that moves a state-based loop toward its exit.",
        ],
        minutes: 11,
      },
      {
        id: "py-lists",
        title: ["Ro‘yxatlar va indekslar", "Lists and indexing"],
        objective: [
          "Tartibli qiymatlar to‘plamini yarating va oxiriga qiymat qo‘shing.",
          "Build an ordered collection and append another value.",
        ],
        explanation: [
          "list qiymatlar tartibini saqlaydi. [0] birinchi elementni, len esa nechta element borligini beradi. append ro‘yxat oxiriga element qo‘shadi. Birinchi element uning oldingi qiymatini saqlab qoladi.",
          "A list preserves order. Index [0] accesses the first item, and len gives the number of items. append adds an item to the end and leaves the first item in place.",
        ],
        example: {
          caption: ["Guruh mashg‘ulotlari ro‘yxati", "Maintain a list of study topics"],
          source:
            'topics = ["Planning", "Reading"]\ntopics.append("Review")\nprint(topics[0], len(topics))',
        },
        activity: [
          "Ro‘yxatga Practice mavzusini ham qo‘shing. Uning indeksi, ro‘yxat uzunligi va birinchi mavzuni yozing.",
          "Add Practice to the list. Write its index, the new length, and the first topic.",
        ],
        question: {
          prompt: [
            "Misolda append dan keyin topics[0] qiymati nima?",
            "What is the value of topics[0] after append in the example?",
          ],
          options: [
            ["Review", "Review"],
            ["3", "3"],
            ["Planning", "Planning"],
          ],
          explanation: [
            "append qiymatni oxiriga qo‘shadi. Indeks 0 birinchi element joyini bildirishda davom etadi.",
            "append adds to the end. Index 0 still denotes the first position.",
          ],
        },
        summary: [
          "Indeks elementning joyi, uzunlik esa elementlar sonidir.",
          "An index is a position, while length is the number of items.",
        ],
        minutes: 12,
      },
      {
        id: "py-dictionaries",
        title: ["Lug‘atlar va kalitlar", "Dictionaries"],
        objective: [
          "Kalit orqali qiymatni oling va mavjud bo‘lmagan kalitni boshqaring.",
          "Retrieve a value by key and handle a missing key.",
        ],
        explanation: [
          "dict kalit va qiymat juftliklarini saqlaydi. Qidirish tartib raqamiga emas, kalitga asoslanadi. Agar xona ro‘yxatda bo‘lmasa, get usuli ixtiyoriy zaxira qiymatni qaytaradi. Bu misolda zaxira sifatida Unknown room matni ishlatiladi.",
          "A dict stores key–value pairs. Lookups use a key rather than a position. get can return a fallback when a room is absent. Here the fallback text is Unknown room.",
        ],
        example: {
          caption: ["Xona sig‘imini kalitdan topish", "Find capacity by room name"],
          source:
            'capacity = {"Oak": 12, "Willow": 5}\nprint(capacity.get("Oak", "Unknown room"))\nprint(capacity.get("Roof", "Unknown room"))',
        },
        activity: [
          "Garden uchun 8 qiymatini kiriting. So‘ng Garden va mavjud bo‘lmagan Roof kalitlari uchun chiqishni ayting.",
          "Add an entry of 8 for Garden. Predict the output for Garden and for the missing key Roof.",
        ],
        question: {
          prompt: [
            'capacity.get("Roof", "Unknown room") nimani qaytaradi?',
            'What does capacity.get("Roof", "Unknown room") return?',
          ],
          options: [
            ["Unknown room matnini", "The text Unknown room"],
            ["KeyError tufayli to‘xtaydi", "It raises KeyError"],
            ["12 sonini", "The number 12"],
          ],
          explanation: [
            "get avval aniq kalitni qidiradi. Topilmasa, ikkinchi argumentga berilgan zaxira qiymatini qaytaradi.",
            "get searches for the exact key. If it is missing, the method returns the supplied fallback.",
          ],
        },
        summary: [
          "Nom bilan qidiriladigan bog‘lanishlarda lug‘at ishlating.",
          "Use a dictionary when values are looked up by a name or key.",
        ],
        minutes: 13,
      },
    ],
  },
  {
    id: "py-building",
    title: ["Funksiyalar va amaliy loyiha", "Functions and practical application"],
    lessons: [
      {
        id: "py-functions",
        title: ["Funksiyani ta’riflash", "Defining functions"],
        objective: [
          "def bilan takrorlanadigan ishga nom bering va uni kerakli joylarda chaqiring.",
          "Use def to name a repeated task and call it where needed.",
        ],
        explanation: [
          "def blokdagi ko‘rsatmalar uchun funksiya yaratadi. Tana faqat chaqiriq paytida bajariladi. Chaqiriqda nomdan keyin qavs keladi. Parametr kerak bo‘lmasa, qavs ichi bo‘sh bo‘lishi mumkin.",
          "def creates a function for the instructions in its block. The body runs when called. A call uses parentheses after the name, and the parentheses can be empty when no inputs are needed.",
        ],
        example: {
          caption: ["Hisobot sarlavhasini qayta ishlatish", "Reuse a report heading"],
          source:
            'def show_heading():\n    print("Daily room report")\n\nshow_heading()\nprint("Rooms checked: 4")',
        },
        activity: [
          "show_heading ni ikki marta chaqiring va orasiga bir ma’lumot satrini qo‘ying. Sarlavhani o‘zgartiradigan yagona ta’rif satrini toping.",
          "Call show_heading twice with a data line between calls. Find the one line in its definition that changes both headings.",
        ],
        question: {
          prompt: [
            "Qaysi satr funksiyaning tanasini ishga tushiradi?",
            "Which line executes the function body?",
          ],
          options: [
            ["def show_heading():", "def show_heading():"],
            ["show_heading()", "show_heading()"],
            ["# show_heading", "# show_heading"],
          ],
          explanation: [
            "Ta’rif funksiya nomini yaratadi. Keyingi chaqiriq uning tanasini bajaradi. Izoh satri Python ko‘rsatmasi hisoblanmaydi.",
            "A definition creates the function. A later call executes its body. A comment does not execute an instruction.",
          ],
        },
        summary: [
          "Takroriy ishni nomlash dasturdagi o‘zgarishlarni bitta joyda boshqarishga yordam beradi.",
          "Naming repeated work lets you change it in one place.",
        ],
        minutes: 11,
      },
      {
        id: "py-returns",
        title: ["Parametrlar va return", "Parameters and return values"],
        objective: [
          "Argumentlar bilan funksiya natijasini hisoblang va boshqa joyda qo‘llang.",
          "Use arguments to compute a result and reuse the value at the call site.",
        ],
        explanation: [
          "Parametr funksiya ichida kirish qiymatiga nom beradi. return natijani chaqirgan joyga qaytaradi. Chaqiruvchi natijani saqlashi, chiqarishi yoki unga boshqa hisobni qo‘llashi mumkin.",
          "A parameter names an input inside the function. return sends the result to the caller, which can store it, display it, or use it in another calculation.",
        ],
        example: {
          caption: ["Asboblar uchun umumiy narx", "Calculate the total price for supplies"],
          source:
            'def total_cost(quantity, unit_price):\n    return quantity * unit_price\n\nsubtotal = total_cost(3, 6)\nprint("Total including delivery:", subtotal + 2)',
        },
        activity: [
          "Ikkita buyurtma yozing: 5 tadan 7 birlik va 3 tadan 9 birlik. Qaytarilgan ikki natijani qo‘shib yakuniy sonni chiqaring.",
          "Model two orders: five items at seven units each and three at nine units each. Add and display the two returned totals.",
        ],
        question: {
          prompt: ["total_cost(3, 6) nimani qaytaradi?", "What does total_cost(3, 6) return?"],
          options: [
            ["9", "9"],
            ["36", "36"],
            ["18", "18"],
          ],
          explanation: [
            "Funksiyada argumentlar parametrlarning o‘rniga qo‘yiladi. Qaytarilayotgan ifoda sonlarni ko‘paytiradi.",
            "The supplied arguments fill the parameter positions. The returned expression multiplies the two numbers.",
          ],
        },
        summary: [
          "Hisoblaydigan funksiya natijani qaytarsa, bir xil hisobni boshqa joylarda ishlatish osonlashadi.",
          "Returning a result makes a calculation easy to reuse elsewhere.",
        ],
        minutes: 12,
      },
      {
        id: "py-combine",
        title: ["Funksiyalarni ro‘yxatlar bilan ishlatish", "Combining functions and collections"],
        objective: [
          "Ro‘yxat bo‘yicha yuradigan filtr funksiyasini yozing.",
          "Write a function that filters a collection by a rule.",
        ],
        explanation: [
          "Funksiya kirish sifatida ro‘yxat va chegara olishi mumkin. Har elementni tekshiradigan sikl mos qiymatlarni yangi ro‘yxatga qo‘shadi. Shunda chaqiruvchi asl ro‘yxatni ham, tanlovni ham mustaqil ishlatadi.",
          "A function can take a list and a threshold. A loop checks each entry and appends matching values to a new list. The caller can use both the original data and the selection independently.",
        ],
        example: {
          caption: ["Yetarli sig‘imga ega xonalar", "Filter rooms by seat capacity"],
          source:
            "def matching(capacities, minimum):\n    result = []\n    for capacity in capacities:\n        if capacity >= minimum:\n            result.append(capacity)\n    return result\n\nprint(matching([4, 8, 12], 8))",
        },
        activity: [
          "[4, 8, 12] ro‘yxatida minimal sig‘imni 8, keyin 13 qilib sinang. Natija ro‘yxati va asl ro‘yxatni tekshiring.",
          "Try a minimum of 8 and then 13 with [4, 8, 12]. Check both the returned list and the original list.",
        ],
        question: {
          prompt: [
            "matching([4, 8, 12], 8) nimani qaytaradi?",
            "What does matching([4, 8, 12], 8) return?",
          ],
          options: [
            ["[8, 12]", "[8, 12]"],
            ["[12]", "[12]"],
            ["[4, 8, 12]", "[4, 8, 12]"],
          ],
          explanation: [
            "Har bir son chegaraga nisbatan tekshiriladi. Mos elementlar yangi ro‘yxatga asl tartibida qo‘shiladi.",
            "Test each value against the boundary. Matching values are appended to a new list in their original order.",
          ],
        },
        summary: [
          "Filtr funksiyasini bo‘sh natija va aniq chegara bilan ham tekshiring.",
          "Test a filter with an empty result and an exact-threshold match.",
        ],
        minutes: 14,
      },
      {
        id: "py-project",
        title: ["Mini-loyiha: kitob qarzlari hisoboti", "Mini-project: a book loan report"],
        objective: [
          "Lug‘atlar ro‘yxatidan muddatiga qarab hisobot qatorlarini tuzing.",
          "Build a loan report from a list of dictionaries using a due-date rule.",
        ],
        explanation: [
          "Har bir yozuvda kitob nomi va qaytarishga qolgan kunlar bor. Manfiy kun kechikkan, 0 bugun qaytariladigan, musbat kun esa hali muddati bor kitobni bildiradi. Matn chiqarishdan oldin tekshiruv funksiyasi sarlavhalar ro‘yxatini tuzadi.",
          "Each record contains a book title and its remaining days. A negative count is overdue, zero is due today, and a positive count still has time. The function collects the matching titles before the report prints them.",
        ],
        example: {
          caption: ["Faqat kechikkan kitoblarni ko‘rsatish", "Report overdue books only"],
          source:
            'def overdue_titles(loans):\n    result = []\n    for loan in loans:\n        if loan["days_left"] < 0:\n            result.append(loan["title"])\n    return result\n\nloans = [\n    {"title": "Atlas", "days_left": -2},\n    {"title": "Poems", "days_left": 0},\n]\ntitles = overdue_titles(loans)\nif titles:\n    print("Overdue:", ", ".join(titles))\nelse:\n    print("No overdue books")',
        },
        activity: [
          "Yangi ikkita yozuv qo‘shing: River uchun −6 va Garden uchun +3. Ishingizni mezonlar bilan tekshiring: yozuvlar joyida qoladi, kechikkanlar bir martadan chiqadi, 0 kechikkan deb olinmaydi va bo‘sh natijada xabar bor.",
          "Add River with −6 days and Garden with +3. Review your work against these criteria: records stay intact, each overdue book appears once, zero does not count as overdue, and an empty result gets a message.",
        ],
        question: {
          prompt: [
            "Misoldagi kitoblardan qaysi biri kechikkan ro‘yxatiga kiradi?",
            "Which of the example books belongs in the overdue list?",
          ],
          options: [
            ["Ikkalasi ham", "Both books"],
            ["Atlas", "Atlas"],
            ["Poems", "Poems"],
          ],
          explanation: [
            "Qoidani kunning manfiy, nol va musbat holatlarida tekshiring. Hisobot tanlov mezoniga mos yozuvlarnigina oladi.",
            "Check the negative, zero, and positive cases. The report includes only records meeting its condition.",
          ],
        },
        summary: [
          "Kichik loyihada hisoblash, namuna ma’lumotlari va chiqish alohida tekshirilishi mumkin.",
          "A small project lets you check the rule, example data, and output separately.",
        ],
        minutes: 22,
      },
    ],
  },
];
