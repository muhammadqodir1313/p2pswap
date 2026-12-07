import type { CourseLesson } from "../course/types";

/** New lessons for modules 1–4: fundamentals, data types, expressions and decisions. */
export const lessonsA: Readonly<Record<string, CourseLesson>> = {
  "py-comments": {
    id: "py-comments",
    title: ["Izohlar va o‘qiladigan kod", "Comments and readable code"],
    objective: [
      "Izoh yozing va Python qaysi satrlarni bajarmasligini ajrating.",
      "Write comments and tell which lines Python does not run.",
    ],
    explanation: [
      "# belgisidan keyingi matn izoh: Python uni o‘tkazib yuboradi. Izoh kod nima uchun yozilganini tushuntiradi. Nima qilishini esa yaxshi nomlar aytib turadi.",
      "Text after # is a comment: Python skips it. Comments explain why code exists, while good names already say what it does.",
    ],
    example: {
      caption: ["Choy narxi", "Tea price"],
      source:
        '# Narx so‘mda\nprice = 4000\n# print("eski narx")\nprint("Choy:", price)  # yangi narx',
    },
    exampleOutput: "Choy: 4000",
    mistake: [
      "Kodni # bilan o‘chirib, keyin uni ishlaydi deb kutish. Izohga aylangan satr umuman bajarilmaydi.",
      "Commenting out a line and still expecting it to run. A commented line never executes.",
    ],
    summary: [
      "Izohlar odamlar uchun, Python esa ularni e’tiborsiz qoldiradi.",
      "Comments are for people; Python ignores them.",
    ],
    minutes: 6,
    requires: ["py-print"],
    practice: {
      kind: "predict",
      source: '# print("A")\nprint("B")  # print("C")',
      prompt: ["Dastur nimani chiqaradi?", "What does the program print?"],
      answers: ["B"],
      hints: [
        ["# dan keyingi hamma narsa izoh.", "Everything after # is a comment."],
        ["Faqat bitta print bajariladi.", "Only one print runs."],
      ],
      feedback: ['Faqat print("B") bajariladi.', 'Only print("B") runs.'],
    },
    transfer: {
      kind: "choose",
      source: "x = 2\n# x = 5\nprint(x * 3)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["6"],
      choices: ["6", "15", "2"],
      hints: [
        ["Ikkinchi satr bajarilmaydi.", "The second line does not run."],
        ["x qiymati 2 bo‘lib qoladi.", "x stays 2."],
      ],
      feedback: ["x = 5 izoh, shuning uchun 2 * 3 = 6.", "x = 5 is a comment, so 2 * 3 = 6."],
    },
    challenge: {
      brief: [
        "Dasturdagi xato satr izohga aylantirilsin, shunda u “Ready” va “Go” ni chiqarsin. Bitta izoh ham qo‘shing.",
        "Turn the broken line into a comment so the program prints “Ready” and “Go”. Add one comment of your own.",
      ],
      criteria: [["Chiqish: Ready, Go.", "Output: Ready, Go."]],
      starter: 'print("Ready")\nprint(Stop)\nprint("Go")\n',
      cases: [{ stdin: "", expected: "Ready\nGo" }],
      hints: [
        ["Qaysi satr NameError beradi?", "Which line raises NameError?"],
        ["O‘sha satr boshiga # qo‘ying.", "Put # at the start of that line."],
      ],
      solution: '# Tayyorlanish\nprint("Ready")\n# print(Stop)\nprint("Go")',
    },
  },
  "py-errors-read": {
    id: "py-errors-read",
    title: ["Xato xabarini o‘qish", "Reading error messages"],
    objective: [
      "Traceback’dan satr raqami va xato turini toping.",
      "Find the line number and error type in a traceback.",
    ],
    explanation: [
      "Xato xabari qo‘rqinchli emas, u yo‘l ko‘rsatadi. Oxirgi satr xato turi va sababini aytadi, “line 3” esa qayerga qarashni. SyntaxError — yozuv xatosi, NameError — tanish bo‘lmagan nom, TypeError — mos kelmaydigan turlar.",
      "An error message is a guide. The last line names the error type and cause; “line 3” says where to look. SyntaxError means invalid writing, NameError an unknown name, TypeError mismatched types.",
    ],
    example: {
      caption: ["TypeError misoli", "A TypeError example"],
      source: 'age = 12\nprint("Age: " + str(age))\nprint("Next: " + str(age + 1))',
    },
    exampleOutput: "Age: 12\nNext: 13",
    mistake: [
      "Faqat birinchi satrni o‘qish. Eng foydali ma’lumot tracebackning oxirgi satrida.",
      "Reading only the first line. The most useful information is in the last line of the traceback.",
    ],
    summary: [
      "Avval oxirgi satrni, keyin satr raqamini o‘qing.",
      "Read the last line first, then the line number.",
    ],
    minutes: 8,
    requires: ["py-print"],
    practice: {
      kind: "choose",
      source: 'print("Total: " + 5)',
      prompt: ["Bu kod qaysi xatoni beradi?", "Which error does this code raise?"],
      answers: ["TypeError"],
      choices: ["SyntaxError", "NameError", "TypeError"],
      hints: [
        [
          "Kod to‘g‘ri yozilgan, nomlar ham tanish.",
          "The code is valid and uses no unknown names.",
        ],
        ["Matnga son qo‘shib bo‘lmaydi.", "You cannot add a number to text."],
      ],
      feedback: [
        "str + int — mos kelmaydigan turlar: TypeError.",
        "str + int are mismatched types: TypeError.",
      ],
    },
    transfer: {
      kind: "repair",
      source: 'score = 7\nprint("Score: " + score)',
      prompt: [
        "Ikkinchi satrni tuzating. Faqat qavs ichini yozing.",
        "Fix the second line. Enter only what goes inside the parentheses.",
      ],
      answers: [
        '"Score: " + str(score)',
        '"Score:", score',
        "'Score: ' + str(score)",
        "'Score:', score",
      ],
      hints: [
        [
          "Sonni matnga aylantiring yoki vergul ishlating.",
          "Convert the number to text or use a comma.",
        ],
        ['"Score: " + str(score)', '"Score: " + str(score)'],
      ],
      feedback: [
        "str(score) yoki vergul turlarni moslashtiradi.",
        "str(score) or a comma makes the types fit.",
      ],
    },
    challenge: {
      brief: [
        "Dasturda uchta xato bor. Ularni tuzating: dastur “Apples: 4” va “Total: 9” ni chiqarishi kerak.",
        "The program has three errors. Fix them so it prints “Apples: 4” and “Total: 9”.",
      ],
      criteria: [["Ikki satr aynan shu ko‘rinishda.", "Two lines exactly as shown."]],
      starter:
        'apples = 4\npears = "5"\nprint("Apples: " + apples\nprint("Total: " + str(apples + pear))\n',
      cases: [{ stdin: "", expected: "Apples: 4\nTotal: 9" }],
      hints: [
        [
          "Birinchi: yopilmagan qavs (SyntaxError).",
          "First: an unclosed parenthesis (SyntaxError).",
        ],
        ['Keyin: pear nomi va "5" matni.', 'Then: the name pear and the text "5".'],
        ["pears = 5 va str(apples) ishlating.", "Use pears = 5 and str(apples)."],
      ],
      solution:
        'apples = 4\npears = 5\nprint("Apples: " + str(apples))\nprint("Total: " + str(apples + pears))',
    },
  },
  "py-sequence": {
    id: "py-sequence",
    title: ["print parametrlari: sep va end", "Print options: sep and end"],
    objective: [
      "sep va end bilan chiqish ko‘rinishini boshqaring.",
      "Control output layout with sep and end.",
    ],
    explanation: [
      "print qiymatlar orasiga standart bo‘yicha bo‘sh joy qo‘yadi va oxirida yangi satrga o‘tadi. sep ajratuvchini, end esa oxirgi belgini o‘zgartiradi.",
      "By default print puts a space between values and ends with a newline. sep changes the separator, end changes the ending.",
    ],
    example: {
      caption: ["Sana va yuklanish", "A date and a progress line"],
      source: 'print(2026, 12, 5, sep="-")\nprint("Yuklanmoqda", end="")\nprint("...")',
    },
    exampleOutput: "2026-12-5\nYuklanmoqda...",
    mistake: [
      'sep ni qiymatlar ro‘yxatiga qo‘shib yuborish: sep kalit so‘z bilan, oxirida yoziladi: sep="-".',
      'Passing the separator as a value. sep is a keyword argument written last: sep="-".',
    ],
    summary: [
      "sep — qiymatlar orasida, end — chiqish oxirida.",
      "sep goes between values; end goes at the end.",
    ],
    minutes: 7,
    requires: ["py-print"],
    practice: {
      kind: "predict",
      source: 'print("a", "b", "c", sep="/")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["a/b/c"],
      hints: [
        ["Bo‘sh joy o‘rniga / qo‘yiladi.", "/ replaces the spaces."],
        ["Oxirida ajratuvchi bo‘lmaydi.", "No separator at the end."],
      ],
      feedback: ["sep faqat qiymatlar orasida: a/b/c.", "sep goes only between values: a/b/c."],
    },
    transfer: {
      kind: "complete",
      source: 'print("Salom", ___)\nprint("dunyo")',
      prompt: [
        "Ikkala so‘z bir satrda, orada bo‘sh joy bilan chiqishi uchun ___ o‘rniga nima yoziladi?",
        "What replaces ___ so both words print on one line with a space between them?",
      ],
      answers: ['end=" "', "end=' '"],
      hints: [
        ["Birinchi print yangi satrga o‘tmasligi kerak.", "The first print must not end the line."],
        ["end ga bo‘sh joy bering.", "Give end a space."],
      ],
      feedback: ['end=" " satrni bo‘sh joy bilan tugatadi.', 'end=" " ends the line with a space.'],
    },
    challenge: {
      brief: [
        "Kun, oy va yilni (har biri alohida satrda) o‘qing va sanani “kun.oy.yil” ko‘rinishida chiqaring. sep ishlating.",
        "Read a day, a month and a year (one per line) and print the date as “day.month.year”. Use sep.",
      ],
      criteria: [
        ["Qiymatlar o‘qilgandek chiqadi (05 → 05).", "Values print as read (05 stays 05)."],
      ],
      starter: "day = input()\nmonth = input()\nyear = input()\n",
      cases: [
        { stdin: "05\n12\n2026", expected: "05.12.2026" },
        { stdin: "1\n1\n2000", expected: "1.1.2000" },
      ],
      hints: [
        ["print(day, month, year, sep=...)", "print(day, month, year, sep=...)"],
        ['sep="."', 'sep="."'],
      ],
      solution: 'day = input()\nmonth = input()\nyear = input()\nprint(day, month, year, sep=".")',
    },
  },
  "py-names": {
    id: "py-names",
    title: ["O‘zgaruvchilarga nom berish", "Naming variables"],
    objective: [
      "To‘g‘ri va tushunarli o‘zgaruvchi nomlarini tanlang.",
      "Choose valid, meaningful variable names.",
    ],
    explanation: [
      "Nom harf yoki _ bilan boshlanadi, raqam bilan boshlanmaydi va bo‘sh joysiz bo‘ladi. Python katta-kichik harfni farqlaydi: Price va price — ikki xil nom. So‘zlarni _ bilan ajrating: total_price.",
      "A name starts with a letter or _, never a digit, and has no spaces. Python is case-sensitive: Price and price are different. Join words with _: total_price.",
    ],
    example: {
      caption: ["Aniq nomlar", "Clear names"],
      source:
        "unit_price = 2500\nitem_count = 4\ntotal_price = unit_price * item_count\nprint(total_price)",
    },
    exampleOutput: "10000",
    mistake: [
      "Bir joyda Total, boshqa joyda total yozish. Bu ikki alohida nom, natijada NameError chiqadi.",
      "Writing Total in one place and total in another. They are different names, which leads to NameError.",
    ],
    summary: [
      "Yaxshi nom qiymat nimani bildirishini aytadi.",
      "A good name says what the value means.",
    ],
    minutes: 6,
    requires: ["py-variables"],
    practice: {
      kind: "choose",
      source: "# Qaysi nom to‘g‘ri?",
      prompt: ["Qaysi nom Python’da ruxsat etilgan?", "Which name is valid in Python?"],
      answers: ["total_2"],
      choices: ["2total", "total-2", "total_2"],
      hints: [
        ["Raqam bilan boshlanmaydi.", "It cannot start with a digit."],
        ["- ayirish belgisi sifatida o‘qiladi.", "- is read as subtraction."],
      ],
      feedback: [
        "total_2 — harf bilan boshlanadi, faqat harf, raqam va _ bor.",
        "total_2 starts with a letter and uses only letters, digits and _.",
      ],
    },
    transfer: {
      kind: "predict",
      source: "count = 3\nCount = 10\nprint(count + 1)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["4"],
      hints: [
        ["count va Count — boshqa-boshqa nomlar.", "count and Count are different names."],
        ["count qiymati 3.", "count is 3."],
      ],
      feedback: ["Katta-kichik harf farqlanadi: 3 + 1 = 4.", "Case matters: 3 + 1 = 4."],
    },
    challenge: {
      brief: [
        "Dastur ishlaydi, lekin nomlar tushunarsiz yoki xato. Nomlarni o‘zgartirib, dasturni tuzating: u jami narxni chiqarishi kerak.",
        "The names are unclear or invalid. Rename them and fix the program so it prints the total price.",
      ],
      criteria: [["Natija: 7500", "Output: 7500"]],
      starter: "a = 2500\n2b = 3\nprint(a * 2b)\n",
      cases: [{ stdin: "", expected: "7500" }],
      hints: [
        ["2b — noto‘g‘ri nom (SyntaxError).", "2b is not a valid name (SyntaxError)."],
        [
          "unit_price va item_count kabi nomlar qo‘ying.",
          "Use names such as unit_price and item_count.",
        ],
      ],
      solution: "unit_price = 2500\nitem_count = 3\nprint(unit_price * item_count)",
    },
  },
  "py-float": {
    id: "py-float",
    title: ["Kasr sonlar va yaxlitlash", "Decimals and rounding"],
    objective: [
      "float bilan hisoblang va round() bilan natijani yaxlitlang.",
      "Calculate with floats and round results with round().",
    ],
    explanation: [
      'Kasr sonlar float turida saqlanadi. Kompyuter ba’zi kasrlarni aniq saqlay olmaydi: 0.1 + 0.2 natijasi 0.30000000000000004. Ko‘rsatishda round(qiymat, 2) yoki f"{qiymat:.2f}" ishlating.',
      'Decimals are stored as floats. Some decimals cannot be stored exactly: 0.1 + 0.2 gives 0.30000000000000004. Use round(value, 2) or f"{value:.2f}" for display.',
    ],
    example: {
      caption: ["O‘rtacha baho", "An average mark"],
      source:
        "marks_total = 14\ncount = 3\naverage = marks_total / count\nprint(average)\nprint(round(average, 1))",
    },
    exampleOutput: "4.666666666666667\n4.7",
    mistake: [
      "Pul yoki baholarni == bilan aniq solishtirish. Kasr natijalarni avval yaxlitlang.",
      "Comparing money or marks exactly with ==. Round decimal results first.",
    ],
    summary: [
      "/ har doim float beradi; ko‘rsatishdan oldin yaxlitlang.",
      "/ always gives a float; round before you display it.",
    ],
    minutes: 8,
    requires: ["py-types", "py-convert"],
    practice: {
      kind: "predict",
      source: "print(round(2.675, 1))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2.7"],
      hints: [
        ["Bitta kasr xonasi qoladi.", "One decimal place remains."],
        ["Ikkinchi xona 7, demak yuqoriga.", "The second digit is 7, so round up."],
      ],
      feedback: ["round(2.675, 1) natijasi 2.7.", "round(2.675, 1) gives 2.7."],
    },
    transfer: {
      kind: "choose",
      source: "print(10 / 4)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2.5"],
      choices: ["2", "2.5", "2.0"],
      hints: [
        ["/ — oddiy bo‘lish.", "/ is true division."],
        ["Natija float.", "The result is a float."],
      ],
      feedback: ["10 / 4 = 2.5 (float).", "10 / 4 = 2.5 (a float)."],
    },
    challenge: {
      brief: [
        "Uch xil baho (kasr bo‘lishi mumkin) o‘qing va o‘rtachasini ikki kasr xonasigacha chiqaring.",
        "Read three marks (they may be decimals) and print their average with two decimal places.",
      ],
      criteria: [["Har doim ikki kasr xonasi: 4 → 4.00", "Always two decimals: 4 → 4.00"]],
      starter: "a = float(input())\n",
      cases: [
        { stdin: "5\n4\n5", expected: "4.67" },
        { stdin: "4\n4\n4", expected: "4.00" },
        { stdin: "3.5\n4.25\n5", expected: "4.25" },
      ],
      hints: [
        ["Uchala qiymatni float() bilan o‘qing.", "Read all three values with float()."],
        ['print(f"{average:.2f}")', 'print(f"{average:.2f}")'],
      ],
      solution:
        'a = float(input())\nb = float(input())\nc = float(input())\naverage = (a + b + c) / 3\nprint(f"{average:.2f}")',
    },
  },
  "py-precedence": {
    id: "py-precedence",
    title: ["Amallar tartibi", "Order of operations"],
    objective: [
      "Murakkab ifodani amallar tartibi bo‘yicha hisoblang.",
      "Evaluate an expression using operator precedence.",
    ],
    explanation: [
      "Python matematikadagi tartibga amal qiladi: avval qavslar, keyin ** (daraja), so‘ng * / // %, oxirida + va -. Tartibga shubha bo‘lsa, qavs qo‘ying: qavs kodni o‘qishni ham osonlashtiradi.",
      "Python follows math order: parentheses, then ** (power), then * / // %, then + and -. When unsure, add parentheses; they also make code easier to read.",
    ],
    example: {
      caption: ["Chegirmali narx", "A discounted price"],
      source: "price = 120\nprint(price - price * 25 // 100)\nprint((price - price) * 25)",
    },
    exampleOutput: "90\n0",
    mistake: [
      "a + b / 2 o‘rtacha qiymat deb o‘ylash. Avval b / 2 hisoblanadi; o‘rtacha uchun (a + b) / 2.",
      "Thinking a + b / 2 is an average. b / 2 runs first; the average is (a + b) / 2.",
    ],
    summary: [
      "Qavs — amallar tartibini aniq ko‘rsatishning eng oson yo‘li.",
      "Parentheses are the clearest way to show order.",
    ],
    minutes: 7,
    requires: ["py-arithmetic"],
    practice: {
      kind: "predict",
      source: "print(2 + 3 * 4)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["14"],
      hints: [
        ["Ko‘paytirish qo‘shishdan oldin.", "Multiplication comes before addition."],
        ["3 * 4 = 12", "3 * 4 = 12"],
      ],
      feedback: ["2 + 12 = 14.", "2 + 12 = 14."],
    },
    transfer: {
      kind: "predict",
      source: "print(2 ** 3 * 2)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["16"],
      hints: [
        ["** birinchi bajariladi.", "** runs first."],
        ["2 ** 3 = 8", "2 ** 3 = 8"],
      ],
      feedback: ["8 * 2 = 16.", "8 * 2 = 16."],
    },
    challenge: {
      brief: [
        "Ikki sonni o‘qing va ularning o‘rtacha qiymatini chiqaring. Natija float bo‘ladi.",
        "Read two numbers and print their average. The result is a float.",
      ],
      criteria: [["(a + b) / 2 — qavs muhim.", "(a + b) / 2 — the parentheses matter."]],
      starter: "a = int(input())\nb = int(input())\nprint(a + b / 2)\n",
      cases: [
        { stdin: "4\n8", expected: "6.0" },
        { stdin: "3\n4", expected: "3.5" },
        { stdin: "-2\n2", expected: "0.0" },
      ],
      hints: [
        ["Hozir avval b / 2 hisoblanyapti.", "Right now b / 2 runs first."],
        ["Yig‘indini qavsga oling.", "Put the sum in parentheses."],
      ],
      solution: "a = int(input())\nb = int(input())\nprint((a + b) / 2)",
    },
  },
  "py-assign-ops": {
    id: "py-assign-ops",
    title: ["Qisqa tayinlash: += va -=", "Augmented assignment: += and -="],
    objective: [
      "Hisoblagich va jamg‘armani += bilan yangilang.",
      "Update counters and totals with +=.",
    ],
    explanation: [
      "x += 3 — bu x = x + 3 ning qisqa yozuvi. Xuddi shunday -=, *=, //= mavjud. Ular hisoblagich va jami summani yangilashda keng ishlatiladi.",
      "x += 3 is short for x = x + 3. There are also -=, *= and //=. They are common for counters and running totals.",
    ],
    example: {
      caption: ["Hamyon", "A wallet"],
      source: "balance = 50000\nbalance -= 12000\nbalance += 5000\nprint(balance)",
    },
    exampleOutput: "43000",
    mistake: [
      "x =+ 3 deb yozish. Bu x = +3 degani: x shunchaki 3 ga teng bo‘ladi.",
      "Writing x =+ 3. That means x = +3, so x simply becomes 3.",
    ],
    summary: [
      "+= qiymatni o‘zgartiradi va natijani shu nomda saqlaydi.",
      "+= changes the value and stores it under the same name.",
    ],
    minutes: 6,
    requires: ["py-variables", "py-arithmetic"],
    practice: {
      kind: "predict",
      source: "points = 10\npoints += 5\npoints *= 2\nprint(points)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["30"],
      hints: [
        ["Avval 10 + 5.", "First 10 + 5."],
        ["Keyin 15 * 2.", "Then 15 * 2."],
      ],
      feedback: ["(10 + 5) * 2 = 30.", "(10 + 5) * 2 = 30."],
    },
    transfer: {
      kind: "complete",
      source: "steps = 4000\nsteps ___ 1500\nprint(steps)  # 5500",
      prompt: ["___ o‘rniga qaysi operator?", "Which operator replaces ___?"],
      answers: ["+="],
      hints: [
        ["Qiymat oshyapti.", "The value goes up."],
        ["Qisqa qo‘shish operatori.", "The short addition operator."],
      ],
      feedback: ["steps += 1500 → 5500.", "steps += 1500 → 5500."],
    },
    challenge: {
      brief: [
        "Hamyonda 100000 so‘m bor. Uch xarid narxini o‘qing, har biridan keyin qoldiqni chiqaring.",
        "A wallet holds 100000. Read three purchase prices and print the remaining balance after each one.",
      ],
      criteria: [["-= ishlating; uch satr chiqadi.", "Use -=; three lines are printed."]],
      starter: "balance = 100000\n",
      cases: [
        { stdin: "12000\n30000\n8000", expected: "88000\n58000\n50000" },
        { stdin: "0\n0\n100000", expected: "100000\n100000\n0" },
      ],
      hints: [
        ["Har xarid uchun: balance -= int(input())", "For each purchase: balance -= int(input())"],
        ["Keyin print(balance).", "Then print(balance)."],
      ],
      solution:
        "balance = 100000\nfor _ in range(3):\n    balance -= int(input())\n    print(balance)",
    },
  },
  "py-math": {
    id: "py-math",
    title: ["math moduli", "The math module"],
    objective: [
      "import bilan standart modulni ulang va uning funksiyalaridan foydalaning.",
      "Import a standard module and use its functions.",
    ],
    explanation: [
      "Python bilan birga keladigan modullar internet talab qilmaydi. import math dan keyin math.sqrt (ildiz), math.ceil (yuqoriga yaxlitlash), math.floor (pastga) va math.pi ishlatiladi.",
      "Modules shipped with Python need no internet. After import math you can use math.sqrt, math.ceil (round up), math.floor (round down) and math.pi.",
    ],
    example: {
      caption: ["Avtobuslar soni", "How many buses"],
      source:
        "import math\nstudents = 45\nseats = 20\nprint(math.ceil(students / seats))\nprint(math.sqrt(49))",
    },
    exampleOutput: "3\n7.0",
    mistake: [
      "import math yozmasdan math.sqrt ishlatish: NameError: name 'math' is not defined.",
      "Using math.sqrt without import math: NameError: name 'math' is not defined.",
    ],
    summary: [
      "Modulni bir marta import qiling, keyin nuqta bilan murojaat qiling.",
      "Import a module once, then use dot notation.",
    ],
    minutes: 7,
    requires: ["py-float"],
    practice: {
      kind: "predict",
      source: "import math\nprint(math.floor(7.9))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["7"],
      hints: [
        ["floor — pastga yaxlitlash.", "floor rounds down."],
        ["Butun son qaytaradi.", "It returns an int."],
      ],
      feedback: ["math.floor(7.9) = 7.", "math.floor(7.9) = 7."],
    },
    transfer: {
      kind: "choose",
      source: "import math\nprint(math.ceil(10 / 4))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["3"],
      choices: ["2", "3", "2.5"],
      hints: [
        ["10 / 4 = 2.5", "10 / 4 = 2.5"],
        ["ceil yuqoriga yaxlitlaydi.", "ceil rounds up."],
      ],
      feedback: ["2.5 yuqoriga → 3.", "2.5 rounds up to 3."],
    },
    challenge: {
      brief: [
        "O‘quvchilar sonini va bitta avtobusdagi o‘rinlar sonini o‘qing. Kerakli avtobuslar sonini math.ceil bilan chiqaring.",
        "Read the number of students and the seats per bus. Print how many buses are needed using math.ceil.",
      ],
      criteria: [["0 o‘quvchi uchun 0 avtobus.", "0 students need 0 buses."]],
      starter: "import math\n",
      cases: [
        { stdin: "45\n20", expected: "3" },
        { stdin: "40\n20", expected: "2" },
        { stdin: "0\n20", expected: "0" },
      ],
      hints: [
        ["students / seats kasr bo‘lishi mumkin.", "students / seats may be a fraction."],
        ["print(math.ceil(students / seats))", "print(math.ceil(students / seats))"],
      ],
      solution:
        "import math\nstudents = int(input())\nseats = int(input())\nprint(math.ceil(students / seats))",
    },
  },
  "py-nested": {
    id: "py-nested",
    title: ["Ichma-ich shartlar", "Nested conditions"],
    objective: [
      "Bir shart ichida boshqa shartni tekshiring.",
      "Check one condition inside another.",
    ],
    explanation: [
      "Ba’zan ikkinchi savol faqat birinchisiga “ha” javob bo‘lsa beriladi. Ichki if chiziqdan ko‘proq surilib yoziladi. Agar ichma-ichlik chuqurlashsa, uni and bilan soddalashtirish mumkinmi, tekshiring.",
      "Sometimes a second question only matters if the first answer is yes. The inner if is indented further. If nesting gets deep, check whether and can simplify it.",
    ],
    example: {
      caption: ["Kutubxona kirishi", "Library entry"],
      source:
        'has_card = True\nbooks = 6\nif has_card:\n    if books < 5:\n        print("Borrow allowed")\n    else:\n        print("Return a book first")\nelse:\n    print("Get a card")',
    },
    exampleOutput: "Return a book first",
    mistake: [
      "Ichki else ni noto‘g‘ri surish. else qaysi if ga tegishli ekanini chiziqdan surilishi belgilaydi.",
      "Indenting the inner else wrongly. Indentation decides which if an else belongs to.",
    ],
    summary: [
      "Ichki shart faqat tashqi shart rost bo‘lganda tekshiriladi.",
      "The inner condition is checked only when the outer one is true.",
    ],
    minutes: 9,
    requires: ["py-branch"],
    practice: {
      kind: "predict",
      source:
        'x = 5\nif x > 0:\n    if x > 10:\n        print("big")\n    else:\n        print("small")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["small"],
      hints: [
        ["Tashqi shart rost.", "The outer condition is true."],
        ["5 > 10 yolg‘on.", "5 > 10 is false."],
      ],
      feedback: ["Ichki else ishlaydi: small.", "The inner else runs: small."],
    },
    transfer: {
      kind: "choose",
      source: 'age = 15\nif age >= 12 and age <= 17:\n    print("teen")',
      prompt: ["Shartni qisqaroq qanday yozish mumkin?", "How can the condition be shorter?"],
      answers: ["12 <= age <= 17"],
      choices: ["12 <= age <= 17", "age >= 12 or 17", "age in 12..17"],
      hints: [
        ["Python solishtirishlarni zanjir qila oladi.", "Python can chain comparisons."],
        ["Matematikadagidek yoziladi.", "Write it as in math."],
      ],
      feedback: [
        "12 <= age <= 17 ikkala shartni birlashtiradi.",
        "12 <= age <= 17 combines both tests.",
      ],
    },
    challenge: {
      brief: [
        "Kirish: a’zo kartasi bormi (yes/no) va olingan kitoblar soni. Karta yo‘q bo‘lsa “Get a card”. Karta bor va kitoblar 5 tadan kam bo‘lsa “Borrow allowed”, aks holda “Return a book first”.",
        "Input: has a card (yes/no) and books on loan. No card → “Get a card”. With a card and fewer than 5 books → “Borrow allowed”, otherwise “Return a book first”.",
      ],
      criteria: [["5 kitob — chegaraviy holat.", "5 books is the boundary."]],
      starter: 'has_card = input() == "yes"\nbooks = int(input())\n',
      cases: [
        { stdin: "yes\n2", expected: "Borrow allowed" },
        { stdin: "yes\n5", expected: "Return a book first" },
        { stdin: "no\n0", expected: "Get a card" },
      ],
      hints: [
        ["Tashqi if has_card:, ichki if books < 5:", "Outer if has_card:, inner if books < 5:"],
        ["Tashqi else “Get a card” uchun.", "The outer else prints “Get a card”."],
      ],
      solution:
        'has_card = input() == "yes"\nbooks = int(input())\nif has_card:\n    if books < 5:\n        print("Borrow allowed")\n    else:\n        print("Return a book first")\nelse:\n    print("Get a card")',
    },
  },
  "py-grade-rules": {
    id: "py-grade-rules",
    title: ["Oraliqlar bo‘yicha qaror", "Decisions over ranges"],
    objective: [
      "Ballni oraliqlarga ajratib, noto‘g‘ri kiritishni ham hisobga oling.",
      "Map a score to ranges and handle invalid input.",
    ],
    explanation: [
      "Ko‘p qarorlar oraliqqa bog‘liq: 90 va undan yuqori — “a’lo”, 70–89 — “yaxshi”. Avval noto‘g‘ri qiymatni (0 dan kichik yoki 100 dan katta) chiqarib tashlang, keyin yuqoridan pastga tekshiring.",
      "Many decisions depend on ranges: 90+ is excellent, 70–89 good. First rule out invalid values (below 0 or above 100), then test from the top down.",
    ],
    example: {
      caption: ["Harorat holati", "Temperature status"],
      source:
        'temp = 31\nif temp >= 30:\n    print("Hot")\nelif temp >= 15:\n    print("Mild")\nelse:\n    print("Cold")',
    },
    exampleOutput: "Hot",
    mistake: [
      "Oraliqlarni pastdan boshlash: if score >= 50 birinchi tursa, 95 ham “o‘rta” bo‘lib qoladi.",
      "Testing from the bottom: if score >= 50 comes first, 95 is labelled average too.",
    ],
    summary: [
      "Noto‘g‘ri qiymat → keyin eng yuqori oraliq → pastga qarab.",
      "Invalid input first, then the highest range, then downwards.",
    ],
    minutes: 9,
    requires: ["py-branch", "py-nested"],
    practice: {
      kind: "predict",
      source:
        'score = 70\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["B"],
      hints: [
        ["70 >= 90 yolg‘on.", "70 >= 90 is false."],
        ["70 >= 70 rost.", "70 >= 70 is true."],
      ],
      feedback: ["Chegaraviy 70 “B” oralig‘iga kiradi.", "The boundary 70 belongs to B."],
    },
    transfer: {
      kind: "repair",
      source: 'if score >= 50:\n    print("Pass")\nelif score >= 90:\n    print("Excellent")',
      prompt: [
        "Nega “Excellent” hech qachon chiqmaydi? Birinchi shartni qanday yozish kerak? (faqat shartni yozing)",
        "Why is “Excellent” never printed? What should the first condition be? (enter only the condition)",
      ],
      answers: ["score >= 90"],
      hints: [
        ["95 birinchi shartga to‘g‘ri keladi.", "95 already matches the first test."],
        ["Yuqori oraliqni birinchi tekshiring.", "Test the higher range first."],
      ],
      feedback: ["Avval score >= 90, keyin score >= 50.", "First score >= 90, then score >= 50."],
    },
    challenge: {
      brief: [
        "Ballni (0–100) o‘qing. 90+ → “Excellent”, 70–89 → “Good”, 50–69 → “Pass”, 0–49 → “Retry”. Oraliqdan tashqari bo‘lsa “Invalid score”.",
        "Read a score (0–100). 90+ → “Excellent”, 70–89 → “Good”, 50–69 → “Pass”, 0–49 → “Retry”. Outside the range → “Invalid score”.",
      ],
      criteria: [
        [
          "Chegaralar: -1, 0, 49, 50, 89, 90, 100, 101.",
          "Boundaries: -1, 0, 49, 50, 89, 90, 100, 101.",
        ],
      ],
      starter: "score = int(input())\n",
      cases: [
        { stdin: "95", expected: "Excellent" },
        { stdin: "90", expected: "Excellent" },
        { stdin: "89", expected: "Good" },
        { stdin: "50", expected: "Pass" },
        { stdin: "0", expected: "Retry" },
        { stdin: "101", expected: "Invalid score" },
        { stdin: "-1", expected: "Invalid score" },
      ],
      hints: [
        [
          "Birinchi shart: if score < 0 or score > 100:",
          "First test: if score < 0 or score > 100:",
        ],
        ["Keyin elif score >= 90, elif score >= 70 …", "Then elif score >= 90, elif score >= 70 …"],
      ],
      solution:
        'score = int(input())\nif score < 0 or score > 100:\n    print("Invalid score")\nelif score >= 90:\n    print("Excellent")\nelif score >= 70:\n    print("Good")\nelif score >= 50:\n    print("Pass")\nelse:\n    print("Retry")',
    },
  },
};
