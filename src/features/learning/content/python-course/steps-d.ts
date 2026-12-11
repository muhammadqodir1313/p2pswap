import type { LessonStep } from "../course/types";

/** Modules 7–12 of the Python course (collections to objects) in the step format. */
export const stepsD: Readonly<Record<string, readonly LessonStep[]>> = {
  "py-lists": [
    {
      kind: "read",
      text: [
        "list qiymatlarni tartib bilan saqlaydi. U kvadrat qavsda, vergul bilan yoziladi.",
        "A list keeps values in order. It is written in square brackets with commas.",
      ],
      code: 'topics = ["Reja", "O‘qish"]\nprint(topics)',
      output: "['Reja', 'O‘qish']",
    },
    {
      kind: "read",
      text: [
        "[0] birinchi elementni beradi, len() esa nechta element borligini.",
        "[0] gives the first item and len() gives how many items there are.",
      ],
      code: 'topics = ["Reja", "O‘qish"]\nprint(topics[0])\nprint(len(topics))',
      output: "Reja\n2",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'days = ["Du", "Se", "Chor"]\nprint(days[2])',
      choices: ["Se", "Chor", "IndexError"],
      answer: 1,
      why: ["Indeks 0 dan: 0 — Du, 1 — Se, 2 — Chor.", "Indexes start at 0: 0 Du, 1 Se, 2 Chor."],
    },
    {
      kind: "read",
      text: [
        "append() ro‘yxat oxiriga element qo‘shadi. Avvalgi elementlar joyida qoladi.",
        "append() adds an item to the end. The earlier items stay where they are.",
      ],
      code: 'topics = ["Reja", "O‘qish"]\ntopics.append("Takror")\nprint(topics[0], len(topics))',
      output: "Reja 3",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "nums = [4, 8]\nnums.append(1)\nprint(nums[-1])",
      choices: ["1", "4", "8"],
      answer: 0,
      why: [
        "append oxiriga qo‘shdi, -1 — oxirgi element.",
        "append added to the end and -1 is the last item.",
      ],
    },
  ],
  "py-list-methods": [
    {
      kind: "read",
      text: [
        "insert(i, x) x ni i-o‘ringa qo‘yadi. Qolganlar bir o‘ringa suriladi.",
        "insert(i, x) puts x at position i. The rest move along by one.",
      ],
      code: 'queue = ["Ali", "Vali"]\nqueue.insert(0, "Malika")\nprint(queue)',
      output: "['Malika', 'Ali', 'Vali']",
    },
    {
      kind: "read",
      text: [
        "pop() elementni olib tashlaydi va qaytaradi. pop(0) — birinchisini, pop() — oxirgisini.",
        "pop() removes an item and returns it. pop(0) takes the first, pop() the last.",
      ],
      code: 'queue = ["Malika", "Ali", "Vali"]\nserved = queue.pop(0)\nprint(served, queue)',
      output: "Malika ['Ali', 'Vali']",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "nums = [3, 1, 2]\nnums.remove(1)\nprint(nums)",
      choices: ["[3, 2]", "[1, 2]", "[3, 1]"],
      answer: 0,
      why: [
        "remove(1) qiymati 1 bo‘lgan elementni o‘chiradi, indeksni emas.",
        "remove(1) deletes the item whose value is 1, not index 1.",
      ],
    },
    {
      kind: "read",
      text: [
        "sort() ro‘yxatning o‘zini tartiblaydi va None qaytaradi.",
        "sort() sorts the list itself and returns None.",
      ],
      code: "nums = [3, 1, 2]\nnums.sort()\nprint(nums)",
      output: "[1, 2, 3]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "nums = [3, 1, 2]\nresult = nums.sort()\nprint(result)",
      choices: ["[1, 2, 3]", "None", "[3, 1, 2]"],
      answer: 1,
      why: [
        "sort() hech narsa qaytarmaydi, faqat nums ni o‘zgartiradi.",
        "sort() returns nothing; it only changes nums.",
      ],
    },
  ],
  "py-list-loop": [
    {
      kind: "read",
      text: [
        "sum(), max(), min() va len() — ro‘yxat uchun tayyor yordamchilar.",
        "sum(), max(), min() and len() are ready-made list helpers.",
      ],
      code: "temps = [21, 25, 19, 30, 24]\nprint(max(temps), min(temps))\nprint(sum(temps) / len(temps))",
      output: "30 19\n23.8",
    },
    {
      kind: "read",
      text: [
        "max ni sikl bilan o‘zingiz ham yozishingiz mumkin: birinchi elementdan boshlab, kattarog‘ini eslab qoling.",
        "You can write max yourself with a loop: start from the first item and keep the bigger one.",
      ],
      code: "temps = [21, 25, 19, 30, 24]\nhottest = temps[0]\nfor t in temps:\n    if t > hottest:\n        hottest = t\nprint(hottest)",
      output: "30",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "marks = [4, 5, 3]\nprint(sum(marks) / len(marks))",
      choices: ["4.0", "4", "12"],
      answer: 0,
      why: ["12 / 3 = 4.0. / har doim float beradi.", "12 / 3 = 4.0. / always gives a float."],
    },
    {
      kind: "read",
      text: [
        "Bo‘sh ro‘yxatni alohida tekshiring: max([]) xato beradi.",
        "Check for an empty list first: max([]) raises an error.",
      ],
      code: "print(max([]))",
      output: "ValueError: max() iterable argument is empty",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "temps = [5, -2, 8]\ncold = temps[0]\nfor t in temps:\n    if t < cold:\n        cold = t\nprint(cold)",
      choices: ["5", "-2", "8"],
      answer: 1,
      why: ["< bilan eng kichigi saqlanadi: -2.", "With < the smallest is kept: -2."],
    },
  ],
  "py-tuples": [
    {
      kind: "read",
      text: [
        "Kortej — o‘zgartirib bo‘lmaydigan ro‘yxat. U oddiy qavsda yoziladi.",
        "A tuple is a list that cannot change. It is written in round brackets.",
      ],
      code: "tashkent = (41.31, 69.28)\nprint(tashkent[0])\nprint(len(tashkent))",
      output: "41.31\n2",
    },
    {
      kind: "read",
      text: [
        "Kortejni alohida nomlarga ochish mumkin: lat, lon = nuqta.",
        "A tuple can be unpacked into separate names: lat, lon = point.",
      ],
      code: "tashkent = (41.31, 69.28)\nlat, lon = tashkent\nprint(lon)",
      output: "69.28",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "a, b = (3, 7)\nprint(b - a)",
      choices: ["4", "-4", "10"],
      answer: 0,
      why: ["a = 3, b = 7, 7 - 3 = 4.", "a = 3, b = 7, and 7 - 3 = 4."],
    },
    {
      kind: "read",
      text: [
        "Kortej elementini almashtirib bo‘lmaydi. Koordinata, sana kabi birga keladigan qiymatlar uchun qulay.",
        "A tuple item cannot be replaced. Tuples suit values that belong together, like coordinates or dates.",
      ],
      code: "point = (1, 2)\npoint[0] = 5",
      output: "TypeError: 'tuple' object does not support item assignment",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "date = (2026, 12, 11)\nyear, month, day = date\nprint(month)",
      choices: ["2026", "12", "11"],
      answer: 1,
      why: ["Ikkinchi qiymat month ga tushdi.", "The second value went into month."],
    },
  ],
  "py-comprehension": [
    {
      kind: "read",
      text: [
        '[ifoda for x in ro‘yxat] — yangi ro‘yxat yasashning qisqa yo‘li. "Har x uchun ifoda" deb o‘qiladi.',
        '[expr for x in list] is a short way to build a new list. Read it as "expr for each x".',
      ],
      code: "nums = [1, 2, 3]\nprint([x * 2 for x in nums])",
      output: "[2, 4, 6]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print([n + 1 for n in [5, 6]])",
      choices: ["[6, 7]", "[5, 6, 1]", "[11, 12]"],
      answer: 0,
      why: ["Har n ga 1 qo‘shildi.", "1 was added to each n."],
    },
    {
      kind: "read",
      text: [
        "Oxiriga if shart qo‘shsangiz, faqat mos elementlar olinadi.",
        "Add if condition at the end and only matching items are kept.",
      ],
      code: "prices = [10000, 25000, 4000]\nprint([p for p in prices if p < 20000])",
      output: "[10000, 4000]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "print([n for n in range(6) if n % 2 == 0])",
      choices: ["[0, 2, 4]", "[2, 4, 6]", "[1, 3, 5]"],
      answer: 0,
      why: ["0 dan 5 gacha juft sonlar: 0, 2, 4.", "Even numbers from 0 to 5: 0, 2, 4."],
    },
    {
      kind: "read",
      text: [
        "Qisqa ifoda oddiy ishlar uchun. Mantiq murakkablashsa, oddiy for sikli tushunarliroq.",
        "Comprehensions are for simple jobs. When logic grows, a plain for loop reads better.",
      ],
    },
  ],
  "py-dictionaries": [
    {
      kind: "read",
      text: [
        "dict kalit va qiymat juftliklarini saqlaydi. Qiymat tartib raqami bilan emas, kalit bilan topiladi.",
        "A dict stores key–value pairs. You find a value by its key, not by position.",
      ],
      code: 'capacity = {"Chinor": 12, "Tol": 5}\nprint(capacity["Chinor"])',
      output: "12",
    },
    {
      kind: "read",
      text: [
        "Yo‘q kalitni [] bilan so‘rasangiz, KeyError chiqadi.",
        "Asking for a missing key with [] raises KeyError.",
      ],
      code: 'capacity = {"Chinor": 12}\nprint(capacity["Tom"])',
      output: "KeyError: 'Tom'",
    },
    {
      kind: "read",
      text: [
        "get(kalit, zaxira) kalit bo‘lmasa, xato o‘rniga zaxira qiymatni qaytaradi.",
        "get(key, default) returns the default instead of an error when the key is missing.",
      ],
      code: 'capacity = {"Chinor": 12}\nprint(capacity.get("Tom", "Noma’lum xona"))',
      output: "Noma’lum xona",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'ages = {"Ali": 14, "Lola": 15}\nprint(ages.get("Lola", 0))',
      choices: ["15", "0", "Lola"],
      answer: 0,
      why: ["Lola kaliti bor, uning qiymati 15.", "The key Lola exists and its value is 15."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'ages = {"Ali": 14}\nprint(ages.get("Vali", 0))',
      choices: ["14", "0", "KeyError"],
      answer: 1,
      why: [
        "Vali yo‘q, get zaxira qiymat 0 ni qaytardi.",
        "Vali is missing, so get returned the default 0.",
      ],
    },
  ],
  "py-dict-loop": [
    {
      kind: "read",
      text: [
        "d[kalit] = qiymat kalit bo‘lsa yangilaydi, bo‘lmasa qo‘shadi.",
        "d[key] = value updates the key if it exists and adds it if not.",
      ],
      code: 'stock = {"daftar": 12, "ruchka": 3}\nstock["ruchka"] += 10\nstock["qalam"] = 5\nprint(stock)',
      output: "{'daftar': 12, 'ruchka': 13, 'qalam': 5}",
    },
    {
      kind: "read",
      text: [
        "for kalit, qiymat in d.items() har juftlikni navbat bilan beradi.",
        "for key, value in d.items() gives each pair in turn.",
      ],
      code: 'stock = {"daftar": 12, "ruchka": 13}\nfor item, qty in stock.items():\n    print(item, qty)',
      output: "daftar 12\nruchka 13",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'd = {"a": 1}\nd["a"] = 5\nprint(d)',
      choices: ["{'a': 5}", "{'a': 1, 'a': 5}", "{'a': 6}"],
      answer: 0,
      why: [
        "Kalit takrorlanmaydi: eski qiymat 5 bilan almashdi.",
        "Keys do not repeat: the old value was replaced with 5.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kalit borligini kalit in d bilan tekshiring. del d[kalit] uni o‘chiradi.",
        "Check for a key with key in d. del d[key] removes it.",
      ],
      code: 'stock = {"daftar": 12, "qalam": 5}\ndel stock["qalam"]\nprint("qalam" in stock)',
      output: "False",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'total = 0\nfor qty in {"a": 2, "b": 3}.values():\n    total += qty\nprint(total)',
      choices: ["5", "2", "ab"],
      answer: 0,
      why: [
        "values() faqat qiymatlarni beradi: 2 + 3 = 5.",
        "values() gives only the values: 2 + 3 = 5.",
      ],
    },
  ],
  "py-counting": [
    {
      kind: "read",
      text: [
        "Sanash naqshi: counts[x] = counts.get(x, 0) + 1. Kalit hali yo‘q bo‘lsa, 0 dan boshlanadi.",
        "The counting pattern: counts[x] = counts.get(x, 0) + 1. A new key starts at 0.",
      ],
      code: 'votes = ["olma", "nok", "olma"]\ncounts = {}\nfor v in votes:\n    counts[v] = counts.get(v, 0) + 1\nprint(counts)',
      output: "{'olma': 2, 'nok': 1}",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'counts = {}\nfor ch in "aba":\n    counts[ch] = counts.get(ch, 0) + 1\nprint(counts["a"])',
      choices: ["1", "2", "3"],
      answer: 1,
      why: ['"aba" da ikkita a bor.', '"aba" has two a\'s.'],
    },
    {
      kind: "read",
      text: [
        "get bo‘lmasa, birinchi uchrashuvda counts[v] += 1 KeyError beradi.",
        "Without get, the first counts[v] += 1 raises KeyError.",
      ],
      code: 'counts = {}\ncounts["olma"] += 1',
      output: "KeyError: 'olma'",
    },
    {
      kind: "read",
      text: [
        "Eng ko‘pini topish uchun max(counts, key=counts.get) ishlating.",
        "To find the most common one, use max(counts, key=counts.get).",
      ],
      code: 'counts = {"olma": 3, "nok": 1, "anor": 1}\nprint(max(counts, key=counts.get))',
      output: "olma",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'counts = {"a": 1, "b": 4, "c": 2}\nprint(max(counts, key=counts.get))',
      choices: ["b", "c", "4"],
      answer: 0,
      why: ["Eng katta qiymat 4, u b kalitida.", "The biggest value is 4, under key b."],
    },
  ],
  "py-sets": [
    {
      kind: "read",
      text: [
        "set faqat takrorlanmas qiymatlarni saqlaydi. Takrorlar o‘z-o‘zidan tushib qoladi.",
        "A set keeps only unique values. Duplicates drop out on their own.",
      ],
      code: "print(len({1, 2, 2, 3, 3}))",
      output: "3",
    },
    {
      kind: "read",
      text: [
        "set tartibni kafolatlamaydi. Chiqarishda sorted() bilan tartiblang.",
        "A set does not keep order. Use sorted() when printing.",
      ],
      code: 'tags = {"sql", "python", "dizayn"}\nprint(sorted(tags))',
      output: "['dizayn', 'python', 'sql']",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'names = ["Ali", "Lola", "Ali"]\nprint(len(set(names)))',
      choices: ["2", "3", "1"],
      answer: 0,
      why: [
        "Ali ikki marta, set da bir marta qoladi.",
        "Ali appears twice but stays once in the set.",
      ],
    },
    {
      kind: "read",
      text: [
        "a & b — ikkalasida bor, a | b — birlashma, a - b — faqat a da bor.",
        "a & b is in both, a | b is everything, a - b is only in a.",
      ],
      code: 'a = {"python", "dizayn", "sql"}\nb = {"sql", "python", "marketing"}\nprint(sorted(a & b))\nprint(len(a | b))',
      output: "['python', 'sql']\n4",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a - b))",
      choices: ["[1]", "[4]", "[2, 3]"],
      answer: 0,
      why: ["Faqat a da bor — 1.", "Only in a: 1."],
    },
  ],
  "py-functions": [
    {
      kind: "read",
      text: [
        "def bir nechta buyruqni bitta nomga yig‘adi. Bu funksiya deyiladi.",
        "def gathers several instructions under one name. That is a function.",
      ],
      code: 'def show_heading():\n    print("Kunlik hisobot")\n\nshow_heading()',
      output: "Kunlik hisobot",
    },
    {
      kind: "read",
      text: [
        "Tana faqat chaqirilganda bajariladi. Chaqirish — nomdan keyin qavs.",
        "The body runs only when called. A call is the name followed by brackets.",
      ],
      code: 'def show_heading():\n    print("Kunlik hisobot")\n\nprint("Boshlandi")',
      output: "Boshlandi",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def hello():\n    print("Salom")\n\nhello()\nhello()',
      choices: ["Salom", "Salom\nSalom", ["Hech narsa chiqmaydi", "Nothing"]],
      answer: 1,
      why: ["Funksiya ikki marta chaqirildi.", "The function was called twice."],
    },
    {
      kind: "read",
      text: [
        "Funksiyani chaqirishdan oldin ta’riflang. Aks holda Python uning nomini bilmaydi.",
        "Define a function before you call it, or Python does not know its name.",
      ],
      code: 'greet()\n\ndef greet():\n    print("Salom")',
      output: "NameError: name 'greet' is not defined",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def line():\n    print("---")\n\nprint("A")\nline()',
      choices: ["A\n---", "---\nA", "A"],
      answer: 0,
      why: [
        "Python yuqoridan pastga: avval A, keyin line() chaqirildi.",
        "Top to bottom: first A, then line() was called.",
      ],
    },
  ],
  "py-returns": [
    {
      kind: "read",
      text: [
        "Parametr funksiyaga kiradigan qiymatga nom beradi.",
        "A parameter names a value passed into the function.",
      ],
      code: 'def greet(name):\n    print("Salom,", name)\n\ngreet("Lola")',
      output: "Salom, Lola",
    },
    {
      kind: "read",
      text: [
        "return natijani chaqirilgan joyga qaytaradi. Uni saqlash yoki hisobda ishlatish mumkin.",
        "return sends the result back to the caller. It can be stored or used in a calculation.",
      ],
      code: "def total_cost(quantity, unit_price):\n    return quantity * unit_price\n\nsubtotal = total_cost(3, 6)\nprint(subtotal + 2)",
      output: "20",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "def double(n):\n    return n * 2\n\nprint(double(4) + 1)",
      choices: ["9", "10", "8"],
      answer: 0,
      why: ["double(4) = 8, keyin + 1 = 9.", "double(4) = 8, then + 1 = 9."],
    },
    {
      kind: "read",
      text: [
        "return bo‘lmasa, funksiya None qaytaradi. print natija ko‘rsatadi, lekin uni qaytarmaydi.",
        "Without return a function gives None. print shows a result but does not return it.",
      ],
      code: "def double(n):\n    print(n * 2)\n\nresult = double(4)\nprint(result)",
      output: "8\nNone",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def check(n):\n    return n > 0\n    print("tekshirildi")\n\nprint(check(5))',
      choices: ["True", "tekshirildi\nTrue", "None"],
      answer: 0,
      why: [
        "return funksiyani darhol tugatadi, keyingi satr bajarilmaydi.",
        "return ends the function at once; the next line never runs.",
      ],
    },
  ],
  "py-params": [
    {
      kind: "read",
      text: [
        "Parametrga standart qiymat berish mumkin. Chaqiruvda berilmasa, standart qiymat ishlatiladi.",
        "A parameter can have a default. If the call leaves it out, the default is used.",
      ],
      code: "def final_price(price, discount=0):\n    return price - price * discount // 100\n\nprint(final_price(50000))",
      output: "50000",
    },
    {
      kind: "read",
      text: [
        "Argumentni nomi bilan berish mumkin: discount=20. Bu kodni o‘qishni osonlashtiradi.",
        "You can pass an argument by name: discount=20. It makes the call easier to read.",
      ],
      code: "def final_price(price, discount=0):\n    return price - price * discount // 100\n\nprint(final_price(50000, discount=20))",
      output: "40000",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def greet(name, greeting="Salom"):\n    return greeting + ", " + name\n\nprint(greet("Ali"))',
      choices: ["Salom, Ali", "Ali, Salom", "Ali"],
      answer: 0,
      why: [
        'greeting berilmadi, standart "Salom" olindi.',
        'greeting was not given, so the default "Salom" was used.',
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def greet(name, greeting="Salom"):\n    return greeting + ", " + name\n\nprint(greet("Ali", greeting="Xayr"))',
      choices: ["Salom, Ali", "Xayr, Ali", "Ali, Xayr"],
      answer: 1,
      why: [
        "Nomli argument standart qiymat o‘rnini oldi.",
        "The named argument replaced the default.",
      ],
    },
    {
      kind: "read",
      text: [
        "Standart qiymatli parametrlar oxirida turadi: def f(a, b=1) to‘g‘ri, def f(a=1, b) esa xato.",
        "Parameters with defaults go last: def f(a, b=1) is fine; def f(a=1, b) is an error.",
      ],
    },
  ],
  "py-scope": [
    {
      kind: "read",
      text: [
        "Funksiya ichida yaratilgan nom lokal: funksiya tugagach u yo‘qoladi.",
        "A name created inside a function is local: it disappears when the function ends.",
      ],
      code: "def make():\n    inner = 5\n\nmake()\nprint(inner)",
      output: "NameError: name 'inner' is not defined",
    },
    {
      kind: "read",
      text: ["Funksiya tashqi qiymatni o‘qiy oladi.", "A function can read a value from outside."],
      code: "rate = 12\n\ndef with_tax(price):\n    return price + price * rate // 100\n\nprint(with_tax(1000))",
      output: "1120",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "x = 1\n\ndef change():\n    x = 99\n\nchange()\nprint(x)",
      choices: ["1", "99", "NameError"],
      answer: 0,
      why: [
        "Ichkaridagi x = 99 — yangi lokal nom. Tashqi x 1 bo‘lib qoldi.",
        "x = 99 inside made a new local name. The outer x is still 1.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tashqi qiymatni o‘zgartirish kerak bo‘lsa, uni parametr qilib oling va natijani return qiling.",
        "To change an outside value, take it as a parameter and return the result.",
      ],
      code: "balance = 100\n\ndef add(amount, value):\n    return amount + value\n\nbalance = add(balance, 50)\nprint(balance)",
      output: "150",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "def area(w, h):\n    result = w * h\n    return result\n\nprint(area(3, 4))",
      choices: ["12", "7", "NameError"],
      answer: 0,
      why: [
        "result ichkarida hisoblanib, return qilindi.",
        "result was worked out inside and returned.",
      ],
    },
  ],
  "py-combine": [
    {
      kind: "read",
      text: [
        "Funksiya ro‘yxatni kirish sifatida olishi mumkin. Ichida sikl har elementni tekshiradi.",
        "A function can take a list as input. A loop inside checks each item.",
      ],
      code: "def total(items):\n    s = 0\n    for x in items:\n        s += x\n    return s\n\nprint(total([2, 3, 5]))",
      output: "10",
    },
    {
      kind: "read",
      text: [
        "Mos qiymatlarni yangi ro‘yxatga yig‘ib, uni return qiling. Asl ro‘yxat o‘zgarmaydi.",
        "Collect matching values in a new list and return it. The original list stays unchanged.",
      ],
      code: "def matching(capacities, minimum):\n    result = []\n    for c in capacities:\n        if c >= minimum:\n            result.append(c)\n    return result\n\nprint(matching([4, 8, 12], 8))",
      output: "[8, 12]",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "def evens(nums):\n    return [n for n in nums if n % 2 == 0]\n\nprint(evens([1, 2, 3, 4]))",
      choices: ["[2, 4]", "[1, 3]", "[1, 2, 3, 4]"],
      answer: 0,
      why: ["Faqat juftlari qaytarildi.", "Only the even numbers were returned."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "def matching(items, minimum):\n    result = []\n    for c in items:\n        if c >= minimum:\n            result.append(c)\n    return result\n\nprint(matching([1, 2], 5))",
      choices: ["[]", "None", "[1, 2]"],
      answer: 0,
      why: [
        "Mos element yo‘q, lekin funksiya bo‘sh ro‘yxatni baribir qaytardi.",
        "Nothing matched, but the function still returned an empty list.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kichik funksiyalarni birlashtirib, katta vazifani hal qiling: biri tanlaydi, boshqasi sanaydi.",
        "Combine small functions to solve a bigger task: one selects, another counts.",
      ],
      code: "def big(nums):\n    return [n for n in nums if n > 10]\n\nprint(len(big([5, 15, 25])))",
      output: "2",
    },
  ],
  "py-exceptions": [
    {
      kind: "read",
      text: [
        "Xato yuz berganda dastur to‘xtaydi. try bloki bunga yo‘l qo‘ymaydi: mos except ishlaydi.",
        "An error normally stops the program. A try block prevents that: the matching except runs.",
      ],
      code: 'raw = "o‘n"\ntry:\n    print(int(raw))\nexcept ValueError:\n    print("Raqam kiriting")',
      output: "Raqam kiriting",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'try:\n    print(10 // 2)\nexcept ZeroDivisionError:\n    print("Nolga bo‘lib bo‘lmaydi")',
      choices: ["5", "Nolga bo‘lib bo‘lmaydi", "5\nNolga bo‘lib bo‘lmaydi"],
      answer: 0,
      why: ["Xato bo‘lmadi, except bajarilmadi.", "There was no error, so except did not run."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'try:\n    print(10 // 0)\nexcept ZeroDivisionError:\n    print("Nolga bo‘lib bo‘lmaydi")',
      choices: ["0", "Nolga bo‘lib bo‘lmaydi", "ZeroDivisionError"],
      answer: 1,
      why: [
        "Nolga bo‘lish xato berdi va except uni ushladi.",
        "Dividing by zero failed and except caught it.",
      ],
    },
    {
      kind: "read",
      text: [
        "Faqat kutgan xatoingizni ushlang. Boshqa xato ushlanmaydi va ko‘rinib qoladi — bu yaxshi.",
        "Catch only the error you expect. Others are not caught and stay visible — that is good.",
      ],
      code: 'try:\n    print(10 // 0)\nexcept ValueError:\n    print("Raqam emas")',
      output: "ZeroDivisionError: division by zero",
    },
    {
      kind: "read",
      text: [
        "except ni hamma xatoga ochiq qoldirmang: u haqiqiy muammoni yashiradi.",
        "Do not leave except open to every error: it hides the real problem.",
      ],
    },
  ],
  "py-validate-input": [
    {
      kind: "read",
      text: [
        "Haqiqiy dastur xato kiritishda to‘xtamaydi, qayta so‘raydi. Buning uchun sikl va try birga ishlaydi.",
        "Real programs do not stop on bad input; they ask again. A loop and try work together for that.",
      ],
      code: 'answers = ["besh", "4"]\nfor raw in answers:\n    try:\n        rating = int(raw)\n    except ValueError:\n        print("Son emas")\n        continue\n    print("Saqlandi", rating)\n    break',
      output: "Son emas\nSaqlandi 4",
    },
    {
      kind: "read",
      text: [
        "Son to‘g‘ri bo‘lsa ham, oraliqni tekshiring: 1 <= rating <= 5.",
        "Even a valid number needs a range check: 1 <= rating <= 5.",
      ],
      code: "rating = 9\nprint(1 <= rating <= 5)",
      output: "False",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'for raw in ["9", "x", "3"]:\n    try:\n        n = int(raw)\n    except ValueError:\n        continue\n    if 1 <= n <= 5:\n        print("Saqlandi", n)\n        break',
      choices: ["Saqlandi 3", "Saqlandi 9", "Saqlandi 9\nSaqlandi 3"],
      answer: 0,
      why: [
        "9 oraliqdan tashqari, x son emas. 3 mos keldi va break sikldan chiqardi.",
        "9 is out of range and x is not a number. 3 fits, and break ended the loop.",
      ],
    },
    {
      kind: "read",
      text: [
        "Haqiqiy dasturda while True ichida input() so‘raladi va to‘g‘ri javobda break bilan chiqiladi.",
        "A real program asks with input() inside while True and leaves with break on a good answer.",
      ],
      code: 'while True:\n    raw = input("Baho (1-5): ")\n    if raw.isdigit() and 1 <= int(raw) <= 5:\n        break\n    print("Qayta kiriting")',
    },
    {
      kind: "quiz",
      prompt: [
        'Foydalanuvchi "7" yozdi. Yuqoridagi sikl nima qiladi?',
        'The user typed "7". What does the loop above do?',
      ],
      choices: [
        ["To‘xtaydi", "Stops"],
        ['"Qayta kiriting" deb yana so‘raydi', 'Says "Qayta kiriting" and asks again'],
        ["Xato beradi", "Raises an error"],
      ],
      answer: 1,
      why: ["7 raqam, lekin 1–5 oralig‘ida emas.", "7 is a digit but not within 1–5."],
    },
  ],
  "py-raise": [
    {
      kind: "read",
      text: [
        "Funksiya noto‘g‘ri qiymatni jim qabul qilmasligi kerak. raise xatoni o‘zingiz ko‘tarish uchun.",
        "A function should not quietly accept a bad value. raise lets you raise the error yourself.",
      ],
      code: 'def set_price(value):\n    if value < 0:\n        raise ValueError("narx manfiy bo‘lmasin")\n    return value\n\nset_price(-5)',
      output: "ValueError: narx manfiy bo‘lmasin",
    },
    {
      kind: "read",
      text: [
        "Chaqiruvchi xatoni try/except bilan ushlaydi va nima qilishni o‘zi hal qiladi.",
        "The caller catches the error with try/except and decides what to do.",
      ],
      code: 'def set_price(value):\n    if value < 0:\n        raise ValueError("narx manfiy bo‘lmasin")\n    return value\n\ntry:\n    set_price(-5)\nexcept ValueError as error:\n    print("Xato:", error)',
      output: "Xato: narx manfiy bo‘lmasin",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def age(n):\n    if n < 0:\n        raise ValueError("yosh manfiy")\n    return n\n\ntry:\n    print(age(12))\nexcept ValueError:\n    print("xato")',
      choices: ["12", "xato", "12\nxato"],
      answer: 0,
      why: ["12 manfiy emas, raise ishlamadi.", "12 is not negative, so raise did not run."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def age(n):\n    if n < 0:\n        raise ValueError("yosh manfiy")\n    return n\n\ntry:\n    print(age(-1))\nexcept ValueError as e:\n    print(e)',
      choices: ["-1", "yosh manfiy", "ValueError"],
      answer: 1,
      why: [
        "raise ishladi, except xato matnini e orqali chiqardi.",
        "raise ran and except printed the error text through e.",
      ],
    },
    {
      kind: "read",
      text: [
        "Xatoni erta ko‘tarish muammoni manbasida aniqlaydi, keyin qidirib yurish shart emas.",
        "Raising early catches the problem at its source, so you do not hunt for it later.",
      ],
    },
  ],
  "py-classes": [
    {
      kind: "read",
      text: [
        "Klass — andoza, obyekt — undan yasalgan nusxa. Bitta klassdan ko‘p obyekt yasash mumkin.",
        "A class is a template and an object is a copy made from it. One class can make many objects.",
      ],
    },
    {
      kind: "read",
      text: [
        "__init__ obyekt yaratilganda ishlaydi. self.nom = qiymat atributni saqlaydi.",
        "__init__ runs when an object is created. self.name = value stores an attribute.",
      ],
      code: 'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n\nbook = Book("Atlas", 120)\nprint(book.title)',
      output: "Atlas",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n\nbook = Book("Atlas", 120)\nprint(book.pages)',
      choices: ["120", "Atlas", "pages"],
      answer: 0,
      why: ["pages atributiga 120 saqlangan.", "The pages attribute holds 120."],
    },
    {
      kind: "read",
      text: [
        "Har obyekt o‘z qiymatlariga ega. Birini o‘zgartirish boshqasiga ta’sir qilmaydi.",
        "Each object has its own values. Changing one does not affect another.",
      ],
      code: 'class Book:\n    def __init__(self, title):\n        self.title = title\n\na = Book("Atlas")\nb = Book("She’rlar")\na.title = "Xarita"\nprint(a.title, b.title)',
      output: "Xarita She’rlar",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Pet:\n    def __init__(self, name):\n        self.name = name\n\nx = Pet("Mosh")\ny = Pet("Bo‘ri")\nprint(y.name)',
      choices: ["Mosh", "Bo‘ri", "name"],
      answer: 1,
      why: ["y — ikkinchi obyekt, uning nomi Bo‘ri.", "y is the second object; its name is Bo‘ri."],
    },
  ],
  "py-methods": [
    {
      kind: "read",
      text: [
        "Metod — klass ichidagi funksiya. Birinchi parametri self — obyektning o‘zi.",
        "A method is a function inside a class. Its first parameter, self, is the object itself.",
      ],
      code: "class Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\nacc = Account()\nacc.deposit(500)\nprint(acc.balance)",
      output: "500",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "class Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\nacc = Account()\nacc.deposit(500)\nacc.deposit(250)\nprint(acc.balance)",
      choices: ["750", "250", "500"],
      answer: 0,
      why: [
        "Metod holatni saqlaydi: 0 + 500 + 250 = 750.",
        "The method keeps state: 0 + 500 + 250 = 750.",
      ],
    },
    {
      kind: "read",
      text: [
        "__str__ obyekt print qilinganda chiqadigan matnni belgilaydi.",
        "__str__ sets the text shown when an object is printed.",
      ],
      code: 'class Account:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def __str__(self):\n        return f"{self.owner}: {self.balance}"\n\nprint(Account("Aziza"))',
      output: "Aziza: 0",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: "class Counter:\n    def __init__(self):\n        self.n = 0\n\n    def tick(self):\n        self.n += 1\n        return self.n\n\nc = Counter()\nc.tick()\nprint(c.tick())",
      choices: ["1", "2", "0"],
      answer: 1,
      why: ["Ikkinchi tick n ni 2 qildi va qaytardi.", "The second tick made n 2 and returned it."],
    },
    {
      kind: "read",
      text: [
        "self ni unutsangiz, metod atributni o‘zgartira olmaydi — Python xato beradi.",
        "Forget self and the method cannot reach the attribute — Python raises an error.",
      ],
    },
  ],
  "py-objects-list": [
    {
      kind: "read",
      text: [
        "Obyektlarni ro‘yxatda saqlang va for bilan aylanib chiqing.",
        "Keep objects in a list and loop over them with for.",
      ],
      code: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nitems = [Product("non", 4000), Product("choy", 15000)]\nfor p in items:\n    print(p.name)',
      output: "non\nchoy",
    },
    {
      kind: "read",
      text: [
        "Atribut bo‘yicha filtrlash: if p.price < 10000.",
        "Filter by attribute: if p.price < 10000.",
      ],
      code: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nitems = [Product("non", 4000), Product("choy", 15000)]\nprint([p.name for p in items if p.price < 10000])',
      output: "['non']",
    },
    {
      kind: "read",
      text: [
        "sorted(items, key=lambda p: p.price) narx bo‘yicha tartiblaydi.",
        "sorted(items, key=lambda p: p.price) sorts by price.",
      ],
      code: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nitems = [Product("choy", 15000), Product("non", 4000), Product("sut", 12000)]\nfor p in sorted(items, key=lambda p: p.price):\n    print(p.name)',
      output: "non\nsut\nchoy",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nitems = [Product("a", 3), Product("b", 1), Product("c", 2)]\nprint(sorted(items, key=lambda p: p.price)[0].name)',
      choices: ["a", "b", "c"],
      answer: 1,
      why: ["Eng arzoni — b (narxi 1).", "The cheapest is b (price 1)."],
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nitems = [Product("a", 3), Product("b", 1)]\nprint(sum(p.price for p in items))',
      choices: ["4", "3", "ab"],
      answer: 0,
      why: ["3 + 1 = 4.", "3 + 1 = 4."],
    },
  ],
  "py-inheritance": [
    {
      kind: "read",
      text: [
        "class Teacher(Person) — Teacher Person ning hamma atribut va metodlarini oladi.",
        "class Teacher(Person) means Teacher gets all of Person's attributes and methods.",
      ],
      code: 'class Person:\n    def __init__(self, name):\n        self.name = name\n\n    def intro(self):\n        return f"Men {self.name}"\n\nclass Teacher(Person):\n    pass\n\nprint(Teacher("Lola").intro())',
      output: "Men Lola",
    },
    {
      kind: "read",
      text: [
        "Metodni qayta yozish mumkin. Bola klassdagi versiya ishlatiladi.",
        "A method can be overridden. The child class version is used.",
      ],
      code: 'class Person:\n    def intro(self):\n        return "Men odamman"\n\nclass Teacher(Person):\n    def intro(self):\n        return "Men o‘qituvchiman"\n\nprint(Teacher().intro())',
      output: "Men o‘qituvchiman",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Animal:\n    def sound(self):\n        return "..."\n\nclass Cat(Animal):\n    def sound(self):\n        return "miyov"\n\nprint(Animal().sound())',
      choices: ["...", "miyov", "AttributeError"],
      answer: 0,
      why: [
        "Animal obyekti o‘z metodini ishlatadi, Cat dagi o‘zgarish unga ta’sir qilmaydi.",
        "An Animal object uses its own method; the Cat override does not affect it.",
      ],
    },
    {
      kind: "read",
      text: [
        "super().__init__(...) asosiy klassning boshlang‘ich sozlamasini chaqiradi, keyin yangi atribut qo‘shiladi.",
        "super().__init__(...) runs the parent's setup, then new attributes are added.",
      ],
      code: 'class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Teacher(Person):\n    def __init__(self, name, subject):\n        super().__init__(name)\n        self.subject = subject\n\nt = Teacher("Lola", "Python")\nprint(t.name, t.subject)',
      output: "Lola Python",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Student(Person):\n    def __init__(self, name, grade):\n        super().__init__(name)\n        self.grade = grade\n\ns = Student("Ali", 9)\nprint(s.name, s.grade)',
      choices: ["Ali 9", "9 Ali", "AttributeError"],
      answer: 0,
      why: [
        "name Person da, grade Student da saqlandi.",
        "name was set by Person and grade by Student.",
      ],
    },
  ],
  "py-project": [
    {
      kind: "read",
      text: [
        "Mini-loyiha: kitob qarzlari hisoboti. Har yozuvda kitob nomi va qaytarishga qolgan kunlar bor.",
        "Mini-project: a book loan report. Each record has a title and the days left to return it.",
      ],
      code: 'loans = [\n    {"title": "Atlas", "days_left": -2},\n    {"title": "She’rlar", "days_left": 0},\n]\nprint(loans[0]["title"])',
      output: "Atlas",
    },
    {
      kind: "quiz",
      prompt: ["days_left = -2 nimani bildiradi?", "What does days_left = -2 mean?"],
      choices: [
        ["Kitob kechikkan", "The book is overdue"],
        ["Bugun qaytariladi", "It is due today"],
        ["Hali vaqt bor", "There is still time"],
      ],
      answer: 0,
      why: [
        "Manfiy — muddat o‘tgan, 0 — bugun, musbat — hali vaqt bor.",
        "Negative is overdue, 0 is today, positive means time is left.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tekshiruvni funksiyaga ajrating: u kechikkan kitoblar nomlari ro‘yxatini qaytaradi.",
        "Put the check in a function: it returns the list of overdue titles.",
      ],
      code: 'def overdue_titles(loans):\n    result = []\n    for loan in loans:\n        if loan["days_left"] < 0:\n            result.append(loan["title"])\n    return result\n\nprint(overdue_titles([{"title": "Atlas", "days_left": -2}]))',
      output: "['Atlas']",
    },
    {
      kind: "quiz",
      prompt: ["Nima chiqadi?", "What is printed?"],
      code: 'def overdue_titles(loans):\n    result = []\n    for loan in loans:\n        if loan["days_left"] < 0:\n            result.append(loan["title"])\n    return result\n\nloans = [{"title": "A", "days_left": 0}, {"title": "B", "days_left": -1}]\nprint(overdue_titles(loans))',
      choices: ["['B']", "['A', 'B']", "[]"],
      answer: 0,
      why: ["0 kechikkan emas, faqat -1 — B.", "0 is not overdue; only -1 (B) is."],
    },
    {
      kind: "read",
      text: [
        "Oxirida natijani chiqaring. Ro‘yxat bo‘sh bo‘lsa, alohida xabar bering.",
        "Finally print the result. If the list is empty, show a separate message.",
      ],
      code: 'titles = ["Atlas"]\nif titles:\n    print("Kechikkan:", ", ".join(titles))\nelse:\n    print("Kechikkan kitob yo‘q")',
      output: "Kechikkan: Atlas",
    },
  ],
};
