import type { Words } from "../content/expanded/types";

type Practice = {
  kind: "predict" | "complete" | "repair" | "choose";
  source: string;
  prompt: Words;
  answers: readonly string[];
  choices?: readonly string[];
  hints: readonly [Words, Words];
  feedback: Words;
};

export const pythonPractice: Readonly<Record<string, Practice>> = {
  "py-basics": {
    kind: "predict",
    source: "print(3)\nprint(8)",
    prompt: ["Ikkinchi satrda nima chiqadi?", "What is printed on the second line?"],
    answers: ["8"],
    hints: [
      ["Satrlarni tartib bilan o‘qing.", "Read the statements in order."],
      ["Har bir print alohida satr chiqaradi.", "Each print writes on its own line."],
    ],
    feedback: ["Ikkinchi print 8 ni chiqaradi.", "The second print writes 8."],
  },
  "py-print": {
    kind: "repair",
    source: 'print("Ready")  # keep this line\nprint(ready)',
    prompt: [
      "Ikkinchi chaqiriqda Ready matnini chiqaring. Faqat qavs ichini yozing.",
      "Make the second call print the text Ready. Enter only what goes inside the parentheses.",
    ],
    answers: ['"Ready"', "'Ready'"],
    hints: [
      ["ready nomiga qiymat berilmagan.", "No value has been assigned to ready."],
      ["Matnni juft tirnoq bilan o‘rang.", "Wrap a literal string in matching quotes."],
    ],
    feedback: [
      "Tirnoqlar Ready ni matn sifatida belgilaydi.",
      "Quotes make Ready a string literal.",
    ],
  },
  "py-variables": {
    kind: "predict",
    source: "boxes = 9\nboxes = boxes - 2\nprint(boxes)",
    prompt: ["Oxirida qaysi son chiqadi?", "Which number is printed at the end?"],
    answers: ["7"],
    hints: [
      ["Dastlabki qiymatdan boshlang.", "Start with the initial value."],
      [
        "O‘ng tomonni hisoblab, natijani boxes ga bering.",
        "Evaluate the right side and assign the result to boxes.",
      ],
    ],
    feedback: [
      "Ikki quti olib tashlandi. Yangi qiymat 7.",
      "Two boxes were removed. The new value is 7.",
    ],
  },
  "py-types": {
    kind: "choose",
    source: 'shelf = "004"\ncount = 4',
    prompt: [
      "shelf ning Python turi qaysi? str, int yoki bool.",
      "Choose the Python type of shelf: str, int, or bool.",
    ],
    answers: ["str"],
    choices: ["int", "str", "bool"],
    hints: [
      ["Qiymatning yozilishiga qarang.", "Look at how the value is written."],
      ["Tirnoq ichidagi raqamlar matndir.", "Digits inside quotes are text."],
    ],
    feedback: ["str boshidagi nollarni saqlaydi.", "A str preserves leading zeros."],
  },
  "py-input": {
    kind: "complete",
    source: 'station = ___("Station: ")\nprint(station)',
    prompt: ["Bo‘sh joyga funksiya nomini yozing.", "Enter the function name for the blank."],
    answers: ["input"],
    hints: [
      ["Dastur foydalanuvchidan yozuv kutadi.", "The program waits for someone to type."],
      ["Funksiya yozuvni str sifatida qaytaradi.", "The function returns the typed text as str."],
    ],
    feedback: [
      "input so‘rov matnini chiqaradi va yozilgan matnni qaytaradi.",
      "input displays a prompt and returns the typed text.",
    ],
  },
  "py-convert": {
    kind: "repair",
    source: 'count = "8"\nprint(___(count) + 2)',
    prompt: [
      "Matnni butun songa aylantiradigan funksiya nomini yozing.",
      "Name the function that converts the text to an integer.",
    ],
    answers: ["int"],
    hints: [
      ["Qo‘shishdan oldin turini o‘zgartiring.", "Convert the type before adding."],
      ["Butun son turi int deb ataladi.", "The integer type is called int."],
    ],
    feedback: [
      "int matndagi 8 ni songa aylantiradi. Natija 10.",
      "int converts the text to the number 8. The result is 10.",
    ],
  },
  "py-arithmetic": {
    kind: "predict",
    source: "print(19 % 6)",
    prompt: ["Qaysi qoldiq chiqadi?", "What remainder is printed?"],
    answers: ["1"],
    hints: [
      [
        "6 ning 19 dan oshmaydigan karrasini toping.",
        "Find the greatest multiple of 6 at most 19.",
      ],
      ["19 dan 18 ni ayiring.", "Subtract 18 from 19."],
    ],
    feedback: ["6 uch marta sig‘adi va 1 qoladi.", "Six fits three times, leaving 1."],
  },
  "py-format": {
    kind: "predict",
    source: 'room = 12\nprint(f"Room {room}")',
    prompt: ["Chiqishni aynan yozing.", "Enter the exact output."],
    answers: ["Room 12"],
    hints: [
      ["f satrida jingalak qavslarni toping.", "Locate the braces in the f-string."],
      [
        "Qavs ichidagi nom qiymatiga almashtiriladi.",
        "Replace the name inside braces with its value.",
      ],
    ],
    feedback: [
      "Qavslar chop etilmaydi. Joy saqlanadi.",
      "The braces are not printed. The space is preserved.",
    ],
  },
  "py-compare": {
    kind: "complete",
    source: "print(5 ___ 5)  # True when equal",
    prompt: ["Tenglik operatorini yozing.", "Enter the equality operator."],
    answers: ["=="],
    hints: [
      [
        "Bu yerda qiymat berilmayapti, ikki qiymat tekshirilmoqda.",
        "This compares two values rather than assigning one.",
      ],
      ["Tenglik ikki teng belgidan tuziladi.", "Equality uses two equals signs."],
    ],
    feedback: ["== tenglikni tekshiradi. = qiymat beradi.", "== compares values. = assigns one."],
  },
  "py-boolean": {
    kind: "predict",
    source: "has_pass = True\nis_open = False\nprint(has_pass and is_open)",
    prompt: ["True yoki False?", "True or False?"],
    answers: ["False"],
    hints: [
      ["and ikkala shartni tekshiradi.", "and checks both conditions."],
      ["Bitta shart yolg‘on.", "One condition is false."],
    ],
    feedback: [
      "and uchun ikkala shart ham rost bo‘lishi kerak.",
      "Both conditions must be true for and to be true.",
    ],
  },
  "py-branch": {
    kind: "predict",
    source:
      'seats = 2\nif seats == 0:\n    print("Closed")\nelif seats < 4:\n    print("Limited")\nelse:\n    print("Open")',
    prompt: ["Qaysi xabar chiqadi?", "Which message is printed?"],
    answers: ["Limited"],
    hints: [
      ["Shartlarni yuqoridan pastga tekshiring.", "Test the conditions from top to bottom."],
      ["2 nol emas, lekin 4 dan kichik.", "2 is not zero, but it is less than 4."],
    ],
    feedback: [
      "Birinchi rost shart elif da. Faqat shu blok ishlaydi.",
      "The elif is the first true condition. Only that block runs.",
    ],
  },
  "py-decisions": {
    kind: "repair",
    source: 'age = 12\nif age > 12:\n    print("Eligible")',
    prompt: [
      "12 yosh ham mos kelishi uchun faqat operatorni almashtiring.",
      "Replace just the operator so age 12 also qualifies.",
    ],
    answers: [">="],
    hints: [
      ["> chegarani hisobga olmaydi.", "> excludes the boundary."],
      ["Kattalik va tenglikni birlashtiring.", "Combine greater-than and equality."],
    ],
    feedback: [">= 12 ni ham qamrab oladi.", ">= includes 12 itself."],
  },
  "py-for": {
    kind: "predict",
    source: "for slot in range(2, 5):\n    print(slot)",
    prompt: ["Oxirgi chiqadigan sonni yozing.", "Enter the last number printed."],
    answers: ["4"],
    hints: [
      ["range boshlanish qiymatini oladi.", "range includes the start."],
      ["To‘xtash qiymati chiqarilmaydi.", "The stop value is excluded."],
    ],
    feedback: ["Ketma-ketlik 2, 3, 4 dan iborat.", "The sequence is 2, 3, 4."],
  },
  "py-while": {
    kind: "repair",
    source: "tickets = 3\nwhile tickets > 0:\n    print(tickets)\n    tickets ___ 1",
    prompt: [
      "Har aylanishda tickets ni bittaga kamaytiruvchi operatorni yozing.",
      "Enter the update operator that decreases tickets by one each time.",
    ],
    answers: ["-="],
    hints: [
      [
        "Shart rost qolmasligi uchun tickets o‘zgarishi kerak.",
        "tickets needs to change so the condition stops being true.",
      ],
      [
        "Qisqa ayirish va tayinlash formasidan foydalaning.",
        "Use the shorthand for subtracting and assigning.",
      ],
    ],
    feedback: [
      "-= har safar bittani ayiradi. Sikl 0 da tugaydi.",
      "-= subtracts one each time. The loop ends at 0.",
    ],
  },
  "py-lists": {
    kind: "complete",
    source: 'stops = ["West", "East"]\nstops.___("South")',
    prompt: [
      "Ro‘yxat oxiriga qo‘shadigan metod nomini yozing.",
      "Name the method that adds one item to the end.",
    ],
    answers: ["append"],
    hints: [
      ["Mavjud elementlar saqlanadi.", "Existing items stay in place."],
      [
        "Metod bitta elementni ro‘yxat oxiriga qo‘shadi.",
        "The method adds a single item at the end.",
      ],
    ],
    feedback: [
      "append dan keyin South uchinchi element.",
      "After append, South is the third item.",
    ],
  },
  "py-dictionaries": {
    kind: "predict",
    source: 'loan = {"title": "Atlas", "days": 2}\nprint(loan["days"])',
    prompt: ["Qaysi son chiqadi?", "Which number is printed?"],
    answers: ["2"],
    hints: [
      ["Qavs ichida kalit berilgan.", "The brackets contain a key."],
      ["days kalitiga mos qiymatni toping.", "Find the value paired with days."],
    ],
    feedback: ["days kalitining qiymati 2.", "The days key maps to 2."],
  },
  "py-functions": {
    kind: "complete",
    source: "___ label(name):\n    print(name)",
    prompt: [
      "Funksiya ta’rifi uchun kalit so‘zni yozing.",
      "Enter the keyword that defines a function.",
    ],
    answers: ["def"],
    hints: [
      [
        "Birinchi satr funksiya nomi va parametrini beradi.",
        "The first line names the function and its parameter.",
      ],
      ["Bu kalit so‘z definition so‘zidan qisqartirilgan.", "The keyword is short for define."],
    ],
    feedback: [
      "def funksiya yaratadi. Uni bajarish uchun chaqirish kerak.",
      "def defines the function. Calling it runs the body.",
    ],
  },
  "py-returns": {
    kind: "repair",
    source: "def double(n):\n    ___ n * 2\n\nprint(double(4))",
    prompt: [
      "Natijani chaqiruvchiga beradigan kalit so‘zni yozing.",
      "Enter the keyword that hands the result back to the caller.",
    ],
    answers: ["return"],
    hints: [
      ["Chaqiruvchi qiymatni print ga beradi.", "The caller passes the value into print."],
      [
        "Funksiya ichida qiymatni qaytarish kerak.",
        "Send the value back from inside the function.",
      ],
    ],
    feedback: [
      "return hisoblangan 8 ni chaqiruvchiga beradi.",
      "return hands the calculated value 8 to the caller.",
    ],
  },
  "py-combine": {
    kind: "predict",
    source:
      "def active_count(values):\n    count = 0\n    for value in values:\n        if value > 0:\n            count += 1\n    return count\n\nprint(active_count([3, 0, 2, -1]))",
    prompt: ["Nechta qiymat hisoblanadi?", "How many values count?"],
    answers: ["2"],
    hints: [
      ["Har bir element uchun > 0 ni tekshiring.", "Check > 0 for every item."],
      ["0 hisobga olinmaydi.", "Zero does not count."],
    ],
    feedback: ["3 va 2 musbat. Jami 2 ta.", "3 and 2 are positive, so the total is 2."],
  },
  "py-project": {
    kind: "choose",
    source:
      'loans = [{"title": "Atlas", "days_left": -2},\n         {"title": "River", "days_left": 0},\n         {"title": "Garden", "days_left": 3}]',
    prompt: ["Faqat kechikkan kitob nomini tanlang.", "Select the title of the overdue book."],
    answers: ["Atlas"],
    choices: ["Atlas", "River", "Garden"],
    hints: [
      ["Kechikkan degani manfiy kun.", "Overdue means negative remaining days."],
      ["Nol bugun qaytariladi.", "Zero is due today."],
    ],
    feedback: [
      "Faqat Atlas manfiy kun qiymatiga ega.",
      "Only Atlas has a negative remaining day count.",
    ],
  },
};
