import type { DebugTask, OrderingTask } from "../course/types.ts";

/**
 * Original "arrange the code" activities, one per module. Each uses only concepts taught up to its
 * lesson. test/python-curriculum.unit.test.mjs runs every permutation in Pyodide and checks that
 * exactly one order prints `output`.
 */
export const orderingTasks: Readonly<Record<string, OrderingTask>> = {
  "py-sequence": {
    prompt: [
      "Satrlarni shunday tartiblangki, dastur «Plan: read» va «then-code» ni chiqarsin.",
      "Arrange the lines so the program prints “Plan: read” and then “then-code”.",
    ],
    lines: ['print("Plan:", end=" ")', 'print("read")', 'print("then", "code", sep="-")'],
    output: "Plan: read\nthen-code",
    explanation: [
      'end=" " satrni yopmaydi, shuning uchun keyingi print xuddi shu satrda davom etadi. sep qiymatlar orasiga qo‘yiladi.',
      'end=" " does not end the line, so the next print continues on it. sep goes between values.',
    ],
  },
  "py-convert": {
    prompt: [
      "Matnni songa aylantirib, uch barobarini chiqaradigan tartibni tuzing.",
      "Build the order that turns text into a number and prints three times its value.",
    ],
    lines: ['text = "4"', "number = int(text)", "total = number * 3", "print(total)"],
    output: "12",
    explanation: [
      "Har satr oldingi satrda yaratilgan nomdan foydalanadi: avval matn, keyin son, keyin natija.",
      "Each line uses a name the previous line created: text, then number, then the result.",
    ],
  },
  "py-assign-ops": {
    prompt: ["Avval 15, keyin 30 chiqsin.", "Make the program print 15 and then 30."],
    lines: ["score = 10", "score += 5", "print(score)", "score *= 2", "print(score)"],
    output: "15\n30",
    explanation: [
      "+= 5 birinchi print dan oldin, *= 2 esa ikki print orasida turishi kerak.",
      "+= 5 must come before the first print and *= 2 between the two prints.",
    ],
  },
  "py-branch": {
    prompt: [
      "15 yoshli foydalanuvchi uchun «Teen» chiqadigan shart tuzing.",
      "Build the condition so a 15-year-old sees “Teen”.",
    ],
    lines: ["age = 15", "if age >= 18:", '    print("Adult")', "else:", '    print("Teen")'],
    output: "Teen",
    explanation: [
      "Har bir chekinishli satr o‘zidan oldingi if yoki else ga tegishli. 15 >= 18 yolg‘on, shuning uchun else ishlaydi.",
      "Each indented line belongs to the if or else above it. 15 >= 18 is false, so else runs.",
    ],
  },
  "py-accumulate": {
    prompt: ["Narxlar yig‘indisi 12 ni hisoblang.", "Add up the prices to print 12."],
    lines: ["total = 0", "for price in [3, 4, 5]:", "    total += price", "print(total)"],
    output: "12",
    explanation: [
      "Boshlang‘ich qiymat sikldan oldin, qo‘shish sikl ichida, natija sikldan keyin chiqadi.",
      "The start value goes before the loop, the addition inside it, the print after it.",
    ],
  },
  "py-string-methods": {
    prompt: [
      "Bo‘shliqlarni olib tashlab, «python Pyt» ni chiqaring.",
      "Trim the spaces and print “python Pyt”.",
    ],
    lines: [
      'word = "  Python  "',
      "clean = word.strip()",
      "short = clean[:3]",
      "print(clean.lower(), short)",
    ],
    output: "python Pyt",
    explanation: [
      "strip() yangi satr qaytaradi; kesish va lower() shu tozalangan satr ustida ishlaydi.",
      "strip() returns a new string; slicing and lower() then work on that clean string.",
    ],
  },
  "py-list-methods": {
    prompt: [
      "Ro‘yxat avval ikki elementli, keyin bitta elementli ko‘rinishda chiqsin.",
      "Print the list with two items, then with one item.",
    ],
    lines: [
      'items = ["tea"]',
      'items.append("milk")',
      "print(items)",
      "items.pop()",
      "print(items)",
    ],
    output: "['tea', 'milk']\n['tea']",
    explanation: [
      "append oxiriga qo‘shadi, pop() oxirgisini olib tashlaydi. Ikkalasi ham ro‘yxatning o‘zini o‘zgartiradi.",
      "append adds at the end and pop() removes the last item. Both change the list itself.",
    ],
  },
  "py-dict-loop": {
    prompt: [
      "Tugagan mahsulotni topadigan siklni tuzing.",
      "Build the loop that reports the item that has run out.",
    ],
    lines: [
      'stock = {"pen": 3, "pad": 0}',
      "for name, count in stock.items():",
      "    if count == 0:",
      '        print(name, "is out")',
    ],
    output: "pad is out",
    explanation: [
      "items() juftliklarni beradi. Shart sikl ichida, print esa shart ichida bo‘lishi kerak.",
      "items() gives the pairs. The condition sits inside the loop and the print inside the condition.",
    ],
  },
  "py-returns": {
    prompt: [
      "Funksiyani ta’riflab, natijasini chiqaring.",
      "Define the function, then print its result.",
    ],
    lines: ["def double(n):", "    return n * 2", "result = double(4)", "print(result)"],
    output: "8",
    explanation: [
      "Funksiya chaqirilishidan oldin ta’riflanadi. return qiymatni chaqiruvchiga qaytaradi.",
      "A function is defined before it is called. return hands the value back to the caller.",
    ],
  },
  "py-exceptions": {
    prompt: [
      "Son bo‘lmagan qiymatni o‘tkazib yuboradigan siklni tuzing.",
      "Build the loop that skips the value that is not a number.",
    ],
    lines: [
      'for text in ["5", "x"]:',
      "    try:",
      "        print(int(text) * 2)",
      "    except ValueError:",
      '        print("skip", text)',
    ],
    output: "10\nskip x",
    explanation: [
      'int("x") ValueError beradi va faqat shu qiymat uchun except ishlaydi. "5" esa odatdagidek ikkilanadi.',
      'int("x") raises ValueError, so except runs only for that value. "5" is doubled as usual.',
    ],
  },
  "py-classes": {
    prompt: [
      "Obyekt yaratib, atributini o‘zgartiring va 5 ni chiqaring.",
      "Create an object, change its attribute and print 5.",
    ],
    lines: [
      "class Box:",
      "    def __init__(self, size):",
      "        self.size = size",
      "box = Box(3)",
      "box.size += 2",
      "print(box.size)",
    ],
    output: "5",
    explanation: [
      "Sinf ta’rifi obyektdan oldin keladi. __init__ boshlang‘ich qiymatni saqlaydi, keyin uni o‘zgartirish mumkin.",
      "The class comes before the object. __init__ stores the first value, which can then change.",
    ],
  },
  "py-project": {
    prompt: [
      "Kechikkan kitobni topib, oxirida tekshirilgan yozuvlar sonini chiqaring.",
      "Find the overdue book, then print how many records were checked.",
    ],
    lines: [
      'books = [("Atlas", -2), ("Poems", 0)]',
      "for title, days in books:",
      "    if days < 0:",
      '        print(title, "overdue")',
      'print("Checked", len(books))',
    ],
    output: "Atlas overdue\nChecked 2",
    explanation: [
      "Yakuniy hisobot sikldan tashqarida, shuning uchun u bir marta va eng oxirida chiqadi.",
      "The summary is outside the loop, so it prints once, at the end.",
    ],
  },
};

