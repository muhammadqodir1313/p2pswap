import type { LessonStep } from "../course/types";
import { stepsB } from "./steps-b.ts";
import { stepsC } from "./steps-c.ts";
import { stepsD } from "./steps-d.ts";

/** Module 1 of the Python course, rewritten in the step format. */
const moduleOne: Readonly<Record<string, readonly LessonStep[]>> = {
  "py-basics": [
    {
      kind: "read",
      text: [
        "Dastur — kompyuterga beriladigan buyruqlar ro‘yxati. Python ularni yuqoridan pastga, birma-bir bajaradi.",
        "A program is a list of instructions. Python runs them one by one, top to bottom.",
      ],
      code: 'print("Salom!")\nprint("Men Pythonman")',
      output: "Salom!\nMen Pythonman",
    },
    {
      kind: "quiz",
      prompt: ["Qaysi so‘z birinchi chiqadi?", "Which word is printed first?"],
      code: 'print("Bir")\nprint("Ikki")',
      choices: ["Bir", "Ikki", ["Ikkalasi bir vaqtda", "Both at once"]],
      answer: 0,
      why: ["Python eng yuqoridagi satrdan boshlaydi.", "Python starts at the top line."],
    },
    {
      kind: "read",
      text: [
        "Python hisoblay oladi. Natijani nomga saqlab, keyin ishlatish mumkin.",
        "Python can calculate. Store a result under a name and use it later.",
      ],
      code: "morning = 4\nevening = 5\ntotal = morning + evening\nprint(total)",
      output: "9",
    },
    {
      kind: "quiz",
      prompt: ["Natija nima?", "What is printed?"],
      code: "a = 3\nb = 9\nprint(a + b)",
      choices: ["12", "39", "a + b"],
      answer: 0,
      why: ["a + b = 3 + 9 = 12.", "a + b = 3 + 9 = 12."],
    },
    {
      kind: "read",
      text: [
        "Tartib muhim: nomni ishlatishdan oldin unga qiymat bering. Aks holda Python xato beradi.",
        "Order matters: give a name a value before you use it, or Python stops with an error.",
      ],
      code: "print(total)\ntotal = 9",
      output: "NameError: name 'total' is not defined",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "x = 2\nx = 7\nprint(x)",
      choices: ["2", "7", "27"],
      answer: 1,
      why: [
        "x avval 2, keyin 7 bo‘ldi. print oxirgi qiymatni ko‘rsatadi.",
        "x was 2, then 7. print shows the latest value.",
      ],
    },
  ],
  "py-print": [
    {
      kind: "read",
      text: [
        "print() qavs ichidagini ekranga chiqaradi. Matn tirnoq ichida yoziladi.",
        "print() shows what is inside the brackets. Text goes in quotes.",
      ],
      code: 'print("Salom, dunyo!")',
      output: "Salom, dunyo!",
    },
    {
      kind: "read",
      text: [
        "Tirnoqsiz nom — o‘zgaruvchi. Python uning qiymatini chiqaradi.",
        "A name without quotes is a variable. Python prints its value.",
      ],
      code: 'books = 3\nprint("books")\nprint(books)',
      output: "books\n3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'city = "Toshkent"\nprint(city)',
      choices: ["Toshkent", "city", '"Toshkent"'],
      answer: 0,
      why: [
        "city tirnoqsiz, demak o‘zgaruvchi. Uning qiymati — Toshkent.",
        "city has no quotes, so it is a variable. Its value is Toshkent.",
      ],
    },
    {
      kind: "read",
      text: [
        "Bir nechta qiymatni vergul bilan bering. print ular orasiga bo‘sh joy qo‘yadi.",
        "Give several values with commas. print puts a space between them.",
      ],
      code: 'books = 3\nprint("Kitoblar:", books)',
      output: "Kitoblar: 3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("Yosh:", 15)',
      choices: ["Yosh: 15", "Yosh:15", "Yosh:, 15"],
      answer: 0,
      why: ["Vergul o‘rnida bitta bo‘sh joy chiqadi.", "The comma becomes one space."],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi satrda xato bor?", "Which line has an error?"],
      choices: ['print("Salom")', 'print(Salom")', 'print("Salom", 1)'],
      answer: 1,
      why: [
        "Matn ikki tomondan tirnoqda bo‘lishi kerak. Bu yerda birinchi tirnoq yo‘q.",
        "Text needs quotes on both sides. The opening quote is missing.",
      ],
    },
  ],
  "py-comments": [
    {
      kind: "read",
      text: [
        "# belgisidan keyingi matn — izoh. Python uni o‘qimaydi, u odamlar uchun yoziladi.",
        "Text after # is a comment. Python skips it; it is written for people.",
      ],
      code: "# Choy narxi so‘mda\nprice = 4000\nprint(price)",
      output: "4000",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: '# print("A")\nprint("B")',
      choices: ["B", "A", "A B"],
      answer: 0,
      why: ["Birinchi satr izoh, u bajarilmaydi.", "The first line is a comment and does not run."],
    },
    {
      kind: "read",
      text: [
        "Izoh satr oxirida ham bo‘ladi. # dan oldingi kod odatdagidek ishlaydi.",
        "A comment can end a line too. The code before # runs as usual.",
      ],
      code: 'print("Choy")  # ichimlik nomi',
      output: "Choy",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "x = 2\n# x = 5\nprint(x * 3)",
      choices: ["6", "15", "2"],
      answer: 0,
      why: [
        "x = 5 izoh, shuning uchun x hali ham 2. 2 * 3 = 6.",
        "x = 5 is a comment, so x is still 2. 2 * 3 = 6.",
      ],
    },
    {
      kind: "read",
      text: [
        "Satrni vaqtincha o‘chirish uchun boshiga # qo‘ying. Xato qidirganda bu juda qulay.",
        "Put # in front of a line to switch it off for a while. Handy when hunting a bug.",
      ],
      code: 'print("Ready")\n# print(Stop)\nprint("Go")',
      output: "Ready\nGo",
    },
    {
      kind: "quiz",
      prompt: ["Izoh nima uchun kerak?", "What is a comment for?"],
      choices: [
        ["Kodni odamlarga tushuntirish uchun", "To explain code to people"],
        ["Dasturni tezlashtirish uchun", "To make the program faster"],
        ["Ekranga matn chiqarish uchun", "To print text on screen"],
      ],
      answer: 0,
      why: [
        "Python izohni o‘tkazib yuboradi. U faqat kodni o‘qiydigan odam uchun.",
        "Python skips comments. They are only for the person reading the code.",
      ],
    },
  ],
  "py-errors-read": [
    {
      kind: "read",
      text: [
        "Xato xabari — yordamchi. Uning oxirgi satri xato turini va sababini aytadi.",
        "An error message helps you. Its last line names the error type and the reason.",
      ],
      code: 'print("Natija: " + 5)',
      output: 'TypeError: can only concatenate str (not "int") to str',
    },
    {
      kind: "read",
      text: [
        "Eng ko‘p uchraydigan uchta xato:\nSyntaxError — yozuv qoidasi buzilgan.\nNameError — bunday nom yo‘q.\nTypeError — turlar bir-biriga mos emas.",
        "The three most common errors:\nSyntaxError — a writing rule is broken.\nNameError — no such name.\nTypeError — the types do not fit together.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi xato chiqadi?", "Which error appears?"],
      code: 'name = "Ali"\nprint(nam)',
      choices: ["NameError", "TypeError", "SyntaxError"],
      answer: 0,
      why: [
        "nam degan nom yo‘q — bitta harf tushib qolgan.",
        "There is no name nam — one letter is missing.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi xato chiqadi?", "Which error appears?"],
      code: 'print("Salom"',
      choices: ["SyntaxError", "NameError", "TypeError"],
      answer: 0,
      why: [
        "Qavs yopilmagan, ya’ni yozuv qoidasi buzilgan.",
        "The bracket is never closed, so a writing rule is broken.",
      ],
    },
    {
      kind: "read",
      text: [
        "TypeError ni tuzatish oson: sonni str() bilan matnga aylantiring yoki vergul ishlating.",
        "Fixing a TypeError is easy: turn the number into text with str(), or use a comma.",
      ],
      code: 'age = 12\nprint("Yosh: " + str(age))\nprint("Yosh:", age)',
      output: "Yosh: 12\nYosh: 12",
    },
    {
      kind: "quiz",
      prompt: ["Qaysi tuzatish to‘g‘ri?", "Which fix is right?"],
      code: 'score = 7\nprint("Ball: " + score)',
      choices: [
        'print("Ball: " + str(score))',
        'print("Ball: " + "score")',
        "print(Ball: + score)",
      ],
      answer: 0,
      why: [
        "str(score) sonni matnga aylantiradi va Ball: 7 chiqadi.",
        "str(score) turns the number into text, and Ball: 7 is printed.",
      ],
    },
  ],
  "py-sequence": [
    {
      kind: "read",
      text: [
        "print qiymatlar orasiga bo‘sh joy qo‘yadi. sep bilan boshqa belgini tanlash mumkin.",
        "print puts a space between values. Choose another separator with sep.",
      ],
      code: 'print(5, 12, 2026)\nprint(5, 12, 2026, sep=".")',
      output: "5 12 2026\n5.12.2026",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("a", "b", "c", sep="/")',
      choices: ["a/b/c", "a/b/c/", "a b c"],
      answer: 0,
      why: [
        "sep faqat qiymatlar orasiga qo‘yiladi, oxiriga emas.",
        "sep goes only between values, not at the end.",
      ],
    },
    {
      kind: "read",
      text: [
        "Har bir print oxirida yangi satrga o‘tadi. end bu oxirni o‘zgartiradi.",
        "Every print ends with a new line. end changes that ending.",
      ],
      code: 'print("Yuklanmoqda", end="")\nprint("...")',
      output: "Yuklanmoqda...",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'print("Salom", end=" ")\nprint("dunyo")',
      choices: ["Salom dunyo", "Salomdunyo", "dunyo Salom"],
      answer: 0,
      why: [
        'end=" " yangi satr o‘rniga bo‘sh joy qo‘ydi.',
        'end=" " put a space where the new line would be.',
      ],
    },
    {
      kind: "quiz",
      prompt: ["1-2-3 chiqishi uchun qaysi satr kerak?", "Which line prints 1-2-3?"],
      choices: ['print(1, 2, 3, sep="-")', 'print(1, 2, 3, end="-")', 'print("1", "2", "3")'],
      answer: 0,
      why: [
        'sep="-" qiymatlar orasiga chiziqcha qo‘yadi. end esa faqat oxiriga qo‘yardi: 1 2 3-.',
        'sep="-" puts a dash between values. end would only add one at the end: 1 2 3-.',
      ],
    },
  ],
};

/** Step lessons by lesson id. Project lessons keep their own project screen. */
export const lessonSteps: Readonly<Record<string, readonly LessonStep[]>> = {
  ...moduleOne,
  ...stepsB,
  ...stepsC,
  ...stepsD,
};
