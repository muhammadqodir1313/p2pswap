import type { CourseLesson } from "../course/types";

/** New lessons for modules 5–8: loops, strings, lists and tuples, dictionaries and sets. */
export const lessonsB: Readonly<Record<string, CourseLesson>> = {
  "py-range": {
    id: "py-range",
    title: ["range: boshlanish, to‘xtash, qadam", "range: start, stop and step"],
    objective: [
      "range(start, stop, step) bilan kerakli sonlar ketma-ketligini yarating.",
      "Build a number sequence with range(start, stop, step).",
    ],
    explanation: [
      "range(5) → 0 dan 4 gacha. range(2, 8) → 2 dan 7 gacha. range(10, 0, -2) → 10, 8, 6, 4, 2. To‘xtash qiymati hech qachon kirmaydi, qadam manfiy bo‘lsa sanoq kamayadi.",
      "range(5) gives 0 to 4. range(2, 8) gives 2 to 7. range(10, 0, -2) gives 10, 8, 6, 4, 2. The stop value is never included; a negative step counts down.",
    ],
    example: {
      caption: ["Juft kunlar", "Even days"],
      source: 'for day in range(2, 11, 2):\n    print(day, end=" ")\nprint()',
    },
    exampleOutput: "2 4 6 8 10",
    mistake: [
      "Teskari sanoqda qadamni unutish: range(5, 0) bo‘sh, chunki qadam standart bo‘yicha +1.",
      "Forgetting the step when counting down: range(5, 0) is empty because the default step is +1.",
    ],
    summary: [
      "start kiradi, stop kirmaydi, step yo‘nalish va oraliqni belgilaydi.",
      "start is included, stop is not, step sets direction and spacing.",
    ],
    minutes: 8,
    requires: ["py-for"],
    practice: {
      kind: "predict",
      source: "print(list(range(1, 10, 3)))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["[1, 4, 7]"],
      hints: [
        ["1 dan boshlab 3 tadan qo‘shing.", "Start at 1 and add 3 each time."],
        ["10 kirmaydi.", "10 is not included."],
      ],
      feedback: [
        "1, 4, 7 — keyingisi 10, u kirmaydi.",
        "1, 4, 7 — the next would be 10, which is excluded.",
      ],
    },
    transfer: {
      kind: "complete",
      source: "for n in range(___):\n    print(n)  # 3, 2, 1",
      prompt: ["___ o‘rniga nima yoziladi?", "What replaces ___?"],
      answers: ["3, 0, -1", "3,0,-1"],
      hints: [
        ["3 dan boshlanadi, 1 da tugaydi.", "It starts at 3 and ends at 1."],
        ["To‘xtash 0, qadam -1.", "Stop is 0, step is -1."],
      ],
      feedback: ["range(3, 0, -1) → 3, 2, 1.", "range(3, 0, -1) gives 3, 2, 1."],
    },
    challenge: {
      brief: [
        "n ni o‘qing va n dan 1 gacha teskari sanang (har son alohida satrda), oxirida “Start!” chiqaring.",
        "Read n and count down from n to 1 (one number per line), then print “Start!”.",
      ],
      criteria: [["n = 0 bo‘lsa faqat Start!", "With n = 0, only Start!"]],
      starter: "n = int(input())\n",
      cases: [
        { stdin: "3", expected: "3\n2\n1\nStart!" },
        { stdin: "1", expected: "1\nStart!" },
        { stdin: "0", expected: "Start!" },
      ],
      hints: [
        ["range(n, 0, -1)", "range(n, 0, -1)"],
        ['Sikldan keyin print("Start!")', 'After the loop, print("Start!")'],
      ],
      solution: 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i)\nprint("Start!")',
    },
  },
  "py-accumulate": {
    id: "py-accumulate",
    title: ["Yig‘indi va hisoblagich", "Totals and counters"],
    objective: [
      "Sikl davomida yig‘indi va hisoblagichni yangilang.",
      "Update a running total and a counter inside a loop.",
    ],
    explanation: [
      "Sikldan oldin total = 0 kabi boshlang‘ich qiymat bering. Har aylanishda total += qiymat. Shartli hisoblagich uchun if ichida count += 1 yozing.",
      "Before the loop, set a starting value such as total = 0. On each pass do total += value. For a conditional counter, write count += 1 inside an if.",
    ],
    example: {
      caption: ["Haftalik qadamlar", "Steps this week"],
      source:
        "steps = [4000, 9000, 12000, 3000]\ntotal = 0\nactive_days = 0\nfor day in steps:\n    total += day\n    if day >= 8000:\n        active_days += 1\nprint(total, active_days)",
    },
    exampleOutput: "28000 2",
    mistake: [
      "total = 0 ni sikl ichida yozish: har aylanishda yig‘indi nolga qaytadi.",
      "Writing total = 0 inside the loop resets the total on every pass.",
    ],
    summary: [
      "Boshlang‘ich qiymat sikldan oldin, yangilash sikl ichida.",
      "Initialise before the loop, update inside it.",
    ],
    minutes: 8,
    requires: ["py-for", "py-assign-ops"],
    practice: {
      kind: "predict",
      source: "total = 0\nfor n in range(1, 5):\n    total += n\nprint(total)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["10"],
      hints: [
        ["n: 1, 2, 3, 4", "n: 1, 2, 3, 4"],
        ["1 + 2 + 3 + 4", "1 + 2 + 3 + 4"],
      ],
      feedback: ["1 + 2 + 3 + 4 = 10.", "1 + 2 + 3 + 4 = 10."],
    },
    transfer: {
      kind: "predict",
      source: "count = 0\nfor n in [3, 8, 1, 9]:\n    if n > 2:\n        count += 1\nprint(count)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["3"],
      hints: [
        ["Qaysi sonlar 2 dan katta?", "Which numbers are greater than 2?"],
        ["3, 8, 9", "3, 8, 9"],
      ],
      feedback: ["Uchta son shartga mos.", "Three numbers match."],
    },
    challenge: {
      brief: [
        "Birinchi satrda kunlar soni n, keyin n ta kunlik xarajat. Jami xarajatni va 50000 dan oshgan kunlar sonini alohida qatorlarda chiqaring.",
        "The first line is n, then n daily expenses. Print the total spent and how many days exceeded 50000, on separate lines.",
      ],
      criteria: [["n = 0 bo‘lsa 0 va 0.", "With n = 0: 0 and 0."]],
      starter: "n = int(input())\ntotal = 0\nbig_days = 0\n",
      cases: [
        { stdin: "4\n20000\n60000\n50000\n75000", expected: "205000\n2" },
        { stdin: "0", expected: "0\n0" },
        { stdin: "1\n50001", expected: "50001\n1" },
      ],
      hints: [
        ["for _ in range(n): amount = int(input())", "for _ in range(n): amount = int(input())"],
        ["if amount > 50000: big_days += 1", "if amount > 50000: big_days += 1"],
      ],
      solution:
        "n = int(input())\ntotal = 0\nbig_days = 0\nfor _ in range(n):\n    amount = int(input())\n    total += amount\n    if amount > 50000:\n        big_days += 1\nprint(total)\nprint(big_days)",
    },
  },
  "py-break": {
    id: "py-break",
    title: ["break va continue", "break and continue"],
    objective: [
      "Siklni erta to‘xtating yoki keraksiz qadamni o‘tkazib yuboring.",
      "Stop a loop early or skip an unwanted step.",
    ],
    explanation: [
      "break siklni darhol tugatadi: kerakli narsa topilganda qulay. continue joriy aylanishning qolgan qismini o‘tkazib, keyingisiga o‘tadi. while True + break — “to‘xtash so‘zi” kelguncha o‘qish uchun mashhur usul.",
      "break ends the loop at once, useful when you have found what you need. continue skips the rest of the current pass. while True with break is a common way to read until a stop word.",
    ],
    example: {
      caption: ["Birinchi manfiy son", "The first negative number"],
      source:
        'for n in [4, 7, -2, 5, -9]:\n    if n < 0:\n        print("Found", n)\n        break\n    print("OK", n)',
    },
    exampleOutput: "OK 4\nOK 7\nFound -2",
    mistake: [
      "while True ichida break ni unutish — sikl abadiy davom etadi va dastur vaqt chegarasida to‘xtatiladi.",
      "Forgetting break inside while True: the loop never ends and the runner stops it at the time limit.",
    ],
    summary: [
      "break — chiqish, continue — keyingi aylanishga o‘tish.",
      "break exits; continue jumps to the next pass.",
    ],
    minutes: 8,
    requires: ["py-while"],
    practice: {
      kind: "predict",
      source: 'for n in range(1, 6):\n    if n == 3:\n        continue\n    print(n, end="")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["1245"],
      hints: [
        ["3 o‘tkazib yuboriladi.", "3 is skipped."],
        ['end="" bo‘sh joy qo‘ymaydi.', 'end="" adds no space.'],
      ],
      feedback: ["1, 2, 4, 5 bitta satrda: 1245.", "1, 2, 4, 5 on one line: 1245."],
    },
    transfer: {
      kind: "choose",
      source:
        'while True:\n    word = input()\n    if word == "stop":\n        ___\n    print(word)',
      prompt: ["“stop” kelganda siklni tugatish uchun ___ nima?", "What ends the loop on “stop”?"],
      answers: ["break"],
      choices: ["continue", "break", "pass"],
      hints: [
        ["Sikldan butunlay chiqish kerak.", "We must leave the loop completely."],
        ["continue faqat bitta aylanishni o‘tkazadi.", "continue only skips one pass."],
      ],
      feedback: ["break while True siklidan chiqaradi.", "break leaves the while True loop."],
    },
    challenge: {
      brief: [
        "Sonlarni “0” kelguncha o‘qing (0 hisoblanmaydi). Manfiy sonlarni o‘tkazib yuboring. Musbat sonlar yig‘indisini chiqaring.",
        "Read numbers until “0” (0 is not counted). Skip negative numbers. Print the sum of the positive ones.",
      ],
      criteria: [["Darhol 0 kelsa natija 0.", "If 0 comes first, the sum is 0."]],
      starter: "total = 0\nwhile True:\n    n = int(input())\n",
      cases: [
        { stdin: "5\n-3\n10\n0", expected: "15" },
        { stdin: "0", expected: "0" },
        { stdin: "-1\n-2\n0", expected: "0" },
      ],
      hints: [
        ["if n == 0: break", "if n == 0: break"],
        ["if n < 0: continue, keyin total += n", "if n < 0: continue, then total += n"],
      ],
      solution:
        "total = 0\nwhile True:\n    n = int(input())\n    if n == 0:\n        break\n    if n < 0:\n        continue\n    total += n\nprint(total)",
    },
  },
  "py-nested-loops": {
    id: "py-nested-loops",
    title: ["Ichma-ich sikllar", "Nested loops"],
    objective: [
      "Ichki sikl tashqi siklning har bir qadamida to‘liq bajarilishini kuzating.",
      "Trace how the inner loop runs fully on every outer pass.",
    ],
    explanation: [
      "Tashqi sikl qatorlarni, ichki sikl ustunlarni boshqaradi. Tashqi sikl 3 marta, ichkisi 4 marta aylansa, ichki tana 12 marta bajariladi. Jadval va naqshlar shunday chiziladi.",
      "The outer loop handles rows and the inner loop handles columns. With 3 outer and 4 inner passes, the inner body runs 12 times. Tables and patterns are drawn this way.",
    ],
    example: {
      caption: ["Ko‘paytirish jadvali", "A times table"],
      source:
        'for row in range(1, 4):\n    for col in range(1, 4):\n        print(row * col, end="\\t")\n    print()',
    },
    exampleOutput: "1\t2\t3\n2\t4\t6\n3\t6\t9",
    mistake: [
      "Ichki sikldan keyingi print() ni ichkariga surib yuborish: har son yangi satrga tushadi.",
      "Indenting the row-ending print() into the inner loop puts every number on its own line.",
    ],
    summary: [
      "Ichki tana bajarilish soni = tashqi × ichki.",
      "Inner body runs = outer passes × inner passes.",
    ],
    minutes: 9,
    requires: ["py-range", "py-sequence"],
    practice: {
      kind: "predict",
      source:
        "count = 0\nfor a in range(3):\n    for b in range(2):\n        count += 1\nprint(count)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["6"],
      hints: [
        ["Tashqi 3 marta, ichki 2 marta.", "Outer 3 times, inner 2 times."],
        ["3 × 2", "3 × 2"],
      ],
      feedback: ["Ichki tana 6 marta ishlaydi.", "The inner body runs 6 times."],
    },
    transfer: {
      kind: "predict",
      source: 'for i in range(1, 4):\n    print("*" * i)',
      prompt: ["Oxirgi satrda nechta yulduzcha bor?", "How many stars are on the last line?"],
      answers: ["3"],
      hints: [
        ["i: 1, 2, 3", "i: 1, 2, 3"],
        ['"*" * 3 = "***"', '"*" * 3 = "***"'],
      ],
      feedback: ["Oxirgi satr ***.", "The last line is ***."],
    },
    challenge: {
      brief: [
        "n ni o‘qing va n qatorli “zinapoya” chizing: i-qatorda 1 dan i gacha sonlar bo‘sh joy bilan.",
        "Read n and draw an n-row staircase: row i holds the numbers 1 to i separated by spaces.",
      ],
      criteria: [["Qator oxirida bo‘sh joy hisobga olinmaydi.", "Trailing spaces are ignored."]],
      starter: "n = int(input())\n",
      cases: [
        { stdin: "3", expected: "1\n1 2\n1 2 3" },
        { stdin: "1", expected: "1" },
      ],
      hints: [
        ["Tashqi: for i in range(1, n + 1)", "Outer: for i in range(1, n + 1)"],
        [
          'Ichki: for j in range(1, i + 1): print(j, end=" ")',
          'Inner: for j in range(1, i + 1): print(j, end=" ")',
        ],
      ],
      solution:
        'n = int(input())\nfor i in range(1, n + 1):\n    for j in range(1, i + 1):\n        print(j, end=" ")\n    print()',
    },
  },
  "py-guess": {
    id: "py-guess",
    title: ["Loyiha: son topish o‘yini", "Project: number guessing game"],
    objective: [
      "Sikl, shart va hisoblagichni bitta o‘yinga birlashtiring.",
      "Combine a loop, conditions and a counter into a game.",
    ],
    explanation: [
      "Kompyuter yashirgan sonni foydalanuvchi topishga harakat qiladi. Har urinishdan keyin “Higher” yoki “Lower” maslahati chiqadi. Testlar takrorlanadigan bo‘lishi uchun yashirin son kiritishning birinchi satridan olinadi.",
      "The player tries to guess a secret number and gets “Higher” or “Lower” after each try. So tests are repeatable, the secret comes from the first input line.",
    ],
    example: {
      caption: ["Bitta urinish", "One guess"],
      source:
        'secret = 7\nguess = 5\nif guess < secret:\n    print("Higher")\nelif guess > secret:\n    print("Lower")\nelse:\n    print("Correct!")',
    },
    exampleOutput: "Higher",
    mistake: [
      "Urinishlar sonini sikl ichida nolga tushirish yoki to‘g‘ri topilganda break qilmaslik.",
      "Resetting the attempt counter inside the loop, or not stopping when the guess is right.",
    ],
    summary: [
      "O‘yin sikli: o‘qish → solishtirish → maslahat → takrorlash.",
      "Game loop: read → compare → hint → repeat.",
    ],
    minutes: 15,
    requires: ["py-break", "py-accumulate", "py-branch"],
    project: {
      goal: ["Konsolda ishlaydigan son topish o‘yini.", "A console number guessing game."],
      milestones: [
        [
          "Yashirin sonni va birinchi taxminni o‘qing, bitta maslahat chiqaring.",
          "Read the secret and one guess; print one hint.",
        ],
        ["Taxminlarni sikl bilan topilguncha o‘qing.", "Loop until the guess is right."],
        ["Urinishlarni sanang va oxirida chiqaring.", "Count attempts and print them at the end."],
        [
          "5 urinishdan keyin “Game over” bilan to‘xtating.",
          "Stop with “Game over” after 5 attempts.",
        ],
      ],
      improvements: [
        [
          "Har urinishda qolgan urinishlarni ko‘rsating.",
          "Show the attempts left after each guess.",
        ],
        [
          "Oraliqdan tashqari taxmin uchun ogohlantirish bering (1–100).",
          "Warn about guesses outside 1–100.",
        ],
      ],
    },
    practice: {
      kind: "predict",
      source:
        'secret = 4\nfor guess in [2, 6, 4]:\n    if guess == secret:\n        print("Got it")\n        break\n    print("No")',
      prompt: ["Nechta satr chiqadi?", "How many lines are printed?"],
      answers: ["3"],
      hints: [
        ["2 va 6 uchun “No”.", "“No” for 2 and 6."],
        ["4 da “Got it” va to‘xtash.", "At 4: “Got it” and stop."],
      ],
      feedback: ["No, No, Got it — 3 satr.", "No, No, Got it — three lines."],
    },
    challenge: {
      brief: [
        "Birinchi satr — yashirin son, keyingilar — taxminlar. Har noto‘g‘ri taxmin uchun “Higher” yoki “Lower” chiqaring. Topilganda “Correct in N attempts”. 5 ta noto‘g‘ri urinishdan keyin “Game over” va to‘xtang.",
        "The first line is the secret, the rest are guesses. Print “Higher” or “Lower” for each wrong guess. On success print “Correct in N attempts”. After 5 wrong guesses print “Game over” and stop.",
      ],
      criteria: [
        [
          "1 urinishda topilsa: Correct in 1 attempts.",
          "A first-try win prints: Correct in 1 attempts.",
        ],
        [
          "5 ta xato urinishdan keyin boshqa taxmin o‘qilmaydi.",
          "No guess is read after 5 wrong attempts.",
        ],
      ],
      starter: "secret = int(input())\nattempts = 0\n",
      cases: [
        { stdin: "42\n50\n25\n42", expected: "Lower\nHigher\nCorrect in 3 attempts" },
        { stdin: "7\n7", expected: "Correct in 1 attempts" },
        {
          stdin: "10\n1\n2\n3\n4\n5\n10",
          expected: "Higher\nHigher\nHigher\nHigher\nHigher\nGame over",
        },
      ],
      hints: [
        [
          "while attempts < 5: guess = int(input()); attempts += 1",
          "while attempts < 5: guess = int(input()); attempts += 1",
        ],
        ["To‘g‘ri bo‘lsa print va break.", "When correct: print and break."],
        [
          "while … else: — break bo‘lmasa else ishlaydi; yoki won bayrog‘ini ishlating.",
          "while … else runs when there was no break; or use a won flag.",
        ],
      ],
      solution:
        'secret = int(input())\nattempts = 0\nwon = False\nwhile attempts < 5:\n    guess = int(input())\n    attempts += 1\n    if guess == secret:\n        print(f"Correct in {attempts} attempts")\n        won = True\n        break\n    elif guess < secret:\n        print("Higher")\n    else:\n        print("Lower")\nif not won:\n    print("Game over")',
    },
  },
  "py-strings": {
    id: "py-strings",
    title: ["Satrlar: indeks va uzunlik", "Strings: indexing and length"],
    objective: [
      "Satrdagi belgiga indeks bilan murojaat qiling va uzunligini toping.",
      "Access characters by index and find a string’s length.",
    ],
    explanation: [
      "Satr — belgilar ketma-ketligi. Indeks 0 dan boshlanadi, -1 esa oxirgi belgi. len(satr) belgilar sonini beradi. Satrni o‘zgartirib bo‘lmaydi: yangi satr yasaladi.",
      "A string is a sequence of characters. Indexes start at 0, and -1 is the last character. len(text) counts characters. Strings cannot be changed in place; you build a new one.",
    ],
    example: {
      caption: ["Kod tekshiruvi", "Checking a code"],
      source: 'code = "UZ2026"\nprint(code[0], code[-1])\nprint(len(code))',
    },
    exampleOutput: "U 6\n6",
    mistake: [
      "Oxirgi belgini code[len(code)] bilan olish: IndexError. Oxirgi indeks len(code) - 1 yoki -1.",
      "Taking the last character with code[len(code)] raises IndexError. The last index is len(code) - 1, or -1.",
    ],
    summary: [
      "0 — birinchi, -1 — oxirgi, len — uzunlik.",
      "0 is first, -1 is last, len is length.",
    ],
    minutes: 7,
    requires: ["py-types", "py-for"],
    practice: {
      kind: "predict",
      source: 'word = "Python"\nprint(word[2])',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["t"],
      hints: [
        ["P — 0, y — 1.", "P is 0, y is 1."],
        ["Indeks 2 uchinchi belgi.", "Index 2 is the third character."],
      ],
      feedback: ['word[2] = "t".', 'word[2] is "t".'],
    },
    transfer: {
      kind: "choose",
      source: 'city = "Samarqand"\nprint(city[-2])',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["n"],
      choices: ["d", "n", "a"],
      hints: [
        ["-1 — d.", "-1 is d."],
        ["-2 undan oldingisi.", "-2 is the one before."],
      ],
      feedback: ["Oxiridan ikkinchi belgi n.", "The second from the end is n."],
    },
    challenge: {
      brief: [
        "So‘zni o‘qing. Birinchi belgini, oxirgi belgini va uzunlikni bitta satrda bo‘sh joy bilan chiqaring.",
        "Read a word. Print its first character, last character and length on one line, separated by spaces.",
      ],
      criteria: [["Bitta harfli so‘z ham ishlaydi.", "A one-letter word works too."]],
      starter: "word = input()\n",
      cases: [
        { stdin: "Python", expected: "P n 6" },
        { stdin: "a", expected: "a a 1" },
        { stdin: "Toshkent", expected: "T t 8" },
      ],
      hints: [
        ["word[0] va word[-1]", "word[0] and word[-1]"],
        ["print(word[0], word[-1], len(word))", "print(word[0], word[-1], len(word))"],
      ],
      solution: "word = input()\nprint(word[0], word[-1], len(word))",
    },
  },
  "py-slices": {
    id: "py-slices",
    title: ["Kesmalar (slicing)", "Slicing"],
    objective: [
      "satr[start:stop:step] bilan satr bo‘lagini oling.",
      "Take part of a string with text[start:stop:step].",
    ],
    explanation: [
      "Kesma eski satrni o‘zgartirmay, yangi bo‘lak qaytaradi. text[0:3] — birinchi uch belgi, text[3:] — 3-indeksdan oxirigacha, text[::-1] — teskari satr. stop indeksi kirmaydi, xuddi range kabi.",
      "A slice returns a new piece without changing the original. text[0:3] is the first three characters, text[3:] the rest from index 3, text[::-1] the reversed string. The stop index is excluded, as in range.",
    ],
    example: {
      caption: ["Telefon raqami", "A phone number"],
      source: 'phone = "998901234567"\nprint(phone[:3])\nprint(phone[3:5])\nprint(phone[-4:])',
    },
    exampleOutput: "998\n90\n4567",
    mistake: [
      "text[2:5] ga 5-indeks kiradi deb o‘ylash. Natija 3 ta belgi: 2, 3, 4.",
      "Expecting text[2:5] to include index 5. It holds three characters: 2, 3 and 4.",
    ],
    summary: [
      "[:n] — boshi, [n:] — qolgani, [::-1] — teskari.",
      "[:n] is the start, [n:] the rest, [::-1] reversed.",
    ],
    minutes: 8,
    requires: ["py-strings"],
    practice: {
      kind: "predict",
      source: 'text = "Assalom"\nprint(text[1:4])',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["ssa"],
      hints: [
        ["Indekslar 1, 2, 3.", "Indexes 1, 2, 3."],
        ["4 kirmaydi.", "4 is excluded."],
      ],
      feedback: ['text[1:4] = "ssa".', 'text[1:4] is "ssa".'],
    },
    transfer: {
      kind: "predict",
      source: 'print("level"[::-1] == "level")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["True"],
      hints: [
        ["[::-1] satrni teskari qiladi.", "[::-1] reverses the string."],
        ["level teskarisi ham level.", "level reversed is still level."],
      ],
      feedback: ["Palindrom: True.", "It is a palindrome: True."],
    },
    challenge: {
      brief: [
        "So‘zni o‘qing. Agar u palindrom bo‘lsa (katta-kichik harfga qaramay) “Palindrome”, aks holda “Not palindrome” chiqaring.",
        "Read a word. Print “Palindrome” if it reads the same backwards (ignoring case), otherwise “Not palindrome”.",
      ],
      criteria: [["Anna — palindrom.", "Anna is a palindrome."]],
      starter: "word = input()\n",
      cases: [
        { stdin: "level", expected: "Palindrome" },
        { stdin: "Anna", expected: "Palindrome" },
        { stdin: "Python", expected: "Not palindrome" },
      ],
      hints: [
        ["word.lower() harflarni kichik qiladi.", "word.lower() makes it lowercase."],
        ["clean == clean[::-1]", "clean == clean[::-1]"],
      ],
      solution:
        'word = input()\nclean = word.lower()\nif clean == clean[::-1]:\n    print("Palindrome")\nelse:\n    print("Not palindrome")',
    },
  },
  "py-string-methods": {
    id: "py-string-methods",
    title: ["Satr metodlari", "String methods"],
    objective: [
      "strip, lower, upper, replace va count bilan matnni tozalang va tahlil qiling.",
      "Clean and inspect text with strip, lower, upper, replace and count.",
    ],
    explanation: [
      "Metod — satrga nuqta bilan chaqiriladigan funksiya. strip() chetdagi bo‘sh joylarni olib tashlaydi, lower() kichik harflarga o‘tkazadi, replace(a, b) almashtiradi, count(x) sanaydi. Ular yangi satr qaytaradi.",
      "A method is a function called on a string with a dot. strip() trims spaces, lower() lowercases, replace(a, b) substitutes, count(x) counts. They return a new string.",
    ],
    example: {
      caption: ["Foydalanuvchi kiritmasi", "Cleaning user input"],
      source:
        'raw = "  Toshkent  "\ncity = raw.strip().upper()\nprint(city)\nprint(city.replace("T", "t"))\nprint(city.count("T"))',
    },
    exampleOutput: "TOSHKENT\ntOSHKENt\n2",
    mistake: [
      "name.strip() natijasini saqlamaslik. Satr o‘zgarmaydi: name = name.strip() deb yozing.",
      "Not storing name.strip(). Strings do not change; write name = name.strip().",
    ],
    summary: [
      "Metodlar yangi satr qaytaradi va ularni zanjir qilish mumkin.",
      "Methods return new strings and can be chained.",
    ],
    minutes: 8,
    requires: ["py-strings"],
    practice: {
      kind: "predict",
      source: 'print("banana".count("a"))',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["3"],
      hints: [
        ["b-a-n-a-n-a", "b-a-n-a-n-a"],
        ["a harflarini sanang.", "Count the a’s."],
      ],
      feedback: ["banana da 3 ta a.", "banana has three a’s."],
    },
    transfer: {
      kind: "complete",
      source: 'email = "  Ali@Mail.UZ "\nclean = email.___().lower()\nprint(clean)  # ali@mail.uz',
      prompt: ["___ o‘rniga qaysi metod?", "Which method replaces ___?"],
      answers: ["strip"],
      hints: [
        ["Chetdagi bo‘sh joylar ketishi kerak.", "The outer spaces must go."],
        ["s-t-r-…", "s-t-r-…"],
      ],
      feedback: [
        "strip() bo‘sh joylarni, lower() katta harflarni olib tashlaydi.",
        "strip() removes spaces and lower() the capitals.",
      ],
    },
    challenge: {
      brief: [
        "Gapni o‘qing. Chetdagi bo‘sh joylarni olib tashlang, kichik harfga o‘tkazing va unda nechta “a” harfi borligini chiqaring.",
        "Read a sentence. Trim it, lowercase it and print how many letters “a” it contains.",
      ],
      criteria: [["Katta A ham sanaladi.", "Capital A counts too."]],
      starter: "sentence = input()\n",
      cases: [
        { stdin: "  Anor va Olma  ", expected: "3" },
        { stdin: "Python", expected: "0" },
        { stdin: "AAA", expected: "3" },
      ],
      hints: [
        ["clean = sentence.strip().lower()", "clean = sentence.strip().lower()"],
        ['print(clean.count("a"))', 'print(clean.count("a"))'],
      ],
      solution: 'sentence = input()\nclean = sentence.strip().lower()\nprint(clean.count("a"))',
    },
  },
  "py-split-join": {
    id: "py-split-join",
    title: ["split va join", "split and join"],
    objective: [
      "Matnni so‘zlarga ajrating va ro‘yxatni yana matnga birlashtiring.",
      "Split text into words and join a list back into text.",
    ],
    explanation: [
      'split() satrni bo‘sh joylar bo‘yicha ro‘yxatga ajratadi; split(",") vergul bo‘yicha. ", ".join(ro‘yxat) esa elementlarni birlashtiradi. Bitta satrda bir nechta son kiritilganda ko‘p ishlatiladi.',
      'split() breaks a string into a list on whitespace; split(",") on commas. ", ".join(items) glues the items back together. Handy when one line holds several numbers.',
    ],
    example: {
      caption: ["Bitta satrda baholar", "Marks on one line"],
      source: 'line = "5 4 5 3"\nmarks = line.split()\nprint(marks)\nprint(" + ".join(marks))',
    },
    exampleOutput: "['5', '4', '5', '3']\n5 + 4 + 5 + 3",
    mistake: [
      "split() natijasini son deb o‘ylash. Ro‘yxat elementlari matn: int() bilan aylantiring.",
      "Treating split() results as numbers. The items are strings; convert them with int().",
    ],
    summary: [
      "split — matndan ro‘yxat, join — ro‘yxatdan matn.",
      "split turns text into a list; join turns a list into text.",
    ],
    minutes: 8,
    requires: ["py-string-methods", "py-for"],
    practice: {
      kind: "predict",
      source: 'print(len("olma, nok, uzum".split(", ")))',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["3"],
      hints: [
        ['Ajratuvchi ", ".', 'The separator is ", ".'],
        ["Uchta meva.", "Three fruits."],
      ],
      feedback: ["Ro‘yxatda 3 element.", "The list has three items."],
    },
    transfer: {
      kind: "predict",
      source: 'print("-".join(["2026", "12", "05"]))',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2026-12-05"],
      hints: [
        ["join ajratuvchini elementlar orasiga qo‘yadi.", "join puts the separator between items."],
        ["Oxirida ajratuvchi yo‘q.", "No separator at the end."],
      ],
      feedback: ["2026-12-05.", "2026-12-05."],
    },
    challenge: {
      brief: [
        "Bitta satrda bo‘sh joy bilan ajratilgan butun sonlar. Ularning yig‘indisini va eng kattasini alohida qatorlarda chiqaring.",
        "One line holds whole numbers separated by spaces. Print their sum and the largest one on separate lines.",
      ],
      criteria: [["Manfiy sonlar ham to‘g‘ri.", "Negative numbers work."]],
      starter: "parts = input().split()\n",
      cases: [
        { stdin: "5 4 5 3", expected: "17\n5" },
        { stdin: "-3 -1 -7", expected: "-11\n-1" },
        { stdin: "42", expected: "42\n42" },
      ],
      hints: [
        [
          "numbers = [int(p) for p in parts] yoki sikl.",
          "numbers = [int(p) for p in parts] or a loop.",
        ],
        ["sum(numbers) va max(numbers)", "sum(numbers) and max(numbers)"],
      ],
      solution:
        "parts = input().split()\nnumbers = []\nfor part in parts:\n    numbers.append(int(part))\nprint(sum(numbers))\nprint(max(numbers))",
    },
  },
  "py-string-loop": {
    id: "py-string-loop",
    title: ["Satr bo‘ylab sikl", "Looping over a string"],
    objective: [
      "Satr belgilarini sikl bilan ko‘rib, shartga mos belgilarni sanang.",
      "Loop over characters and count the ones that match a rule.",
    ],
    explanation: [
      'for belgi in satr har belgini navbat bilan beradi. in operatori belgi to‘plamda bormi, tekshiradi: belgi in "aeiou". isdigit() va isalpha() turini aniqlaydi.',
      'for ch in text gives each character in turn. The in operator checks membership: ch in "aeiou". isdigit() and isalpha() test the kind of character.',
    ],
    example: {
      caption: ["Parolda raqamlar", "Digits in a password"],
      source:
        'password = "salom2026"\ndigits = 0\nfor ch in password:\n    if ch.isdigit():\n        digits += 1\nprint(digits)',
    },
    exampleOutput: "4",
    mistake: [
      '"a" in so‘z o‘rniga so‘z == "a" deb yozish: bu butun so‘zni bitta harf bilan solishtiradi.',
      'Writing word == "a" instead of "a" in word; it compares the whole word to one letter.',
    ],
    summary: [
      "for + if + hisoblagich = belgilarni tahlil qilish.",
      "for + if + a counter analyses characters.",
    ],
    minutes: 8,
    requires: ["py-strings", "py-accumulate"],
    practice: {
      kind: "predict",
      source:
        'count = 0\nfor ch in "kitob":\n    if ch in "aeiou":\n        count += 1\nprint(count)',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2"],
      hints: [
        ["Unli harflar: i, o.", "Vowels: i, o."],
        ["k, t, b — undosh.", "k, t, b are consonants."],
      ],
      feedback: ["i va o — 2 ta unli.", "i and o: two vowels."],
    },
    transfer: {
      kind: "choose",
      source: 'print("7" .isdigit(), "a7".isdigit())',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["True False"],
      choices: ["True True", "True False", "False False"],
      hints: [
        ["isdigit — hammasi raqammi?", "isdigit asks: are all characters digits?"],
        ["a raqam emas.", "a is not a digit."],
      ],
      feedback: ['Faqat "7" to‘liq raqam.', 'Only "7" is all digits.'],
    },
    challenge: {
      brief: [
        "Parolni o‘qing. Kamida 8 belgi, kamida bitta raqam va kamida bitta harf bo‘lsa “Strong”, aks holda “Weak” chiqaring.",
        "Read a password. Print “Strong” if it has at least 8 characters, at least one digit and at least one letter; otherwise “Weak”.",
      ],
      criteria: [["Uchala shart birga bajarilishi kerak.", "All three rules must hold together."]],
      starter: "password = input()\n",
      cases: [
        { stdin: "salom2026", expected: "Strong" },
        { stdin: "salom", expected: "Weak" },
        { stdin: "12345678", expected: "Weak" },
        { stdin: "abcdefgh", expected: "Weak" },
      ],
      hints: [
        ["Ikki hisoblagich: digits va letters.", "Two counters: digits and letters."],
        [
          "len(password) >= 8 and digits > 0 and letters > 0",
          "len(password) >= 8 and digits > 0 and letters > 0",
        ],
      ],
      solution:
        'password = input()\ndigits = 0\nletters = 0\nfor ch in password:\n    if ch.isdigit():\n        digits += 1\n    elif ch.isalpha():\n        letters += 1\nif len(password) >= 8 and digits > 0 and letters > 0:\n    print("Strong")\nelse:\n    print("Weak")',
    },
  },
  "py-list-methods": {
    id: "py-list-methods",
    title: ["Ro‘yxat metodlari", "List methods"],
    objective: [
      "append, insert, remove, pop va sort bilan ro‘yxatni o‘zgartiring.",
      "Change a list with append, insert, remove, pop and sort.",
    ],
    explanation: [
      "Ro‘yxatni o‘zgartirish mumkin. append oxiriga qo‘shadi, insert(i, x) i-o‘ringa, remove(x) birinchi x ni o‘chiradi, pop() oxirgisini olib qaytaradi, sort() tartiblaydi. sort() None qaytaradi — ro‘yxatning o‘zi o‘zgaradi.",
      "Lists can change. append adds at the end, insert(i, x) at position i, remove(x) deletes the first x, pop() removes and returns the last, sort() orders it. sort() returns None — the list itself changes.",
    ],
    example: {
      caption: ["Navbat", "A queue"],
      source:
        'queue = ["Ali", "Vali"]\nqueue.append("Sardor")\nqueue.insert(0, "Malika")\nserved = queue.pop(0)\nprint(served, queue)',
    },
    exampleOutput: "Malika ['Ali', 'Vali', 'Sardor']",
    mistake: [
      "numbers = numbers.sort() deb yozish: sort() None qaytaradi va ro‘yxat yo‘qoladi. Shunchaki numbers.sort() yoki sorted(numbers).",
      "Writing numbers = numbers.sort() stores None. Use numbers.sort() alone, or sorted(numbers).",
    ],
    summary: ["Metodlar ro‘yxatni joyida o‘zgartiradi.", "List methods change the list in place."],
    minutes: 8,
    requires: ["py-lists"],
    practice: {
      kind: "predict",
      source: "items = [3, 1, 2]\nitems.sort()\nitems.append(0)\nprint(items)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["[1, 2, 3, 0]"],
      hints: [
        ["Avval tartiblash.", "Sort first."],
        ["0 oxiriga qo‘shiladi.", "0 goes at the end."],
      ],
      feedback: ["[1, 2, 3] va oxirida 0.", "[1, 2, 3] then 0 at the end."],
    },
    transfer: {
      kind: "choose",
      source: 'colors = ["red", "blue", "red"]\ncolors.remove("red")\nprint(colors)',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["['blue', 'red']"],
      choices: ["['blue']", "['blue', 'red']", "['red', 'blue']"],
      hints: [
        ["remove faqat birinchisini o‘chiradi.", "remove deletes only the first match."],
        ["Ikkinchi red qoladi.", "The second red stays."],
      ],
      feedback: ['Birinchi "red" o‘chdi.', 'The first "red" was removed.'],
    },
    challenge: {
      brief: [
        "Buyruqlar ro‘yxat ustida ishlaydi. Har satr: “add X”, “remove X” yoki “end”. end kelganda ro‘yxatni alifbo tartibida, vergul va bo‘sh joy bilan chiqaring; bo‘sh bo‘lsa “Empty”. Yo‘q elementni o‘chirish e’tiborsiz qolsin.",
        "Commands edit a list. Each line is “add X”, “remove X” or “end”. On end print the list sorted, joined by comma and space, or “Empty”. Removing a missing item is ignored.",
      ],
      criteria: [["Yo‘q element ValueError bermaydi.", "A missing item causes no ValueError."]],
      starter: "items = []\n",
      cases: [
        { stdin: "add nok\nadd anor\nadd olma\nremove nok\nend", expected: "anor, olma" },
        { stdin: "add uzum\nremove behi\nend", expected: "uzum" },
        { stdin: "end", expected: "Empty" },
      ],
      hints: [
        [
          'command, _, name = line.partition(" ") yoki line.split()',
          'command, _, name = line.partition(" ") or line.split()',
        ],
        ["remove dan oldin: if name in items", "Before remove: if name in items"],
        ['", ".join(sorted(items))', '", ".join(sorted(items))'],
      ],
      solution:
        'items = []\nwhile True:\n    line = input()\n    if line == "end":\n        break\n    command, name = line.split(" ", 1)\n    if command == "add":\n        items.append(name)\n    elif command == "remove" and name in items:\n        items.remove(name)\nif items:\n    print(", ".join(sorted(items)))\nelse:\n    print("Empty")',
    },
  },
  "py-list-loop": {
    id: "py-list-loop",
    title: ["Ro‘yxatni sikl bilan tahlil qilish", "Analysing a list with a loop"],
    objective: [
      "Ro‘yxatdan eng katta qiymatni, o‘rtachani va shartga mos elementlarni toping.",
      "Find the maximum, the average and matching items in a list.",
    ],
    explanation: [
      "max(), min(), sum() va len() tayyor yordamchilar. Lekin ularni sikl bilan o‘zingiz yozish usulni tushunishga yordam beradi. Bo‘sh ro‘yxatni alohida tekshiring: max([]) xato beradi, sum([])/len([]) esa nolga bo‘linadi.",
      "max(), min(), sum() and len() are ready-made helpers, but writing them with a loop teaches the method. Handle the empty list separately: max([]) raises, and sum([])/len([]) divides by zero.",
    ],
    example: {
      caption: ["Haftalik harorat", "A week of temperatures"],
      source:
        "temps = [21, 25, 19, 30, 24]\nhottest = temps[0]\nfor t in temps:\n    if t > hottest:\n        hottest = t\nprint(hottest, sum(temps) / len(temps))",
    },
    exampleOutput: "30 23.8",
    mistake: [
      "Eng kattasini 0 dan boshlash: hamma qiymat manfiy bo‘lsa, natija noto‘g‘ri 0 chiqadi. Birinchi elementdan boshlang.",
      "Starting the maximum at 0 gives a wrong 0 when every value is negative. Start from the first item.",
    ],
    summary: ["Bo‘sh ro‘yxat — har doim alohida holat.", "An empty list is always its own case."],
    minutes: 9,
    requires: ["py-list-methods", "py-accumulate", "py-split-join"],
    practice: {
      kind: "predict",
      source:
        "values = [-5, -2, -9]\nbest = 0\nfor v in values:\n    if v > best:\n        best = v\nprint(best)",
      prompt: ["Chiqish qanday? (xatoga e’tibor bering)", "What is printed? (spot the bug)"],
      answers: ["0"],
      hints: [
        ["Hech bir qiymat 0 dan katta emas.", "No value is above 0."],
        ["best o‘zgarmaydi.", "best never changes."],
      ],
      feedback: ["0 — noto‘g‘ri natija; to‘g‘risi -2.", "0 is wrong; the right answer is -2."],
    },
    transfer: {
      kind: "repair",
      source: "values = [-5, -2, -9]\nbest = 0",
      prompt: [
        "best qanday boshlanishi kerak? (o‘ng tomonini yozing)",
        "What should best start as? (write the right-hand side)",
      ],
      answers: ["values[0]", "max(values)"],
      hints: [
        ["Ro‘yxatdagi qiymatdan boshlang.", "Start from a value in the list."],
        ["Birinchi element.", "The first item."],
      ],
      feedback: [
        "values[0] dan boshlash har doim to‘g‘ri.",
        "Starting from values[0] always works.",
      ],
    },
    challenge: {
      brief: [
        "Bitta satrda baholar (bo‘sh joy bilan). O‘rtachani bir kasr xonasi bilan, eng past bahoni va 5 lar sonini alohida qatorlarda chiqaring. Satr bo‘sh bo‘lsa “No marks”.",
        "One line holds marks separated by spaces. Print the average with one decimal, the lowest mark and the number of 5s on separate lines. For an empty line print “No marks”.",
      ],
      criteria: [["Bo‘sh kiritish xato bermaydi.", "Empty input causes no error."]],
      starter: "marks = [int(x) for x in input().split()]\n",
      cases: [
        { stdin: "5 4 5 3", expected: "4.2\n3\n2" },
        { stdin: "4", expected: "4.0\n4\n0" },
        { stdin: "\n", expected: "No marks" },
      ],
      hints: [
        ['if not marks: print("No marks")', 'if not marks: print("No marks")'],
        [
          'f"{sum(marks) / len(marks):.1f}", min(marks), marks.count(5)',
          'f"{sum(marks) / len(marks):.1f}", min(marks), marks.count(5)',
        ],
      ],
      solution:
        'marks = [int(x) for x in input().split()]\nif not marks:\n    print("No marks")\nelse:\n    print(f"{sum(marks) / len(marks):.1f}")\n    print(min(marks))\n    print(marks.count(5))',
    },
  },
  "py-tuples": {
    id: "py-tuples",
    title: ["Kortejlar (tuple)", "Tuples"],
    objective: [
      "O‘zgarmas juftliklarni tuple bilan saqlang va ochib oling.",
      "Store fixed groups in tuples and unpack them.",
    ],
    explanation: [
      "Kortej — o‘zgartirib bo‘lmaydigan ro‘yxat: (41.3, 69.2). Koordinata, sana kabi birga keladigan qiymatlar uchun qulay. lat, lon = point bilan qiymatlarni alohida nomlarga ochish mumkin. Funksiya bir nechta qiymatni kortej sifatida qaytaradi.",
      "A tuple is a list that cannot change: (41.3, 69.2). It suits values that belong together, such as coordinates or dates. lat, lon = point unpacks it into names. Functions return several values as a tuple.",
    ],
    example: {
      caption: ["Shahar koordinatalari", "City coordinates"],
      source: "tashkent = (41.31, 69.28)\nlat, lon = tashkent\nprint(lat)\nprint(len(tashkent))",
    },
    exampleOutput: "41.31\n2",
    mistake: [
      "Kortej elementini o‘zgartirishga urinish: point[0] = 5 → TypeError. O‘zgarishi kerak bo‘lsa ro‘yxat ishlating.",
      "Trying point[0] = 5 raises TypeError. Use a list if the values must change.",
    ],
    summary: [
      "Kortej — o‘zgarmas guruh; ochish (unpacking) uni qulay qiladi.",
      "A tuple is a fixed group; unpacking makes it easy to use.",
    ],
    minutes: 7,
    requires: ["py-lists"],
    practice: {
      kind: "predict",
      source: "a, b = 3, 8\na, b = b, a\nprint(a, b)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["8 3"],
      hints: [
        ["O‘ng tomon avval (8, 3) kortejini yasaydi.", "The right side builds (8, 3) first."],
        ["Keyin ochiladi.", "Then it is unpacked."],
      ],
      feedback: ["Qiymatlar almashdi: 8 3.", "The values swapped: 8 3."],
    },
    transfer: {
      kind: "choose",
      source: "point = (2, 5)\npoint[0] = 7",
      prompt: ["Nima bo‘ladi?", "What happens?"],
      answers: ["TypeError"],
      choices: ["(7, 5)", "TypeError", "IndexError"],
      hints: [
        ["Kortejni o‘zgartirib bo‘lmaydi.", "A tuple cannot be changed."],
        ["Xato turi tur bilan bog‘liq.", "The error is about the type."],
      ],
      feedback: [
        "tuple elementini almashtirish TypeError.",
        "Assigning to a tuple item raises TypeError.",
      ],
    },
    challenge: {
      brief: [
        "min_max(numbers) funksiyasini yozing: u (eng kichik, eng katta) kortejini qaytarsin. Ichida print qilmang.",
        "Write min_max(numbers) that returns the tuple (smallest, largest). Do not print inside it.",
      ],
      criteria: [["Natija kortej: (1, 9).", "The result is a tuple: (1, 9)."]],
      starter: "def min_max(numbers):\n    pass\n",
      cases: [
        { stdin: "", after: "print(min_max([4, 1, 9]))", expected: "(1, 9)" },
        { stdin: "", after: "low, high = min_max([-2])\nprint(low, high)", expected: "-2 -2" },
      ],
      hints: [
        ["min() va max() yordam beradi.", "min() and max() help."],
        ["return min(numbers), max(numbers)", "return min(numbers), max(numbers)"],
      ],
      solution: "def min_max(numbers):\n    return min(numbers), max(numbers)",
    },
  },
  "py-comprehension": {
    id: "py-comprehension",
    title: ["Ro‘yxat yig‘ish ifodasi", "List comprehensions"],
    objective: [
      "Oddiy for + append siklini bitta comprehension bilan yozing.",
      "Rewrite a simple for-and-append loop as a comprehension.",
    ],
    explanation: [
      "[ifoda for x in ro‘yxat if shart] — yangi ro‘yxat yasashning qisqa yo‘li. U [x * 2 for x in nums] kabi o‘qiladi: “har x uchun x * 2”. Murakkab mantiq uchun oddiy sikl tushunarliroq.",
      "[expr for x in items if condition] is a short way to build a list. Read [x * 2 for x in nums] as “x * 2 for each x”. For complex logic, a normal loop is clearer.",
    ],
    example: {
      caption: ["Narxlarga QQS qo‘shish", "Adding tax to prices"],
      source:
        "prices = [10000, 25000, 4000]\nwith_tax = [p * 112 // 100 for p in prices]\ncheap = [p for p in prices if p < 20000]\nprint(with_tax)\nprint(cheap)",
    },
    exampleOutput: "[11200, 28000, 4480]\n[10000, 4000]",
    mistake: [
      "if ni noto‘g‘ri joyga qo‘yish: filtr for dan keyin yoziladi: [x for x in a if x > 0].",
      "Putting if in the wrong place. The filter goes after for: [x for x in a if x > 0].",
    ],
    summary: [
      "Comprehension = ifoda + for + (ixtiyoriy) if.",
      "A comprehension is expression + for + optional if.",
    ],
    minutes: 8,
    requires: ["py-list-loop"],
    practice: {
      kind: "predict",
      source: "print([n * n for n in range(4)])",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["[0, 1, 4, 9]"],
      hints: [
        ["n: 0, 1, 2, 3", "n: 0, 1, 2, 3"],
        ["Har birining kvadrati.", "Square each one."],
      ],
      feedback: ["[0, 1, 4, 9].", "[0, 1, 4, 9]."],
    },
    transfer: {
      kind: "complete",
      source:
        'words = ["olma", "nok", "anor"]\nlong = [w for w in words ___]\nprint(long)  # [\'olma\', \'anor\']',
      prompt: ["___ o‘rniga nima yoziladi?", "What replaces ___?"],
      answers: ["if len(w) > 3", "if len(w) >= 4"],
      hints: [
        ["Filtr kerak.", "A filter is needed."],
        ["Uzunligi 3 dan katta so‘zlar.", "Words longer than 3."],
      ],
      feedback: [
        "if len(w) > 3 qisqa so‘zni chiqarib tashlaydi.",
        "if len(w) > 3 drops the short word.",
      ],
    },
    challenge: {
      brief: [
        "Bitta satrda butun sonlar. Comprehension bilan faqat juft sonlarning kvadratlarini ro‘yxat qilib chiqaring.",
        "One line holds whole numbers. Use a comprehension to print the list of squares of the even numbers only.",
      ],
      criteria: [["Juft son bo‘lmasa [] chiqadi.", "With no even numbers, print []."]],
      starter: "numbers = [int(x) for x in input().split()]\n",
      cases: [
        { stdin: "1 2 3 4", expected: "[4, 16]" },
        { stdin: "-2 0 5", expected: "[4, 0]" },
        { stdin: "1 3", expected: "[]" },
      ],
      hints: [
        ["n % 2 == 0 juftlikni tekshiradi.", "n % 2 == 0 tests evenness."],
        ["[n * n for n in numbers if n % 2 == 0]", "[n * n for n in numbers if n % 2 == 0]"],
      ],
      solution:
        "numbers = [int(x) for x in input().split()]\nprint([n * n for n in numbers if n % 2 == 0])",
    },
  },
  "py-dict-loop": {
    id: "py-dict-loop",
    title: ["Lug‘at bo‘ylab sikl va yangilash", "Looping over and updating dictionaries"],
    objective: [
      "items() bilan kalit va qiymatni birga oling, qiymatni yangilang.",
      "Read keys and values together with items() and update values.",
    ],
    explanation: [
      "for key, value in d.items() har juftlikni beradi. d[key] = yangi qiymat — yangilash yoki qo‘shish. del d[key] o‘chiradi. Kalit borligini key in d bilan tekshiring.",
      "for key, value in d.items() gives every pair. d[key] = value updates or adds. del d[key] deletes. Check a key with key in d.",
    ],
    example: {
      caption: ["Ombor qoldig‘i", "Stock levels"],
      source:
        'stock = {"daftar": 12, "ruchka": 3}\nstock["ruchka"] += 10\nstock["qalam"] = 5\nfor item, qty in stock.items():\n    print(item, qty)',
    },
    exampleOutput: "daftar 12\nruchka 13\nqalam 5",
    mistake: [
      "Sikl davomida lug‘atdan element o‘chirish: RuntimeError. Avval o‘chiriladigan kalitlarni ro‘yxatga yig‘ing.",
      "Deleting keys while looping raises RuntimeError. Collect the keys first, then delete.",
    ],
    summary: [
      "items() — juftliklar, d[k] = v — yangilash.",
      "items() gives pairs; d[k] = v updates.",
    ],
    minutes: 8,
    requires: ["py-dictionaries", "py-for"],
    practice: {
      kind: "predict",
      source: 'ages = {"Ali": 12, "Vali": 14}\nages["Ali"] += 1\nprint(ages["Ali"] + ages["Vali"])',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["27"],
      hints: [
        ["Ali 13 bo‘ldi.", "Ali becomes 13."],
        ["13 + 14", "13 + 14"],
      ],
      feedback: ["13 + 14 = 27.", "13 + 14 = 27."],
    },
    transfer: {
      kind: "choose",
      source: 'd = {"a": 1}\nprint("b" in d, "a" in d)',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["False True"],
      choices: ["False True", "True True", "1 0"],
      hints: [
        ["in kalitlarni tekshiradi.", "in checks the keys."],
        ['Faqat "a" kalit.', 'Only "a" is a key.'],
      ],
      feedback: ["b yo‘q, a bor.", "b is missing, a is present."],
    },
    challenge: {
      brief: [
        "Ombor: daftar 12, ruchka 3, qalam 0. Har satr “nom miqdor” — sotilgan mahsulot. “end” da qoldiqni alifbo tartibida “nom: miqdor” ko‘rinishida chiqaring. Noma’lum nom e’tiborsiz qoladi; qoldiq manfiy bo‘lmaydi (0 dan pastga tushmaydi).",
        "Stock: daftar 12, ruchka 3, qalam 0. Each line “name qty” is a sale. On “end” print the stock sorted by name as “name: qty”. Unknown names are ignored; stock never drops below 0.",
      ],
      criteria: [
        ["Alifbo tartibi.", "Alphabetical order."],
        ["Qoldiq 0 dan kam emas.", "Never below 0."],
      ],
      starter: 'stock = {"daftar": 12, "ruchka": 3, "qalam": 0}\n',
      cases: [
        { stdin: "daftar 2\nruchka 5\nend", expected: "daftar: 10\nqalam: 0\nruchka: 0" },
        { stdin: "kitob 1\nend", expected: "daftar: 12\nqalam: 0\nruchka: 3" },
      ],
      hints: [
        ["name, qty = line.split(); qty = int(qty)", "name, qty = line.split(); qty = int(qty)"],
        ["stock[name] = max(0, stock[name] - qty)", "stock[name] = max(0, stock[name] - qty)"],
        ["for name in sorted(stock):", "for name in sorted(stock):"],
      ],
      solution:
        'stock = {"daftar": 12, "ruchka": 3, "qalam": 0}\nwhile True:\n    line = input()\n    if line == "end":\n        break\n    name, qty = line.split()\n    if name in stock:\n        stock[name] = max(0, stock[name] - int(qty))\nfor name in sorted(stock):\n    print(f"{name}: {stock[name]}")',
    },
  },
  "py-counting": {
    id: "py-counting",
    title: ["Lug‘at bilan sanash", "Counting with a dictionary"],
    objective: [
      "Har bir elementning necha marta uchraganini lug‘atda sanang.",
      "Count how often each item appears using a dictionary.",
    ],
    explanation: [
      "Sanash naqshi: counts.get(x, 0) + 1. Agar kalit hali yo‘q bo‘lsa 0 dan boshlanadi. Natijani eng ko‘pidan kamiga tartiblash uchun sorted(counts.items(), key=…) ishlatiladi.",
      "The counting pattern is counts[x] = counts.get(x, 0) + 1: a new key starts from 0. To list the most common first, sort counts.items() with a key.",
    ],
    example: {
      caption: ["Ovozlar", "Votes"],
      source:
        'votes = ["olma", "nok", "olma", "anor", "olma"]\ncounts = {}\nfor v in votes:\n    counts[v] = counts.get(v, 0) + 1\nprint(counts)',
    },
    exampleOutput: "{'olma': 3, 'nok': 1, 'anor': 1}",
    mistake: [
      "counts[v] += 1 ni birinchi marta ishlatish: kalit yo‘q bo‘lsa KeyError. .get(v, 0) ishlating.",
      "Using counts[v] += 1 on a new key raises KeyError. Use .get(v, 0).",
    ],
    summary: [
      "get(x, 0) + 1 — sanashning xavfsiz usuli.",
      "get(x, 0) + 1 is the safe counting pattern.",
    ],
    minutes: 9,
    requires: ["py-dict-loop", "py-split-join"],
    practice: {
      kind: "predict",
      source: 'c = {}\nfor ch in "aba":\n    c[ch] = c.get(ch, 0) + 1\nprint(c["a"])',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2"],
      hints: [
        ["a ikki marta uchraydi.", "a appears twice."],
        ["b bir marta.", "b once."],
      ],
      feedback: ['c["a"] = 2.', 'c["a"] is 2.'],
    },
    transfer: {
      kind: "repair",
      source: 'counts = {}\nfor w in ["x", "y", "x"]:\n    counts[w] += 1',
      prompt: [
        "Uchinchi satrning o‘ng tomoni qanday bo‘lishi kerak? (counts[w] = … )",
        "What should the right side be? (counts[w] = …)",
      ],
      answers: ["counts.get(w, 0) + 1"],
      hints: [
        ["Kalit hali yo‘q bo‘lishi mumkin.", "The key may not exist yet."],
        ["get standart qiymat beradi.", "get returns a default."],
      ],
      feedback: ["counts[w] = counts.get(w, 0) + 1.", "counts[w] = counts.get(w, 0) + 1."],
    },
    challenge: {
      brief: [
        "Gapni o‘qing (kichik harflar, bo‘sh joy bilan ajratilgan). Har so‘z necha marta uchraganini sanang. Eng ko‘p uchragan so‘zni va sonini chiqaring; tenglik bo‘lsa alifbo bo‘yicha birinchisini.",
        "Read a sentence (lowercase words separated by spaces). Count each word. Print the most frequent word and its count; on a tie, the alphabetically first word.",
      ],
      criteria: [
        ["Tenglikda alifbo bo‘yicha birinchisi.", "Ties go to the alphabetically first word."],
      ],
      starter: "words = input().split()\ncounts = {}\n",
      cases: [
        { stdin: "olma nok olma anor olma", expected: "olma 3" },
        { stdin: "b a b a", expected: "a 2" },
        { stdin: "salom", expected: "salom 1" },
      ],
      hints: [
        ["Avval hamma so‘zlarni sanang.", "Count all the words first."],
        [
          "for word in sorted(counts): eng kattasini yangilang.",
          "for word in sorted(counts): keep the best one.",
        ],
        ["Faqat qat’iy katta bo‘lsa yangilang (>).", "Update only when strictly greater (>)."],
      ],
      solution:
        "words = input().split()\ncounts = {}\nfor word in words:\n    counts[word] = counts.get(word, 0) + 1\nbest = None\nfor word in sorted(counts):\n    if best is None or counts[word] > counts[best]:\n        best = word\nprint(best, counts[best])",
    },
  },
  "py-sets": {
    id: "py-sets",
    title: ["To‘plamlar (set)", "Sets"],
    objective: [
      "Takrorlanmas qiymatlarni set bilan saqlang va to‘plam amallarini qo‘llang.",
      "Keep unique values in a set and use set operations.",
    ],
    explanation: [
      "set faqat takrorlanmas qiymatlarni saqlaydi va tartibni kafolatlamaydi. a & b — ikkalasida bor, a | b — birlashma, a - b — faqat a da bor. Natijani chiqarishda sorted() bilan tartiblang.",
      "A set keeps only unique values and has no guaranteed order. a & b is the intersection, a | b the union, a - b what is only in a. Print with sorted() for a stable order.",
    ],
    example: {
      caption: ["Ikki guruh qiziqishlari", "Two groups’ interests"],
      source:
        'a = {"python", "dizayn", "sql"}\nb = {"sql", "python", "marketing"}\nprint(sorted(a & b))\nprint(len(a | b))',
    },
    exampleOutput: "['python', 'sql']\n4",
    mistake: [
      "Bo‘sh to‘plamni {} bilan yaratish: bu bo‘sh lug‘at. Bo‘sh to‘plam — set().",
      "Creating an empty set with {} makes an empty dict. Use set().",
    ],
    summary: [
      "set — takrorlanmas qiymatlar va tez “bormi?” tekshiruvi.",
      "A set gives unique values and fast membership checks.",
    ],
    minutes: 8,
    requires: ["py-lists", "py-dictionaries"],
    practice: {
      kind: "predict",
      source: "print(len({3, 1, 3, 2, 1}))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["3"],
      hints: [
        ["Takrorlar olib tashlanadi.", "Duplicates are removed."],
        ["{1, 2, 3}", "{1, 2, 3}"],
      ],
      feedback: ["Uchta noyob qiymat.", "Three unique values."],
    },
    transfer: {
      kind: "choose",
      source: "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a - b))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["[1]"],
      choices: ["[1]", "[4]", "[1, 4]"],
      hints: [
        ["a - b: a da bor, b da yo‘q.", "a - b: in a but not in b."],
        ["2 va 3 ikkalasida bor.", "2 and 3 are in both."],
      ],
      feedback: ["Faqat 1 qoladi.", "Only 1 remains."],
    },
    challenge: {
      brief: [
        "Ikki satrda ikki sinf o‘quvchilarining ismlari (bo‘sh joy bilan). Ikkala sinfda ham bor ismlarni alifbo tartibida, bo‘sh joy bilan chiqaring; bo‘lmasa “None”. Keyingi satrda jami noyob ismlar sonini chiqaring.",
        "Two lines list names in two classes. Print the names present in both, sorted and space-separated, or “None”. Then print the total number of unique names.",
      ],
      criteria: [["Takrorlangan ism bir marta sanaladi.", "A repeated name counts once."]],
      starter: "first = set(input().split())\nsecond = set(input().split())\n",
      cases: [
        { stdin: "Ali Vali Lola\nLola Ali Sardor", expected: "Ali Lola\n4" },
        { stdin: "Aziz Aziz\nMalika", expected: "None\n2" },
      ],
      hints: [
        ["both = first & second", "both = first & second"],
        [
          '" ".join(sorted(both)) yoki "None"; len(first | second)',
          '" ".join(sorted(both)) or "None"; len(first | second)',
        ],
      ],
      solution:
        'first = set(input().split())\nsecond = set(input().split())\nboth = first & second\nprint(" ".join(sorted(both)) if both else "None")\nprint(len(first | second))',
    },
  },
};
