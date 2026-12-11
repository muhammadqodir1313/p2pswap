import type { LessonStep } from "../course/types";

/** Modules 2–3 of the Python course (data, operators) in the step format. */
export const stepsB: Readonly<Record<string, readonly LessonStep[]>> = {
  "py-variables": [
    {
      kind: "read",
      text: [
        "= belgisi o‘ngdagi qiymatni hisoblab, chapdagi nomga bog‘laydi. Nom keyin shu qiymatni eslab qoladi.",
        "= works out the value on the right and binds it to the name on the left. The name keeps that value.",
      ],
      code: "queue = 6\nprint(queue)",
      output: "6",
    },
    {
      kind: "read",
      text: [
        "O‘ng tomonda eski qiymatni ishlatish mumkin. Python avval hisoblaydi, keyin nomni yangilaydi.",
        "The right side may use the old value. Python calculates first, then updates the name.",
      ],
      code: "queue = 6\nqueue = queue + 2\nprint(queue)",
      output: "8",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "queue = 6\nqueue = queue + 2\nqueue = queue - 4\nprint(queue)",
      choices: ["4", "6", "8"],
      answer: 0,
      why: ["6 + 2 = 8, keyin 8 - 4 = 4.", "6 + 2 = 8, then 8 - 4 = 4."],
    },
    {
      kind: "read",
      text: [
        "queue + 2 deb yozishning o‘zi qiymatni o‘zgartirmaydi. Natijani saqlash uchun qayta tayinlang.",
        "Writing queue + 2 alone changes nothing. Assign the result back to keep it.",
      ],
      code: "queue = 6\nqueue + 2\nprint(queue)",
      output: "6",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "seats = 10\nseats - 3\nprint(seats)",
      choices: ["7", "10", "3"],
      answer: 1,
      why: [
        "seats - 3 hisoblandi, lekin hech qayerga saqlanmadi. seats hamon 10.",
        "seats - 3 was calculated but not stored. seats is still 10.",
      ],
    },
  ],
  "py-names": [
    {
      kind: "read",
      text: [
        "Nom harf yoki _ bilan boshlanadi, raqam bilan boshlanmaydi va bo‘sh joysiz bo‘ladi.",
        "A name starts with a letter or _, never with a digit, and has no spaces.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi nom to‘g‘ri?", "Which name is valid?"],
      choices: ["2price", "unit price", "unit_price"],
      answer: 2,
      why: [
        "Raqam bilan boshlanish va bo‘sh joy mumkin emas. So‘zlarni _ ajratadi.",
        "No leading digit and no spaces. _ separates the words.",
      ],
    },
    {
      kind: "read",
      text: [
        "So‘zlarni _ bilan ajrating. Yaxshi nom qiymat nimani bildirishini aytadi.",
        "Separate words with _. A good name says what the value means.",
      ],
      code: "unit_price = 2500\nitem_count = 4\ntotal_price = unit_price * item_count\nprint(total_price)",
      output: "10000",
    },
    {
      kind: "read",
      text: [
        "Python katta-kichik harfni farqlaydi: Total va total — ikki xil nom.",
        "Python is case-sensitive: Total and total are two different names.",
      ],
      code: "total = 5\nprint(Total)",
      output: "NameError: name 'Total' is not defined",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "price = 100\nPrice = 200\nprint(price)",
      choices: ["100", "200", "NameError"],
      answer: 0,
      why: [
        "price va Price — alohida nomlar. price ning qiymati 100.",
        "price and Price are separate names. price holds 100.",
      ],
    },
  ],
  "py-types": [
    {
      kind: "read",
      text: [
        'Python turni qiymatga qarab belgilaydi: 4 — int, 4.0 — float, "4" — str, True — bool.',
        'Python picks the type from the value: 4 is int, 4.0 is float, "4" is str, True is bool.',
      ],
      code: 'print(type(4).__name__)\nprint(type("4").__name__)',
      output: "int\nstr",
    },
    {
      kind: "quiz",
      prompt: ["12.5 qaysi turga kiradi?", "What type is 12.5?"],
      choices: ["int", "float", "str"],
      answer: 1,
      why: ["Nuqtali son — float.", "A number with a decimal point is a float."],
    },
    {
      kind: "read",
      text: [
        "Tirnoqdagi raqam — matn. Bir xil ko‘rinsa ham, amallar boshqacha ishlaydi.",
        "Digits in quotes are text. They look the same but operations behave differently.",
      ],
      code: 'print(5 + 5)\nprint("5" + "5")',
      output: "10\n55",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("3" + "4")',
      choices: ["7", "34", "TypeError"],
      answer: 1,
      why: [
        "Ikkalasi ham matn. + matnlarni yonma-yon qo‘yadi.",
        "Both are text. + joins text side by side.",
      ],
    },
    {
      kind: "read",
      text: [
        'Xona kodi "04" raqamga o‘xshaydi, lekin boshidagi nol saqlanishi uchun uni matn qilib yozing.',
        'Room code "04" looks like a number, but write it as text to keep the leading zero.',
      ],
      code: 'room_code = "04"\nopen_today = False\nprint(room_code, open_today)',
      output: "04 False",
    },
  ],
  "py-input": [
    {
      kind: "read",
      text: [
        "input() so‘rov matnini ko‘rsatadi va foydalanuvchi yozgan satrni qaytaradi.",
        "input() shows a prompt and returns the line the user typed.",
      ],
      code: 'name = input("Ismingiz: ")\nprint("Xush kelibsiz,", name)',
    },
    {
      kind: "read",
      text: [
        'Foydalanuvchi 8 yozsa ham, input() "8" matnini qaytaradi. U doim str beradi.',
        'Even if the user types 8, input() returns the text "8". It always gives a str.',
      ],
    },
    {
      kind: "quiz",
      prompt: ["Foydalanuvchi 12 yozdi. x qaysi turda?", "The user typed 12. What type is x?"],
      code: 'x = input("Son: ")',
      choices: ["int", "str", "float"],
      answer: 1,
      why: ["input() har doim matn qaytaradi.", "input() always returns text."],
    },
    {
      kind: "quiz",
      prompt: [
        "Foydalanuvchi 12 va 3 yozdi. Nima chiqadi?",
        "The user typed 12 and 3. What is printed?",
      ],
      code: "a = input()\nb = input()\nprint(a + b)",
      choices: ["15", "123", "12 3"],
      answer: 1,
      why: ['"12" + "3" — ikki matn yonma-yon: 123.', '"12" + "3" joins two texts: 123.'],
    },
    {
      kind: "read",
      text: [
        "Son bilan hisoblash uchun matnni songa aylantirish kerak. Buni keyingi darsda ko‘rasiz.",
        "To calculate with a number, convert the text first. The next lesson shows how.",
      ],
    },
  ],
  "py-convert": [
    {
      kind: "read",
      text: [
        "int() raqamli matndan butun son yasaydi. Shundan keyin u bilan hisoblash mumkin.",
        "int() turns digit text into a whole number. Then you can calculate with it.",
      ],
      code: 'raw = "12"\nprint(int(raw) + 1)',
      output: "13",
    },
    {
      kind: "read",
      text: [
        "Matn raqam shaklida bo‘lmasa, int() ValueError beradi.",
        "If the text is not in number form, int() raises ValueError.",
      ],
      code: 'print(int("twelve"))',
      output: "ValueError: invalid literal for int() with base 10: 'twelve'",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print(int("12.5"))',
      choices: ["12", "12.5", "ValueError"],
      answer: 2,
      why: [
        "int() faqat butun son matnini qabul qiladi. Kasr uchun float() kerak.",
        "int() accepts only whole-number text. Use float() for decimals.",
      ],
    },
    {
      kind: "read",
      text: [
        "try ichida aylantirishga urinib ko‘ring. Xato bo‘lsa, except ValueError foydali xabar chiqaradi.",
        "Try the conversion inside try. If it fails, except ValueError prints a helpful message.",
      ],
      code: 'raw = "abc"\ntry:\n    print(int(raw) + 1)\nexcept ValueError:\n    print("Butun son kiriting.")',
      output: "Butun son kiriting.",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'raw = "7"\ntry:\n    print(int(raw) * 2)\nexcept ValueError:\n    print("Xato")',
      choices: ["14", "77", "Xato"],
      answer: 0,
      why: [
        '"7" songa aylandi, 7 * 2 = 14. except bajarilmadi.',
        '"7" became a number and 7 * 2 = 14. except did not run.',
      ],
    },
  ],
  "py-float": [
    {
      kind: "read",
      text: [
        "Kasr sonlar float turida saqlanadi. / bo‘lish har doim float beradi.",
        "Decimal numbers are stored as float. / division always gives a float.",
      ],
      code: "print(14 / 3)",
      output: "4.666666666666667",
    },
    {
      kind: "read",
      text: [
        "round(qiymat, 2) sonni kerakli xonagacha yaxlitlaydi.",
        "round(value, 2) rounds a number to the digits you need.",
      ],
      code: "average = 14 / 3\nprint(round(average, 1))",
      output: "4.7",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(round(2.345, 1))",
      choices: ["2.3", "2.35", "2"],
      answer: 0,
      why: ["Bir xonagacha yaxlitlandi: 2.345 → 2.3.", "Rounded to one digit: 2.345 → 2.3."],
    },
    {
      kind: "read",
      text: [
        "Kompyuter ba’zi kasrlarni aniq saqlay olmaydi. Shuning uchun natija biroz farq qilishi mumkin.",
        "A computer cannot store some decimals exactly, so a result may be slightly off.",
      ],
      code: "print(0.1 + 0.2)",
      output: "0.30000000000000004",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(0.1 + 0.2 == 0.3)",
      choices: ["True", "False", "0.3"],
      answer: 1,
      why: [
        "0.1 + 0.2 aniq 0.3 emas. Kasrlarni avval yaxlitlab, keyin solishtiring.",
        "0.1 + 0.2 is not exactly 0.3. Round decimals before comparing.",
      ],
    },
  ],
  "py-arithmetic": [
    {
      kind: "read",
      text: [
        "+, -, * odatdagidek ishlaydi. / bo‘lish natijasini float qilib qaytaradi.",
        "+, - and * work as usual. / returns the division result as a float.",
      ],
      code: "print(26 / 5)",
      output: "5.2",
    },
    {
      kind: "read",
      text: [
        "// to‘liq guruhlar sonini, % esa qolgan miqdorni beradi.",
        "// gives the number of full groups and % gives what is left over.",
      ],
      code: "pictures, per_page = 26, 5\nprint(pictures // per_page)\nprint(pictures % per_page)",
      output: "5\n1",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(17 // 4)",
      choices: ["4", "4.25", "1"],
      answer: 0,
      why: ["17 ichida 4 to‘rt marta to‘liq bor.", "4 fits into 17 four whole times."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(17 % 4)",
      choices: ["4", "1", "13"],
      answer: 1,
      why: ["4 * 4 = 16, qoldiq 17 - 16 = 1.", "4 * 4 = 16, remainder 17 - 16 = 1."],
    },
    {
      kind: "read",
      text: [
        "% juft-toqni tekshirishga qulay: son % 2 natijasi 0 bo‘lsa, son juft.",
        "% is handy for even/odd: if number % 2 is 0, the number is even.",
      ],
      code: "print(10 % 2)\nprint(7 % 2)",
      output: "0\n1",
    },
  ],
  "py-precedence": [
    {
      kind: "read",
      text: [
        "Python matematikadagi tartibga amal qiladi: avval qavs, keyin **, so‘ng * / // %, oxirida + va -.",
        "Python follows maths order: brackets, then **, then * / // %, and + and - last.",
      ],
      code: "print(2 + 3 * 4)",
      output: "14",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print((2 + 3) * 4)",
      choices: ["14", "20", "24"],
      answer: 1,
      why: ["Qavs birinchi: 5 * 4 = 20.", "Brackets first: 5 * 4 = 20."],
    },
    {
      kind: "read",
      text: [
        "a + b / 2 o‘rtacha emas: avval b / 2 hisoblanadi. O‘rtacha uchun (a + b) / 2 yozing.",
        "a + b / 2 is not the average: b / 2 runs first. Write (a + b) / 2.",
      ],
      code: "a, b = 4, 8\nprint(a + b / 2)\nprint((a + b) / 2)",
      output: "8.0\n6.0",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "price = 120\nprint(price - price * 25 // 100)",
      choices: ["90", "0", "2250"],
      answer: 0,
      why: [
        "Avval 120 * 25 // 100 = 30, keyin 120 - 30 = 90.",
        "First 120 * 25 // 100 = 30, then 120 - 30 = 90.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tartibga shubha bo‘lsa, qavs qo‘ying. Qavs kodni o‘qishni ham osonlashtiradi.",
        "If unsure about order, add brackets. They also make code easier to read.",
      ],
    },
  ],
  "py-assign-ops": [
    {
      kind: "read",
      text: [
        "x += 3 — bu x = x + 3 ning qisqa yozuvi. -=, *=, //= ham shunday ishlaydi.",
        "x += 3 is short for x = x + 3. -=, *= and //= work the same way.",
      ],
      code: "balance = 50000\nbalance -= 12000\nprint(balance)",
      output: "38000",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "balance = 50000\nbalance -= 12000\nbalance += 5000\nprint(balance)",
      choices: ["43000", "38000", "67000"],
      answer: 0,
      why: [
        "50000 - 12000 = 38000, keyin + 5000 = 43000.",
        "50000 - 12000 = 38000, then + 5000 = 43000.",
      ],
    },
    {
      kind: "read",
      text: [
        "Hisoblagich va jami summani yangilashda += eng ko‘p ishlatiladi.",
        "+= is most often used to update counters and running totals.",
      ],
      code: "count = 0\ncount += 1\ncount += 1\nprint(count)",
      output: "2",
    },
    {
      kind: "read",
      text: [
        "Ehtiyot bo‘ling: x =+ 3 bu x = +3 degani. x shunchaki 3 bo‘lib qoladi.",
        "Careful: x =+ 3 means x = +3. x simply becomes 3.",
      ],
      code: "x = 10\nx =+ 3\nprint(x)",
      output: "3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "points = 4\npoints *= 3\nprint(points)",
      choices: ["7", "12", "43"],
      answer: 1,
      why: ["points = 4 * 3 = 12.", "points = 4 * 3 = 12."],
    },
  ],
  "py-format": [
    {
      kind: "read",
      text: [
        "f prefiksli satrda {} ichidagi ifoda hisoblanib, matnga qo‘shiladi.",
        "In a string with the f prefix, the expression inside {} is worked out and put into the text.",
      ],
      code: 'plant = "Rayhon"\nprint(f"O‘simlik: {plant}")',
      output: "O‘simlik: Rayhon",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'n = 3\nprint(f"{n * 2} ta")',
      choices: ["6 ta", "{n * 2} ta", "n * 2 ta"],
      answer: 0,
      why: [
        "{} ichidagi ifoda hisoblandi: 3 * 2 = 6.",
        "The expression in {} was worked out: 3 * 2 = 6.",
      ],
    },
    {
      kind: "read",
      text: [
        ":.1f kasr qismini bir xonada ko‘rsatadi. Qiymat o‘zgarmaydi, faqat ko‘rinishi formatlanadi.",
        ":.1f shows one decimal digit. The value stays the same; only its display changes.",
      ],
      code: 'height = 12.34\nprint(f"{height:.1f} sm")',
      output: "12.3 sm",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'price = 4.5\nprint(f"{price:.2f}")',
      choices: ["4.5", "4.50", "4"],
      answer: 1,
      why: [":.2f har doim ikki xona ko‘rsatadi.", ":.2f always shows two digits."],
    },
    {
      kind: "read",
      text: [
        "f harfini unutsangiz, {} oddiy matn bo‘lib qoladi va o‘zi chiqadi.",
        "Forget the f and {} stays plain text and is printed as is.",
      ],
      code: 'plant = "Rayhon"\nprint("{plant}")',
      output: "{plant}",
    },
  ],
  "py-math": [
    {
      kind: "read",
      text: [
        "math moduli Python bilan birga keladi. Uni import math bilan ulang.",
        "The math module comes with Python. Load it with import math.",
      ],
      code: "import math\nprint(math.sqrt(49))",
      output: "7.0",
    },
    {
      kind: "read",
      text: [
        "math.ceil yuqoriga, math.floor pastga yaxlitlaydi.",
        "math.ceil rounds up and math.floor rounds down.",
      ],
      code: "import math\nprint(math.ceil(2.1))\nprint(math.floor(2.9))",
      output: "3\n2",
    },
    {
      kind: "quiz",
      prompt: [
        "45 o‘quvchi, avtobusda 20 o‘rin. Nechta avtobus kerak?",
        "45 students, 20 seats per bus. How many buses?",
      ],
      code: "import math\nprint(math.ceil(45 / 20))",
      choices: ["2", "3", "2.25"],
      answer: 1,
      why: [
        "45 / 20 = 2.25. Qolgan 5 kishiga ham avtobus kerak, shuning uchun yuqoriga: 3.",
        "45 / 20 = 2.25. The last 5 still need a bus, so round up: 3.",
      ],
    },
    {
      kind: "read",
      text: [
        "import math yozilmasa, Python math nomini tanimaydi.",
        "Without import math, Python does not know the name math.",
      ],
      code: "print(math.pi)",
      output: "NameError: name 'math' is not defined",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "import math\nprint(math.floor(7.8))",
      choices: ["7", "8", "7.8"],
      answer: 0,
      why: ["floor pastga yaxlitlaydi: 7.", "floor rounds down: 7."],
    },
  ],
};
