import type { CourseLesson } from "../course/types";

/** New lessons for modules 9–11: functions, error handling and object-oriented programming. */
export const lessonsC: Readonly<Record<string, CourseLesson>> = {
  "py-params": {
    id: "py-params",
    title: ["Standart va nomli argumentlar", "Default and keyword arguments"],
    objective: [
      "Parametrga standart qiymat bering va argumentni nomi bilan uzating.",
      "Give a parameter a default value and pass arguments by name.",
    ],
    explanation: [
      'def greet(name, greeting="Salom") — greeting berilmasa “Salom” ishlatiladi. Chaqiruvda nom bilan yozish mumkin: greet("Ali", greeting="Xayr"). Standart qiymatli parametrlar oxirida turadi.',
      'In def greet(name, greeting="Salom"), greeting falls back to “Salom”. You can pass by name: greet("Ali", greeting="Xayr"). Parameters with defaults come last.',
    ],
    example: {
      caption: ["Narx va chegirma", "Price and discount"],
      source:
        "def final_price(price, discount=0):\n    return price - price * discount // 100\n\nprint(final_price(50000))\nprint(final_price(50000, discount=20))",
    },
    exampleOutput: "50000\n40000",
    mistake: [
      "Standart qiymatli parametrni oldinga qo‘yish: def f(a=1, b) — SyntaxError.",
      "Putting a defaulted parameter first: def f(a=1, b) is a SyntaxError.",
    ],
    summary: [
      "Standart qiymat chaqiruvni qisqartiradi, nomli argument esa aniqlashtiradi.",
      "Defaults shorten calls; keyword arguments make them clear.",
    ],
    minutes: 8,
    requires: ["py-returns"],
    practice: {
      kind: "predict",
      source:
        'def label(text, mark="!"):\n    return text + mark\n\nprint(label("Salom"), label("Ha", mark="?"))',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["Salom! Ha?"],
      hints: [
        ["Birinchi chaqiruv standart belgini oladi.", "The first call uses the default mark."],
        ['Ikkinchisida mark="?".', 'The second passes mark="?".'],
      ],
      feedback: ["Salom! Ha?", "Salom! Ha?"],
    },
    transfer: {
      kind: "choose",
      source: "def area(w, h=1):\n    return w * h\n\nprint(area(h=3, w=2))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["6"],
      choices: ["6", "2", "TypeError"],
      hints: [
        ["Nomli argumentlar tartibga bog‘liq emas.", "Keyword arguments ignore order."],
        ["2 * 3", "2 * 3"],
      ],
      feedback: ["w = 2, h = 3 → 6.", "w = 2, h = 3 → 6."],
    },
    challenge: {
      brief: [
        'make_tag(text, level=1) funksiyasini yozing: u “#” belgilarini level marta takrorlab, bo‘sh joy va matn bilan qaytarsin. Masalan make_tag("Kirish", 2) → “## Kirish”.',
        'Write make_tag(text, level=1) returning “#” repeated level times, a space and the text. For example make_tag("Kirish", 2) → “## Kirish”.',
      ],
      criteria: [["level berilmasa 1.", "level defaults to 1."]],
      starter: "def make_tag(text, level=1):\n    pass\n",
      cases: [
        { stdin: "", after: 'print(make_tag("Kirish"))', expected: "# Kirish" },
        { stdin: "", after: 'print(make_tag("Reja", 3))', expected: "### Reja" },
        { stdin: "", after: 'print(make_tag(level=2, text="Xulosa"))', expected: "## Xulosa" },
      ],
      hints: [
        ['"#" * level', '"#" * level'],
        ['return "#" * level + " " + text', 'return "#" * level + " " + text'],
      ],
      solution: 'def make_tag(text, level=1):\n    return "#" * level + " " + text',
    },
  },
  "py-scope": {
    id: "py-scope",
    title: ["Ko‘rinish sohasi: lokal va global", "Scope: local and global"],
    objective: [
      "Funksiya ichidagi o‘zgaruvchi tashqarida ko‘rinmasligini tushuning.",
      "See why a variable made inside a function is not visible outside.",
    ],
    explanation: [
      "Funksiya ichida yaratilgan nom lokal: funksiya tugagach yo‘qoladi. Funksiya tashqi qiymatni o‘qiy oladi, lekin uni o‘zgartirish uchun qiymatni parametr sifatida olib, natijani return qilgan ma’qul.",
      "A name created inside a function is local and disappears when the function ends. A function can read outer values, but to change data it is better to take a parameter and return the result.",
    ],
    example: {
      caption: ["Lokal nom", "A local name"],
      source:
        "rate = 12\n\ndef with_tax(price):\n    total = price + price * rate // 100\n    return total\n\nprint(with_tax(1000))\nprint(rate)",
    },
    exampleOutput: "1120\n12",
    mistake: [
      "Funksiya ichidagi total ni tashqarida print qilish: NameError. Natijani return qiling va saqlang.",
      "Printing a function’s total outside it raises NameError. Return the result and store it.",
    ],
    summary: [
      "Ma’lumot funksiyaga parametr bilan kiradi va return bilan chiqadi.",
      "Data enters through parameters and leaves through return.",
    ],
    minutes: 7,
    requires: ["py-returns"],
    practice: {
      kind: "choose",
      source: "def make():\n    secret = 5\n\nmake()\nprint(secret)",
      prompt: ["Nima bo‘ladi?", "What happens?"],
      answers: ["NameError"],
      choices: ["5", "None", "NameError"],
      hints: [
        ["secret lokal.", "secret is local."],
        ["Tashqarida bunday nom yo‘q.", "No such name exists outside."],
      ],
      feedback: ["secret faqat make ichida yashaydi.", "secret only lives inside make."],
    },
    transfer: {
      kind: "predict",
      source: "x = 1\n\ndef show():\n    x = 2\n    return x\n\nprint(show(), x)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2 1"],
      hints: [
        ["Ichkaridagi x — boshqa, lokal nom.", "The inner x is a separate local name."],
        ["Tashqi x o‘zgarmaydi.", "The outer x stays the same."],
      ],
      feedback: ["Lokal x = 2, global x = 1.", "Local x is 2, global x is 1."],
    },
    challenge: {
      brief: [
        "Kod ishlamayapti: add_score natijani tashqariga bermaydi. Funksiyani natijani qaytaradigan qilib tuzating, shunda dastur 15 ni chiqarsin.",
        "The code is broken: add_score does not hand its result back. Fix the function to return it so the program prints 15.",
      ],
      criteria: [["Funksiya return qiladi; chiqish 15.", "The function returns; output 15."]],
      starter:
        "def add_score(score, bonus):\n    new_score = score + bonus\n\nscore = 10\nscore = add_score(score, 5)\nprint(score)\n",
      cases: [
        { stdin: "", expected: "15" },
        { stdin: "", after: "print(add_score(0, 0))", expected: "0" },
      ],
      hints: [
        ["Hozir funksiya None qaytaradi.", "Right now the function returns None."],
        ["return new_score qo‘shing.", "Add return new_score."],
      ],
      solution:
        "def add_score(score, bonus):\n    new_score = score + bonus\n    return new_score\n\nscore = 10\nscore = add_score(score, 5)\nprint(score)",
    },
  },
  "py-exceptions": {
    id: "py-exceptions",
    title: ["try va except", "try and except"],
    objective: [
      "Kutilgan xatoni ushlab, foydalanuvchiga tushunarli xabar bering.",
      "Catch an expected error and show a helpful message.",
    ],
    explanation: [
      "try blokidagi kod xato bersa, dastur to‘xtamaydi: mos except bloki ishlaydi. Faqat kutgan xatoingizni ushlang: except ValueError. Hamma xatoni ushlash haqiqiy muammoni yashiradi.",
      "If code in a try block raises, the program does not crash; the matching except block runs. Catch only the error you expect, such as except ValueError. Catching everything hides real bugs.",
    ],
    example: {
      caption: ["Noto‘g‘ri son", "A bad number"],
      source:
        'raw = "o‘n"\ntry:\n    count = int(raw)\n    print("Count:", count)\nexcept ValueError:\n    print("Please enter digits")',
    },
    exampleOutput: "Please enter digits",
    mistake: [
      "except: deb hamma narsani ushlash. Kod xatolari (NameError) ham yashirinib qoladi.",
      "Using a bare except: hides coding bugs such as NameError too.",
    ],
    summary: [
      "try — urinish, except Xato — rejalashtirilgan javob.",
      "try attempts; except SomeError plans the response.",
    ],
    minutes: 8,
    requires: ["py-convert", "py-errors-read"],
    practice: {
      kind: "predict",
      source: 'try:\n    print(10 // 0)\nexcept ZeroDivisionError:\n    print("No zero")',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["No zero"],
      hints: [
        ["Nolga bo‘lish xato beradi.", "Dividing by zero raises an error."],
        ["except bloki ishlaydi.", "The except block runs."],
      ],
      feedback: ["ZeroDivisionError ushlandi.", "ZeroDivisionError was caught."],
    },
    transfer: {
      kind: "choose",
      source: 'nums = [1, 2]\ntry:\n    print(nums[5])\nexcept ___:\n    print("No item")',
      prompt: ["Qaysi xato turini ushlash kerak?", "Which error should be caught?"],
      answers: ["IndexError"],
      choices: ["KeyError", "IndexError", "ValueError"],
      hints: [
        ["Ro‘yxat indeksi chegaradan tashqarida.", "The list index is out of range."],
        ["Lug‘atda KeyError bo‘ladi.", "Dictionaries raise KeyError."],
      ],
      feedback: ["Ro‘yxat uchun IndexError.", "Lists raise IndexError."],
    },
    challenge: {
      brief: [
        "Ikki satr: umumiy summa va odamlar soni. Har biriga to‘g‘ri keladigan ulushni (// bilan) chiqaring. Son bo‘lmasa “Invalid number”, odamlar 0 bo‘lsa “Cannot split by zero”.",
        "Two lines: a total and a number of people. Print each share (using //). For non-numbers print “Invalid number”; for zero people print “Cannot split by zero”.",
      ],
      criteria: [["Ikkala xato ham alohida ushlanadi.", "Both errors are caught separately."]],
      starter: "try:\n    total = int(input())\n    people = int(input())\n",
      cases: [
        { stdin: "90000\n3", expected: "30000" },
        { stdin: "90000\n0", expected: "Cannot split by zero" },
        { stdin: "ko‘p\n3", expected: "Invalid number" },
      ],
      hints: [
        ["print(total // people) ham try ichida.", "print(total // people) also goes in the try."],
        [
          "except ValueError: … except ZeroDivisionError: …",
          "except ValueError: … except ZeroDivisionError: …",
        ],
      ],
      solution:
        'try:\n    total = int(input())\n    people = int(input())\n    print(total // people)\nexcept ValueError:\n    print("Invalid number")\nexcept ZeroDivisionError:\n    print("Cannot split by zero")',
    },
  },
  "py-validate-input": {
    id: "py-validate-input",
    title: ["Kiritishni qayta so‘rash", "Asking again until input is valid"],
    objective: [
      "while + try bilan to‘g‘ri qiymat kelguncha qayta so‘rang.",
      "Use while with try to ask again until the input is valid.",
    ],
    explanation: [
      "Haqiqiy dasturlar xato kiritishda to‘xtamaydi, qayta so‘raydi. while True ichida try: qiymatni o‘qing; muvaffaqiyatli bo‘lsa break, aks holda xabar chiqaring va sikl davom etadi. Shartlarni (masalan 1–5) ham shu yerda tekshiring.",
      "Real programs ask again instead of crashing. Inside while True, try to read the value; break on success, otherwise print a message and loop. Check ranges (such as 1–5) there too.",
    ],
    example: {
      caption: ["Reyting 1–5", "A 1–5 rating"],
      source:
        'answers = ["besh", "9", "4"]\nfor raw in answers:\n    try:\n        rating = int(raw)\n    except ValueError:\n        print("Not a number")\n        continue\n    if 1 <= rating <= 5:\n        print("Saved", rating)\n        break\n    print("Use 1-5")',
    },
    exampleOutput: "Not a number\nUse 1-5\nSaved 4",
    mistake: [
      "Noto‘g‘ri kiritishdan keyin ham qiymatni ishlatish: continue yoki break yo‘nalishini tekshiring.",
      "Using the value after invalid input. Check that continue or break routes the flow correctly.",
    ],
    summary: [
      "Sikl + try + shart = ishonchli kiritish.",
      "Loop + try + a range check makes input reliable.",
    ],
    minutes: 9,
    requires: ["py-exceptions", "py-break"],
    practice: {
      kind: "predict",
      source:
        'for raw in ["x", "7"]:\n    try:\n        print(int(raw) * 2)\n        break\n    except ValueError:\n        print("again")',
      prompt: [
        "Chiqish qanday? (ikki satr, bo‘sh joy bilan yozing)",
        "What is printed? (two lines, write them with a space)",
      ],
      answers: ["again 14"],
      hints: [
        ['"x" — xato.', '"x" fails.'],
        ['"7" → 14 va break.', '"7" → 14 and break.'],
      ],
      feedback: ["again, keyin 14.", "again, then 14."],
    },
    transfer: {
      kind: "choose",
      source:
        'while True:\n    try:\n        age = int(input())\n        ___\n    except ValueError:\n        print("Again")',
      prompt: [
        "To‘g‘ri yoshdan keyin sikldan chiqish uchun nima yoziladi?",
        "What leaves the loop after a valid age?",
      ],
      answers: ["break"],
      choices: ["break", "continue", "return"],
      hints: [
        ["Funksiya ichida emasmiz.", "We are not inside a function."],
        ["Sikldan chiqish kerak.", "We need to leave the loop."],
      ],
      feedback: ["break while True dan chiqaradi.", "break leaves while True."],
    },
    challenge: {
      brief: [
        "Baholashni (1–5) so‘rang. Son bo‘lmasa “Not a number”, oraliqdan tashqarida bo‘lsa “Use 1-5” chiqaring va qayta so‘rang. To‘g‘ri qiymatda “Thanks: N” chiqaring.",
        "Ask for a rating (1–5). Print “Not a number” for non-numbers and “Use 1-5” for out-of-range values, then ask again. On a valid value print “Thanks: N”.",
      ],
      criteria: [["Birinchi to‘g‘ri qiymatda to‘xtaydi.", "Stops at the first valid value."]],
      starter: "while True:\n    raw = input()\n",
      cases: [
        { stdin: "besh\n9\n4", expected: "Not a number\nUse 1-5\nThanks: 4" },
        { stdin: "5", expected: "Thanks: 5" },
        { stdin: "0\n-1\n1", expected: "Use 1-5\nUse 1-5\nThanks: 1" },
      ],
      hints: [
        [
          "try: rating = int(raw) except ValueError: … continue",
          "try: rating = int(raw) except ValueError: … continue",
        ],
        ["if 1 <= rating <= 5: … break", "if 1 <= rating <= 5: … break"],
      ],
      solution:
        'while True:\n    raw = input()\n    try:\n        rating = int(raw)\n    except ValueError:\n        print("Not a number")\n        continue\n    if 1 <= rating <= 5:\n        print(f"Thanks: {rating}")\n        break\n    print("Use 1-5")',
    },
  },
  "py-raise": {
    id: "py-raise",
    title: ["Xato ko‘tarish: raise", "Raising errors"],
    objective: [
      "Funksiya noto‘g‘ri ma’lumot olganda raise ValueError bilan xabar bering.",
      "Make a function report bad data with raise ValueError.",
    ],
    explanation: [
      'Funksiya noto‘g‘ri qiymatni jim qabul qilmasligi kerak. raise ValueError("sabab") xatoni ko‘taradi; uni chaqirgan kod try/except bilan ushlaydi va qaror qiladi. Shunday qilib xatolar erta va aniq aniqlanadi.',
      'A function should not silently accept bad values. raise ValueError("reason") signals the problem; the caller catches it with try/except and decides what to do. Errors are found early and clearly.',
    ],
    example: {
      caption: ["Manfiy narx", "A negative price"],
      source:
        'def set_price(value):\n    if value < 0:\n        raise ValueError("price must not be negative")\n    return value\n\ntry:\n    set_price(-5)\nexcept ValueError as error:\n    print("Error:", error)',
    },
    exampleOutput: "Error: price must not be negative",
    mistake: [
      "Xato o‘rniga print qilib, keyin noto‘g‘ri qiymatni qaytarish. Chaqiruvchi muammo borligini bilmay qoladi.",
      "Printing a warning and still returning the bad value: the caller never learns there was a problem.",
    ],
    summary: [
      "raise — muammo haqida signal, except — unga javob.",
      "raise signals a problem; except responds to it.",
    ],
    minutes: 8,
    requires: ["py-exceptions", "py-functions"],
    practice: {
      kind: "predict",
      source:
        'def check(n):\n    if n > 10:\n        raise ValueError("too big")\n    return n\n\ntry:\n    print(check(3))\n    print(check(30))\nexcept ValueError as e:\n    print(e)',
      prompt: ["Ikkinchi satrda nima chiqadi?", "What is printed on the second line?"],
      answers: ["too big"],
      hints: [
        ["check(3) → 3.", "check(3) gives 3."],
        ["check(30) xato ko‘taradi.", "check(30) raises."],
      ],
      feedback: ["Ikkinchi satr: too big.", "The second line is too big."],
    },
    transfer: {
      kind: "complete",
      source:
        'def withdraw(balance, amount):\n    if amount > balance:\n        ___ ValueError("not enough money")\n    return balance - amount',
      prompt: ["___ o‘rniga qaysi kalit so‘z?", "Which keyword replaces ___?"],
      answers: ["raise"],
      hints: [
        ["Xatoni ko‘tarish kerak.", "We need to raise an error."],
        ["r-a-…", "r-a-…"],
      ],
      feedback: ["raise ValueError(...)", "raise ValueError(...)"],
    },
    challenge: {
      brief: [
        'withdraw(balance, amount) funksiyasini yozing: amount musbat bo‘lmasa ValueError("amount must be positive"), balansdan katta bo‘lsa ValueError("not enough money") ko‘tarsin, aks holda yangi balansni qaytarsin.',
        'Write withdraw(balance, amount): raise ValueError("amount must be positive") when amount is not positive, ValueError("not enough money") when it exceeds the balance, otherwise return the new balance.',
      ],
      criteria: [["Xabar matnlari aynan shunday.", "Messages match exactly."]],
      starter: "def withdraw(balance, amount):\n    return balance - amount\n",
      cases: [
        { stdin: "", after: "print(withdraw(100, 30))", expected: "70" },
        {
          stdin: "",
          after: "try:\n    withdraw(100, 300)\nexcept ValueError as e:\n    print(e)",
          expected: "not enough money",
        },
        {
          stdin: "",
          after: "try:\n    withdraw(100, 0)\nexcept ValueError as e:\n    print(e)",
          expected: "amount must be positive",
        },
      ],
      hints: [
        ["Avval amount <= 0 ni tekshiring.", "Check amount <= 0 first."],
        ['raise ValueError("not enough money")', 'raise ValueError("not enough money")'],
      ],
      solution:
        'def withdraw(balance, amount):\n    if amount <= 0:\n        raise ValueError("amount must be positive")\n    if amount > balance:\n        raise ValueError("not enough money")\n    return balance - amount',
    },
  },
  "py-classes": {
    id: "py-classes",
    title: ["Klass va obyekt", "Classes and objects"],
    objective: [
      "class va __init__ bilan o‘z turingizni yarating va obyekt atributlarini o‘qing.",
      "Create your own type with class and __init__ and read object attributes.",
    ],
    explanation: [
      "Klass — andoza, obyekt — undan yasalgan nusxa. __init__ obyekt yaratilganda ishlaydi va self.nom = qiymat bilan atributlarni saqlaydi. Har bir obyekt o‘z qiymatlariga ega.",
      "A class is a blueprint; an object is something built from it. __init__ runs when an object is created and stores attributes with self.name = value. Each object keeps its own values.",
    ],
    example: {
      caption: ["Kitob klassi", "A Book class"],
      source:
        'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n\nbook = Book("Atlas", 120)\nother = Book("Poems", 64)\nprint(book.title, other.pages)',
    },
    exampleOutput: "Atlas 64",
    mistake: [
      "__init__ ichida self ni unutish: title = title faqat lokal nom yaratadi, atribut saqlanmaydi.",
      "Forgetting self in __init__: title = title only makes a local name; no attribute is stored.",
    ],
    summary: [
      "class — andoza, __init__ — boshlang‘ich holat, self — shu obyekt.",
      "class is the blueprint, __init__ sets initial state, self is this object.",
    ],
    minutes: 10,
    requires: ["py-functions", "py-dictionaries"],
    practice: {
      kind: "predict",
      source:
        'class Pet:\n    def __init__(self, name):\n        self.name = name\n\na = Pet("Mosh")\nb = Pet("Bo‘ri")\nprint(a.name)',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["Mosh"],
      hints: [
        ["a va b — alohida obyektlar.", "a and b are separate objects."],
        ["a.name ni o‘qing.", "Read a.name."],
      ],
      feedback: ["Har obyekt o‘z nomini saqlaydi.", "Each object keeps its own name."],
    },
    transfer: {
      kind: "complete",
      source: "class Room:\n    def __init__(self, seats):\n        ___ = seats",
      prompt: ["___ o‘rniga nima yoziladi?", "What replaces ___?"],
      answers: ["self.seats"],
      hints: [
        ["Qiymat obyektga saqlanishi kerak.", "The value must be stored on the object."],
        ["self. bilan boshlanadi.", "It starts with self."],
      ],
      feedback: [
        "self.seats = seats atribut yaratadi.",
        "self.seats = seats creates the attribute.",
      ],
    },
    challenge: {
      brief: [
        "Student klassini yozing: __init__(self, name, grade) name va grade atributlarini saqlasin. Tekshiruv obyekt yaratib, atributlarni chiqaradi.",
        "Write a Student class whose __init__(self, name, grade) stores name and grade. The checks create objects and print the attributes.",
      ],
      criteria: [
        ["Ikki obyekt bir-biriga ta’sir qilmaydi.", "Two objects do not affect each other."],
      ],
      starter: "class Student:\n    pass\n",
      cases: [
        { stdin: "", after: 's = Student("Lola", 5)\nprint(s.name, s.grade)', expected: "Lola 5" },
        {
          stdin: "",
          after: 'a = Student("A", 3)\nb = Student("B", 4)\na.grade = 5\nprint(a.grade, b.grade)',
          expected: "5 4",
        },
      ],
      hints: [
        ["def __init__(self, name, grade):", "def __init__(self, name, grade):"],
        ["self.name = name va self.grade = grade", "self.name = name and self.grade = grade"],
      ],
      solution:
        "class Student:\n    def __init__(self, name, grade):\n        self.name = name\n        self.grade = grade",
    },
  },
  "py-methods": {
    id: "py-methods",
    title: ["Metodlar va holat", "Methods and state"],
    objective: [
      "Obyekt holatini o‘zgartiradigan va hisoblaydigan metodlar yozing.",
      "Write methods that change and compute an object’s state.",
    ],
    explanation: [
      "Metod — klass ichidagi funksiya; birinchi parametri self. U obyekt atributlarini o‘qiydi va o‘zgartiradi: account.deposit(500). __str__ metodi obyektni print qilganda chiqadigan matnni belgilaydi.",
      "A method is a function inside a class; its first parameter is self. It reads and changes attributes: account.deposit(500). The __str__ method sets the text shown when the object is printed.",
    ],
    example: {
      caption: ["Hisob raqami", "A bank account"],
      source:
        'class Account:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\n    def __str__(self):\n        return f"{self.owner}: {self.balance}"\n\nacc = Account("Aziza")\nacc.deposit(500)\nacc.deposit(250)\nprint(acc)',
    },
    exampleOutput: "Aziza: 750",
    mistake: [
      "Metod ichida balance += amount deb yozish: self. bo‘lmasa lokal nom, UnboundLocalError beradi.",
      "Writing balance += amount inside a method: without self. it is a local name and raises UnboundLocalError.",
    ],
    summary: [
      "Metodlar obyektning xulq-atvori, atributlar — holati.",
      "Methods are behaviour; attributes are state.",
    ],
    minutes: 10,
    requires: ["py-classes"],
    practice: {
      kind: "predict",
      source:
        "class Counter:\n    def __init__(self):\n        self.value = 0\n\n    def tick(self):\n        self.value += 1\n\nc = Counter()\nc.tick()\nc.tick()\nprint(c.value)",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["2"],
      hints: [
        ["Boshlanish 0.", "It starts at 0."],
        ["tick ikki marta.", "tick runs twice."],
      ],
      feedback: ["value = 2.", "value is 2."],
    },
    transfer: {
      kind: "choose",
      source: 'class Box:\n    def __str__(self):\n        return "Box!"\n\nprint(Box())',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["Box!"],
      choices: ["Box!", "<Box object>", "None"],
      hints: [
        ["print __str__ ni chaqiradi.", "print calls __str__."],
        ["U matn qaytaradi.", "It returns text."],
      ],
      feedback: ["__str__ natijasi chiqadi.", "The __str__ result is printed."],
    },
    challenge: {
      brief: [
        "Cart klassini yozing: items bo‘sh ro‘yxat bilan boshlansin; add(name, price) mahsulot qo‘shsin; total() narxlar yig‘indisini qaytarsin; count() mahsulotlar sonini qaytarsin.",
        "Write a Cart class: items starts empty; add(name, price) adds a product; total() returns the sum of prices; count() returns the number of products.",
      ],
      criteria: [["Bo‘sh savatcha: total 0, count 0.", "An empty cart: total 0, count 0."]],
      starter: "class Cart:\n    def __init__(self):\n        self.items = []\n",
      cases: [
        {
          stdin: "",
          after: 'c = Cart()\nc.add("non", 4000)\nc.add("sut", 12000)\nprint(c.total(), c.count())',
          expected: "16000 2",
        },
        { stdin: "", after: "print(Cart().total(), Cart().count())", expected: "0 0" },
      ],
      hints: [
        ["self.items.append((name, price))", "self.items.append((name, price))"],
        [
          "total: sum(price for name, price in self.items)",
          "total: sum(price for name, price in self.items)",
        ],
      ],
      solution:
        "class Cart:\n    def __init__(self):\n        self.items = []\n\n    def add(self, name, price):\n        self.items.append((name, price))\n\n    def total(self):\n        return sum(price for name, price in self.items)\n\n    def count(self):\n        return len(self.items)",
    },
  },
  "py-objects-list": {
    id: "py-objects-list",
    title: ["Obyektlar ro‘yxati", "A list of objects"],
    objective: [
      "Bir nechta obyektni ro‘yxatda saqlang va ular bo‘ylab qidiring.",
      "Keep several objects in a list and search through them.",
    ],
    explanation: [
      "Haqiqiy dasturlarda obyektlar ko‘p: kontaktlar, mahsulotlar, bronlar. Ularni ro‘yxatda saqlang va for bilan aylanib, atributlar bo‘yicha filtrlang yoki tartiblang: sorted(items, key=lambda x: x.price).",
      "Real programs hold many objects: contacts, products, bookings. Keep them in a list, loop with for, filter by attribute or sort them: sorted(items, key=lambda x: x.price).",
    ],
    example: {
      caption: ["Mahsulotlar", "Products"],
      source:
        'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nproducts = [Product("non", 4000), Product("choy", 15000), Product("sut", 12000)]\nfor p in sorted(products, key=lambda p: p.price):\n    print(p.name, p.price)',
    },
    exampleOutput: "non 4000\nsut 12000\nchoy 15000",
    mistake: [
      "print(products) natijasini tushunarli matn deb kutish. Har obyekt uchun atributlarni o‘zingiz chiqaring yoki __str__ yozing.",
      "Expecting print(products) to be readable. Print the attributes yourself or define __str__.",
    ],
    summary: [
      "Ro‘yxat + obyekt = tuzilgan ma’lumotlar to‘plami.",
      "A list of objects is a structured collection.",
    ],
    minutes: 10,
    requires: ["py-methods", "py-list-loop"],
    practice: {
      kind: "predict",
      source:
        "class P:\n    def __init__(self, n):\n        self.n = n\n\nitems = [P(3), P(8), P(5)]\nprint(max(p.n for p in items))",
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["8"],
      hints: [
        ["Har obyektning n qiymati.", "Each object’s n."],
        ["3, 8, 5", "3, 8, 5"],
      ],
      feedback: ["Eng kattasi 8.", "The largest is 8."],
    },
    transfer: {
      kind: "choose",
      source: "sorted(products, key=lambda p: p.price)",
      prompt: [
        "Obyektlar qaysi qiymat bo‘yicha solishtiriladi?",
        "Which value are the objects compared by?",
      ],
      answers: ["p.price"],
      choices: ["p.price", "p.name", "p"],
      hints: [
        ["sorted obyektlarni qaytaradi.", "sorted returns the objects."],
        ["key tartiblash mezoni.", "key is the sort criterion."],
      ],
      feedback: ["key solishtirish uchun qiymatni tanlaydi.", "key picks the value to compare."],
    },
    challenge: {
      brief: [
        "Contact klassi (name, phone) berilgan. find_by_prefix(contacts, prefix) funksiyasini yozing: nomi prefix bilan boshlanadigan kontakt ismlarini alifbo tartibida ro‘yxat qilib qaytarsin (katta-kichik harfga qaramay).",
        "A Contact class (name, phone) is given. Write find_by_prefix(contacts, prefix) returning the sorted names that start with prefix, ignoring case.",
      ],
      criteria: [["Topilmasa [].", "Returns [] when nothing matches."]],
      starter:
        "class Contact:\n    def __init__(self, name, phone):\n        self.name = name\n        self.phone = phone\n\n\ndef find_by_prefix(contacts, prefix):\n    return []\n",
      cases: [
        {
          stdin: "",
          after:
            'book = [Contact("Malika", "1"), Contact("Aziz", "2"), Contact("madina", "3")]\nprint(find_by_prefix(book, "ma"))',
          expected: "['madina', 'Malika']",
        },
        { stdin: "", after: 'print(find_by_prefix([Contact("Ali", "1")], "Z"))', expected: "[]" },
      ],
      hints: [
        ["c.name.lower().startswith(prefix.lower())", "c.name.lower().startswith(prefix.lower())"],
        [
          "sorted(..., key=str.lower) — katta-kichik harfga qaramay tartib.",
          "sorted(..., key=str.lower) sorts ignoring case.",
        ],
      ],
      solution:
        "class Contact:\n    def __init__(self, name, phone):\n        self.name = name\n        self.phone = phone\n\n\ndef find_by_prefix(contacts, prefix):\n    names = [c.name for c in contacts if c.name.lower().startswith(prefix.lower())]\n    return sorted(names, key=str.lower)",
    },
  },
  "py-inheritance": {
    id: "py-inheritance",
    title: ["Meros olish", "Inheritance"],
    objective: [
      "Asosiy klassdan yangi klass yarating va metodni qayta yozing.",
      "Build a class from a base class and override a method.",
    ],
    explanation: [
      "class Teacher(Person) — Teacher Person ning hamma atribut va metodlarini oladi. Kerakli metodni qayta yozish mumkin. super().__init__(...) asosiy klassning boshlang‘ich sozlamasini chaqiradi.",
      "class Teacher(Person) gets all of Person’s attributes and methods. You can override a method. super().__init__(...) runs the base class set-up.",
    ],
    example: {
      caption: ["Xodim va o‘qituvchi", "Person and teacher"],
      source:
        'class Person:\n    def __init__(self, name):\n        self.name = name\n\n    def intro(self):\n        return f"Men {self.name}"\n\nclass Teacher(Person):\n    def __init__(self, name, subject):\n        super().__init__(name)\n        self.subject = subject\n\n    def intro(self):\n        return f"Men {self.name}, {self.subject} o‘qituvchisi"\n\nprint(Person("Ali").intro())\nprint(Teacher("Lola", "Python").intro())',
    },
    exampleOutput: "Men Ali\nMen Lola, Python o‘qituvchisi",
    mistake: [
      "Bola klassning __init__ ida super().__init__ ni chaqirmaslik: asosiy atributlar (name) yaratilmaydi.",
      "Not calling super().__init__ in the child’s __init__: base attributes such as name are never set.",
    ],
    summary: [
      "Meros — umumiy qismni bir marta yozish, farqni qayta yozish.",
      "Inheritance writes the shared part once and overrides the differences.",
    ],
    minutes: 10,
    requires: ["py-methods"],
    practice: {
      kind: "predict",
      source:
        'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    pass\n\nprint(B().hi())',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["A"],
      hints: [
        ["B hi ni yozmagan.", "B does not define hi."],
        ["U A dan meros oladi.", "It inherits it from A."],
      ],
      feedback: ["B A ning hi metodini ishlatadi.", "B uses A’s hi method."],
    },
    transfer: {
      kind: "predict",
      source:
        'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    def hi(self):\n        return "B"\n\nprint(B().hi())',
      prompt: ["Chiqish qanday?", "What is printed?"],
      answers: ["B"],
      hints: [
        ["B o‘z hi metodini yozgan.", "B defines its own hi."],
        ["Qayta yozilgan metod ishlaydi.", "The override wins."],
      ],
      feedback: ["Qayta yozilgan metod: B.", "The overridden method returns B."],
    },
    challenge: {
      brief: [
        "Room klassi (number, price) va undan meros oluvchi Suite klassini yozing. Room.cost(nights) narx × kecha qaytaradi. Suite qo‘shimcha service (har kechaga) oladi va cost uni ham qo‘shadi.",
        "Write a Room class (number, price) and a Suite that inherits from it. Room.cost(nights) returns price × nights. Suite takes an extra service fee per night and adds it in cost.",
      ],
      criteria: [["Suite super() orqali Room ni sozlaydi.", "Suite sets up Room through super()."]],
      starter:
        "class Room:\n    def __init__(self, number, price):\n        self.number = number\n        self.price = price\n",
      cases: [
        { stdin: "", after: "print(Room(101, 300000).cost(2))", expected: "600000" },
        {
          stdin: "",
          after: "s = Suite(501, 500000, 100000)\nprint(s.number, s.cost(3))",
          expected: "501 1800000",
        },
      ],
      hints: [
        [
          "class Suite(Room): def __init__(self, number, price, service):",
          "class Suite(Room): def __init__(self, number, price, service):",
        ],
        [
          "return (self.price + self.service) * nights",
          "return (self.price + self.service) * nights",
        ],
      ],
      solution:
        "class Room:\n    def __init__(self, number, price):\n        self.number = number\n        self.price = price\n\n    def cost(self, nights):\n        return self.price * nights\n\n\nclass Suite(Room):\n    def __init__(self, number, price, service):\n        super().__init__(number, price)\n        self.service = service\n\n    def cost(self, nights):\n        return (self.price + self.service) * nights",
    },
  },
};
