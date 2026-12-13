import type { ExpansionModule } from "./types.ts";

export const cppModules: ExpansionModule[] = [
  {
    id: "cpp-start",
    title: ["Dasturlashni boshlash", "Getting started"],
    lessons: [
      {
        id: "cpp-programming",
        title: ["Dastur nima qiladi?", "What a program does"],
        objective: [
          "Kirish, hisoblash va chiqishni aniq misolda farqlang.",
          "Identify input, processing, and output in a concrete task.",
        ],
        explanation: [
          "Dastur bajariladigan qadamlarni ifodalaydi. Kutubxonada kitobni har bir tokchaga taxlashdan oldin nechta tokcha to‘lishini bilish kerak. Buyumlar sonini tokcha sig‘imiga butun son sifatida bo‘lish to‘liq tokchalarni hisoblaydi.",
          "A program describes steps the computer can carry out. Before shelving a batch of books, count how many full shelves it will fill. Integer division of the book count by one shelf’s capacity produces the number of full shelves.",
        ],
        example: {
          caption: ["13 ta kitob uchun to‘liq tokchalar", "Full shelves for 13 books"],
          source:
            '#include <iostream>\n\nint main() {\n  int books = 13;\n  int perShelf = 6;\n  int full = books / perShelf;\n  std::cout << full << "\\n"; // 2\n}',
        },
        activity: [
          "Kutubxonaga 19 ta kitob keldi. Qadamlarni qog‘ozga yozing, to‘liq tokchalarni hisoblang va nechta kitob joylanmay qolishini ayting.",
          "The library receives 19 books. Write down the steps, count full shelves, and report how many books remain unshelved.",
        ],
        question: {
          prompt: [
            "Misolda qaysi ifoda hisoblash bosqichiga tegishli?",
            "Which expression represents the processing step in the example?",
          ],
          options: [
            ["std::cout", "std::cout"],
            ["books / perShelf", "books / perShelf"],
            ["#include <iostream>", "#include <iostream>"],
          ],
          explanation: [
            "Kirish qiymatlari vaziyatni tasvirlaydi. Hisoblash ularni birlashtirib natija hosil qiladi, chiqish esa natijani ko‘rsatadi.",
            "Inputs describe the situation. The calculation combines values to produce a result, and output displays that result.",
          ],
        },
        summary: [
          "Avval qanday qiymatlar berilishi, keyin nima hisoblanishi va nimalar ko‘rsatilishini belgilang.",
          "Decide what values are supplied, what to compute, and what to display.",
        ],
        minutes: 9,
      },
      {
        id: "cpp-structure",
        title: ["C++ dasturining tuzilishi", "Anatomy of a C++ program"],
        objective: [
          "Kutubxona sarlavhasi, main funksiyasi va bajariladigan operatorni toping.",
          "Find the library header, the main function, and an executable statement.",
        ],
        explanation: [
          "#include direktivasi kerakli e’lonlarni dasturga tanishtiradi. Bajarilish main funksiyasidan boshlanadi. Figurali qavslar funksiya tanasini chegaralaydi, oddiy operator oxirida esa nuqtali vergul yoziladi.",
          "An #include directive makes declarations available to the program. Execution begins in main. Braces delimit its body, and an ordinary statement ends with a semicolon.",
        ],
        example: {
          caption: ["Kutubxona ochiq degan yozuv", "Print a library opening message"],
          source:
            '#include <iostream>\n\nint main() {\n  std::cout << "Library open\\n";\n  return 0;\n}',
        },
        activity: [
          "main tanasiga ikkinchi chiqish operatorini yozing. Ikkala operatorning tartibini almashtiring va qaysi satr avval chiqishini oldindan ayting.",
          "Write a second output statement inside main. Swap the two statements and predict which line appears first.",
        ],
        question: {
          prompt: [
            "Dastur bajarilishi qayerdan boshlanadi?",
            "Where does program execution begin?",
          ],
          options: [
            ["#include satridan", "At the #include line"],
            ["Satr oxiridagi belgidan", "At the semicolon"],
            ["main funksiyasidan", "In the main function"],
          ],
          explanation: [
            "Sarlavha kompilyatsiya uchun kerakli e’lonlarni beradi. main ichida bajariladigan ko‘rsatmalar joylashadi.",
            "The header supplies declarations during compilation. The instructions to run belong inside main.",
          ],
        },
        summary: [
          "main boshlanish nuqtasidir. Operatorlarni qavslar ichida tartib bilan yozing.",
          "main is the entry point. Write statements inside its braces in the order they should run.",
        ],
        minutes: 10,
      },
      {
        id: "cpp-output",
        title: ["Matn va sonni chiqarish", "Displaying text and numbers"],
        objective: [
          "std::cout orqali qiymatlarni o‘qilishi oson satrga yig‘ing.",
          "Combine values into a readable line using std::cout.",
        ],
        explanation: [
          "<< operatori chapdagi oqimga o‘ngdagi qiymatni uzatadi. Tirnoqlar ichidagi matn aynan o‘zicha chiqariladi. O‘zgaruvchi nomi tirnoqlarsiz yozilsa, uning qiymati qo‘llanadi. Yangi satr uchun maxsus yangi-satr belgisidan foydalaning.",
          "The << operator sends the value on the right to the stream on the left. Quoted text appears as written. An unquoted variable name contributes its value. The newline escape starts a fresh line.",
        ],
        example: {
          caption: ["Reading room: 14 seats", "Reading room: 14 seats"],
          source:
            '#include <iostream>\n\nint main() {\n  int seats = 14;\n  std::cout << "Reading room: " << seats << " seats\\n";\n}',
        },
        activity: [
          "O‘rindiqlar sonini 18 ga o‘zgartiring. Shu qiymat bilan birinchi satrni va uning tagida Open yozuvini chiqaradigan kod yozing.",
          "Change the seat count to 18. Write output for the updated line followed by Open on a second line.",
        ],
        question: {
          prompt: [
            'std::cout << "seats"; ekranga nimani chiqaradi?',
            'What does std::cout << "seats"; display?',
          ],
          options: [
            ["seats matnini", "The text seats"],
            ["14 sonini", "The number 14"],
            ["Bo‘sh satrni", "An empty line"],
          ],
          explanation: [
            "Qo‘shtirnoqlar literal matnni belgilaydi. Qiymatni olish uchun o‘zgaruvchini qo‘shtirnoqsiz yozish kerak.",
            "Quotes mark literal text. Write the variable name without quotes when you need its value.",
          ],
        },
        summary: [
          "Aniq yorliq bilan qiymatni birga chiqaring va satr qayerda tugashini boshqaring.",
          "Output a clear label with its value and decide where the line ends.",
        ],
        minutes: 10,
      },
      {
        id: "cpp-types",
        title: ["O‘zgaruvchilar va asosiy turlar", "Variables and basic types"],
        objective: [
          "Butun son, kasr son va mantiqiy holat uchun mos tur tanlang.",
          "Choose a type for a whole number, a fractional number, and a true-or-false state.",
        ],
        explanation: [
          "Tur o‘zgaruvchi qanday qiymat saqlashini bildiradi. int butun miqdorga, double kasrli o‘lchovga, bool ikki holatga mos. Mazmunli nom o‘lchov birligini ham tushuntirishi mumkin.",
          "A type tells the reader what a variable can hold. An int represents a whole count, a double a fractional measurement, and a bool a true-or-false state. A descriptive name can also communicate the unit.",
        ],
        example: {
          caption: ["Issiqxona ko‘rsatkichlarini ajrating", "Represent greenhouse readings"],
          source:
            '#include <iostream>\n\nint main() {\n  int potCount = 5;\n  double temperatureC = 18.5;\n  bool doorOpen = true;\n  std::cout << potCount << ", " << temperatureC << " C, "\n            << std::boolalpha << doorOpen << "\\n";\n}',
        },
        activity: [
          "Idishlar soni 7 ta, harorat 21.5 daraja va eshik yopiq bo‘lgan holatni yozing. Har bir nom qaysi ma’lumotni anglatishini tushuntiring.",
          "Represent seven pots, a temperature of 21.5 degrees, and a closed door. Explain what each variable name means.",
        ],
        question: {
          prompt: [
            "21.5 darajani saqlash uchun qaysi tur mos?",
            "Which type can represent a temperature of 21.5 degrees?",
          ],
          options: [
            ["double", "double"],
            ["bool", "bool"],
            ["int", "int"],
          ],
          explanation: [
            "O‘lchovning kasr qismini saqlash kerak. Butun tur miqdorni butun son bilan ifodalaydi, mantiqiy tur esa faqat ikki holatni ifodalaydi.",
            "The measurement needs its fractional part. The integer type represents a whole count, while the Boolean type represents two possible states.",
          ],
        },
        summary: [
          "Qiymatning shakli va ma’nosi tur tanlovini boshqaradi.",
          "Let the shape and meaning of the value guide its type.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "cpp-expressions",
    title: ["Kirish va ifodalar", "Input and expressions"],
    lessons: [
      {
        id: "cpp-input",
        title: ["Foydalanuvchi kiritgan son", "Reading user input"],
        objective: [
          "Butun qiymatni o‘qing va noto‘g‘ri kiritishni ajrating.",
          "Read a whole number and detect invalid input.",
        ],
        explanation: [
          "std::cin >> seats butun sonni seats ga o‘qishga urinadi. Oqim natijasi muvaffaqiyatni tekshirishga imkon beradi. Kiritish noto‘g‘ri bo‘lsa, qiymat asosida hisoblashni davom ettirmang.",
          "std::cin >> seats attempts to read an integer into seats. The stream indicates whether reading succeeded. Stop before calculating with an invalid input.",
        ],
        example: {
          caption: ["Raqam qabul qiladigan xona hisoboti", "A room report that accepts a number"],
          source:
            '#include <iostream>\n\nint main() {\n  int seats{};\n  if (!(std::cin >> seats)) {\n    std::cout << "Enter a whole number.\\n";\n    return 1;\n  }\n  std::cout << "Seats: " << seats << "\\n";\n}',
        },
        activity: [
          "Dasturga alohida urinishlarda 12 va twelve kiriting. Har bir kiritish uchun qaysi satr chiqishini belgilang.",
          "Try 12 and twelve in separate runs. Record the line you expect for each input.",
        ],
        question: {
          prompt: [
            "std::cin >> seats amalidan oldin qaysi qadam kerak?",
            "What should happen before std::cin >> seats?",
          ],
          options: [
            [
              "Qiymatni saqlash uchun seats o‘zgaruvchisini e’lon qilish",
              "Declare seats to receive the value",
            ],
            ["cin ni std::cout ga almashtirish", "Replace cin with std::cout"],
            ["seats nomini qo‘shtirnoqqa olish", "Put quotes around seats"],
          ],
          explanation: [
            "O‘qilgan qiymat yoziladigan joy kerak. Uni oldindan mos tur bilan e’lon qiling va o‘qish muvaffaqiyatini tekshiring.",
            "A read needs a destination. Declare one of the correct type and guard against a failed read.",
          ],
        },
        summary: [
          "Kirish oqimi qiymatni oladi. Tekshiruv dastur undan xavfsiz foydalanishiga yordam beradi.",
          "The input stream reads a value. A guard helps the program use it safely.",
        ],
        minutes: 11,
      },
      {
        id: "cpp-arithmetic",
        title: ["Arifmetik operatorlar", "Arithmetic operators"],
        objective: [
          "Butun bo‘lish va qoldiqdan ikki turdagi natijani oling.",
          "Use integer division and the remainder to produce two useful results.",
        ],
        explanation: [
          "Butun operandlar bilan / to‘liq guruhlar sonini beradi, % esa qoldiqni hisoblaydi. 17 ta yorliqdan har bir konvertga 5 tadan solsangiz, uchta to‘liq konvert va ikkita ortiqcha yorliq hosil bo‘ladi. Bo‘luvchi noldan farqli bo‘lishi kerak.",
          "With integer operands, / gives the count of full groups and % gives the remainder. Grouping 17 labels into envelopes of five yields three full envelopes and two labels left over. The divisor must be nonzero.",
        ],
        example: {
          caption: ["17 yorliqni beshtadan joylash", "Pack 17 labels five at a time"],
          source:
            '#include <iostream>\n\nint main() {\n  int labels = 17;\n  int perEnvelope = 5;\n  std::cout << labels / perEnvelope << " full, "\n            << labels % perEnvelope << " left\\n";\n}',
        },
        activity: [
          "Jami 23 ta yorliq va har bir konvertga 4 tadan qo‘yish uchun ikkala natijani yozing. Ko‘paytirish va qo‘shish bilan javobni tekshiring.",
          "Find both outputs for 23 labels packed four per envelope. Check your results using multiplication and addition.",
        ],
        question: {
          prompt: ["23 % 4 ifodasining qiymati qanday?", "What is the result of 23 % 4?"],
          options: [
            ["5", "5"],
            ["3", "3"],
            ["4", "4"],
          ],
          explanation: [
            "To‘liq konvertlar ishlatgan yorliqlarni jami sonidan ayiring. Qolgan son nol yoki guruh sig‘imidan kichik bo‘lishi kerak.",
            "Subtract the labels used by full envelopes from the total. The remainder is zero or smaller than the group size.",
          ],
        },
        summary: [
          "To‘liq guruhlar va qoldiq birgalikda asl miqdorni tiklaydi.",
          "Full groups and the remainder reconstruct the original quantity.",
        ],
        minutes: 11,
      },
      {
        id: "cpp-precedence",
        title: ["Ifodalar va amallar ustuvorligi", "Expressions and precedence"],
        objective: [
          "Birlik narxini tuzatish bilan umumiy chegirmani ajrating.",
          "Distinguish a unit price adjustment from a discount on the total.",
        ],
        explanation: [
          "Ko‘paytirish qo‘shish yoki ayirishdan oldin bajariladi. Har bir buyum uchun alohida chegirma qilinsa, qavslar yordamida bitta buyum narxi avval hisoblanadi. Chegirmani faqat bitta marta qo‘llash uchun uni jami narxdan ayiring.",
          "Multiplication runs before addition or subtraction. For a per-item discount, use parentheses to calculate the new unit price first. For a one-time discount, subtract it from the total.",
        ],
        example: {
          caption: ["Birlik chegirmasi va savat chegirmasi", "Per-item and basket discounts"],
          source:
            '#include <iostream>\n\nint main() {\n  int price = 7, discount = 2, count = 4;\n  std::cout << (price - discount) * count << "\\n"; // 20\n  std::cout << price * count - discount << "\\n";   // 26\n}',
        },
        activity: [
          "3 ta gultuvakning har biri 9 birlik turadi. Har biriga 2 birlik chegirma va butun xaridga 2 birlik chegirma natijalarini yonma-yon hisoblang.",
          "Three pots cost nine units each. Compare the total after a two-unit discount per pot with a two-unit discount on the basket.",
        ],
        question: {
          prompt: [
            "Har bir buyumga chegirma ifodasi qaysi?",
            "Which expression applies a discount to every item?",
          ],
          options: [
            ["price * count - discount", "price * count - discount"],
            ["price - discount * count", "price - discount * count"],
            ["(price - discount) * count", "(price - discount) * count"],
          ],
          explanation: [
            "Qavsdagi amal bitta buyum narxini o‘zgartiradi. Keyin ko‘paytirish o‘sha yangi narxni barcha buyumlarga qo‘llaydi.",
            "The parentheses calculate the adjusted price of one item. Multiplication then applies that price to every item.",
          ],
        },
        summary: [
          "Qavslar hisoblash guruhlarini ko‘rinadigan qiladi.",
          "Parentheses make the intended groups of a calculation visible.",
        ],
        minutes: 12,
      },
      {
        id: "cpp-stock",
        title: ["Qolgan zaxirani hisoblash", "Count the remaining stock"],
        objective: [
          "Boshlang‘ich zaxira, kelgan va berilgan miqdorlardan yakuniy sonni toping.",
          "Derive the final count from opening stock, arrivals, and handouts.",
        ],
        explanation: [
          "Kelgan buyumlar zaxirani oshiradi, tarqatilganlar uni kamaytiradi. Ustaxona 18 qo‘lqop bilan boshlasa, yana 4 ta kelib, 9 ta berilsa, zaxirada 13 ta qoladi. Hisobni bosqichma-bosqich izlash noto‘g‘ri ishorani topishga yordam beradi.",
          "Arrivals increase stock and handouts decrease it. If a workshop starts with 18 gloves, receives four, and hands out nine, 13 remain. Tracing the count step by step helps detect incorrect signs.",
        ],
        example: {
          caption: ["Ustaxonaning kun oxiridagi zaxirasi", "Workshop stock at closing time"],
          source:
            '#include <iostream>\n\nint main() {\n  int opening = 18;\n  int received = 4;\n  int issued = 9;\n  int remaining = opening + received - issued;\n  std::cout << remaining << "\\n";\n}',
        },
        activity: [
          "Zaxira jadvaliga avval 18 ni yozing, kelgan 4 tani qo‘shing, berilgan 9 tani ayiring. Keyin 15 ta berilsa natija qanday o‘zgarishini tekshiring.",
          "Start a stock trace at 18, add the four deliveries, then subtract the nine handouts. Repeat the trace with 15 handouts.",
        ],
        question: {
          prompt: [
            "Zaxira 16 ta, kelgan 5 ta, berilgan 8 ta. Nechta qoladi?",
            "Stock opens at 16, with five arrivals and eight handouts. How many remain?",
          ],
          options: [
            ["19 ta", "19"],
            ["13 ta", "13"],
            ["3 ta", "3"],
          ],
          explanation: [
            "Kiruvchi harakat qiymatni oshiradi. Chiquvchi harakatni keyin ayiring va natijani taxminiy chegaralar bilan taqqoslang.",
            "An inflow adds to the count. Subtract the outflow, then compare the result with reasonable bounds.",
          ],
        },
        summary: [
          "Zaxira hisobida ishora harakat yo‘nalishiga mos bo‘lishi kerak.",
          "The sign of each change should match the direction of stock movement.",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "cpp-decisions",
    title: ["Shart va qaror", "Decisions"],
    lessons: [
      {
        id: "cpp-comparisons",
        title: ["Qiymatlarni taqqoslash", "Comparison operators"],
        objective: [
          "Ikki qiymat tengligini tekshiring va tayinlashdan ajrating.",
          "Check whether two values match and distinguish comparison from assignment.",
        ],
        explanation: [
          "Tenglik operatori == ikki qiymatni taqqoslaydi va bool natija qaytaradi. Bitta = chapdagi o‘zgaruvchiga yangi qiymat beradi. >= sharti qiymat chegaraga teng bo‘lganda ham bajariladi.",
          "The equality operator == compares two values and returns a bool. A single = changes the variable on the left. A >= check accepts a value exactly on the boundary.",
        ],
        example: {
          caption: ["Yig‘ilish uchun joy yetarlimi?", "Are there enough seats for the meeting?"],
          source:
            '#include <iostream>\n\nint main() {\n  int seats = 12, guests = 12;\n  std::cout << std::boolalpha << (seats >= guests) << "\\n";\n  std::cout << (seats == guests) << "\\n";\n}',
        },
        activity: [
          "guests qiymatini 11, 12 va 13 qiling. Har holatda ikkita mantiqiy chiqishni yozing.",
          "Try guests values of 11, 12, and 13. Record both Boolean outputs for each case.",
        ],
        question: {
          prompt: [
            "Xonada 12 ta joy bor, 12 kishi keladi. Qaysi shart xona yetarliligini ifodalaydi?",
            "A room has 12 seats and 12 people are coming. Which condition represents sufficient capacity?",
          ],
          options: [
            ["seats > guests", "seats > guests"],
            ["seats < guests", "seats < guests"],
            ["seats >= guests", "seats >= guests"],
          ],
          explanation: [
            "Joylar soni mehmonlar soniga teng bo‘lsa ham barchaga joy bor. Chegaradagi holatni sinab ko‘ring.",
            "An exact fit still gives every guest a seat. Test equality at the threshold.",
          ],
        },
        summary: [
          "Taqqoslash yozganda chegaradagi natijani belgilang.",
          "Decide what a comparison should return on the boundary.",
        ],
        minutes: 10,
      },
      {
        id: "cpp-boolean",
        title: ["Mantiqiy amallar", "Boolean logic"],
        objective: [
          "Ikki talab birga bajarilishi kerak bo‘lgan shartni yozing.",
          "Write a condition that requires two separate facts to be true.",
        ],
        explanation: [
          "&& bilan ikkala shart rost bo‘lishi kerak. || bilan kamida bittasi yetarli. ! qiymatni teskarisiga o‘zgartiradi. Masalan, uskunani ishlatish uchun navbatchi xodim va yopiq himoya qopqog‘i birgalikda kerak.",
          "With &&, both conditions must be true. With ||, at least one is enough. The ! operator negates a value. For example, a tool can be used only when there is an attendant and its protective cover is closed.",
        ],
        example: {
          caption: [
            "Uskunaning ishga tayyorligini tekshirish",
            "A readiness check for workshop equipment",
          ],
          source:
            '#include <iostream>\n\nint main() {\n  bool attendantPresent = true;\n  bool coverClosed = false;\n  bool canUse = attendantPresent && coverClosed;\n  std::cout << std::boolalpha << canUse << "\\n"; // false\n}',
        },
        activity: [
          "Xodim mavjudligi va qopqoq yopilishi uchun to‘rtta rost yoki yolg‘on juftlik tuzing. canUse rost bo‘lgan juftlikni belgilang.",
          "Make a table of all four true-or-false pairs for the attendant and cover. Mark the pair that makes canUse true.",
        ],
        question: {
          prompt: [
            "Xonani ochish uchun ruxsat va kalit birgalikda kerak. Qaysi ifoda mos?",
            "Opening a room requires permission and a key. Which expression fits?",
          ],
          options: [
            ["allowed && hasKey", "allowed && hasKey"],
            ["allowed || hasKey", "allowed || hasKey"],
            ["!allowed && hasKey", "!allowed && hasKey"],
          ],
          explanation: [
            "Ikkala talab bir vaqtda bajarilishi kerak. Bittasi yetishmasa natija yolg‘on bo‘ladi.",
            "Both facts must hold. If either is missing, the overall condition must be false.",
          ],
        },
        summary: [
          "Talabni oddiy gapda yozing, keyin operatorni tanlang.",
          "State the rule in plain language before choosing the operator.",
        ],
        minutes: 11,
      },
      {
        id: "cpp-if-else",
        title: ["If va else tarmoqlari", "If and else"],
        objective: [
          "Bitta shart bo‘yicha ikkita muqobil chiqishdan birini tanlang.",
          "Choose exactly one of two outputs using a condition.",
        ],
        explanation: [
          "if ichidagi shart rost bo‘lsa, birinchi blok ishlaydi. Shart yolg‘on bo‘lsa, else bloki ishlaydi. Bir tanlovning ikki muqobil javobini bitta tuzilma ichida saqlash ikkalasi ham chiqib qolishining oldini oladi.",
          "The if block runs when its condition is true. The else block runs when it is false. Keeping alternatives together prevents both outputs from appearing for one decision.",
        ],
        example: {
          caption: ["Xona band yoki bo‘sh", "Report whether a room is full"],
          source:
            '#include <iostream>\n\nint main() {\n  int freeSeats = 0;\n  if (freeSeats > 0) {\n    std::cout << "Seat available\\n";\n  } else {\n    std::cout << "Room is full\\n";\n  }\n}',
        },
        activity: [
          "freeSeats uchun 0, 1 va 3 qiymatlarini bittadan qo‘ying. Har safar bitta xabar chiqishini qog‘ozda kuzating.",
          "Trace freeSeats values of 0, 1, and 3. Check that exactly one message appears each time.",
        ],
        question: {
          prompt: [
            "freeSeats 0 bo‘lganda misol nima chiqaradi?",
            "When freeSeats is 0, what does the example print?",
          ],
          options: [
            ["Seat available", "Seat available"],
            ["Room is full", "Room is full"],
            ["Ikkala satrni ham", "Both lines"],
          ],
          explanation: [
            "Avval freeSeats > 0 qiymatini toping. Shunga qarab mos tarmoqni tanlang.",
            "Evaluate freeSeats > 0 first, then follow the branch for that result.",
          ],
        },
        summary: [
          "if va else bir shartning rost va yolg‘on holatlarini boshqaradi.",
          "An if/else handles the two possible outcomes of one condition.",
        ],
        minutes: 11,
      },
      {
        id: "cpp-boundary",
        title: ["Zaxira chegarasini tekshirish", "Decide when to restock"],
        objective: [
          "Chegaradan past, teng va yuqori holatlarni tekshirib shartni aniqlang.",
          "Verify a threshold rule at the value below, on, and above the boundary.",
        ],
        explanation: [
          "Ustaxonada to‘rtta yoki undan kam qo‘lqop qolsa, buyurtma kerak. To‘rtning o‘zi ham ogohlantirishga kiradi. Uch va besh oddiy hollardir. Aynan to‘rt qiymati < va <= orasidagi farqni ochib beradi.",
          "A workshop reorders when four or fewer gloves remain. Four itself must trigger the warning. Three and five are ordinary cases. Exactly four exposes the difference between < and <=.",
        ],
        example: {
          caption: ["Aynan chegara qiymatida ogohlantirish", "Warn at the exact threshold"],
          source:
            '#include <iostream>\n\nint main() {\n  int remaining = 4, threshold = 4;\n  if (remaining <= threshold) {\n    std::cout << "Restock\\n";\n  }\n}',
        },
        activity: [
          "remaining ni 3, 4 va 5 qilib uch sinov yozing. Operatorni < ga almashtirib, qaysi holat o‘zgarishini aniqlang.",
          "Write three tests with remaining equal to 3, 4, and 5. Replace <= with < and find which case changes.",
        ],
        question: {
          prompt: [
            "Qaysi holat < va <= orasidagi farqni aniqlaydi?",
            "Which case distinguishes < from <=?",
          ],
          options: [
            ["remaining = 3", "remaining = 3"],
            ["remaining = 5", "remaining = 5"],
            ["remaining = 4", "remaining = 4"],
          ],
          explanation: [
            "Ikkala operator kichik qiymatlarda bir xil natija beradi. Ulardan faqat bittasi tenglikni qamrab oladi.",
            "The operators agree on smaller values. Only one includes equality.",
          ],
        },
        summary: [
          "Chegara testiga teng qiymatni ham qo‘shing.",
          "Include equality as its own boundary test.",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "cpp-collection",
    title: ["Takrorlash va to‘plamlar", "Repetition and collections"],
    lessons: [
      {
        id: "cpp-for",
        title: ["For bilan takrorlash", "For loops"],
        objective: [
          "Takrorlar soni ma’lum bo‘lsa, hisoblagichning boshlanishi va tugashini belgilang.",
          "Set the start and stop of a counter when the repetition count is known.",
        ],
        explanation: [
          "for uch qismdan iborat: boshlash, davom etish sharti va har aylanishdan keyingi qadam. 1 dan boshlab row <= 3 sharti 1, 2 va 3 qiymatlarini qamrab oladi.",
          "A for loop has initialization, a continuation condition, and an update after each iteration. Starting at 1 and continuing while row <= 3 covers 1, 2, and 3.",
        ],
        example: {
          caption: ["Uch qatorning raqamini chiqarish", "Number three rows"],
          source:
            '#include <iostream>\n\nint main() {\n  for (int row = 1; row <= 3; ++row) {\n    std::cout << "Row " << row << "\\n";\n  }\n}',
        },
        activity: [
          "Uch o‘rniga besh qatorni raqamlang. Boshlanish qiymatini 0 qilsangiz, ayni shart ostida nechta satr chiqishini izohlang.",
          "Number five rows instead of three. Explain how many lines would print if you used the same condition and started at 0.",
        ],
        question: {
          prompt: [
            "for (int i = 0; i < 3; ++i) qaysi qiymatlarda blokni bajaradi?",
            "Which values make the body of for (int i = 0; i < 3; ++i) run?",
          ],
          options: [
            ["0, 1, 2", "0, 1, 2"],
            ["1, 2, 3", "1, 2, 3"],
            ["0, 1, 2, 3", "0, 1, 2, 3"],
          ],
          explanation: [
            "Dastlab i nolga teng. Shart tanadan oldin tekshiriladi. 3 qiymatida i < 3 yolg‘on bo‘ladi.",
            "The counter starts at zero. The condition is tested before the body, and i < 3 fails at 3.",
          ],
        },
        summary: [
          "Birinchi va oxirgi bajariladigan qiymat orqali takrorlar sonini tekshiring.",
          "Check the iteration count through the first and last executed values.",
        ],
        minutes: 12,
      },
      {
        id: "cpp-while",
        title: ["While va to‘xtash sharti", "While loops"],
        objective: [
          "Holatga bog‘liq takrorlashda shartni yolg‘onga olib boradigan qadamni ajrating.",
          "Identify the change that makes a state-based loop stop.",
        ],
        explanation: [
          "while har aylanish oldidan shartni tekshiradi. Ichkarida shartga ta’sir qiladigan qiymat o‘zgarmasa, sikl tugamasligi mumkin. Qutilar sonini kamaytirib borish qolgan ishni ifodalaydi.",
          "A while loop tests its condition before every iteration. If the relevant state never changes, the loop may never end. Decreasing the box count represents the work remaining.",
        ],
        example: {
          caption: ["Yuborilmagan qutilarni sanash", "Track boxes still waiting to ship"],
          source:
            '#include <iostream>\n\nint main() {\n  int boxes = 3;\n  while (boxes > 0) {\n    std::cout << boxes << " boxes to ship\\n";\n    --boxes;\n  }\n}',
        },
        activity: [
          "boxes 2 dan boshlansa, chiqish satrlarini yozing. Boshlang‘ich qiymat 0 bo‘lsa, nega bo‘sh chiqish to‘g‘ri ekanini izohlang.",
          "Write the output for a starting value of two boxes. Explain why producing no lines is correct when the initial value is zero.",
        ],
        question: {
          prompt: ["Dastur nima uchun tugaydi?", "Why does the program stop?"],
          options: [
            [
              "std::cout qutilar sonini avtomatik o‘zgartiradi",
              "std::cout automatically changes the count",
            ],
            ["--boxes sonni 0 ga yetkazadi", "--boxes drives the count down to 0"],
            ["while har doim uch martada tugaydi", "while always stops after three passes"],
          ],
          explanation: [
            "Satr chiqarish holatni o‘zgartirmaydi. Hisoblagichni yangilash keyingi tekshiruvda shartni yolg‘onga aylantiradi.",
            "Printing a line does not change the state. The counter update eventually makes the next condition false.",
          ],
        },
        summary: [
          "while tanasidagi yangilanish to‘xtash tomon siljishi kerak.",
          "The state update in a while loop should move toward termination.",
        ],
        minutes: 12,
      },
      {
        id: "cpp-arrays",
        title: ["Massiv indekslari", "Array indexing"],
        objective: [
          "Ketma-ket qiymatlarni saqlang va ruxsat etilgan indekslar bo‘yicha yuring.",
          "Store related values and iterate over valid indexes.",
        ],
        explanation: [
          "Massiv bir turga mansub, soni belgilangan qiymatlardan iborat. Birinchi indeks 0, uch elementli massivning oxirgi indeksi 2. 3 indeksiga murojaat qilish chegaradan chiqadi va C++ da aniqlanmagan xatti-harakatga olib keladi.",
          "An array stores a fixed number of elements of one type. Index 0 is first, and index 2 is last in a three-element array. Accessing index 3 is out of bounds and causes undefined behavior in C++.",
        ],
        example: {
          caption: ["O‘simliklarning uch kunlik o‘lchovlari", "Three days of plant measurements"],
          source:
            '#include <iostream>\n\nint main() {\n  int heights[3] = {4, 6, 9};\n  for (int index = 0; index < 3; ++index) {\n    std::cout << heights[index] << "\\n";\n  }\n}',
        },
        activity: [
          "Har bir o‘lchovni indeksiga qarab yozing. To‘rtinchi o‘lchovni qo‘shsangiz, massiv e’loni va sikl shartini qanday yangilaysiz?",
          "Label each measurement by index. If you add a fourth measurement, how must the declaration and loop condition change?",
        ],
        question: {
          prompt: [
            "heights massivining oxirgi elementi qaysi ifoda bilan olinadi?",
            "Which expression reads the last element of heights?",
          ],
          options: [
            ["heights[1]", "heights[1]"],
            ["heights[3]", "heights[3]"],
            ["heights[2]", "heights[2]"],
          ],
          explanation: [
            "Indekslar soni elementlar soniga teng, lekin birinchi element nol indeksida turadi.",
            "There are as many indexes as elements, but the first element is at index zero.",
          ],
        },
        summary: [
          "Massivdagi elementga murojaat qilishdan oldin indeks chegarasini tekshiring.",
          "Check the index bounds before accessing an array element.",
        ],
        minutes: 13,
      },
      {
        id: "cpp-strings",
        title: ["Satr va belgilar bo‘yicha yurish", "Strings and basic iteration"],
        objective: [
          "Satr belgilarini ko‘rib chiqing va tanlangan belgilar sonini hisoblang.",
          "Iterate over a string and count characters with a chosen property.",
        ],
        explanation: [
          "std::string matnni saqlaydi. Diapazonli for har belgini ketma-ket oladi. Misolda ASCII katta X ni qidiramiz. Unicode belgilarini bayt bo‘yicha sanash boshqa usulni talab qiladi.",
          "std::string stores text. A range-based for loop visits each char in turn. The example searches for uppercase ASCII X. Counting Unicode characters takes a different approach.",
        ],
        example: {
          caption: ["Nazorat ro‘yxatidagi X belgilari", "Count X marks on a checklist"],
          source:
            '#include <iostream>\n#include <string>\n\nint main() {\n  std::string marks = "XOXXO";\n  int count = 0;\n  for (char mark : marks) {\n    if (mark == \'X\') ++count;\n  }\n  std::cout << count << "\\n";\n}',
        },
        activity: [
          "Satrni OXXOX ga almashtiring va har qadamdan keyin hisoblagich qiymatini yozing. xX uchun nima o‘zgarishini ayting.",
          "Use OXXOX and write the running count. Explain the output for xX.",
        ],
        question: {
          prompt: [
            '"XOXXO" satri uchun dastur nechta X topadi?',
            'How many X characters does the program count in "XOXXO"?',
          ],
          options: [
            ["3", "3"],
            ["2", "2"],
            ["5", "5"],
          ],
          explanation: [
            "Har bir belgini alohida tekshiring. Faqat aynan katta X uchraganda hisoblagich ortadi.",
            "Check each character separately. Increment the count only for an exact uppercase X.",
          ],
        },
        summary: [
          "Satr bo‘yicha yurish va shart yordamida kerakli belgilarni sanash mumkin.",
          "Iteration and a condition work together to count selected characters.",
        ],
        minutes: 13,
      },
    ],
  },
  {
    id: "cpp-building",
    title: ["Funksiyalar va amaliy loyiha", "Functions and practical application"],
    lessons: [
      {
        id: "cpp-functions",
        title: ["Funksiya e’lon qilish va chaqirish", "Defining and calling a function"],
        objective: [
          "Ko‘rsatmalarga nom bering va kerakli joylarda ularni qayta ishlating.",
          "Name a set of instructions and reuse it where needed.",
        ],
        explanation: [
          "Funksiya ta’rifi tanani belgilaydi. Uning tanasi funksiya chaqirilganda bajariladi. void qiymat qaytarmaydigan funksiyani bildiradi. Bu yerda showDivider bitta izchil ajratuvchi satrni chiqaradi.",
          "A function definition supplies its body. The body runs when the function is called. The return type void means it returns no value. Here showDivider prints a consistent separator line.",
        ],
        example: {
          caption: ["Hisobotga ikki joyda ajratuvchi qo‘shish", "Add a divider in two places"],
          source:
            '#include <iostream>\n\nvoid showDivider() {\n  std::cout << "---\\n";\n}\n\nint main() {\n  showDivider();\n  std::cout << "Daily report\\n";\n  showDivider();\n}',
        },
        activity: [
          "Ajratuvchi belgini === ga almashtiring. Qancha ta’rif satri o‘zgaradi va nechta chiqish satriga ta’sir qiladi?",
          "Change the divider to ===. Count how many definitions change and how many output lines are affected.",
        ],
        question: {
          prompt: [
            "showDivider ni ta’riflash ekranga o‘zi satr chiqaradimi?",
            "Does defining showDivider print a line by itself?",
          ],
          options: [
            ["Ha, ta’rif uchraganda chiqaradi", "Yes, when its definition is encountered"],
            ["Yo‘q, satr chaqirilganda chiqadi", "No, the line appears when it is called"],
            ["Faqat main funksiyasi bo‘lmasa", "Only if main is missing"],
          ],
          explanation: [
            "Ta’rif ko‘rsatmalarni nomlaydi. Chaqiriq shu ko‘rsatmalarni kerakli paytda bajaradi.",
            "A definition gives instructions a name. A call executes the instructions at the desired point.",
          ],
        },
        summary: [
          "Bir xil kichik ishni bir marta ta’riflab, ko‘p marta chaqirish mumkin.",
          "Define one small operation once and call it in several places.",
        ],
        minutes: 11,
      },
      {
        id: "cpp-returns",
        title: ["Parametr va qaytariladigan qiymat", "Parameters and return values"],
        objective: [
          "Funksiyaga qiymat yuboring va qaytgan natijani boshqa hisobda ishlating.",
          "Give values to a function and reuse the returned result in another calculation.",
        ],
        explanation: [
          "Parametrlar funksiya ichidagi kirish qiymatlariga nom beradi. return ifoda natijasini chaqiruvchiga qaytaradi. Funksiya qiymatni qaytarishi va ekranga hech narsa chiqarmasligi mumkin.",
          "Parameters name the inputs inside a function. A return statement sends the value of an expression back to the caller. A function can return a value without printing anything.",
        ],
        example: {
          caption: ["Tadbir uchun jami stullar", "Calculate the number of chairs for an event"],
          source:
            '#include <iostream>\n\nint seats(int rows, int perRow) {\n  return rows * perRow;\n}\n\nint main() {\n  int setup = seats(4, 6) + 2;\n  std::cout << setup << "\\n";\n}',
        },
        activity: [
          "Ikkita tartibni hisoblang: uchta qatorda oltitadan, to‘rtta qatorda to‘qqiztadan. Qaytgan qiymatga ikkita zaxira stul qo‘shing.",
          "Calculate seating for three rows of six and four rows of nine. Add two spare chairs to each returned total.",
        ],
        question: {
          prompt: [
            "seats(4, 6) + 2 ifodasining qiymati qanday?",
            "What is the value of seats(4, 6) + 2?",
          ],
          options: [
            ["10", "10"],
            ["24", "24"],
            ["26", "26"],
          ],
          explanation: [
            "Avval funksiya parametrlar bilan hisobni bajaradi. Qaytgan songa chaqiruvchi yozgan qo‘shimcha amal qo‘llanadi.",
            "The function evaluates its expression with the supplied inputs. The caller’s additional operation then uses that returned number.",
          ],
        },
        summary: [
          "Hisoblashni qiymat qaytaradigan funksiyaga ajratsangiz, natijani turli joylarda ishlata olasiz.",
          "A function that returns a calculation lets multiple callers reuse the result.",
        ],
        minutes: 12,
      },
      {
        id: "cpp-decomposition",
        title: ["Katta masalani qismlarga bo‘lish", "Breaking down a problem"],
        objective: [
          "Hisoblash, qaror va ko‘rsatish mas’uliyatlarini ajrating.",
          "Separate calculation, decision, and display responsibilities.",
        ],
        explanation: [
          "Katta ishni nomi aniq kichik funksiyalarga ajratish har qismini alohida tekshirishga imkon beradi. Zaxira hisobi bilan buyurtma sharti har xil mas’uliyatlarni bajaradi. Chegara siyosati o‘zgarsa, arifmetikani qayta yozish shart emas.",
          "Small, named functions let you check each part of a larger job separately. Calculating remaining stock and deciding to reorder are separate responsibilities. A new threshold policy leaves the arithmetic intact.",
        ],
        example: {
          caption: [
            "Zaxira hisobi va qarorini ajratish",
            "Separate the stock calculation from its decision",
          ],
          source:
            '#include <iostream>\n\nint remainingStock(int available, int handedOut) {\n  return available - handedOut;\n}\n\nbool needsRestock(int remaining, int threshold) {\n  return remaining <= threshold;\n}\n\nint main() {\n  int left = remainingStock(9, 5);\n  std::cout << left << " left: ";\n  if (needsRestock(left, 4)) {\n    std::cout << "restock\\n";\n  } else {\n    std::cout << "enough\\n";\n  }\n}',
        },
        activity: [
          "remainingStock ni 9 va 5 bilan tekshiring. Keyin qolgan 4 qiymatini needsRestock ga avval 3, so‘ng 4 chegarasi bilan bering.",
          "Check remainingStock with 9 and 5. Then give the result of 4 to needsRestock, first with a threshold of 3 and then with 4.",
        ],
        question: {
          prompt: [
            "Chegara bilan taqqoslash qoidasi o‘zgarsa, uni qaysi funksiya boshqaradi?",
            "Which function should change if the threshold comparison policy changes?",
          ],
          options: [
            ["needsRestock", "needsRestock"],
            ["remainingStock", "remainingStock"],
            ["std::cout", "std::cout"],
          ],
          explanation: [
            "Farqni hisoblash va farq asosida qaror chiqarish alohida qadamlar. Chegara qoidasi qaror qismiga tegishli.",
            "Subtracting quantities and deciding what the result means are separate operations. The threshold belongs with the decision.",
          ],
        },
        summary: [
          "Kichik funksiyalarni natijasi va qoidasiga qarab nomlang.",
          "Name small functions for their result or decision.",
        ],
        minutes: 14,
      },
      {
        id: "cpp-project",
        title: ["Mini-loyiha: ustaxona hisoboti", "Mini-project: a workshop stock report"],
        objective: [
          "Takrorlash, ishora va chegara qarorini qisqa hisobotda birlashtiring.",
          "Combine iteration, signed stock changes, and a threshold decision in a short report.",
        ],
        explanation: [
          "Kun davomida kelgan buyumlar musbat, berilgan buyumlar manfiy son bilan yoziladi. Har bir o‘zgarishni zaxiraga qo‘shing. So‘ng yakuniy miqdorni ko‘rsating va zaxira belgilangan chegaraga yetsa yoki undan kamaysa ogohlantiring.",
          "Record deliveries as positive changes and handouts as negative changes. Add each change to the running stock. Print the ending count and warn if it reaches or falls below the threshold.",
        ],
        example: {
          caption: [
            "Kun oxirida olti dona qoladi va ogohlantirish chiqadi",
            "Six items remain, triggering the closing report warning",
          ],
          source:
            '#include <iostream>\n\nint stockAfter(int opening, const int changes[], int count) {\n  for (int i = 0; i < count; ++i) opening += changes[i];\n  return opening;\n}\n\nint main() {\n  const int changes[] = {2, -4};\n  int ending = stockAfter(8, changes, 2);\n  std::cout << ending << " left - ";\n  if (ending <= 6) {\n    std::cout << "restock\\n";\n  } else {\n    std::cout << "enough\\n";\n  }\n}',
        },
        activity: [
          "Tekshiruv ro‘yxati tuzing: boshlang‘ich son saqlanadi, o‘zgarishlar bir martadan qo‘llanadi, yakuniy son aniq chiqadi va ogohlantirish tenglikda ham ishlaydi. 8 boshlang‘ich, +2 va −4 o‘zgarishlar bilan yozgan hisobotni qo‘lda tekshiring.",
          "Use a checklist: preserve the opening count, apply each change once, display the ending count, and check that equality triggers a warning. Hand-test your report with opening stock 8 and changes +2 and −4.",
        ],
        question: {
          prompt: [
            "Limit 6. Boshlang‘ich 8, o‘zgarishlar +2 va −4 bo‘lsa qaysi xabar to‘g‘ri?",
            "With a threshold of 6, opening stock 8, and changes +2 and −4, which report is correct?",
          ],
          options: [
            ["6 left - enough", "6 left - enough"],
            ["6 left - restock", "6 left - restock"],
            ["10 left - restock", "10 left - restock"],
          ],
          explanation: [
            "Avval ikkala o‘zgarishni hisoblang. Keyin sonni limit bilan taqqoslang va aynan teng bo‘lgan holatni hisobga oling.",
            "Apply both changes first. Compare the result with the threshold and account for equality.",
          ],
        },
        summary: [
          "Hisobot uchun oddiy, chegara va tugagan zaxira holatlarini alohida tekshiring.",
          "Test ordinary, exact-threshold, and zero-stock cases separately.",
        ],
        minutes: 22,
      },
    ],
  },
];