/**
 * Original debugging tasks: one deliberate bug each. The unit suite runs `source` (it must not
 * print `output`) and `fixed` (it must print exactly `output`) in Pyodide.
 */
export const debugTasks: Readonly<Record<string, DebugTask>> = {
  "py-errors-read": {
    bug: "syntax",
    prompt: [
      "Dastur ishga tushmayapti. Xato xabarini o‘qing va tuzating.",
      "The program does not start. Read the error message and fix it.",
    ],
    source: 'print("Library open")\nprint("Books:", 3\n',
    fixed: 'print("Library open")\nprint("Books:", 3)\n',
    output: "Library open\nBooks: 3",
    hint: [
      "SyntaxError ko‘rsatgan satrdagi qavslarni sanang.",
      "Count the brackets on the line the SyntaxError points to.",
    ],
    explanation: [
      "Ochilgan qavs yopilmagan edi. SyntaxError dastur boshlanishidan oldin chiqadi, shuning uchun birinchi satr ham chiqmadi.",
      "An opening bracket was never closed. A SyntaxError stops the program before it starts, so even the first line did not print.",
    ],
  },
  "py-names": {
    bug: "variable",
    prompt: [
      "Jami narx 36 bo‘lishi kerak, lekin NameError chiqyapti.",
      "The total should be 36, but the program raises NameError.",
    ],
    source: "price = 12\ncount = 3\ntotal = price * count\nprint(Total)\n",
    fixed: "price = 12\ncount = 3\ntotal = price * count\nprint(total)\n",
    output: "36",
    hint: [
      "Python katta va kichik harflarni farqlaydi. Nomlarni harfma-harf solishtiring.",
      "Python is case-sensitive. Compare the names letter by letter.",
    ],
    explanation: [
      "total va Total har xil nomlar. Faqat total yaratilgan edi.",
      "total and Total are different names. Only total was created.",
    ],
  },
  "py-for": {
    bug: "indentation",
    prompt: [
      "Har kun uchun bitta satr chiqishi kerak: Day 1, Day 2, Day 3.",
      "Each day should print one line: Day 1, Day 2, Day 3.",
    ],
    source: 'for day in range(1, 4):\nprint("Day", day)\n',
    fixed: 'for day in range(1, 4):\n    print("Day", day)\n',
    output: "Day 1\nDay 2\nDay 3",
    hint: [
      "Sikl tanasidagi satrlar for dan keyin chekinish bilan yoziladi.",
      "Lines in a loop body are indented under the for.",
    ],
    explanation: [
      "Sikl tanasi chekinishsiz edi, shuning uchun Python IndentationError berdi.",
      "The loop body had no indentation, so Python raised IndentationError.",
    ],
  },
  "py-range": {
    bug: "off-by-one",
    prompt: [
      "Dastur 1 dan 5 gacha bo‘lgan kunlarni chiqarishi kerak, lekin 5-kun chiqmayapti.",
      "The program should print days 1 to 5, but day 5 is missing.",
    ],
    source: 'for day in range(1, 5):\n    print("Day", day)\n',
    fixed: 'for day in range(1, 6):\n    print("Day", day)\n',
    output: "Day 1\nDay 2\nDay 3\nDay 4\nDay 5",
    hint: [
      "range ning to‘xtash qiymati natijaga kirmaydi.",
      "The stop value of range is not included.",
    ],
    explanation: [
      "range(1, 5) 4 da tugaydi. 5 ni ham olish uchun to‘xtash qiymati 6 bo‘lishi kerak.",
      "range(1, 5) ends at 4. To include 5, the stop value must be 6.",
    ],
  },
  "py-grade-rules": {
    bug: "condition",
    prompt: [
      "O‘tish bali 50. 50 ball olgan o‘quvchi «Pass» ko‘rishi kerak.",
      "The pass mark is 50. A learner with exactly 50 should see “Pass”.",
    ],
    source: 'score = 50\nif score > 50:\n    print("Pass")\nelse:\n    print("Retry")\n',
    fixed: 'score = 50\nif score >= 50:\n    print("Pass")\nelse:\n    print("Retry")\n',
    output: "Pass",
    hint: [
      "Chegaraviy qiymat 50 ning o‘zi shartni qanoatlantiradimi?",
      "Does the boundary value 50 itself satisfy the condition?",
    ],
    explanation: [
      "> 50 faqat 51 va undan yuqorini qabul qiladi. Chegarani ham olish uchun >= kerak.",
      "> 50 only accepts 51 and above. Use >= to include the boundary.",
    ],
  },
  "py-accumulate": {
    bug: "loop",
    prompt: [
      "Yig‘indi 12 bo‘lishi kerak, lekin dastur 6 chiqaryapti.",
      "The sum should be 12, but the program prints 6.",
    ],
    source: "for n in [2, 4, 6]:\n    total = 0\n    total += n\nprint(total)\n",
    fixed: "total = 0\nfor n in [2, 4, 6]:\n    total += n\nprint(total)\n",
    output: "12",
    hint: [
      "total har aylanishda qayta 0 bo‘lib qolmayaptimi?",
      "Is total being reset to 0 on every pass?",
    ],
    explanation: [
      "total = 0 sikl ichida edi va har aylanishda yig‘indini o‘chirib yubordi. Boshlang‘ich qiymat sikldan oldin turadi.",
      "total = 0 was inside the loop and wiped the sum on every pass. The start value belongs before the loop.",
    ],
  },
  "py-returns": {
    bug: "return",
    prompt: [
      "Natija «Area: 12» bo‘lishi kerak, lekin «Area: None» chiqyapti.",
      "The result should be “Area: 12”, but the program shows “Area: None”.",
    ],
    source:
      'def area(width, height):\n    print(width * height)\n\nresult = area(3, 4)\nprint("Area:", result)\n',
    fixed:
      'def area(width, height):\n    return width * height\n\nresult = area(3, 4)\nprint("Area:", result)\n',
    output: "Area: 12",
    hint: [
      "Funksiya qiymatni chiqaryaptimi yoki qaytaryaptimi?",
      "Does the function print the value or return it?",
    ],
    explanation: [
      "print qiymatni ekranga chiqaradi, lekin chaqiruvchiga hech narsa qaytarmaydi, shuning uchun result None edi.",
      "print shows the value but returns nothing to the caller, so result was None.",
    ],
  },
};
