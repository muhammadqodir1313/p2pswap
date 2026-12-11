import type { LessonStep } from "../course/types";

/** Modules 4–6 of the Python course (conditions, loops, strings) in the step format. */
export const stepsC: Readonly<Record<string, readonly LessonStep[]>> = {
  "py-compare": [
    {
      kind: "read",
      text: [
        "Taqqoslash True yoki False beradi. >= — katta yoki teng, <= — kichik yoki teng.",
        "A comparison gives True or False. >= means greater or equal, <= means less or equal.",
      ],
      code: "age = 12\nprint(age >= 12)\nprint(age > 12)",
      output: "True\nFalse",
    },
    {
      kind: "read",
      text: [
        "== tenglikni, != teng emaslikni tekshiradi. == ni qiymat beruvchi = bilan aralashtirmang.",
        "== checks equality and != checks inequality. Do not mix == up with =, which assigns.",
      ],
      code: "age = 12\nprint(age == 12)\nprint(age != 12)",
      output: "True\nFalse",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "score = 70\nprint(score >= 70)",
      choices: ["True", "False", "70"],
      answer: 0,
      why: ["70 >= 70 rost, chunki teng ham kiradi.", "70 >= 70 is true because equal counts."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(5 != 5)",
      choices: ["True", "False", "5"],
      answer: 1,
      why: ['5 va 5 teng, demak "teng emas" yolg‘on.', '5 equals 5, so "not equal" is false.'],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi satr tenglikni tekshiradi?", "Which line checks equality?"],
      choices: ["age = 12", "age == 12", "age =! 12"],
      answer: 1,
      why: ["== tekshiradi, = esa qiymat beradi.", "== checks; = assigns a value."],
    },
  ],
  "py-boolean": [
    {
      kind: "read",
      text: [
        "and ikkala shart rost bo‘lganda True beradi.",
        "and gives True only when both conditions are true.",
      ],
      code: "free = True\nenough_space = False\nprint(free and enough_space)",
      output: "False",
    },
    {
      kind: "read",
      text: [
        "or uchun kamida bittasi rost bo‘lsa yetadi. not natijani teskarisiga aylantiradi.",
        "or needs at least one true condition. not flips the result.",
      ],
      code: "print(True or False)\nprint(not True)",
      output: "True\nFalse",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "age = 15\nprint(age > 12 and age < 18)",
      choices: ["True", "False", "15"],
      answer: 0,
      why: [
        "15 > 12 rost va 15 < 18 rost — and True.",
        "15 > 12 and 15 < 18 are both true, so and is True.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "rain = False\nsnow = False\nprint(rain or snow)",
      choices: ["True", "False", "None"],
      answer: 1,
      why: [
        "Ikkalasi ham yolg‘on, or uchun bitta rost kerak edi.",
        "Both are false; or needed at least one true.",
      ],
    },
    {
      kind: "read",
      text: [
        "Xonani band qilish uchun ikkala shart kerak: xona bo‘sh va joy yetarli. Bunday holda and ishlating.",
        "To book a room you need both: the room is free and it is big enough. Use and here.",
      ],
    },
  ],
  "py-branch": [
    {
      kind: "read",
      text: [
        "if sharti rost bo‘lsa, uning ostidagi surilgan satrlar bajariladi.",
        "If the if condition is true, the indented lines under it run.",
      ],
      code: 'seats = 0\nif seats == 0:\n    print("Joy qolmadi")',
      output: "Joy qolmadi",
    },
    {
      kind: "read",
      text: [
        "elif keyingi shartni tekshiradi, else esa hech biri rost bo‘lmaganda ishlaydi. Faqat birinchi rost tarmoq bajariladi.",
        "elif checks the next condition and else runs when none is true. Only the first true branch runs.",
      ],
      code: 'seats = 1\nif seats == 0:\n    print("Joy qolmadi")\nelif seats == 1:\n    print("Bitta joy qoldi")\nelse:\n    print("Joy bor")',
      output: "Bitta joy qoldi",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'seats = 5\nif seats == 0:\n    print("A")\nelif seats == 1:\n    print("B")\nelse:\n    print("C")',
      choices: ["A", "B", "C"],
      answer: 2,
      why: ["5 na 0, na 1 — shuning uchun else ishladi.", "5 is neither 0 nor 1, so else ran."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'x = 10\nif x > 5:\n    print("katta")\nelif x > 1:\n    print("o‘rta")',
      choices: ["katta", "o‘rta", "katta\no‘rta"],
      answer: 0,
      why: [
        "Birinchi rost tarmoq bajarildi, qolgan elif tekshirilmadi.",
        "The first true branch ran; the elif was skipped.",
      ],
    },
    {
      kind: "read",
      text: [
        "Surish (4 ta bo‘sh joy) qaysi satrlar tarmoqqa tegishli ekanini ko‘rsatadi. Surish xato bo‘lsa, IndentationError chiqadi.",
        "Indentation (4 spaces) shows which lines belong to a branch. Wrong indentation gives IndentationError.",
      ],
    },
  ],
  "py-nested": [
    {
      kind: "read",
      text: [
        'Ba’zan ikkinchi savol faqat birinchisiga "ha" javob bo‘lsa beriladi. Unda ichki if yana surib yoziladi.',
        "Sometimes the second question only matters if the first answer is yes. Then the inner if is indented further.",
      ],
      code: 'has_card = True\nbooks = 3\nif has_card:\n    if books < 5:\n        print("Olish mumkin")',
      output: "Olish mumkin",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'has_card = True\nbooks = 6\nif has_card:\n    if books < 5:\n        print("Olish mumkin")\n    else:\n        print("Avval qaytaring")\nelse:\n    print("Karta oling")',
      choices: ["Olish mumkin", "Avval qaytaring", "Karta oling"],
      answer: 1,
      why: [
        "Karta bor, lekin 6 < 5 yolg‘on — ichki else ishladi.",
        "There is a card, but 6 < 5 is false, so the inner else ran.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'has_card = False\nbooks = 1\nif has_card:\n    if books < 5:\n        print("Olish mumkin")\nelse:\n    print("Karta oling")',
      choices: ["Olish mumkin", "Karta oling", ["Hech narsa chiqmaydi", "Nothing"]],
      answer: 1,
      why: [
        "Tashqi shart yolg‘on, ichki if umuman tekshirilmadi.",
        "The outer condition is false, so the inner if never ran.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ichma-ichlik chuqurlashsa, and bilan soddalashtiring: ikki if o‘rniga bitta shart.",
        "If nesting gets deep, simplify with and: one condition instead of two ifs.",
      ],
      code: 'has_card = True\nbooks = 3\nif has_card and books < 5:\n    print("Olish mumkin")',
      output: "Olish mumkin",
    },
  ],
  "py-grade-rules": [
    {
      kind: "read",
      text: [
        "Ko‘p qarorlar oraliqqa bog‘liq. Yuqoridan pastga tekshiring: birinchi rost shart javobni beradi.",
        "Many decisions depend on ranges. Check from the top down: the first true condition gives the answer.",
      ],
      code: 'temp = 31\nif temp >= 30:\n    print("Issiq")\nelif temp >= 15:\n    print("Mo‘tadil")\nelse:\n    print("Sovuq")',
      output: "Issiq",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'temp = 20\nif temp >= 30:\n    print("Issiq")\nelif temp >= 15:\n    print("Mo‘tadil")\nelse:\n    print("Sovuq")',
      choices: ["Issiq", "Mo‘tadil", "Sovuq"],
      answer: 1,
      why: ["20 >= 30 yolg‘on, 20 >= 15 rost.", "20 >= 30 is false; 20 >= 15 is true."],
    },
    {
      kind: "read",
      text: [
        "Tartib muhim. Kichik chegarani birinchi qo‘ysangiz, katta qiymatlar ham shu tarmoqqa tushib qoladi.",
        "Order matters. Put the low limit first and big values fall into that branch too.",
      ],
      code: 'score = 95\nif score >= 70:\n    print("yaxshi")\nelif score >= 90:\n    print("a’lo")',
      output: "yaxshi",
    },
    {
      kind: "read",
      text: [
        "Avval noto‘g‘ri qiymatni chiqarib tashlang: 0 dan kichik yoki 100 dan katta ball — xato.",
        "Rule out bad values first: a score below 0 or above 100 is an error.",
      ],
      code: 'score = 120\nif score < 0 or score > 100:\n    print("Noto‘g‘ri ball")\nelif score >= 90:\n    print("a’lo")',
      output: "Noto‘g‘ri ball",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'score = 90\nif score >= 90:\n    print("a’lo")\nelif score >= 70:\n    print("yaxshi")',
      choices: ["a’lo", "yaxshi", "a’lo\nyaxshi"],
      answer: 0,
      why: [
        "90 >= 90 rost — chegaraning o‘zi ham kiradi.",
        "90 >= 90 is true: the limit itself counts.",
      ],
    },
  ],
  "py-decisions": [
    {
      kind: "read",
      text: [
        "Bosmaxona 25 ta va undan ko‘p nusxaga guruh narxini beradi. Qoida: copies >= 25.",
        "A print shop gives a group rate for 25 copies or more. The rule: copies >= 25.",
      ],
      code: 'copies = 30\nif copies >= 25:\n    print("Guruh narxi")\nelse:\n    print("Oddiy narx")',
      output: "Guruh narxi",
    },
    {
      kind: "read",
      text: [
        "Qoidani chegarada tekshiring: 24, 25 va 26. Xatolar ko‘pincha aynan chegarada bo‘ladi.",
        "Test the rule at the edge: 24, 25 and 26. Bugs often sit exactly at the edge.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'copies = 25\nif copies > 25:\n    print("Guruh narxi")\nelse:\n    print("Oddiy narx")',
      choices: ["Guruh narxi", "Oddiy narx", "25"],
      answer: 1,
      why: [
        '25 > 25 yolg‘on. Qoida "25 va ko‘p" edi, demak >= kerak edi.',
        '25 > 25 is false. The rule said "25 or more", so >= was needed.',
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'copies = 24\nif copies >= 25:\n    print("Guruh narxi")\nelse:\n    print("Oddiy narx")',
      choices: ["Guruh narxi", "Oddiy narx", "24"],
      answer: 1,
      why: ["24 chegaradan bitta kam.", "24 is one below the limit."],
    },
    {
      kind: "read",
      text: [
        "Shartni yozishdan oldin kutilgan javoblarni yozing: 24 → oddiy, 25 → guruh, 26 → guruh. Keyin kodni tekshiring.",
        "Before writing the condition, write the expected answers: 24 → standard, 25 → group, 26 → group. Then test the code.",
      ],
    },
  ],
  "py-for": [
    {
      kind: "read",
      text: [
        "for ketma-ketlikdan qiymatlarni navbat bilan oladi va har biri uchun tanani bajaradi.",
        "for takes values from a sequence one by one and runs the body for each.",
      ],
      code: 'for fruit in ["olma", "nok"]:\n    print(fruit)',
      output: "olma\nnok",
    },
    {
      kind: "read",
      text: [
        "range(1, 4) 1 dan boshlanadi va 4 ga yetmasdan to‘xtaydi: 1, 2, 3.",
        "range(1, 4) starts at 1 and stops before 4: 1, 2, 3.",
      ],
      code: 'for day in range(1, 4):\n    print("Kun", day)',
      output: "Kun 1\nKun 2\nKun 3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "for n in range(1, 3):\n    print(n)",
      choices: ["1\n2", "1\n2\n3", "2\n3"],
      answer: 0,
      why: ["To‘xtash qiymati 3 kirmaydi.", "The stop value 3 is not included."],
    },
    {
      kind: "quiz",
      prompt: ["Tana necha marta bajariladi?", "How many times does the body run?"],
      code: 'for i in range(1, 6):\n    print("salom")',
      choices: ["5", "6", "4"],
      answer: 0,
      why: ["1, 2, 3, 4, 5 — besh qiymat.", "1, 2, 3, 4, 5 — five values."],
    },
    {
      kind: "read",
      text: [
        "Tana — for ostidagi surilgan satrlar. Surilmagan satr sikldan keyin bir marta bajariladi.",
        "The body is the indented lines under for. An unindented line runs once, after the loop.",
      ],
      code: 'for n in range(2):\n    print("ichida")\nprint("tugadi")',
      output: "ichida\nichida\ntugadi",
    },
  ],
  "py-range": [
    {
      kind: "read",
      text: [
        "range(5) 0 dan boshlanadi: 0, 1, 2, 3, 4. To‘xtash qiymati hech qachon kirmaydi.",
        "range(5) starts at 0: 0, 1, 2, 3, 4. The stop value is never included.",
      ],
      code: "print(list(range(5)))",
      output: "[0, 1, 2, 3, 4]",
    },
    {
      kind: "read",
      text: [
        "Uchinchi son — qadam. range(2, 11, 2) ikkitadan sanaydi.",
        "The third number is the step. range(2, 11, 2) counts in twos.",
      ],
      code: "print(list(range(2, 11, 2)))",
      output: "[2, 4, 6, 8, 10]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(list(range(3)))",
      choices: ["[0, 1, 2]", "[1, 2, 3]", "[0, 1, 2, 3]"],
      answer: 0,
      why: ["0 dan boshlanadi, 3 kirmaydi.", "It starts at 0 and 3 is not included."],
    },
    {
      kind: "read",
      text: ["Qadam manfiy bo‘lsa, sanoq kamayadi.", "With a negative step the count goes down."],
      code: "print(list(range(10, 0, -2)))",
      output: "[10, 8, 6, 4, 2]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print(list(range(5, 0, -1)))",
      choices: ["[5, 4, 3, 2, 1]", "[5, 4, 3, 2, 1, 0]", "[]"],
      answer: 0,
      why: ["5 dan pastga, 0 ga yetmasdan to‘xtaydi.", "Down from 5, stopping before 0."],
    },
  ],
  "py-while": [
    {
      kind: "read",
      text: [
        "while sharti rost turguncha tana takrorlanadi.",
        "while repeats its body as long as the condition stays true.",
      ],
      code: 'tasks = 3\nwhile tasks > 0:\n    print("Qoldi:", tasks)\n    tasks -= 1',
      output: "Qoldi: 3\nQoldi: 2\nQoldi: 1",
    },
    {
      kind: "read",
      text: [
        "Holatni har qadamda yangilang. tasks -= 1 bo‘lmasa, shart doim rost bo‘lib, sikl to‘xtamaydi.",
        "Update the state each time. Without tasks -= 1 the condition stays true and the loop never ends.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "n = 1\nwhile n < 10:\n    n *= 2\nprint(n)",
      choices: ["8", "16", "10"],
      answer: 1,
      why: [
        "1 → 2 → 4 → 8 → 16. 16 < 10 yolg‘on, sikl to‘xtadi.",
        "1 → 2 → 4 → 8 → 16. 16 < 10 is false, so the loop stopped.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Tana necha marta bajariladi?", "How many times does the body run?"],
      code: 'tasks = 0\nwhile tasks > 0:\n    print("ish")\n    tasks -= 1',
      choices: ["0", "1", ["Cheksiz", "Forever"]],
      answer: 0,
      why: [
        "Boshida 0 > 0 yolg‘on, tana birorta ham bajarilmaydi.",
        "0 > 0 is false from the start, so the body never runs.",
      ],
    },
    {
      kind: "read",
      text: [
        "Nechta aylanish kerakligi oldindan ma’lum bo‘lsa — for, shart bajarilguncha bo‘lsa — while.",
        "When you know how many rounds, use for; when you loop until a condition, use while.",
      ],
    },
  ],
  "py-accumulate": [
    {
      kind: "read",
      text: [
        "Yig‘indi uchun sikldan oldin total = 0 bering. Har aylanishda total += qiymat.",
        "For a sum, set total = 0 before the loop. Each round, total += value.",
      ],
      code: "total = 0\nfor price in [3000, 5000, 2000]:\n    total += price\nprint(total)",
      output: "10000",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "total = 0\nfor n in [1, 2, 3, 4]:\n    total += n\nprint(total)",
      choices: ["4", "10", "1234"],
      answer: 1,
      why: ["1 + 2 + 3 + 4 = 10.", "1 + 2 + 3 + 4 = 10."],
    },
    {
      kind: "read",
      text: [
        "Shartli hisoblagich: if ichida count += 1. Faqat shartga mos qiymatlar sanaladi.",
        "A conditional counter: count += 1 inside an if. Only matching values are counted.",
      ],
      code: "count = 0\nfor day in [4000, 9000, 12000, 3000]:\n    if day >= 8000:\n        count += 1\nprint(count)",
      output: "2",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "count = 0\nfor mark in [5, 3, 4, 5]:\n    if mark == 5:\n        count += 1\nprint(count)",
      choices: ["2", "4", "5"],
      answer: 0,
      why: ["Faqat ikkita 5 bor.", "There are only two 5s."],
    },
    {
      kind: "read",
      text: [
        "total = 0 ni sikl ichiga qo‘ysangiz, u har aylanishda nolga qaytadi va yig‘indi yo‘qoladi.",
        "Put total = 0 inside the loop and it resets every round, losing the sum.",
      ],
      code: "for n in [1, 2, 3]:\n    total = 0\n    total += n\nprint(total)",
      output: "3",
    },
  ],
  "py-break": [
    {
      kind: "read",
      text: [
        "break siklni darhol tugatadi. Kerakli narsa topilganda qulay.",
        "break ends the loop at once. Handy when you have found what you need.",
      ],
      code: 'for n in [4, 7, -2, 5]:\n    if n < 0:\n        print("Topildi", n)\n        break\n    print("OK", n)',
      output: "OK 4\nOK 7\nTopildi -2",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "for n in [1, 2, 3, 4]:\n    if n == 3:\n        break\n    print(n)",
      choices: ["1\n2", "1\n2\n3", "1\n2\n4"],
      answer: 0,
      why: ["3 da sikl to‘xtadi, 3 chiqmadi.", "The loop stopped at 3, so 3 was not printed."],
    },
    {
      kind: "read",
      text: [
        "continue joriy aylanishning qolgan qismini o‘tkazib, keyingisiga o‘tadi.",
        "continue skips the rest of this round and moves to the next one.",
      ],
      code: "for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)",
      output: "1\n3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "for n in [5, -1, 6]:\n    if n < 0:\n        continue\n    print(n)",
      choices: ["5\n6", "5", "5\n-1\n6"],
      answer: 0,
      why: ["-1 o‘tkazib yuborildi, sikl esa davom etdi.", "-1 was skipped and the loop went on."],
    },
    {
      kind: "read",
      text: [
        "while True + break — to‘xtash so‘zi kelguncha o‘qishning mashhur usuli.",
        "while True with break is a common way to read until a stop word arrives.",
      ],
    },
  ],
  "py-nested-loops": [
    {
      kind: "read",
      text: [
        "Sikl ichida sikl bo‘lishi mumkin. Tashqi sikl qatorlarni, ichki sikl ustunlarni boshqaradi.",
        "A loop can sit inside a loop. The outer one runs the rows, the inner one the columns.",
      ],
      code: 'for row in range(2):\n    for col in range(3):\n        print("*", end="")\n    print()',
      output: "***\n***",
    },
    {
      kind: "quiz",
      prompt: ["Ichki tana necha marta bajariladi?", "How many times does the inner body run?"],
      code: 'for a in range(3):\n    for b in range(4):\n        print("x")',
      choices: ["7", "12", "4"],
      answer: 1,
      why: ["3 qator × 4 ustun = 12.", "3 rows × 4 columns = 12."],
    },
    {
      kind: "read",
      text: [
        'end="" print ning yangi qatorga o‘tishini to‘xtatadi. Bo‘sh print() esa qatorni tugatadi.',
        'end="" stops print from starting a new line. An empty print() ends the row.',
      ],
      code: 'for row in range(1, 4):\n    for col in range(1, 4):\n        print(row * col, end=" ")\n    print()',
      output: "1 2 3 \n2 4 6 \n3 6 9 ",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'for row in range(1, 3):\n    for col in range(row):\n        print("#", end="")\n    print()',
      choices: ["#\n##", "##\n##", "#\n#"],
      answer: 0,
      why: [
        "1-qatorda 1 ta, 2-qatorda 2 ta # — ichki sikl row ga bog‘liq.",
        "Row 1 has one # and row 2 has two: the inner loop depends on row.",
      ],
    },
  ],
  "py-strings": [
    {
      kind: "read",
      text: [
        "Satr — belgilar ketma-ketligi. Indeks 0 dan boshlanadi, -1 esa oxirgi belgi.",
        "A string is a sequence of characters. Indexes start at 0, and -1 is the last one.",
      ],
      code: 'code = "UZ2026"\nprint(code[0])\nprint(code[-1])',
      output: "U\n6",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'word = "Python"\nprint(word[1])',
      choices: ["P", "y", "t"],
      answer: 1,
      why: ["Indeks 0 — P, indeks 1 — y.", "Index 0 is P, index 1 is y."],
    },
    {
      kind: "read",
      text: [
        "len() belgilar sonini beradi. Bo‘sh joy ham belgi hisoblanadi.",
        "len() gives the number of characters. A space counts too.",
      ],
      code: 'print(len("UZ2026"))\nprint(len("a b"))',
      output: "6\n3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'word = "salom"\nprint(word[-2])',
      choices: ["m", "o", "l"],
      answer: 1,
      why: ["-1 — m, -2 — o.", "-1 is m, -2 is o."],
    },
    {
      kind: "read",
      text: [
        'Satrni joyida o‘zgartirib bo‘lmaydi. word[0] = "S" xato beradi; o‘rniga yangi satr yasang.',
        'A string cannot be changed in place. word[0] = "S" fails; build a new string instead.',
      ],
      code: 'word = "salom"\nword[0] = "S"',
      output: "TypeError: 'str' object does not support item assignment",
    },
  ],
  "py-slices": [
    {
      kind: "read",
      text: [
        "Kesma satrdan bo‘lak qaytaradi: text[boshlanish:to‘xtash]. To‘xtash indeksi kirmaydi.",
        "A slice returns a piece: text[start:stop]. The stop index is not included.",
      ],
      code: 'phone = "998901234567"\nprint(phone[0:3])\nprint(phone[3:5])',
      output: "998\n90",
    },
    {
      kind: "read",
      text: [
        "Boshlanish yoki oxirni tashlab ketish mumkin: [:3] — boshidan, [3:] — oxirigacha, [-4:] — oxirgi to‘rtta.",
        "You may leave out start or stop: [:3] from the start, [3:] to the end, [-4:] the last four.",
      ],
      code: 'phone = "998901234567"\nprint(phone[-4:])',
      output: "4567",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'word = "Toshkent"\nprint(word[:4])',
      choices: ["Tosh", "Toshk", "kent"],
      answer: 0,
      why: ["0, 1, 2, 3-indekslar: T, o, s, h.", "Indexes 0 to 3: T, o, s, h."],
    },
    {
      kind: "read",
      text: [
        "[::-1] satrni teskari qiladi. Asl satr o‘zgarmaydi.",
        "[::-1] reverses a string. The original stays the same.",
      ],
      code: 'word = "olma"\nprint(word[::-1])\nprint(word)',
      output: "amlo\nolma",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'word = "Toshkent"\nprint(word[4:])',
      choices: ["kent", "hkent", "Tosh"],
      answer: 0,
      why: ["4-indeks k dan oxirigacha.", "From index 4 (k) to the end."],
    },
  ],
  "py-string-methods": [
    {
      kind: "read",
      text: [
        "Metod — satrga nuqta bilan chaqiriladigan funksiya. strip() chetdagi bo‘sh joylarni olib tashlaydi.",
        "A method is a function called on a string with a dot. strip() removes spaces at the edges.",
      ],
      code: 'raw = "  Toshkent  "\nprint(raw.strip())',
      output: "Toshkent",
    },
    {
      kind: "read",
      text: [
        "upper() katta, lower() kichik harflarga o‘tkazadi. Metodlar yangi satr qaytaradi, asl satr o‘zgarmaydi.",
        "upper() makes capitals and lower() makes small letters. Methods return a new string; the original stays.",
      ],
      code: 'city = "Toshkent"\nprint(city.upper())\nprint(city)',
      output: "TOSHKENT\nToshkent",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("Salom".lower())',
      choices: ["salom", "SALOM", "Salom"],
      answer: 0,
      why: ["lower() hamma harfni kichik qiladi.", "lower() makes every letter small."],
    },
    {
      kind: "read",
      text: [
        "replace(a, b) a ni b ga almashtiradi, count(x) x necha marta borligini sanaydi.",
        "replace(a, b) swaps a for b, and count(x) counts how often x appears.",
      ],
      code: 'city = "TOSHKENT"\nprint(city.replace("T", "t"))\nprint(city.count("T"))',
      output: "tOSHKENt\n2",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("banan".count("a"))',
      choices: ["1", "2", "3"],
      answer: 1,
      why: ["b-a-n-a-n: ikkita a.", "b-a-n-a-n has two a's."],
    },
  ],
  "py-split-join": [
    {
      kind: "read",
      text: [
        "split() satrni bo‘sh joylar bo‘yicha ro‘yxatga ajratadi.",
        "split() breaks a string into a list at the spaces.",
      ],
      code: 'line = "5 4 5 3"\nprint(line.split())',
      output: "['5', '4', '5', '3']",
    },
    {
      kind: "read",
      text: [
        'split(",") vergul bo‘yicha ajratadi. Bo‘laklar matn bo‘lib qoladi.',
        'split(",") splits at commas. The pieces stay text.',
      ],
      code: 'print("olma,nok,uzum".split(","))',
      output: "['olma', 'nok', 'uzum']",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print(len("bir ikki uch".split()))',
      choices: ["3", "12", "1"],
      answer: 0,
      why: ["Uchta so‘z — ro‘yxatda uchta element.", "Three words make three list items."],
    },
    {
      kind: "read",
      text: [
        'join teskarisini qiladi: ", ".join(ro‘yxat) elementlarni bitta satrga birlashtiradi.',
        'join does the reverse: ", ".join(list) glues the items into one string.',
      ],
      code: 'marks = ["5", "4", "5"]\nprint(" + ".join(marks))',
      output: "5 + 4 + 5",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("-".join(["a", "b", "c"]))',
      choices: ["a-b-c", "-a-b-c-", "abc"],
      answer: 0,
      why: [
        "Ajratgich faqat elementlar orasiga qo‘yiladi.",
        "The separator goes only between items.",
      ],
    },
  ],
  "py-string-loop": [
    {
      kind: "read",
      text: [
        "for belgi in satr har belgini navbat bilan beradi.",
        "for ch in text gives each character in turn.",
      ],
      code: 'for ch in "uch":\n    print(ch)',
      output: "u\nc\nh",
    },
    {
      kind: "read",
      text: [
        "isdigit() belgi raqammi, isalpha() harfmi — tekshiradi.",
        "isdigit() checks for a digit and isalpha() checks for a letter.",
      ],
      code: 'password = "salom2026"\ndigits = 0\nfor ch in password:\n    if ch.isdigit():\n        digits += 1\nprint(digits)',
      output: "4",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'count = 0\nfor ch in "a1b2c3":\n    if ch.isalpha():\n        count += 1\nprint(count)',
      choices: ["3", "6", "0"],
      answer: 0,
      why: ["a, b, c — uchta harf.", "a, b and c are three letters."],
    },
    {
      kind: "read",
      text: [
        'in operatori belgi to‘plamda bormi, tekshiradi: ch in "aeiou".',
        'The in operator checks whether a character is in a set: ch in "aeiou".',
      ],
      code: 'vowels = 0\nfor ch in "kitob":\n    if ch in "aeiou":\n        vowels += 1\nprint(vowels)',
      output: "2",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("x" in "matn")',
      choices: ["True", "False", "1"],
      answer: 1,
      why: ['"matn" da x harfi yo‘q.', 'There is no x in "matn".'],
    },
  ],
};
