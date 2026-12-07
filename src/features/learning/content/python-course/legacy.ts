import type { Words } from "../expanded/types";
import type { Challenge } from "../course/types";

/**
 * Additions for the 20 lessons shared with the published V1 release (`python-fundamentals-v1`).
 * Their ids, text, answer keys and recovery questions are unchanged; this file only adds a clearer
 * common-mistake note, the worked-example output and a formative coding challenge.
 */
export const legacyAdditions: Readonly<
  Record<string, { mistake: Words; exampleOutput?: string; challenge?: Challenge }>
> = {
  "py-basics": {
    mistake: [
      "total ni print dan keyin hisoblash. Python satrlarni yuqoridan pastga bajaradi, shuning uchun nom ishlatilishidan oldin qiymat olishi kerak.",
      "Computing total after the print. Python runs lines top to bottom, so a name needs its value before it is used.",
    ],
    exampleOutput: "Total orders: 9",
    challenge: {
      brief: [
        "Ertalab 3 ta, kechqurun 9 ta buyurtma keldi. Ularni o‘zgaruvchilarga yozing, jami sonini hisoblang va “Total orders: 12” ko‘rinishida chiqaring.",
        "Three orders arrived in the morning and nine in the evening. Store them in variables, compute the total and print it as “Total orders: 12”.",
      ],
      criteria: [
        [
          "Ikki o‘zgaruvchi va jami uchun uchinchi o‘zgaruvchi bor.",
          "Two variables plus a third for the total.",
        ],
        ["Chiqish aynan bitta satr: Total orders: 12", "Exactly one output line: Total orders: 12"],
      ],
      starter: "morning_orders = 3\nevening_orders = 9\n# jami ni hisoblang va chiqaring\n",
      cases: [{ stdin: "", expected: "Total orders: 12" }],
      hints: [
        ["Yangi o‘zgaruvchi oching: total = ...", "Create a new variable: total = ..."],
        [
          'print("Total orders:", total) vergul bilan bo‘sh joy qo‘yadi.',
          'print("Total orders:", total) adds the space for you.',
        ],
      ],
      solution:
        'morning_orders = 3\nevening_orders = 9\ntotal = morning_orders + evening_orders\nprint("Total orders:", total)',
    },
  },
  "py-print": {
    mistake: [
      "Matnni tirnoqsiz yozish: print(Books) Python’da Books nomli o‘zgaruvchini qidiradi va NameError beradi.",
      "Leaving text unquoted: print(Books) looks for a variable named Books and raises NameError.",
    ],
    exampleOutput: "Books: 3",
    challenge: {
      brief: [
        "Kutubxona kartasini uch satrda chiqaring: birinchi satrda “Library card”, ikkinchisida “Name: Aziza”, uchinchisida “Books: 7”. Ism va kitoblar soni o‘zgaruvchilarda saqlansin.",
        "Print a library card on three lines: “Library card”, then “Name: Aziza”, then “Books: 7”. Keep the name and the book count in variables.",
      ],
      criteria: [
        ["Uchta print, har biri o‘z satrida.", "Three prints, each on its own line."],
        [
          "Matnlar tirnoqda, o‘zgaruvchilar tirnoqsiz.",
          "Text in quotes, variables without quotes.",
        ],
      ],
      starter: 'name = "Aziza"\nbooks = 7\n',
      cases: [{ stdin: "", expected: "Library card\nName: Aziza\nBooks: 7" }],
      hints: [
        [
          'Birinchi satr oddiy matn: print("Library card")',
          'The first line is plain text: print("Library card")',
        ],
        [
          'print("Name:", name) ikki qiymatni bo‘sh joy bilan chiqaradi.',
          'print("Name:", name) prints both values with a space.',
        ],
      ],
      solution:
        'name = "Aziza"\nbooks = 7\nprint("Library card")\nprint("Name:", name)\nprint("Books:", books)',
    },
  },
  "py-variables": {
    mistake: [
      "queue + 2 deb yozib, natijani saqlamaslik. Qiymat o‘zgarishi uchun queue = queue + 2 kabi qayta tayinlash kerak.",
      "Writing queue + 2 without storing it. The value only changes with a reassignment such as queue = queue + 2.",
    ],
    exampleOutput: "4",
    challenge: {
      brief: [
        "queue = 6 dan boshlang. 2 kishi qo‘shilgach va 4 kishi chiqqach, har qadamdan keyin queue qiymatini alohida qatorga chiqaring.",
        "Start with queue = 6. After two people join and four leave, print the value of queue after each step on its own line.",
      ],
      criteria: [
        [
          "Uchta satr: boshlang‘ich qiymat va ikki o‘zgarishdan keyingi qiymat.",
          "Three lines: the start value and the value after each change.",
        ],
      ],
      starter: "queue = 6\nprint(queue)\n",
      cases: [{ stdin: "", expected: "6\n8\n4" }],
      hints: [
        ["queue = queue + 2 qiymatni yangilaydi.", "queue = queue + 2 updates the value."],
        ["Har yangilanishdan keyin print(queue) yozing.", "Write print(queue) after each update."],
      ],
      solution:
        "queue = 6\nprint(queue)\nqueue = queue + 2\nprint(queue)\nqueue = queue - 4\nprint(queue)",
    },
  },
  "py-types": {
    mistake: [
      '"5" va 5 ni bir xil deb o‘ylash. Tirnoqdagi qiymat str, tirnoqsiz butun son int; ular bilan amallar boshqacha ishlaydi.',
      'Treating "5" and 5 as the same. The quoted value is a str and the bare number is an int; operations behave differently.',
    ],
    exampleOutput: "04 5 12.5 False",
    challenge: {
      brief: [
        'To‘rtta qiymat yarating: "04", 5, 12.5 va False. Har birining turini type(...).__name__ bilan alohida qatorga chiqaring.',
        'Create four values: "04", 5, 12.5 and False. Print the type of each with type(...).__name__ on its own line.',
      ],
      criteria: [["To‘rt satr: str, int, float, bool.", "Four lines: str, int, float, bool."]],
      starter: 'room_code = "04"\n',
      cases: [{ stdin: "", expected: "str\nint\nfloat\nbool" }],
      hints: [
        [
          "type(room_code) turini beradi; .__name__ uning nomi.",
          "type(room_code) gives the type; .__name__ is its name.",
        ],
        [
          "Har qiymat uchun print(type(qiymat).__name__).",
          "For each value: print(type(value).__name__).",
        ],
      ],
      solution:
        'room_code = "04"\ncapacity = 5\narea = 12.5\nopen_today = False\nfor value in (room_code, capacity, area, open_today):\n    print(type(value).__name__)',
    },
  },
  "py-input": {
    mistake: [
      'input() son qaytaradi deb o‘ylash. U doim matn (str) qaytaradi: "12" + "3" natijasi "123".',
      'Assuming input() returns a number. It always returns text (str): "12" + "3" gives "123".',
    ],
    challenge: {
      brief: [
        "Ismni input() bilan o‘qing va “Salom, <ism>!” ko‘rinishida salomlashing. Keyingi satrda ism uzunligini chiqaring.",
        "Read a name with input() and print “Salom, <name>!”. On the next line print the length of the name.",
      ],
      criteria: [
        ["Undov belgisi ismga yopishgan.", "The exclamation mark touches the name."],
        ["Ikkinchi satr len(ism).", "The second line is len(name)."],
      ],
      starter: 'name = input("Ismingiz: ")\n',
      cases: [
        { stdin: "Lola", expected: "Salom, Lola!\n4" },
        { stdin: "Abdurahmon", expected: "Salom, Abdurahmon!\n10" },
        { stdin: "Al", expected: "Salom, Al!\n2" },
      ],
      hints: [
        [
          'f"Salom, {name}!" qiymatni matn ichiga qo‘yadi.',
          'f"Salom, {name}!" puts the value inside the text.',
        ],
        ["len(name) belgilar sonini beradi.", "len(name) counts the characters."],
      ],
      solution: 'name = input("Ismingiz: ")\nprint(f"Salom, {name}!")\nprint(len(name))',
    },
  },
  "py-convert": {
    mistake: [
      'int("12.5") ni ishlaydi deb o‘ylash. int() faqat butun son matnini qabul qiladi; kasr uchun float() kerak.',
      'Expecting int("12.5") to work. int() accepts only whole-number text; use float() for decimals.',
    ],
    exampleOutput: "Including trainer: 13",
    challenge: {
      brief: [
        "Butun sonni input() bilan o‘qing, int() bilan songa aylantiring va uning ikki baravarini chiqaring.",
        "Read a whole number with input(), convert it with int() and print twice its value.",
      ],
      criteria: [["Manfiy sonlar va 0 ham to‘g‘ri ishlaydi.", "Negative numbers and 0 work too."]],
      starter: 'raw = input("Son: ")\n',
      cases: [
        { stdin: "12", expected: "24" },
        { stdin: "0", expected: "0" },
        { stdin: "-7", expected: "-14" },
      ],
      hints: [
        [
          "number = int(raw) matnni songa aylantiradi.",
          "number = int(raw) turns the text into a number.",
        ],
        ["print(number * 2)", "print(number * 2)"],
      ],
      solution: 'raw = input("Son: ")\nnumber = int(raw)\nprint(number * 2)',
    },
  },
  "py-arithmetic": {
    mistake: [
      "Sahifalar sonini / bilan hisoblash. / kasr beradi; to‘liq sahifalar uchun //, qoldiq uchun % kerak.",
      "Counting pages with /. It gives a fraction; use // for full pages and % for the remainder.",
    ],
    challenge: {
      brief: [
        "Avval rasmlar sonini, keyin bir sahifaga sig‘adigan rasmlar sonini input() bilan o‘qing. To‘liq sahifalar, ortib qolgan rasmlar va kerakli jami sahifalarni har birini alohida qatorga chiqaring.",
        "Read the number of pictures, then how many fit on a page. Print the full pages, the pictures left over and the total pages needed, each on its own line.",
      ],
      criteria: [
        [
          "Qoldiq bo‘lsa, jami sahifalar bittaga ko‘p.",
          "When there is a remainder, total pages is one more.",
        ],
        [
          "Qoldiq 0 bo‘lsa, ortiqcha sahifa qo‘shilmaydi.",
          "With no remainder, no extra page is added.",
        ],
      ],
      starter: 'pictures = int(input("Rasmlar: "))\nper_page = int(input("Sahifaga: "))\n',
      cases: [
        { stdin: "28\n6", expected: "4\n4\n5" },
        { stdin: "12\n6", expected: "2\n0\n2" },
        { stdin: "5\n6", expected: "0\n5\n1" },
      ],
      hints: [
        [
          "pictures // per_page va pictures % per_page",
          "pictures // per_page and pictures % per_page",
        ],
        [
          "Qoldiq bo‘lsa jami = to‘liq + 1, bo‘lmasa to‘liq.",
          "If there is a remainder, total = full + 1; otherwise full.",
        ],
        [
          "Bitta ifoda: (pictures + per_page - 1) // per_page",
          "One expression: (pictures + per_page - 1) // per_page",
        ],
      ],
      solution:
        'pictures = int(input("Rasmlar: "))\nper_page = int(input("Sahifaga: "))\nfull = pictures // per_page\nleft = pictures % per_page\nprint(full)\nprint(left)\nprint(full + 1 if left else full)',
    },
  },
  "py-format": {
    mistake: [
      'f harfini unutish: "{plant}" oddiy matn bo‘lib qoladi va qavslar o‘zi chiqadi.',
      'Forgetting the f prefix: "{plant}" stays plain text and the braces are printed.',
    ],
    exampleOutput: "Basil: 12.3 cm",
    challenge: {
      brief: [
        "O‘simlik nomini va bo‘yini (kasr son) o‘qing. “<nom>: <bo‘y> cm” ko‘rinishida, bo‘yni bitta kasr xonasigacha yaxlitlab chiqaring.",
        "Read a plant name and its height (a decimal). Print “<name>: <height> cm” with the height rounded to one decimal place.",
      ],
      criteria: [
        [
          "Bo‘y har doim bitta kasr xonasi bilan: 9 → 9.0",
          "Height always has one decimal: 9 → 9.0",
        ],
      ],
      starter: 'plant = input("Nomi: ")\nheight = float(input("Bo‘yi: "))\n',
      cases: [
        { stdin: "Mint\n9.37", expected: "Mint: 9.4 cm" },
        { stdin: "Basil\n12", expected: "Basil: 12.0 cm" },
        { stdin: "Rayhon\n0.04", expected: "Rayhon: 0.0 cm" },
      ],
      hints: [
        [
          'f"{plant}: {height} cm" — endi formatni qo‘shing.',
          'f"{plant}: {height} cm" — now add the format.',
        ],
        ["{height:.1f} bitta kasr xonasini qoldiradi.", "{height:.1f} keeps one decimal place."],
      ],
      solution:
        'plant = input("Nomi: ")\nheight = float(input("Bo‘yi: "))\nprint(f"{plant}: {height:.1f} cm")',
    },
  },
  "py-compare": {
    mistake: [
      "= va == ni adashtirish. = qiymat beradi, == esa ikki qiymatni solishtiradi.",
      "Mixing up = and ==. = assigns a value; == compares two values.",
    ],
    exampleOutput: "True\nTrue",
    challenge: {
      brief: [
        "Yoshni o‘qing. Uchta qatorda chiqaring: yosh 12 dan kattami (>), 12 ga tengmi (==), 12 yoki kattami (>=).",
        "Read an age. Print three lines: is it greater than 12 (>), equal to 12 (==), at least 12 (>=)?",
      ],
      criteria: [["Natijalar True yoki False.", "Each result is True or False."]],
      starter: 'age = int(input("Yosh: "))\n',
      cases: [
        { stdin: "12", expected: "False\nTrue\nTrue" },
        { stdin: "15", expected: "True\nFalse\nTrue" },
        { stdin: "7", expected: "False\nFalse\nFalse" },
      ],
      hints: [
        ["print(age > 12) mantiqiy qiymat chiqaradi.", "print(age > 12) prints a Boolean."],
        [
          "Chegaraviy holat 12: > va >= farqini tekshiradi.",
          "The boundary 12 shows the difference between > and >=.",
        ],
      ],
      solution: 'age = int(input("Yosh: "))\nprint(age > 12)\nprint(age == 12)\nprint(age >= 12)',
    },
  },
  "py-boolean": {
    mistake: [
      "not free or not enough_space ni not (free or enough_space) deb o‘qish. not faqat o‘zidan keyingi qiymatga ta’sir qiladi.",
      "Reading not free or not enough_space as not (free or enough_space). not applies only to the value right after it.",
    ],
    exampleOutput: "Can book: False\nMust reject: True",
    challenge: {
      brief: [
        "Ikki satr o‘qing: xona bo‘shmi (yes/no) va joy yetarlimi (yes/no). Ikkalasi ham yes bo‘lsa “Can book: True”, aks holda “Can book: False” chiqaring.",
        "Read two lines: is the room free (yes/no) and is there enough space (yes/no). Print “Can book: True” only when both are yes, otherwise “Can book: False”.",
      ],
      criteria: [
        [
          "and ishlatiladi; to‘rtta holat ham to‘g‘ri.",
          "Uses and; all four combinations are right.",
        ],
      ],
      starter: 'free = input("Bo‘shmi? ") == "yes"\n',
      cases: [
        { stdin: "yes\nyes", expected: "Can book: True" },
        { stdin: "yes\nno", expected: "Can book: False" },
        { stdin: "no\nyes", expected: "Can book: False" },
        { stdin: "no\nno", expected: "Can book: False" },
      ],
      hints: [
        [
          'input() == "yes" darhol True yoki False beradi.',
          'input() == "yes" gives True or False right away.',
        ],
        ['print("Can book:", free and enough_space)', 'print("Can book:", free and enough_space)'],
      ],
      solution:
        'free = input("Bo‘shmi? ") == "yes"\nenough_space = input("Joy yetarlimi? ") == "yes"\nprint("Can book:", free and enough_space)',
    },
  },
  "py-branch": {
    mistake: [
      "Umumiyroq shartni birinchi yozish. if seats >= 0 birinchi tursa, keyingi elif hech qachon ishlamaydi.",
      "Putting the broader condition first. If seats >= 0 comes first, the later elif never runs.",
    ],
    exampleOutput: "One seat left",
    challenge: {
      brief: [
        "Bo‘sh joylar sonini o‘qing. 0 bo‘lsa “No seats left”, 1 bo‘lsa “One seat left”, 2–5 bo‘lsa “Few seats left”, undan ko‘p bo‘lsa “Many seats left” chiqaring.",
        "Read the number of free seats. Print “No seats left” for 0, “One seat left” for 1, “Few seats left” for 2–5 and “Many seats left” above that.",
      ],
      criteria: [["Chegaralar: 0, 1, 2, 5, 6.", "Boundaries: 0, 1, 2, 5, 6."]],
      starter: 'free_seats = int(input("Bo‘sh joylar: "))\n',
      cases: [
        { stdin: "0", expected: "No seats left" },
        { stdin: "1", expected: "One seat left" },
        { stdin: "5", expected: "Few seats left" },
        { stdin: "6", expected: "Many seats left" },
      ],
      hints: [
        ["if … elif … elif … else zanjiri.", "Use an if … elif … elif … else chain."],
        [
          "Uchinchi shart: free_seats <= 5 (oldingi holatlar allaqachon chiqarilgan).",
          "Third test: free_seats <= 5 (earlier cases are already handled).",
        ],
      ],
      solution:
        'free_seats = int(input("Bo‘sh joylar: "))\nif free_seats == 0:\n    print("No seats left")\nelif free_seats == 1:\n    print("One seat left")\nelif free_seats <= 5:\n    print("Few seats left")\nelse:\n    print("Many seats left")',
    },
  },
  "py-decisions": {
    mistake: [
      "Faqat oddiy qiymatlarni sinash. Xatolar ko‘pincha chegarada bo‘ladi: 24, 25 va 26 ni alohida tekshiring.",
      "Testing only ordinary values. Bugs hide at the boundary: test 24, 25 and 26 separately.",
    ],
    exampleOutput: "Group rate",
    challenge: {
      brief: [
        "Nusxalar sonini o‘qing. 25 va undan ko‘p bo‘lsa har biri 800, aks holda 1000 so‘m. Jami narxni chiqaring.",
        "Read the number of copies. From 25 copies each costs 800, otherwise 1000. Print the total price.",
      ],
      criteria: [["25 da guruh narxi boshlanadi.", "The group price starts at exactly 25."]],
      starter: 'copies = int(input("Nusxalar: "))\n',
      cases: [
        { stdin: "24", expected: "24000" },
        { stdin: "25", expected: "20000" },
        { stdin: "0", expected: "0" },
      ],
      hints: [
        [
          "Avval narxni tanlang: if copies >= 25: price = 800",
          "Choose the price first: if copies >= 25: price = 800",
        ],
        ["Keyin print(copies * price)", "Then print(copies * price)"],
      ],
      solution:
        'copies = int(input("Nusxalar: "))\nif copies >= 25:\n    price = 800\nelse:\n    price = 1000\nprint(copies * price)',
    },
  },
  "py-for": {
    mistake: [
      "range(1, 4) 4 ni ham beradi deb o‘ylash. To‘xtash qiymati kirmaydi: 1, 2, 3.",
      "Expecting range(1, 4) to include 4. The stop value is excluded: 1, 2, 3.",
    ],
    exampleOutput: "Day 1\nDay 2\nDay 3",
    challenge: {
      brief: [
        "Kunlar sonini o‘qing va har kunni “Day 1”, “Day 2” … ko‘rinishida chiqaring. 0 bo‘lsa hech narsa chiqmasin.",
        "Read a number of days and print each as “Day 1”, “Day 2” … Print nothing for 0.",
      ],
      criteria: [["range to‘xtash qiymati days + 1.", "The range stop is days + 1."]],
      starter: 'days = int(input("Kunlar: "))\n',
      cases: [
        { stdin: "3", expected: "Day 1\nDay 2\nDay 3" },
        { stdin: "1", expected: "Day 1" },
        { stdin: "0", expected: "" },
      ],
      hints: [
        ["for day in range(1, days + 1):", "for day in range(1, days + 1):"],
        ['Sikl ichida: print("Day", day)', 'Inside the loop: print("Day", day)'],
      ],
      solution:
        'days = int(input("Kunlar: "))\nfor day in range(1, days + 1):\n    print("Day", day)',
    },
  },
  "py-while": {
    mistake: [
      "Sikl ichida o‘zgaruvchini kamaytirishni unutish. Shart hech qachon False bo‘lmaydi va sikl cheksiz davom etadi.",
      "Forgetting to change the variable inside the loop. The condition never becomes False and the loop never ends.",
    ],
    exampleOutput: "Remaining: 3\nRemaining: 2\nRemaining: 1",
    challenge: {
      brief: [
        "Vazifalar sonini o‘qing. 0 ga yetguncha “Remaining: n” chiqaring, oxirida “Done” yozing.",
        "Read a task count. Print “Remaining: n” until it reaches 0, then print “Done”.",
      ],
      criteria: [["0 kiritilsa faqat Done chiqadi.", "With 0, only Done is printed."]],
      starter: 'tasks = int(input("Vazifalar: "))\n',
      cases: [
        { stdin: "3", expected: "Remaining: 3\nRemaining: 2\nRemaining: 1\nDone" },
        { stdin: "0", expected: "Done" },
      ],
      hints: [
        ["while tasks > 0:", "while tasks > 0:"],
        ["Sikl ichida tasks -= 1 bo‘lishi shart.", "The loop body must contain tasks -= 1."],
      ],
      solution:
        'tasks = int(input("Vazifalar: "))\nwhile tasks > 0:\n    print("Remaining:", tasks)\n    tasks -= 1\nprint("Done")',
    },
  },
  "py-lists": {
    mistake: [
      "Birinchi element indeksini 1 deb o‘ylash. Python’da sanash 0 dan boshlanadi: topics[0].",
      "Thinking the first index is 1. Python counts from 0: topics[0].",
    ],
    exampleOutput: "Planning 3",
    challenge: {
      brief: [
        "Birinchi satrda mavzular soni n, keyingi n satrda mavzular. Ularni ro‘yxatga yig‘ing va birinchi mavzu, oxirgi mavzu va mavzular sonini alohida qatorlarda chiqaring.",
        "The first line holds a count n, the next n lines hold topics. Collect them in a list, then print the first topic, the last topic and the count on separate lines.",
      ],
      criteria: [["Oxirgi element: topics[-1].", "Last item: topics[-1]."]],
      starter: "n = int(input())\ntopics = []\n",
      cases: [
        { stdin: "3\nPlanning\nReading\nReview", expected: "Planning\nReview\n3" },
        { stdin: "1\nSolo", expected: "Solo\nSolo\n1" },
      ],
      hints: [
        ["for _ in range(n): topics.append(input())", "for _ in range(n): topics.append(input())"],
        ["topics[0], topics[-1], len(topics)", "topics[0], topics[-1], len(topics)"],
      ],
      solution:
        "n = int(input())\ntopics = []\nfor _ in range(n):\n    topics.append(input())\nprint(topics[0])\nprint(topics[-1])\nprint(len(topics))",
    },
  },
  "py-dictionaries": {
    mistake: [
      'Yo‘q kalitni capacity["Roof"] bilan o‘qish: KeyError. Ishonch bo‘lmasa .get(kalit, standart) ishlating.',
      'Reading a missing key with capacity["Roof"] raises KeyError. Use .get(key, default) when unsure.',
    ],
    exampleOutput: "12\nUnknown room",
    challenge: {
      brief: [
        "Xonalar sig‘imi: Oak 12, Willow 5, Pine 8. Xona nomini o‘qing va sig‘imini chiqaring; nom bo‘lmasa “Unknown room” chiqaring.",
        "Room capacities: Oak 12, Willow 5, Pine 8. Read a room name and print its capacity, or “Unknown room” when it is missing.",
      ],
      criteria: [["KeyError bo‘lmasligi kerak.", "No KeyError is raised."]],
      starter: 'capacity = {"Oak": 12, "Willow": 5, "Pine": 8}\nroom = input("Xona: ")\n',
      cases: [
        { stdin: "Oak", expected: "12" },
        { stdin: "Pine", expected: "8" },
        { stdin: "Roof", expected: "Unknown room" },
      ],
      hints: [
        [
          "capacity.get(room, ...) standart qiymat qaytaradi.",
          "capacity.get(room, ...) returns a default.",
        ],
        ['print(capacity.get(room, "Unknown room"))', 'print(capacity.get(room, "Unknown room"))'],
      ],
      solution:
        'capacity = {"Oak": 12, "Willow": 5, "Pine": 8}\nroom = input("Xona: ")\nprint(capacity.get(room, "Unknown room"))',
    },
  },
  "py-functions": {
    mistake: [
      "Funksiyani e’lon qilib, chaqirmaslik. def faqat nom beradi; show_heading() yozilgandagina ishlaydi.",
      "Defining a function but never calling it. def only names it; it runs when you write show_heading().",
    ],
    exampleOutput: "Daily room report\nRooms checked: 4",
    challenge: {
      brief: [
        "line() funksiyasini yozing: u 10 ta “-” belgisidan iborat chiziq chiqaradi. Uni sarlavha oldidan va keyin chaqiring: chiziq, “Room report”, chiziq.",
        "Write a function line() that prints ten “-” characters. Call it before and after the title: line, “Room report”, line.",
      ],
      criteria: [
        [
          "Chiziq bir marta yoziladi, ikki marta chaqiriladi.",
          "The line is written once and called twice.",
        ],
        ["Tekshiruv line() ni alohida ham chaqiradi.", "The check also calls line() on its own."],
      ],
      starter: "def line():\n    pass\n\n",
      cases: [
        { stdin: "", expected: "----------\nRoom report\n----------" },
        { stdin: "", expected: "----------", after: "line()" },
      ],
      hints: [
        ['Funksiya ichida: print("-" * 10)', 'Inside the function: print("-" * 10)'],
        ['line()\nprint("Room report")\nline()', 'line()\nprint("Room report")\nline()'],
      ],
      solution: 'def line():\n    print("-" * 10)\n\nline()\nprint("Room report")\nline()',
    },
  },
  "py-returns": {
    mistake: [
      "return o‘rniga print ishlatish. print qiymatni ko‘rsatadi, lekin funksiya None qaytaradi va natijani qayta ishlatib bo‘lmaydi.",
      "Using print instead of return. print shows the value, but the function returns None and the result cannot be reused.",
    ],
    exampleOutput: "Total including delivery: 20",
    challenge: {
      brief: [
        "total_cost(quantity, unit_price, delivery) funksiyasini yozing: u miqdor × narx + yetkazish narxini qaytarsin. Funksiya ichida print qilmang.",
        "Write total_cost(quantity, unit_price, delivery) that returns quantity × price + delivery. Do not print inside the function.",
      ],
      criteria: [
        ["Natija return bilan qaytariladi.", "The result is returned with return."],
        [
          "Tekshiruvlar funksiyani turli qiymatlar bilan chaqiradi.",
          "Checks call the function with different values.",
        ],
      ],
      starter: "def total_cost(quantity, unit_price, delivery):\n    pass\n",
      cases: [
        { stdin: "", after: "print(total_cost(3, 6, 2))", expected: "20" },
        { stdin: "", after: "print(total_cost(0, 99, 5))", expected: "5" },
        { stdin: "", after: "print(total_cost(2, 1.5, 0))", expected: "3.0" },
      ],
      hints: [
        ["return quantity * unit_price + delivery", "return quantity * unit_price + delivery"],
        [
          "pass ni o‘chiring, aks holda funksiya None qaytaradi.",
          "Remove pass, otherwise the function returns None.",
        ],
      ],
      solution:
        "def total_cost(quantity, unit_price, delivery):\n    return quantity * unit_price + delivery",
    },
  },
  "py-combine": {
    mistake: [
      "Natija ro‘yxatini sikl ichida yaratish. result = [] sikl ichida tursa, har aylanishda tozalanadi.",
      "Creating the result list inside the loop. If result = [] is inside the loop, it is emptied on every pass.",
    ],
    exampleOutput: "[8, 12]",
    challenge: {
      brief: [
        "matching(capacities, minimum) funksiyasini yozing: u minimumdan kichik bo‘lmagan sig‘imlarni asl tartibda yangi ro‘yxat sifatida qaytarsin.",
        "Write matching(capacities, minimum) that returns a new list of capacities that are at least the minimum, in their original order.",
      ],
      criteria: [
        ["Bo‘sh ro‘yxat uchun [] qaytadi.", "An empty list returns []."],
        ["Asl ro‘yxat o‘zgarmaydi.", "The original list is unchanged."],
      ],
      starter: "def matching(capacities, minimum):\n    result = []\n    return result\n",
      cases: [
        { stdin: "", after: "print(matching([4, 8, 12], 8))", expected: "[8, 12]" },
        { stdin: "", after: "print(matching([], 3))", expected: "[]" },
        {
          stdin: "",
          after: "rooms = [9, 2, 9]\nprint(matching(rooms, 9))\nprint(rooms)",
          expected: "[9, 9]\n[9, 2, 9]",
        },
      ],
      hints: [
        ["for capacity in capacities: …", "for capacity in capacities: …"],
        [
          "if capacity >= minimum: result.append(capacity)",
          "if capacity >= minimum: result.append(capacity)",
        ],
      ],
      solution:
        "def matching(capacities, minimum):\n    result = []\n    for capacity in capacities:\n        if capacity >= minimum:\n            result.append(capacity)\n    return result",
    },
  },
  "py-project": {
    mistake: [
      "days_left 0 bo‘lgan kitobni kechikkan deb hisoblash. Bugun qaytarilishi kerak bo‘lgan kitob hali kechikmagan: shart < 0.",
      "Counting a book with days_left 0 as overdue. A book due today is not late yet: the rule is < 0.",
    ],
    exampleOutput: "Overdue: Atlas",
    challenge: {
      brief: [
        "overdue_titles(loans) funksiyasini yozing: days_left manfiy bo‘lgan kitob nomlarini ro‘yxatda qaytarsin. So‘ng report(loans) funksiyasi “Overdue: A, B” yoki “No overdue books” chiqarsin.",
        "Write overdue_titles(loans) returning the titles whose days_left is negative. Then write report(loans) that prints “Overdue: A, B” or “No overdue books”.",
      ],
      criteria: [
        ["0 kun kechikish emas.", "Zero days is not overdue."],
        ["Bo‘sh ro‘yxat uchun alohida xabar.", "An empty list gets its own message."],
        ["Asl yozuvlar o‘zgarmaydi.", "The input records are unchanged."],
      ],
      starter: "def overdue_titles(loans):\n    return []\n\n\ndef report(loans):\n    pass\n",
      cases: [
        {
          stdin: "",
          after:
            'report([{"title": "Atlas", "days_left": -2}, {"title": "Poems", "days_left": 0}, {"title": "Garden", "days_left": 3}])',
          expected: "Overdue: Atlas",
        },
        { stdin: "", after: "report([])", expected: "No overdue books" },
        {
          stdin: "",
          after:
            'print(overdue_titles([{"title": "A", "days_left": -1}, {"title": "B", "days_left": -5}]))',
          expected: "['A', 'B']",
        },
      ],
      hints: [
        [
          'loan["days_left"] < 0 bo‘lsa loan["title"] ni qo‘shing.',
          'When loan["days_left"] < 0, append loan["title"].',
        ],
        [
          '", ".join(titles) ro‘yxatni bitta matnga birlashtiradi.',
          '", ".join(titles) joins the list into one string.',
        ],
      ],
      solution:
        'def overdue_titles(loans):\n    result = []\n    for loan in loans:\n        if loan["days_left"] < 0:\n            result.append(loan["title"])\n    return result\n\n\ndef report(loans):\n    titles = overdue_titles(loans)\n    if titles:\n        print("Overdue:", ", ".join(titles))\n    else:\n        print("No overdue books")',
    },
  },
};
