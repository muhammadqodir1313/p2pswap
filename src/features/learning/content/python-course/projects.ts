import type { CourseLesson, PracticeItem } from "../course/types";
import type { Words } from "../expanded/types";

/** A short “plan before you code” item shared by projects that only differ in wording. */
function plan(prompt: Words, answers: string[], choices: string[], feedback: Words): PracticeItem {
  return {
    kind: "choose",
    source: "# Reja: kiritish → qayta ishlash → chiqish",
    prompt,
    answers,
    choices,
    hints: [
      ["Qaysi Python vositasi bu vazifaga mos?", "Which Python tool fits this job?"],
      ["Oldingi modullarni eslang.", "Recall the earlier modules."],
    ],
    feedback,
  };
}

/** Module 12: practical projects. Each uses only concepts introduced earlier in the course. */
export const projectLessons: Readonly<Record<string, CourseLesson>> = {
  "proj-temperature": {
    id: "proj-temperature",
    title: ["Loyiha: harorat konvertori", "Project: temperature converter"],
    objective: [
      "Funksiyalar va shartlar bilan Selsiy va Farengeyt o‘rtasida o‘giring.",
      "Convert between Celsius and Fahrenheit with functions and conditions.",
    ],
    explanation: [
      "F = C × 9 / 5 + 32 va C = (F − 32) × 5 / 9. Har bir yo‘nalish uchun alohida funksiya yozing, buyruqni o‘qib kerakli funksiyani chaqiring va natijani bir kasr xonasi bilan chiqaring.",
      "F = C × 9 / 5 + 32 and C = (F − 32) × 5 / 9. Write one function per direction, read a command, call the right function and print one decimal place.",
    ],
    example: {
      caption: ["Bitta o‘girish", "One conversion"],
      source: 'def c_to_f(c):\n    return c * 9 / 5 + 32\n\nprint(f"{c_to_f(36.6):.1f}")',
    },
    exampleOutput: "97.9",
    mistake: [
      "(F - 32) qavssiz yozish: F - 32 * 5 / 9 butunlay boshqa natija beradi.",
      "Dropping the parentheses: F - 32 * 5 / 9 gives a completely different result.",
    ],
    summary: [
      "Formulani funksiyaga o‘rang — uni sinash osonlashadi.",
      "Wrapping the formula in a function makes it easy to test.",
    ],
    minutes: 15,
    requires: ["py-returns", "py-format", "py-precedence"],
    project: {
      goal: [
        "Haroratni ikki yo‘nalishda o‘giradigan dastur.",
        "A program that converts temperature both ways.",
      ],
      milestones: [
        ["c_to_f va f_to_c funksiyalarini yozing.", "Write c_to_f and f_to_c."],
        ["Buyruqni o‘qing: “C 100” yoki “F 212”.", "Read a command: “C 100” or “F 212”."],
        ["Natijani “100.0 C = 212.0 F” ko‘rinishida chiqaring.", "Print “100.0 C = 212.0 F”."],
        ["Noma’lum birlik uchun “Unknown unit”.", "Print “Unknown unit” for other units."],
      ],
      improvements: [
        ["Kelvin qo‘shing.", "Add Kelvin."],
        ["Bir nechta buyruqni “end” gacha o‘qing.", "Read several commands until “end”."],
      ],
    },
    practice: plan(
      ["Formulani qayerga joylashtirish qulay?", "Where should the formula live?"],
      ["def"],
      ["def", "while", "dict"],
      [
        "Funksiya formulani qayta ishlatish va sinashni osonlashtiradi.",
        "A function makes the formula reusable and testable.",
      ],
    ),
    challenge: {
      brief: [
        "Bitta satr: birlik (C yoki F) va qiymat. C bo‘lsa “<c> C = <f> F”, F bo‘lsa “<f> F = <c> C” chiqaring; sonlar bitta kasr xonasi bilan. Boshqa birlik uchun “Unknown unit”.",
        "One line: a unit (C or F) and a value. For C print “<c> C = <f> F”; for F print “<f> F = <c> C”, numbers with one decimal. Any other unit prints “Unknown unit”.",
      ],
      criteria: [
        ["c_to_f(0) = 32.0, f_to_c(212) = 100.0", "c_to_f(0) = 32.0, f_to_c(212) = 100.0"],
        [
          "Funksiyalar tekshiruvda alohida chaqiriladi.",
          "The functions are also called directly by a check.",
        ],
      ],
      starter:
        "def c_to_f(c):\n    pass\n\n\ndef f_to_c(f):\n    pass\n\n\nunit, value = input().split()\nvalue = float(value)\n",
      cases: [
        { stdin: "C 100", expected: "100.0 C = 212.0 F" },
        { stdin: "F 32", expected: "32.0 F = 0.0 C" },
        { stdin: "C -40", expected: "-40.0 C = -40.0 F" },
        { stdin: "K 10", expected: "Unknown unit" },
        { stdin: "C 0", after: 'print(f"{f_to_c(212):.1f}")', expected: "100.0" },
      ],
      hints: [
        ["return c * 9 / 5 + 32", "return c * 9 / 5 + 32"],
        [
          'if unit == "C": … elif unit == "F": … else: …',
          'if unit == "C": … elif unit == "F": … else: …',
        ],
        ['f"{value:.1f} C = {c_to_f(value):.1f} F"', 'f"{value:.1f} C = {c_to_f(value):.1f} F"'],
      ],
      solution:
        'def c_to_f(c):\n    return c * 9 / 5 + 32\n\n\ndef f_to_c(f):\n    return (f - 32) * 5 / 9\n\n\nunit, value = input().split()\nvalue = float(value)\nif unit == "C":\n    print(f"{value:.1f} C = {c_to_f(value):.1f} F")\nelif unit == "F":\n    print(f"{value:.1f} F = {f_to_c(value):.1f} C")\nelse:\n    print("Unknown unit")',
    },
  },
  "proj-expenses": {
    id: "proj-expenses",
    title: ["Loyiha: shaxsiy xarajatlar hisobi", "Project: personal expense tracker"],
    objective: [
      "Xarajatlarni toifalar bo‘yicha jamlab, hisobot chiqaring.",
      "Total expenses by category and print a report.",
    ],
    explanation: [
      "Har yozuv “toifa summa” ko‘rinishida. Lug‘atda toifa bo‘yicha jamlang, umumiy summani hisoblang va eng ko‘p sarflangan toifani toping. Bu sikl, split, lug‘at va sanash naqshini birlashtiradi.",
      "Each record is “category amount”. Total by category in a dictionary, compute the grand total and find the biggest category. It combines loops, split, dictionaries and the counting pattern.",
    ],
    example: {
      caption: ["Toifa bo‘yicha jamlash", "Totals by category"],
      source:
        'totals = {}\nfor line in ["food 20000", "taxi 15000", "food 8000"]:\n    cat, amount = line.split()\n    totals[cat] = totals.get(cat, 0) + int(amount)\nprint(totals)',
    },
    exampleOutput: "{'food': 28000, 'taxi': 15000}",
    mistake: [
      'Summani matn sifatida qo‘shish: "20000" + "8000" = "200008000". int() ni unutmang.',
      'Adding amounts as text: "20000" + "8000" = "200008000". Do not forget int().',
    ],
    summary: [
      "Lug‘at + get(…, 0) — toifali hisobotning asosi.",
      "A dictionary with get(…, 0) is the core of a category report.",
    ],
    minutes: 18,
    requires: ["py-counting", "py-break"],
    project: {
      goal: ["Kunlik xarajatlar bo‘yicha qisqa hisobot.", "A short report of daily spending."],
      milestones: [
        ["Yozuvlarni “end” gacha o‘qing.", "Read records until “end”."],
        ["Toifalar bo‘yicha jamlang.", "Total by category."],
        ["Toifalarni alifbo tartibida chiqaring.", "Print categories alphabetically."],
        ["Jami va eng katta toifani chiqaring.", "Print the total and the top category."],
      ],
      improvements: [
        [
          "Har toifaning ulushini foizda ko‘rsating.",
          "Show each category’s share as a percentage.",
        ],
        ["Kunlik byudjetdan oshganini ogohlantiring.", "Warn when a daily budget is exceeded."],
      ],
    },
    practice: plan(
      [
        "Toifa bo‘yicha summalarni qaysi tuzilmada saqlash qulay?",
        "Which structure suits totals per category?",
      ],
      ["dict"],
      ["list", "dict", "tuple"],
      ["Lug‘at: toifa → summa.", "A dictionary maps category → total."],
    ),
    challenge: {
      brief: [
        "“toifa summa” yozuvlarini “end” gacha o‘qing. Toifalarni alifbo tartibida “toifa: summa” ko‘rinishida, keyin “Total: N” va “Top: toifa” chiqaring. Yozuv bo‘lmasa faqat “No expenses”.",
        "Read “category amount” records until “end”. Print categories alphabetically as “category: amount”, then “Total: N” and “Top: category”. With no records print only “No expenses”.",
      ],
      criteria: [
        [
          "Tenglikda alifbo bo‘yicha birinchi toifa “Top”.",
          "On a tie, the alphabetically first category is Top.",
        ],
      ],
      starter: "totals = {}\n",
      cases: [
        {
          stdin: "food 20000\ntaxi 15000\nfood 8000\nend",
          expected: "food: 28000\ntaxi: 15000\nTotal: 43000\nTop: food",
        },
        { stdin: "end", expected: "No expenses" },
        { stdin: "b 10\na 10\nend", expected: "a: 10\nb: 10\nTotal: 20\nTop: a" },
      ],
      hints: [
        [
          'while True: line = input(); if line == "end": break',
          'while True: line = input(); if line == "end": break',
        ],
        ["for cat in sorted(totals): …", "for cat in sorted(totals): …"],
        [
          "Top: sorted toifalarda qat’iy katta bo‘lsagina yangilang.",
          "Top: update only when strictly greater while scanning sorted categories.",
        ],
      ],
      solution:
        'totals = {}\nwhile True:\n    line = input()\n    if line == "end":\n        break\n    cat, amount = line.split()\n    totals[cat] = totals.get(cat, 0) + int(amount)\nif not totals:\n    print("No expenses")\nelse:\n    top = None\n    for cat in sorted(totals):\n        print(f"{cat}: {totals[cat]}")\n        if top is None or totals[cat] > totals[top]:\n            top = cat\n    print(f"Total: {sum(totals.values())}")\n    print(f"Top: {top}")',
    },
  },
  "proj-grades": {
    id: "proj-grades",
    title: ["Loyiha: baholar tahlilchisi", "Project: student grade analyzer"],
    objective: [
      "O‘quvchilar baholarini funksiyalar bilan tahlil qiling.",
      "Analyse student marks with functions.",
    ],
    explanation: [
      "Har satr “ism baho baho …”. Har o‘quvchining o‘rtacha bahosini hisoblang, uni 90/70/50 chegaralari bo‘yicha darajaga ajrating va sinf o‘rtachasini chiqaring. Har qadamni alohida funksiya qiling.",
      "Each line is “name mark mark …”. Compute each student’s average, label it by the 90/70/50 bands and print the class average. Make each step its own function.",
    ],
    example: {
      caption: ["Bitta o‘quvchi", "One student"],
      source:
        'def average(marks):\n    return sum(marks) / len(marks)\n\nprint(f"{average([90, 85, 100]):.1f}")',
    },
    exampleOutput: "91.7",
    mistake: [
      "O‘rtachani butun bo‘lish // bilan hisoblash: kasr qism yo‘qoladi va daraja noto‘g‘ri chiqishi mumkin.",
      "Averaging with // drops the fraction and can give the wrong band.",
    ],
    summary: [
      "Katta vazifani kichik funksiyalarga bo‘ling.",
      "Split a big task into small functions.",
    ],
    minutes: 18,
    requires: ["py-grade-rules", "py-list-loop", "py-params"],
    project: {
      goal: ["Sinf baholari bo‘yicha hisobot.", "A class marks report."],
      milestones: [
        ["average(marks) funksiyasi.", "An average(marks) function."],
        [
          "band(avg) funksiyasi: Excellent/Good/Pass/Retry.",
          "A band(avg) function: Excellent/Good/Pass/Retry.",
        ],
        ["Har o‘quvchi uchun satr chiqaring.", "Print a line per student."],
        ["Sinf o‘rtachasini qo‘shing.", "Add the class average."],
      ],
      improvements: [
        ["Eng yaxshi o‘quvchini toping.", "Find the top student."],
        ["Baho 0–100 oralig‘ida ekanini tekshiring.", "Validate that marks are within 0–100."],
      ],
    },
    practice: plan(
      [
        "Bitta o‘quvchining baholari qaysi turda saqlanadi?",
        "What type holds one student’s marks?",
      ],
      ["list"],
      ["str", "list", "bool"],
      ["Baholar ro‘yxati — list.", "A list of marks."],
    ),
    challenge: {
      brief: [
        "Birinchi satr — o‘quvchilar soni n. Keyingi n satr: “ism baho baho …”. Har o‘quvchi uchun “ism: o‘rtacha daraja” (o‘rtacha bitta kasr xonasi bilan; 90+ Excellent, 70+ Good, 50+ Pass, aks holda Retry), oxirida “Class: o‘rtacha” (barcha o‘quvchilar o‘rtachalarining o‘rtachasi).",
        "The first line is n. The next n lines are “name mark mark …”. For each student print “name: average band” (one decimal; 90+ Excellent, 70+ Good, 50+ Pass, otherwise Retry), then “Class: average” (the mean of the student averages).",
      ],
      criteria: [
        ["band funksiyasi tekshiruvda alohida chaqiriladi.", "A check also calls band directly."],
      ],
      starter: "def average(marks):\n    pass\n\n\ndef band(avg):\n    pass\n",
      cases: [
        {
          stdin: "2\nLola 90 85 100\nAziz 60 70",
          expected: "Lola: 91.7 Excellent\nAziz: 65.0 Pass\nClass: 78.3",
        },
        { stdin: "1\nSam 40", expected: "Sam: 40.0 Retry\nClass: 40.0" },
        {
          stdin: "0",
          after: "print(band(70), band(69.9), band(90))",
          expected: "Good Pass Excellent",
        },
      ],
      hints: [
        [
          "parts = input().split(); name = parts[0]; marks = [int(x) for x in parts[1:]]",
          "parts = input().split(); name = parts[0]; marks = [int(x) for x in parts[1:]]",
        ],
        ["band: if avg >= 90 … elif avg >= 70 …", "band: if avg >= 90 … elif avg >= 70 …"],
        [
          "O‘rtachalarni ro‘yxatga yig‘ing; n = 0 bo‘lsa Class chiqarmang.",
          "Collect averages in a list; skip Class when n is 0.",
        ],
      ],
      solution:
        'def average(marks):\n    return sum(marks) / len(marks)\n\n\ndef band(avg):\n    if avg >= 90:\n        return "Excellent"\n    if avg >= 70:\n        return "Good"\n    if avg >= 50:\n        return "Pass"\n    return "Retry"\n\n\nn = int(input())\naverages = []\nfor _ in range(n):\n    parts = input().split()\n    avg = average([int(x) for x in parts[1:]])\n    averages.append(avg)\n    print(f"{parts[0]}: {avg:.1f} {band(avg)}")\nif averages:\n    print(f"Class: {average(averages):.1f}")',
    },
  },
  "proj-basket": {
    id: "proj-basket",
    title: ["Loyiha: xarid savatchasi", "Project: shopping basket calculator"],
    objective: [
      "Narxlar lug‘ati va buyurtmalar bilan chegirmali hisob-faktura tuzing.",
      "Build a discounted receipt from a price list and orders.",
    ],
    explanation: [
      "Narxlar lug‘atda. Har buyurtma “mahsulot miqdor”. Har satr summasini hisoblang, jami 100000 dan oshsa 10% chegirma qo‘llang. Noma’lum mahsulotni xabar bilan o‘tkazib yuboring.",
      "Prices live in a dictionary. Each order is “product quantity”. Compute each line, apply 10% off when the subtotal exceeds 100000, and skip unknown products with a message.",
    ],
    example: {
      caption: ["Bitta qator", "One receipt line"],
      source:
        'prices = {"non": 4000, "sut": 12000}\nqty = 3\nprint("non x3 =", prices["non"] * qty)',
    },
    exampleOutput: "non x3 = 12000",
    mistake: [
      "Chegirmani har qatorga alohida qo‘llash. Shart jami summaga bog‘liq: avval jamlang, keyin chegirma.",
      "Applying the discount per line. The rule depends on the subtotal: add up first, then discount.",
    ],
    summary: [
      "Ma’lumot (lug‘at) va qoidalarni (shart) ajratib yozing.",
      "Keep data (the dictionary) apart from rules (conditions).",
    ],
    minutes: 18,
    requires: ["py-dict-loop", "py-break", "py-exceptions"],
    project: {
      goal: ["Do‘kon kassasi uchun oddiy chek.", "A simple shop receipt."],
      milestones: [
        ["Buyurtmalarni “end” gacha o‘qing.", "Read orders until “end”."],
        ["Har qator summasini chiqaring.", "Print each line total."],
        [
          "Noma’lum mahsulotni “Unknown: nom” bilan o‘tkazing.",
          "Skip unknown products with “Unknown: name”.",
        ],
        ["Subtotal, chegirma va jami.", "Subtotal, discount and total."],
      ],
      improvements: [
        ["Miqdor son bo‘lmasa xabar bering.", "Report non-numeric quantities."],
        ["Bir xil mahsulotni bir qatorga birlashtiring.", "Merge repeated products into one line."],
      ],
    },
    practice: plan(
      ["Chegirma qachon hisoblanadi?", "When is the discount calculated?"],
      ["jamidan keyin"],
      ["har qatorda", "jamidan keyin", "boshida"],
      [
        "Chegirma jami summaga bog‘liq, shuning uchun oxirida.",
        "The discount depends on the subtotal, so it comes last.",
      ],
    ),
    challenge: {
      brief: [
        "Narxlar: non 4000, sut 12000, choy 15000, guruch 30000. Buyurtmalarni “end” gacha o‘qing. Har biri uchun “mahsulot xmiqdor = summa”, noma’lum bo‘lsa “Unknown: nom”. So‘ng “Subtotal: N”, “Discount: D” (subtotal > 100000 bo‘lsa 10%, butun qismi), “Total: N-D”.",
        "Prices: non 4000, sut 12000, choy 15000, guruch 30000. Read orders until “end”. For each print “product xqty = amount”, or “Unknown: name”. Then “Subtotal: N”, “Discount: D” (10% when subtotal > 100000, integer part) and “Total: N-D”.",
      ],
      criteria: [["Aynan 100000 da chegirma yo‘q.", "No discount at exactly 100000."]],
      starter:
        'prices = {"non": 4000, "sut": 12000, "choy": 15000, "guruch": 30000}\nsubtotal = 0\n',
      cases: [
        {
          stdin: "non 2\nguruch 3\nchoy 1\nend",
          expected:
            "non x2 = 8000\nguruch x3 = 90000\nchoy x1 = 15000\nSubtotal: 113000\nDiscount: 11300\nTotal: 101700",
        },
        {
          stdin: "sut 1\nolma 2\nend",
          expected: "sut x1 = 12000\nUnknown: olma\nSubtotal: 12000\nDiscount: 0\nTotal: 12000",
        },
        {
          stdin: "guruch 3\nsut 1\nend",
          expected:
            "guruch x3 = 90000\nsut x1 = 12000\nSubtotal: 102000\nDiscount: 10200\nTotal: 91800",
        },
      ],
      hints: [
        ["name, qty = line.split(); qty = int(qty)", "name, qty = line.split(); qty = int(qty)"],
        [
          "discount = subtotal // 10 if subtotal > 100000 else 0",
          "discount = subtotal // 10 if subtotal > 100000 else 0",
        ],
      ],
      solution:
        'prices = {"non": 4000, "sut": 12000, "choy": 15000, "guruch": 30000}\nsubtotal = 0\nwhile True:\n    line = input()\n    if line == "end":\n        break\n    name, qty = line.split()\n    if name not in prices:\n        print(f"Unknown: {name}")\n        continue\n    amount = prices[name] * int(qty)\n    subtotal += amount\n    print(f"{name} x{qty} = {amount}")\ndiscount = subtotal // 10 if subtotal > 100000 else 0\nprint(f"Subtotal: {subtotal}")\nprint(f"Discount: {discount}")\nprint(f"Total: {subtotal - discount}")',
    },
  },
  "proj-words": {
    id: "proj-words",
    title: ["Loyiha: so‘z chastotasi tahlilchisi", "Project: word frequency analyzer"],
    objective: [
      "Matnni tozalab, eng ko‘p uchragan so‘zlarni toping.",
      "Clean a text and find its most frequent words.",
    ],
    explanation: [
      "Matnni kichik harfga o‘tkazing, tinish belgilarini olib tashlang va so‘zlarga ajrating. So‘zlarni lug‘atda sanang va avval soni bo‘yicha kamayish, tenglikda alifbo bo‘yicha tartiblang.",
      "Lowercase the text, strip punctuation and split it into words. Count them in a dictionary, then sort by count descending and alphabetically on ties.",
    ],
    example: {
      caption: ["Tinish belgilarini olib tashlash", "Removing punctuation"],
      source:
        'text = "Salom, dunyo! Salom."\nfor mark in ",.!?":\n    text = text.replace(mark, "")\nprint(text.lower().split())',
    },
    exampleOutput: "['salom', 'dunyo', 'salom']",
    mistake: [
      "“Salom” va “salom,” ni har xil so‘z deb sanash. Avval tozalang va kichik harfga o‘tkazing.",
      "Counting “Salom” and “salom,” as different words. Clean and lowercase first.",
    ],
    summary: ["Tozalash → ajratish → sanash → tartiblash.", "Clean → split → count → sort."],
    minutes: 18,
    requires: ["py-counting", "py-string-methods", "py-tuples"],
    project: {
      goal: ["Matndagi eng ko‘p so‘zlar ro‘yxati.", "A list of a text’s most frequent words."],
      milestones: [
        ["Tinish belgilarini olib tashlang.", "Remove punctuation."],
        ["So‘zlarni sanang.", "Count the words."],
        ["(−son, so‘z) bo‘yicha tartiblang.", "Sort by (−count, word)."],
        ["Eng ko‘p 3 tasini chiqaring.", "Print the top three."],
      ],
      improvements: [
        [
          "“va”, “bu” kabi yordamchi so‘zlarni chiqarib tashlang.",
          "Skip filler words such as “va” and “bu”.",
        ],
        ["Noyob so‘zlar sonini ko‘rsating.", "Show the number of unique words."],
      ],
    },
    practice: plan(
      [
        "So‘zlarni qanday tartiblash kerak: soni bo‘yicha kamayish, tenglikda alifbo. key nima bo‘ladi?",
        "Sort by count descending, then alphabetically. What is the key?",
      ],
      ["(-count, word)"],
      ["(count, word)", "(-count, word)", "word"],
      ["Manfiy son kamayish tartibini beradi.", "The negative count sorts descending."],
    ),
    challenge: {
      brief: [
        "Bitta satr matn. Tinish belgilari (, . ! ? : ;) ni olib tashlang, kichik harfga o‘tkazing. Eng ko‘p uchragan 3 ta so‘zni “so‘z son” ko‘rinishida chiqaring (soni bo‘yicha kamayish, tenglikda alifbo). So‘z kam bo‘lsa borini chiqaring; bo‘sh matn uchun “No words”.",
        "One line of text. Remove , . ! ? : ; and lowercase it. Print the three most frequent words as “word count” (count descending, ties alphabetical). Print fewer if there are fewer words; for empty text print “No words”.",
      ],
      criteria: [["Tenglikda alifbo tartibi.", "Ties are alphabetical."]],
      starter: "text = input()\n",
      cases: [
        {
          stdin: "Olma, nok va olma! Nok va olma.",
          expected: "olma 3\nnok 2\nva 2",
        },
        { stdin: "Salom", expected: "salom 1" },
        { stdin: "!!!", expected: "No words" },
      ],
      hints: [
        [
          'for mark in ",.!?:;": text = text.replace(mark, "")',
          'for mark in ",.!?:;": text = text.replace(mark, "")',
        ],
        [
          "ranked = sorted([(-count, word) for word, count in counts.items()])",
          "ranked = sorted([(-count, word) for word, count in counts.items()])",
        ],
        [
          "for neg, word in ranked[:3]: print(word, -neg)",
          "for neg, word in ranked[:3]: print(word, -neg)",
        ],
      ],
      solution:
        'text = input()\nfor mark in ",.!?:;":\n    text = text.replace(mark, "")\nwords = text.lower().split()\nif not words:\n    print("No words")\nelse:\n    counts = {}\n    for word in words:\n        counts[word] = counts.get(word, 0) + 1\n    ranked = sorted([(-count, word) for word, count in counts.items()])\n    for neg, word in ranked[:3]:\n        print(word, -neg)',
    },
  },
  "proj-quiz": {
    id: "proj-quiz",
    title: ["Loyiha: viktorina dasturi", "Project: quiz application"],
    objective: [
      "Savollar ro‘yxati bilan viktorina o‘tkazing va ballni hisoblang.",
      "Run a quiz from a list of questions and keep score.",
    ],
    explanation: [
      "Savollar (savol, javob) kortejlari ro‘yxatida. Har savolni chiqaring, javobni o‘qing, katta-kichik harf va bo‘sh joylarga qaramay solishtiring, ballni yangilang. Oxirida natija va foizni chiqaring.",
      "Questions are a list of (question, answer) tuples. Print each, read the reply, compare ignoring case and spaces, update the score, and finish with the score and percentage.",
    ],
    example: {
      caption: ["Javobni solishtirish", "Comparing an answer"],
      source: 'answer = "  Toshkent "\nprint(answer.strip().lower() == "toshkent")',
    },
    exampleOutput: "True",
    mistake: [
      "Javobni aynan solishtirish: “toshkent” va “Toshkent ” mos kelmaydi. strip().lower() ishlating.",
      "Comparing answers exactly: “toshkent” and “Toshkent ” do not match. Use strip().lower().",
    ],
    summary: [
      "Ma’lumot ro‘yxatda, mantiq siklda — savollarni qo‘shish oson.",
      "Data in a list and logic in a loop make questions easy to add.",
    ],
    minutes: 15,
    requires: ["py-tuples", "py-string-methods", "py-accumulate"],
    project: {
      goal: ["Konsoldagi qisqa viktorina.", "A short console quiz."],
      milestones: [
        ["Savollarni kortejlar ro‘yxatiga yozing.", "Store questions as a list of tuples."],
        [
          "Har savol uchun javob o‘qing va solishtiring.",
          "Read and compare an answer per question.",
        ],
        ["“Correct” yoki “Answer: …” chiqaring.", "Print “Correct” or “Answer: …”."],
        ["Yakuniy “Score: x/y (p%)”.", "Finish with “Score: x/y (p%)”."],
      ],
      improvements: [
        ["Savollarni aralashtiring (random.shuffle).", "Shuffle questions (random.shuffle)."],
        ["Xato javoblarni oxirida qayta so‘rang.", "Repeat missed questions at the end."],
      ],
    },
    practice: plan(
      [
        "Bitta savol va javob juftligi uchun qaysi tur mos?",
        "Which type fits one question–answer pair?",
      ],
      ["tuple"],
      ["tuple", "set", "int"],
      ["(savol, javob) — kortej.", "(question, answer) is a tuple."],
    ),
    challenge: {
      brief: [
        'Savollar: ("2 + 3 * 2", "8"), ("O‘zbekiston poytaxti", "toshkent"), ("len(\'python\')", "6"). Har savolni chiqaring, javobni o‘qing. To‘g‘ri bo‘lsa “Correct”, aks holda “Answer: <javob>”. Oxirida “Score: x/3 (p%)”, foiz butun son (//).',
        'Questions: ("2 + 3 * 2", "8"), ("O‘zbekiston poytaxti", "toshkent"), ("len(\'python\')", "6"). Print each question, read a reply, then print “Correct” or “Answer: <answer>”. Finish with “Score: x/3 (p%)”, the percentage as an integer (//).',
      ],
      criteria: [
        ["Katta harf va bo‘sh joylar hisobga olinmaydi.", "Case and outer spaces are ignored."],
      ],
      starter:
        'questions = [("2 + 3 * 2", "8"), ("O‘zbekiston poytaxti", "toshkent"), ("len(\'python\')", "6")]\n',
      cases: [
        {
          stdin: "8\n  Toshkent \n5",
          expected:
            "2 + 3 * 2\nCorrect\nO‘zbekiston poytaxti\nCorrect\nlen('python')\nAnswer: 6\nScore: 2/3 (66%)",
        },
        {
          stdin: "10\nsamarqand\n6",
          expected:
            "2 + 3 * 2\nAnswer: 8\nO‘zbekiston poytaxti\nAnswer: toshkent\nlen('python')\nCorrect\nScore: 1/3 (33%)",
        },
      ],
      hints: [
        ["for question, answer in questions:", "for question, answer in questions:"],
        ["reply = input().strip().lower()", "reply = input().strip().lower()"],
        [
          'f"Score: {score}/{len(questions)} ({score * 100 // len(questions)}%)"',
          'f"Score: {score}/{len(questions)} ({score * 100 // len(questions)}%)"',
        ],
      ],
      solution:
        'questions = [("2 + 3 * 2", "8"), ("O‘zbekiston poytaxti", "toshkent"), ("len(\'python\')", "6")]\nscore = 0\nfor question, answer in questions:\n    print(question)\n    reply = input().strip().lower()\n    if reply == answer:\n        print("Correct")\n        score += 1\n    else:\n        print(f"Answer: {answer}")\nprint(f"Score: {score}/{len(questions)} ({score * 100 // len(questions)}%)")',
    },
  },
  "proj-contacts": {
    id: "proj-contacts",
    title: ["Loyiha: kontaktlar boshqaruvchisi", "Project: contact manager"],
    objective: [
      "Klass va lug‘at bilan kontaktlarni qo‘shing, toping va o‘chiring.",
      "Add, find and delete contacts with a class and a dictionary.",
    ],
    explanation: [
      "ContactBook klassi ichida lug‘at: ism → telefon. add, find, remove va list metodlari bor. Buyruqlar satr bo‘yicha keladi; har biri tegishli metodni chaqiradi. Bu OOP, lug‘at va xatoga chidamlilikni birlashtiradi.",
      "A ContactBook class holds a dictionary of name → phone with add, find, remove and list methods. Commands arrive line by line and each calls a method. It combines OOP, dictionaries and robust handling.",
    ],
    example: {
      caption: ["Kitobcha yaratish", "Creating the book"],
      source:
        'class ContactBook:\n    def __init__(self):\n        self.people = {}\n\n    def add(self, name, phone):\n        self.people[name] = phone\n\nbook = ContactBook()\nbook.add("Ali", "901112233")\nprint(book.people)',
    },
    exampleOutput: "{'Ali': '901112233'}",
    mistake: [
      "Telefonni int ga aylantirish: boshidagi 0 lar yo‘qoladi. Telefon — matn.",
      "Converting phone numbers to int drops leading zeros. A phone number is text.",
    ],
    summary: [
      "Klass ma’lumot va amallarni bir joyda saqlaydi.",
      "A class keeps data and operations together.",
    ],
    minutes: 20,
    requires: ["py-methods", "py-dict-loop"],
    project: {
      goal: ["Buyruqlar bilan boshqariladigan telefon kitobchasi.", "A command-driven phone book."],
      milestones: [
        ["ContactBook klassi va add metodi.", "A ContactBook class with add."],
        ["find va remove: yo‘q ism uchun xabar.", "find and remove with a not-found message."],
        ["list: alifbo tartibida.", "list in alphabetical order."],
        ["Buyruqlar siklini yozing.", "Write the command loop."],
      ],
      improvements: [
        [
          "Telefonni faqat raqamlardan iboratligini tekshiring.",
          "Check that phones contain digits only.",
        ],
        ["Qisman nom bo‘yicha qidiruv qo‘shing.", "Add partial-name search."],
      ],
    },
    practice: plan(
      [
        "Ism bo‘yicha tez topish uchun qaysi tuzilma?",
        "Which structure finds a contact by name fastest?",
      ],
      ["dict"],
      ["list", "dict", "str"],
      ["Lug‘at kalit bo‘yicha darhol topadi.", "A dictionary looks up by key directly."],
    ),
    challenge: {
      brief: [
        "Buyruqlar: “add ism telefon” → “Saved”, “find ism” → telefon yoki “Not found”, “remove ism” → “Removed” yoki “Not found”, “list” → har kontakt “ism: telefon” alifbo tartibida yoki “Empty”, “end” → to‘xtash.",
        "Commands: “add name phone” → “Saved”; “find name” → the phone or “Not found”; “remove name” → “Removed” or “Not found”; “list” → each “name: phone” alphabetically or “Empty”; “end” stops.",
      ],
      criteria: [
        [
          "Telefon matn sifatida saqlanadi (0 lar qoladi).",
          "Phones stay text (leading zeros kept).",
        ],
      ],
      starter: "class ContactBook:\n    def __init__(self):\n        self.people = {}\n",
      cases: [
        {
          stdin: "add Ali 0901112233\nadd Lola 0935554433\nfind Ali\nlist\nend",
          expected: "Saved\nSaved\n0901112233\nAli: 0901112233\nLola: 0935554433",
        },
        { stdin: "find Zafar\nremove Zafar\nlist\nend", expected: "Not found\nNot found\nEmpty" },
        { stdin: "add A 1\nremove A\nlist\nend", expected: "Saved\nRemoved\nEmpty" },
      ],
      hints: [
        ["parts = line.split(); command = parts[0]", "parts = line.split(); command = parts[0]"],
        [
          "Metodlar matn qaytarsin, siklda print qiling.",
          "Let methods return text and print it in the loop.",
        ],
        ['self.people.get(name, "Not found")', 'self.people.get(name, "Not found")'],
      ],
      solution:
        'class ContactBook:\n    def __init__(self):\n        self.people = {}\n\n    def add(self, name, phone):\n        self.people[name] = phone\n        return "Saved"\n\n    def find(self, name):\n        return self.people.get(name, "Not found")\n\n    def remove(self, name):\n        if name in self.people:\n            del self.people[name]\n            return "Removed"\n        return "Not found"\n\n    def listing(self):\n        if not self.people:\n            return "Empty"\n        return "\\n".join(f"{n}: {self.people[n]}" for n in sorted(self.people))\n\n\nbook = ContactBook()\nwhile True:\n    parts = input().split()\n    command = parts[0]\n    if command == "end":\n        break\n    if command == "add":\n        print(book.add(parts[1], parts[2]))\n    elif command == "find":\n        print(book.find(parts[1]))\n    elif command == "remove":\n        print(book.remove(parts[1]))\n    elif command == "list":\n        print(book.listing())',
    },
  },
  "proj-inventory": {
    id: "proj-inventory",
    title: ["Loyiha: ombor boshqaruvi simulyatsiyasi", "Project: inventory management simulation"],
    objective: [
      "Kirim-chiqim operatsiyalarini xatolarni tekshirib qayta ishlang.",
      "Process stock in and out operations with error checks.",
    ],
    explanation: [
      "Inventory klassi mahsulot qoldig‘ini saqlaydi. receive miqdorni oshiradi, ship kamaytiradi, ammo yetmasa ValueError ko‘taradi. Asosiy sikl xatoni ushlab, xabar beradi va ishlashda davom etadi.",
      "An Inventory class tracks stock. receive adds, ship removes but raises ValueError when stock is short. The main loop catches the error, reports it and keeps going.",
    ],
    example: {
      caption: ["Yetarli emas", "Not enough stock"],
      source:
        'stock = {"daftar": 3}\ntry:\n    if stock["daftar"] < 5:\n        raise ValueError("not enough daftar")\nexcept ValueError as e:\n    print("Error:", e)',
    },
    exampleOutput: "Error: not enough daftar",
    mistake: [
      "Yetarli bo‘lmasa ham ayirib, manfiy qoldiq hosil qilish. Avval tekshiring, keyin o‘zgartiring.",
      "Subtracting even when stock is short gives negative stock. Check first, then change.",
    ],
    summary: [
      "Qoida metodda (raise), xabar chaqiruvchida (except).",
      "The rule lives in the method (raise); the message in the caller (except).",
    ],
    minutes: 20,
    requires: ["py-raise", "py-methods"],
    project: {
      goal: [
        "Kichik ombor uchun operatsiyalar jurnali.",
        "An operations log for a small warehouse.",
      ],
      milestones: [
        ["Inventory klassi va receive.", "An Inventory class with receive."],
        ["ship: yetmasa ValueError.", "ship raising ValueError when short."],
        ["Buyruqlar siklida xatoni ushlang.", "Catch the error in the command loop."],
        ["Yakuniy qoldiq hisoboti.", "A final stock report."],
      ],
      improvements: [
        ["Minimal qoldiq ogohlantirishi.", "A low-stock warning."],
        ["Operatsiyalar tarixini saqlang.", "Keep a history of operations."],
      ],
    },
    practice: plan(
      ["ship yetarli bo‘lmaganda nima qilishi kerak?", "What should ship do when stock is short?"],
      ["raise ValueError"],
      ["print", "raise ValueError", "return 0"],
      [
        "Xato ko‘tarish chaqiruvchiga muammoni bildiradi.",
        "Raising tells the caller about the problem.",
      ],
    ),
    challenge: {
      brief: [
        "Buyruqlar: “in mahsulot miqdor”, “out mahsulot miqdor”, “end”. out da qoldiq yetmasa “Error: not enough <mahsulot>” chiqaring va qoldiqni o‘zgartirmang. end da qoldiqni alifbo tartibida “mahsulot: miqdor” ko‘rinishida chiqaring (0 lar ham).",
        "Commands: “in product qty”, “out product qty”, “end”. When out exceeds stock print “Error: not enough <product>” and leave stock unchanged. On end print stock alphabetically as “product: qty”, including zeros.",
      ],
      criteria: [
        [
          "Noma’lum mahsulotni out qilish ham “not enough”.",
          "Shipping an unknown product is also “not enough”.",
        ],
        [
          "Inventory.ship tekshiruvda ValueError ko‘taradi.",
          "A check confirms Inventory.ship raises ValueError.",
        ],
      ],
      starter: "class Inventory:\n    def __init__(self):\n        self.stock = {}\n",
      cases: [
        {
          stdin: "in daftar 10\nout daftar 4\nout daftar 7\nin ruchka 3\nend",
          expected: "Error: not enough daftar\ndaftar: 6\nruchka: 3",
        },
        { stdin: "out qalam 1\nend", expected: "Error: not enough qalam" },
        {
          stdin: "end",
          after:
            'inv = Inventory()\ninv.receive("a", 1)\ntry:\n    inv.ship("a", 2)\nexcept ValueError as e:\n    print("raised", inv.stock["a"])',
          expected: "raised 1",
        },
      ],
      hints: [
        [
          "receive: self.stock[name] = self.stock.get(name, 0) + qty",
          "receive: self.stock[name] = self.stock.get(name, 0) + qty",
        ],
        [
          'ship: if self.stock.get(name, 0) < qty: raise ValueError(f"not enough {name}")',
          'ship: if self.stock.get(name, 0) < qty: raise ValueError(f"not enough {name}")',
        ],
        [
          'Siklda: try: inv.ship(...) except ValueError as e: print("Error:", e)',
          'In the loop: try: inv.ship(...) except ValueError as e: print("Error:", e)',
        ],
      ],
      solution:
        'class Inventory:\n    def __init__(self):\n        self.stock = {}\n\n    def receive(self, name, qty):\n        self.stock[name] = self.stock.get(name, 0) + qty\n\n    def ship(self, name, qty):\n        if self.stock.get(name, 0) < qty:\n            raise ValueError(f"not enough {name}")\n        self.stock[name] -= qty\n\n\ninv = Inventory()\nwhile True:\n    parts = input().split()\n    if parts[0] == "end":\n        break\n    action, name, qty = parts[0], parts[1], int(parts[2])\n    if action == "in":\n        inv.receive(name, qty)\n    else:\n        try:\n            inv.ship(name, qty)\n        except ValueError as e:\n            print("Error:", e)\nfor name in sorted(inv.stock):\n    print(f"{name}: {inv.stock[name]}")',
    },
  },
  "proj-hotel": {
    id: "proj-hotel",
    title: ["Loyiha: mehmonxona bron qilish simulyatsiyasi", "Project: hotel booking simulation"],
    objective: [
      "Xonalar, bronlar va narx qoidalarini klasslar bilan modellashtiring.",
      "Model rooms, bookings and pricing rules with classes.",
    ],
    explanation: [
      "Hotel klassi xonalar lug‘atini (raqam → Room) saqlaydi. book(raqam, kechalar) xona bo‘shligini tekshiradi, narxni hisoblaydi va xonani band qiladi; checkout bo‘shatadi. Bu kursdagi hamma narsani birlashtiradi: klass, meros, lug‘at, xatolar va sikl.",
      "A Hotel keeps a dictionary of number → Room. book(number, nights) checks availability, computes the price and marks the room taken; checkout frees it. It uses everything from the course: classes, inheritance, dictionaries, errors and loops.",
    ],
    example: {
      caption: ["Bo‘sh xona", "A free room"],
      source:
        "class Room:\n    def __init__(self, number, price):\n        self.number = number\n        self.price = price\n        self.taken = False\n\nroom = Room(101, 300000)\nprint(room.number, room.taken)",
    },
    exampleOutput: "101 False",
    mistake: [
      "Band xonani qayta bron qilishga ruxsat berish. Holatni (taken) har bronda tekshiring.",
      "Allowing a taken room to be booked again. Check the taken state on every booking.",
    ],
    summary: [
      "Real tizim — holat + qoidalar + xatolarni boshqarish.",
      "A real system is state plus rules plus error handling.",
    ],
    minutes: 25,
    requires: ["py-inheritance", "proj-inventory"],
    project: {
      goal: ["Kichik mehmonxonaning bron tizimi.", "A booking system for a small hotel."],
      milestones: [
        [
          "Room va Suite (har kecha +100000 xizmat).",
          "Room and Suite (+100000 service per night).",
        ],
        [
          "Hotel.book: bo‘shlikni tekshiring va narxni qaytaring.",
          "Hotel.book checks availability and returns the price.",
        ],
        ["Hotel.checkout va xatolar.", "Hotel.checkout and errors."],
        ["Buyruqlar sikli va yakuniy daromad.", "The command loop and final revenue."],
      ],
      improvements: [
        ["Mehmon ismini saqlang.", "Store the guest’s name."],
        ["Kechalar soni bo‘yicha chegirma.", "A discount for long stays."],
      ],
    },
    practice: plan(
      ["Suite qanday yaratiladi?", "How is Suite created?"],
      ["class Suite(Room)"],
      ["class Suite(Room)", "class Room(Suite)", "def Suite(Room)"],
      ["Suite Room dan meros oladi.", "Suite inherits from Room."],
    ),
    challenge: {
      brief: [
        "Xonalar: 101 va 102 oddiy (300000), 201 lyuks Suite (500000 + har kechaga 100000 xizmat). Buyruqlar: “book raqam kechalar” → “Booked raqam: narx” yoki “Error: room raqam is taken” / “Error: no room raqam”; “checkout raqam” → “Free raqam” yoki “Error: room raqam is free”; “end” → “Revenue: jami”.",
        "Rooms: 101 and 102 standard (300000), 201 a Suite (500000 + 100000 service per night). Commands: “book n nights” → “Booked n: price” or “Error: room n is taken” / “Error: no room n”; “checkout n” → “Free n” or “Error: room n is free”; “end” → “Revenue: total”.",
      ],
      criteria: [
        [
          "Xatolar ValueError bilan ko‘tarilib, siklda ushlanadi.",
          "Errors are raised as ValueError and caught in the loop.",
        ],
        ["Daromad faqat muvaffaqiyatli bronlardan.", "Revenue counts successful bookings only."],
      ],
      starter:
        "class Room:\n    def __init__(self, number, price):\n        self.number = number\n        self.price = price\n        self.taken = False\n",
      cases: [
        {
          stdin: "book 101 2\nbook 201 1\nbook 101 1\ncheckout 101\nbook 101 1\nend",
          expected:
            "Booked 101: 600000\nBooked 201: 600000\nError: room 101 is taken\nFree 101\nBooked 101: 300000\nRevenue: 1500000",
        },
        {
          stdin: "book 999 1\ncheckout 102\nend",
          expected: "Error: no room 999\nError: room 102 is free\nRevenue: 0",
        },
      ],
      hints: [
        ["Suite(Room) cost metodini qayta yozadi.", "Suite(Room) overrides a cost method."],
        [
          'Hotel.book: if number not in self.rooms: raise ValueError(f"no room {number}")',
          'Hotel.book: if number not in self.rooms: raise ValueError(f"no room {number}")',
        ],
        [
          'Siklda: try: … except ValueError as e: print("Error:", e)',
          'In the loop: try: … except ValueError as e: print("Error:", e)',
        ],
      ],
      solution:
        'class Room:\n    def __init__(self, number, price):\n        self.number = number\n        self.price = price\n        self.taken = False\n\n    def cost(self, nights):\n        return self.price * nights\n\n\nclass Suite(Room):\n    def __init__(self, number, price, service):\n        super().__init__(number, price)\n        self.service = service\n\n    def cost(self, nights):\n        return (self.price + self.service) * nights\n\n\nclass Hotel:\n    def __init__(self, rooms):\n        self.rooms = {room.number: room for room in rooms}\n        self.revenue = 0\n\n    def room(self, number):\n        if number not in self.rooms:\n            raise ValueError(f"no room {number}")\n        return self.rooms[number]\n\n    def book(self, number, nights):\n        room = self.room(number)\n        if room.taken:\n            raise ValueError(f"room {number} is taken")\n        room.taken = True\n        price = room.cost(nights)\n        self.revenue += price\n        return price\n\n    def checkout(self, number):\n        room = self.room(number)\n        if not room.taken:\n            raise ValueError(f"room {number} is free")\n        room.taken = False\n\n\nhotel = Hotel([Room(101, 300000), Room(102, 300000), Suite(201, 500000, 100000)])\nwhile True:\n    parts = input().split()\n    if parts[0] == "end":\n        break\n    try:\n        number = int(parts[1])\n        if parts[0] == "book":\n            print(f"Booked {number}: {hotel.book(number, int(parts[2]))}")\n        else:\n            hotel.checkout(number)\n            print(f"Free {number}")\n    except ValueError as e:\n        print("Error:", e)\nprint(f"Revenue: {hotel.revenue}")',
    },
  },
};
