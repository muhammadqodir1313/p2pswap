import type { ExpansionModule } from "./types.ts";

// Fictional setting: the Bog‘ library's catalogue and building. Code examples are short Python 3
// snippets; the expected output is written in comments and is not executed or graded here.
export const dsaModules: ExpansionModule[] = [
  {
    id: "dsa-basics",
    title: ["Algoritm asoslari", "Algorithm basics"],
    lessons: [
      {
        id: "dsa-what-is",
        title: ["Algoritm nima?", "What is an algorithm?"],
        objective: [
          "Algoritmni kirish, aniq qadamlar va natija orqali tasvirlang.",
          "Describe an algorithm in terms of its input, clear steps and output.",
        ],
        explanation: [
          "Algoritm — masalani hal qiladigan aniq va cheklangan qadamlar ketma-ketligi. U kirish ma’lumotini oladi, har bir qadamni bir xil ma’noda bajaradi va natija beradi. To‘g‘ri algoritm har qanday mos kirish uchun to‘g‘ri javob beradi va oxir-oqibat to‘xtaydi. Masalan, xayoliy Bog‘ kutubxonasi jarima ro‘yxatidan eng katta summani topmoqchi: ro‘yxatni bir marta ko‘rib chiqib, hozirgacha eng kattasini eslab borish kifoya.",
          "An algorithm is a precise, finite sequence of steps that solves a problem. It takes input, carries out each step in one unambiguous way and produces output. A correct algorithm gives the right answer for every valid input and eventually stops. For example, the fictional Bog‘ library wants the largest fine in a list: scanning the list once while remembering the largest value so far is enough.",
        ],
        example: {
          caption: ["Ro‘yxatdagi eng katta qiymat", "The largest value in a list"],
          source:
            "jarimalar = [12, 7, 25, 9]\neng_katta = jarimalar[0]\nfor summa in jarimalar:\n    if summa > eng_katta:\n        eng_katta = summa\nprint(eng_katta)  # 25",
        },
        activity: [
          "Choy damlash algoritmini 5–7 qadamda yozing. Kirish va natijani alohida belgilang. Har bir qadam faqat bitta ma’noda tushunilishini tekshiring.",
          "Write an algorithm for making tea in 5 to 7 steps. Mark the input and the output separately. Check that each step can be read in only one way.",
        ],
        question: {
          prompt: [
            "Quyidagilardan qaysi biri algoritmning majburiy xususiyati?",
            "Which of these is a required property of an algorithm?",
          ],
          options: [
            ["U Python da yozilgan bo‘lishi kerak.", "It must be written in Python."],
            [
              "U aniq qadamlardan iborat va cheklangan vaqtda to‘xtaydi.",
              "It is made of precise steps and stops in finite time.",
            ],
            ["U har doim bitta qatorda yoziladi.", "It is always written on one line."],
          ],
          explanation: [
            "Algoritm har qanday tilda yoki oddiy so‘zlarda yozilishi mumkin. Muhimi — qadamlar aniq bo‘lishi va jarayon to‘xtashi.",
            "An algorithm can be written in any language or in plain words. What matters is that the steps are precise and the process ends.",
          ],
        },
        summary: [
          "Algoritm kirishni aniq va cheklangan qadamlar orqali natijaga aylantiradi.",
          "An algorithm turns input into output through precise, finite steps.",
        ],
        minutes: 10,
      },
      {
        id: "dsa-big-o",
        title: ["Murakkablik va Big O", "Complexity and Big O"],
        objective: [
          "Kirish o‘sganda algoritm ishi qanday o‘sishini Big O yozuvi bilan baholang.",
          "Use Big O notation to estimate how an algorithm's work grows as its input grows.",
        ],
        explanation: [
          "Big O kirish hajmi n kattalashganda qadamlar soni qanday o‘sishini ko‘rsatadi; aniq soniyalarni emas, o‘sish shaklini. O(1) — n ga bog‘liq emas, masalan ro‘yxatning birinchi elementini olish. O(n) — har bir elementni bir marta ko‘rish. O(n²) — har bir elementni har biri bilan solishtirish. O(log n) — har qadamda qidiruv sohasini ikkiga bo‘lish. n = 1 000 bo‘lganda O(n²) taxminan million qadam, O(log n) esa taxminan 10 qadam.",
          "Big O shows how the number of steps grows as the input size n grows; it describes the shape of growth, not exact seconds. O(1) does not depend on n, such as reading the first item of a list. O(n) looks at each item once. O(n²) compares every item with every other. O(log n) halves the search area at each step. At n = 1,000, O(n²) is about a million steps while O(log n) is about 10.",
        ],
        example: {
          caption: ["Kitoblar soni n bo‘lganda", "When the library holds n books"],
          rows: [
            [
              ["O(1)", "O(1)"],
              [
                "Javondagi birinchi kitobni olish — n qancha bo‘lmasin bir qadam.",
                "Taking the first book off the shelf — one step whatever n is.",
              ],
            ],
            [
              ["O(log n)", "O(log n)"],
              [
                "Saralangan katalogda ikkiga bo‘lib qidirish.",
                "Searching a sorted catalogue by halving it.",
              ],
            ],
            [
              ["O(n)", "O(n)"],
              ["Har bir kitobni bir marta sanash.", "Counting every book once."],
            ],
            [
              ["O(n²)", "O(n²)"],
              [
                "Har bir kitobni boshqa har biri bilan solishtirib, takrorini qidirish.",
                "Comparing every book with every other to find duplicates.",
              ],
            ],
          ],
        },
        activity: [
          "Uchta kundalik vazifa yozing va har biriga mos Big O ni tanlang. Masalan, sinfdagi eng baland o‘quvchini topish yoki lug‘atdan so‘z qidirish.",
          "Write three everyday tasks and pick the matching Big O for each. For example, finding the tallest student in a class or looking up a word in a dictionary.",
        ],
        question: {
          prompt: [
            "Ro‘yxatdagi har bir elementni bir marta ko‘rib chiqadigan algoritm murakkabligi qanday?",
            "What is the complexity of an algorithm that looks at each item in a list once?",
          ],
          options: [
            ["O(1).", "O(1)."],
            ["O(n²).", "O(n²)."],
            ["O(n).", "O(n)."],
          ],
          explanation: [
            "Elementlar soni ikki baravar oshsa, ish ham ikki baravar oshadi — bu O(n). O(n²) juftlarni solishtirganda paydo bo‘ladi.",
            "If the number of items doubles, the work doubles too — that is O(n). O(n²) appears when you compare pairs.",
          ],
        },
        summary: [
          "Big O kirish o‘sganda ish qanday o‘sishini tasvirlaydi: O(1), O(log n), O(n), O(n²).",
          "Big O describes how work grows with input: O(1), O(log n), O(n), O(n²).",
        ],
        minutes: 11,
      },
      {
        id: "dsa-arrays",
        title: ["Massivlar va ro‘yxatlar", "Arrays and lists"],
        objective: [
          "Ro‘yxatda indeks bo‘yicha o‘qish va boshiga qo‘shish narxini solishtiring.",
          "Compare the cost of reading by index with inserting at the front of a list.",
        ],
        explanation: [
          "Massiv elementlarni xotirada ketma-ket saqlaydi, shuning uchun istalgan elementni indeksi bo‘yicha bir qadamda, O(1) da olish mumkin. Python dagi list ham shunday ishlaydi. Oxiriga qo‘shish odatda tez, lekin boshiga yoki o‘rtasiga qo‘shish uchun undan keyingi barcha elementlar bir joyga suriladi — bu O(n). Shuning uchun ko‘p o‘qiladigan, kam o‘rtasiga qo‘shiladigan ma’lumot uchun ro‘yxat qulay.",
          "An array stores items side by side in memory, so any item can be read by its index in one step, O(1). A Python list works the same way. Appending to the end is usually fast, but inserting at the front or in the middle shifts every later item by one place — that is O(n). A list therefore suits data that is read often and rarely inserted into the middle.",
        ],
        example: {
          caption: ["Python ro‘yxati bilan amallar", "Operations on a Python list"],
          source:
            "royxat = [10, 20, 30]\nprint(royxat[1])     # 20 — indeks bo‘yicha, O(1)\nroyxat.append(40)    # oxiriga — odatda O(1)\nroyxat.insert(0, 5)  # boshiga — O(n)\nprint(royxat)        # [5, 10, 20, 30, 40]",
        },
        activity: [
          "Navbatdagi o‘quvchilar ro‘yxatini tasavvur qiling. Yangi o‘quvchi har doim boshiga qo‘shilsa, 1 000 kishilik ro‘yxatda nechta element suriladi? Javobingizni bir jumlada tushuntiring.",
          "Picture a list of students in a queue. If each new student is always added to the front, how many items shift in a list of 1,000? Explain your answer in one sentence.",
        ],
        question: {
          prompt: [
            "Python ro‘yxatida qaysi amal odatda O(1) da bajariladi?",
            "Which operation on a Python list is usually O(1)?",
          ],
          options: [
            ["Indeks bo‘yicha elementni o‘qish.", "Reading an item by its index."],
            ["Ro‘yxat boshiga element qo‘shish.", "Inserting an item at the front."],
            [
              "Saralanmagan ro‘yxatdan qiymatni qidirish.",
              "Searching an unsorted list for a value.",
            ],
          ],
          explanation: [
            "Indeks elementning joyini darhol ko‘rsatadi. Boshiga qo‘shish va saralanmagan qidiruv O(n).",
            "An index points straight to the item's position. Inserting at the front and searching an unsorted list are O(n).",
          ],
        },
        summary: [
          "Ro‘yxatda indeks bo‘yicha o‘qish O(1), boshiga yoki o‘rtasiga qo‘shish O(n).",
          "In a list, reading by index is O(1) while inserting at the front or middle is O(n).",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "dsa-linear",
    title: ["Chiziqli tuzilmalar", "Linear structures"],
    lessons: [
      {
        id: "dsa-stack",
        title: ["Stek (LIFO)", "Stacks (LIFO)"],
        objective: [
          "Stekning «oxirgi kirgan — birinchi chiqadi» qoidasini qavslarni tekshirishda qo‘llang.",
          "Apply a stack's last-in, first-out rule to checking brackets.",
        ],
        explanation: [
          "Stek — elementlar faqat bitta uchidan qo‘shiladigan va olinadigan tuzilma: oxirgi qo‘shilgan birinchi olinadi (LIFO). Ustma-ust qo‘yilgan kitoblarni tasavvur qiling. Python da list.append() qo‘shadi, list.pop() oxirgisini oladi, ikkalasi ham odatda O(1). Stek qavslar to‘g‘ri yopilganini tekshirish, «bekor qilish» tugmasi va funksiya chaqiruvlarini kuzatish uchun ishlatiladi.",
          "A stack is a structure where items are added and removed at one end only: the last one added is the first one taken (LIFO). Think of books piled on top of each other. In Python, list.append() pushes and list.pop() takes the last item, both usually O(1). Stacks are used to check that brackets close correctly, for undo buttons and for tracking function calls.",
        ],
        example: {
          caption: ["Qavslar muvozanatini tekshirish", "Checking that brackets balance"],
          source:
            'def muvozanatli(matn):\n    stek = []\n    for belgi in matn:\n        if belgi == "(":\n            stek.append(belgi)\n        elif belgi == ")":\n            if not stek:\n                return False\n            stek.pop()\n    return not stek\n\nprint(muvozanatli("(a(b)c)"))  # True\nprint(muvozanatli("(a))"))     # False',
        },
        activity: [
          "«(()())» va «())(» satrlari uchun stek holatini har bir belgidan keyin qog‘ozga yozing. Qaysi qadamda ikkinchi satr xato ekani ma’lum bo‘ladi?",
          "On paper, write the stack's state after each character of “(()())” and “())(”. At which step does the second string turn out to be invalid?",
        ],
        question: {
          prompt: [
            "Stekka A, B, C ketma-ket qo‘shildi. pop() birinchi bo‘lib qaysi elementni qaytaradi?",
            "A, B and C are pushed onto a stack in that order. Which item does the first pop() return?",
          ],
          options: [
            ["A.", "A."],
            ["C.", "C."],
            ["B.", "B."],
          ],
          explanation: [
            "Stek LIFO: oxirgi qo‘shilgan C birinchi chiqadi. A eng oxirida chiqadi.",
            "A stack is LIFO: C, added last, comes out first. A comes out last.",
          ],
        },
        summary: [
          "Stek LIFO tartibida ishlaydi; qo‘shish va olish bitta uchdan, odatda O(1).",
          "A stack is LIFO; push and pop happen at one end, usually in O(1).",
        ],
        minutes: 10,
      },
      {
        id: "dsa-queue",
        title: ["Navbat (FIFO)", "Queues (FIFO)"],
        objective: [
          "Navbatning «birinchi kirgan — birinchi chiqadi» qoidasini deque bilan qo‘llang.",
          "Apply a queue's first-in, first-out rule with deque.",
        ],
        explanation: [
          "Navbatda elementlar bir uchidan qo‘shiladi va boshqa uchidan olinadi: birinchi kelgan birinchi xizmat oladi (FIFO). Kutubxonadagi kitob berish navbati aynan shunday. Python ro‘yxatida list.pop(0) barcha elementlarni suradi, ya’ni O(n). Shuning uchun collections.deque ishlatiladi: append() oxiriga qo‘shadi, popleft() boshidan oladi, ikkalasi ham O(1).",
          "In a queue, items join at one end and leave from the other: the first to arrive is served first (FIFO). The library's book-loan queue works exactly this way. On a Python list, list.pop(0) shifts every item, which is O(n). So collections.deque is used instead: append() adds to the end and popleft() takes from the front, both O(1).",
        ],
        example: {
          caption: ["Kitob berish navbati", "The book-loan queue"],
          source:
            'from collections import deque\n\nnavbat = deque(["Ali", "Zarina"])\nnavbat.append("Bobur")\nprint(navbat.popleft())  # Ali\nprint(list(navbat))      # [\'Zarina\', \'Bobur\']',
        },
        activity: [
          "Printerga yuborilgan hujjatlar, qo‘ng‘iroq markazi va brauzerdagi «orqaga» tugmasini olib ko‘ring. Har biri stek yoki navbat ekanini aniqlang va sababini yozing.",
          "Consider documents sent to a printer, a call centre and a browser's back button. Decide whether each is a stack or a queue, and write why.",
        ],
        question: {
          prompt: [
            "Python da navbat boshidan elementni O(1) da olish uchun nima ishlatiladi?",
            "What do you use in Python to take an item from the front of a queue in O(1)?",
          ],
          options: [
            [
              "collections.deque va uning popleft() usuli.",
              "collections.deque and its popleft() method.",
            ],
            ["list.pop(0).", "list.pop(0)."],
            ["list.sort().", "list.sort()."],
          ],
          explanation: [
            "deque ikkala uchida ham O(1) amallarni beradi. list.pop(0) qolgan elementlarni suradi va O(n) bo‘ladi.",
            "deque gives O(1) operations at both ends. list.pop(0) shifts the remaining items and costs O(n).",
          ],
        },
        summary: [
          "Navbat FIFO tartibida ishlaydi; Python da buning uchun deque dan foydalaning.",
          "A queue is FIFO; in Python, use deque for it.",
        ],
        minutes: 10,
      },
      {
        id: "dsa-linked-list",
        title: ["Bog‘langan ro‘yxat", "Linked lists"],
        objective: [
          "Bog‘langan ro‘yxat tugunlari qanday ulanishini va qaysi amallar arzon ekanini tushuntiring.",
          "Explain how linked-list nodes connect and which operations are cheap.",
        ],
        explanation: [
          "Bog‘langan ro‘yxatda har bir tugun o‘z qiymatini va keyingi tugunga havolani saqlaydi. Tugunlar xotirada ketma-ket turishi shart emas. Boshiga yangi tugun qo‘shish uchun faqat bitta havolani o‘zgartirish kifoya — O(1). Ammo k-elementga yetish uchun boshidan boshlab havolalar bo‘ylab yurish kerak — O(n). Massiv esa aksincha: indeks bo‘yicha o‘qish tez, boshiga qo‘shish sekin.",
          "In a linked list, each node stores its value and a reference to the next node. The nodes do not have to sit next to each other in memory. Adding a node at the front only changes one reference — O(1). But reaching the k-th item means following references from the start — O(n). An array is the opposite: reading by index is fast and inserting at the front is slow.",
        ],
        example: {
          caption: ["Tugunlar zanjiri", "A chain of nodes"],
          source:
            'class Tugun:\n    def __init__(self, qiymat, keyingi=None):\n        self.qiymat = qiymat\n        self.keyingi = keyingi\n\nbosh = Tugun("B", Tugun("C"))\nbosh = Tugun("A", bosh)  # boshiga qo‘shish — O(1)\njoriy = bosh\nwhile joriy:\n    print(joriy.qiymat)  # A, keyin B, keyin C\n    joriy = joriy.keyingi',
        },
        activity: [
          "Uch tugunli ro‘yxatni qog‘ozda strelkalar bilan chizing. So‘ng o‘rtadagi tugunni o‘chirish uchun qaysi strelkani o‘zgartirish kerakligini belgilang.",
          "Draw a three-node list on paper with arrows. Then mark which arrow must change to remove the middle node.",
        ],
        question: {
          prompt: [
            "Bog‘langan ro‘yxatning qaysi amali massivdan farqli ravishda O(1) da bajariladi?",
            "Which linked-list operation is O(1), unlike in an array?",
          ],
          options: [
            ["5-elementni indeks bo‘yicha o‘qish.", "Reading the 5th item by index."],
            ["Barcha elementlarni saralash.", "Sorting all the items."],
            ["Boshiga yangi tugun qo‘shish.", "Adding a new node at the front."],
          ],
          explanation: [
            "Boshiga qo‘shish faqat bitta havolani o‘zgartiradi. Indeks bo‘yicha o‘qish uchun esa tugunlar bo‘ylab yurish kerak, bu O(n).",
            "Adding at the front changes a single reference. Reading by index means walking the nodes, which is O(n).",
          ],
        },
        summary: [
          "Bog‘langan ro‘yxatda boshiga qo‘shish O(1), indeks bo‘yicha o‘qish O(n).",
          "In a linked list, adding at the front is O(1) and reading by index is O(n).",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "dsa-search-sort",
    title: ["Qidirish va saralash", "Searching and sorting"],
    lessons: [
      {
        id: "dsa-linear-search",
        title: ["Chiziqli qidiruv", "Linear search"],
        objective: [
          "Chiziqli qidiruvni yozing va uning eng yomon holatini baholang.",
          "Write a linear search and estimate its worst case.",
        ],
        explanation: [
          "Chiziqli qidiruv ro‘yxatni boshidan boshlab har bir elementni maqsad bilan solishtiradi. Topilsa, uning indeksini qaytaradi; oxirigacha topilmasa, -1 ni. U saralanmagan ro‘yxatda ham ishlaydi. Eng yomon holatda — element oxirida bo‘lsa yoki umuman bo‘lmasa — barcha n element tekshiriladi, shuning uchun murakkablik O(n).",
          "Linear search compares each item with the target, starting from the front of the list. If it finds the target it returns the index; if it reaches the end without a match it returns -1. It works on unsorted lists too. In the worst case — the item is last or missing — all n items are checked, so the complexity is O(n).",
        ],
        example: {
          caption: ["Kitob ID sini qidirish", "Looking for a book ID"],
          source:
            "def chiziqli_qidiruv(royxat, maqsad):\n    for i, qiymat in enumerate(royxat):\n        if qiymat == maqsad:\n            return i\n    return -1\n\nprint(chiziqli_qidiruv([42, 8, 15], 15))  # 2\nprint(chiziqli_qidiruv([42, 8, 15], 99))  # -1",
        },
        activity: [
          "[7, 3, 9, 3] ro‘yxatida 3 ni qidirganda funksiya qaysi indeksni qaytaradi? Barcha mos indekslarni qaytarish uchun funksiyani qanday o‘zgartirasiz? Qisqa reja yozing.",
          "Searching [7, 3, 9, 3] for 3, which index does the function return? How would you change it to return every matching index? Write a short plan.",
        ],
        question: {
          prompt: [
            "1 000 elementli saralanmagan ro‘yxatda chiziqli qidiruv eng yomon holatda nechta solishtirish qiladi?",
            "In the worst case, how many comparisons does linear search make on an unsorted list of 1,000 items?",
          ],
          options: [
            ["Taxminan 10 ta.", "About 10."],
            ["1 000 ta.", "1,000."],
            ["Har doim 1 ta.", "Always 1."],
          ],
          explanation: [
            "Element oxirida yoki umuman yo‘q bo‘lsa, har bir element tekshiriladi. Taxminan 10 ta solishtirish saralangan ro‘yxatda ikkilik qidiruvga xos.",
            "If the item is last or missing, every item is checked. About 10 comparisons is typical of binary search on a sorted list.",
          ],
        },
        summary: [
          "Chiziqli qidiruv har qanday ro‘yxatda ishlaydi va eng yomon holatda O(n).",
          "Linear search works on any list and is O(n) in the worst case.",
        ],
        minutes: 9,
      },
      {
        id: "dsa-binary-search",
        title: ["Ikkilik qidiruv", "Binary search"],
        objective: [
          "Saralangan ro‘yxatda ikkilik qidiruv qanday qilib har qadamda sohani ikkiga bo‘lishini tushuntiring.",
          "Explain how binary search halves the search range at each step of a sorted list.",
        ],
        explanation: [
          "Ikkilik qidiruv faqat saralangan ro‘yxatda ishlaydi. U o‘rtadagi elementni maqsad bilan solishtiradi: teng bo‘lsa — topildi; maqsad kichik bo‘lsa — chap yarmida, katta bo‘lsa — o‘ng yarmida qidirishni davom ettiradi. Har qadamda soha ikki baravar qisqaradi, shuning uchun murakkablik O(log n). 1 000 000 element uchun taxminan 20 qadam yetadi. Ro‘yxat saralanmagan bo‘lsa, natija noto‘g‘ri bo‘lishi mumkin.",
          "Binary search only works on a sorted list. It compares the middle item with the target: if they are equal it is found; if the target is smaller it continues in the left half, if larger in the right half. Each step halves the range, so the complexity is O(log n). About 20 steps are enough for 1,000,000 items. On an unsorted list the result can be wrong.",
        ],
        example: {
          caption: ["Saralangan ID lar ichida qidirish", "Searching sorted IDs"],
          source:
            "def ikkilik_qidiruv(royxat, maqsad):\n    chap, ong = 0, len(royxat) - 1\n    while chap <= ong:\n        orta = (chap + ong) // 2\n        if royxat[orta] == maqsad:\n            return orta\n        if royxat[orta] < maqsad:\n            chap = orta + 1\n        else:\n            ong = orta - 1\n    return -1\n\nidlar = [3, 8, 15, 21, 42, 57]\nprint(ikkilik_qidiruv(idlar, 21))  # 3",
        },
        activity: [
          "Misoldagi idlar ro‘yxatida 42 ni qidirganda chap, o‘ng va o‘rta qiymatlarini har qadamda jadvalga yozing. Nechta qadam kerak bo‘ldi?",
          "Search the example's idlar list for 42 and record chap, ong and orta at each step in a table. How many steps did it take?",
        ],
        question: {
          prompt: [
            "Ikkilik qidiruvdan foydalanish uchun ro‘yxat qanday bo‘lishi shart?",
            "What must be true of a list before you can use binary search on it?",
          ],
          options: [
            ["Unda takroriy qiymatlar bo‘lmasligi kerak.", "It must have no duplicate values."],
            [
              "U 100 dan kam elementdan iborat bo‘lishi kerak.",
              "It must have fewer than 100 items.",
            ],
            ["U saralangan bo‘lishi kerak.", "It must be sorted."],
          ],
          explanation: [
            "Ikkilik qidiruv chap va o‘ng yarmini tanlash uchun tartibga tayanadi. Takrorlar yoki o‘lcham bunga to‘sqinlik qilmaydi.",
            "Binary search relies on order to pick the left or right half. Duplicates or size do not stop it from working.",
          ],
        },
        summary: [
          "Ikkilik qidiruv saralangan ro‘yxatda O(log n) da ishlaydi.",
          "Binary search runs in O(log n) on a sorted list.",
        ],
        minutes: 11,
      },
      {
        id: "dsa-sorting",
        title: ["Saralash algoritmlari", "Sorting algorithms"],
        objective: [
          "Oddiy va samarali saralash algoritmlarining murakkabligini solishtiring.",
          "Compare the complexity of simple and efficient sorting algorithms.",
        ],
        explanation: [
          "Pufakchali saralash qo‘shni elementlarni solishtirib, kerak bo‘lsa almashtiradi va buni ro‘yxat bo‘ylab qayta-qayta bajaradi — O(n²). Birlashtirib saralash ro‘yxatni ikkiga bo‘ladi, har bir yarmini alohida saralaydi va keyin ikki saralangan qismni birlashtiradi — O(n log n). Katta ro‘yxatlarda bu farq juda katta. Python dagi sorted() va list.sort() Timsort algoritmidan foydalanadi va eng yomon holatda ham O(n log n).",
          "Bubble sort compares neighbouring items, swaps them when needed and repeats this pass over the list — O(n²). Merge sort splits the list in two, sorts each half separately and then merges the two sorted halves — O(n log n). On large lists the difference is huge. Python's sorted() and list.sort() use Timsort, which is O(n log n) even in the worst case.",
        ],
        example: {
          caption: ["n = 10 000 bo‘lganda taxminiy qadamlar", "Approximate steps when n = 10,000"],
          rows: [
            [
              ["Pufakchali saralash, O(n²)", "Bubble sort, O(n²)"],
              ["Taxminan 100 000 000 solishtirish.", "About 100,000,000 comparisons."],
            ],
            [
              ["Birlashtirib saralash, O(n log n)", "Merge sort, O(n log n)"],
              ["Taxminan 140 000 solishtirish.", "About 140,000 comparisons."],
            ],
            [
              ["Python sorted()", "Python sorted()"],
              [
                "Timsort, O(n log n); amalda shuni ishlating.",
                "Timsort, O(n log n); use this in practice.",
              ],
            ],
          ],
        },
        activity: [
          "[5, 1, 4, 2] ro‘yxatini pufakchali saralash bilan qo‘lda saralang. Har bir o‘tishdan keyin ro‘yxat holatini yozing. Nechta almashtirish bo‘ldi?",
          "Sort [5, 1, 4, 2] by hand with bubble sort. Write the list after each pass. How many swaps did you make?",
        ],
        question: {
          prompt: [
            "Birlashtirib saralashning murakkabligi qanday?",
            "What is the complexity of merge sort?",
          ],
          options: [
            ["O(n log n).", "O(n log n)."],
            ["O(n²).", "O(n²)."],
            ["O(1).", "O(1)."],
          ],
          explanation: [
            "Ro‘yxat log n marta ikkiga bo‘linadi va har bir darajada n ta element birlashtiriladi — O(n log n). O(n²) pufakchali saralashga xos.",
            "The list is halved log n times and n items are merged at each level — O(n log n). O(n²) belongs to bubble sort.",
          ],
        },
        summary: [
          "Pufakchali saralash O(n²), birlashtirib saralash va Python sorted() O(n log n).",
          "Bubble sort is O(n²); merge sort and Python's sorted() are O(n log n).",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "dsa-hash-trees",
    title: ["Xesh-jadvallar va daraxtlar", "Hash tables and trees"],
    lessons: [
      {
        id: "dsa-hash-table",
        title: ["Xesh-jadval va lug‘at", "Hash tables and dictionaries"],
        objective: [
          "Lug‘at kalit bo‘yicha qiymatni qanday tez topishini tushuntiring.",
          "Explain how a dictionary finds a value by key so quickly.",
        ],
        explanation: [
          "Xesh-jadval kalitni xesh funksiyasi orqali songa aylantiradi va shu son bo‘yicha qiymat saqlanadigan joyni tanlaydi. Shuning uchun kalit bo‘yicha qidirish, qo‘shish va o‘chirish o‘rtacha O(1). Python dagi dict va set xesh-jadval asosida ishlaydi. Ikki kalit bir joyga tushsa, bu to‘qnashuv deyiladi va jadval uni o‘zi hal qiladi. Kalit o‘zgarmas bo‘lishi kerak: satr yoki son mos, ro‘yxat esa kalit bo‘la olmaydi.",
          "A hash table turns a key into a number with a hash function and uses that number to choose where the value is stored. That is why looking up, adding and removing by key take O(1) on average. Python's dict and set are built on hash tables. When two keys land in the same place it is called a collision, and the table resolves it itself. Keys must be immutable: strings and numbers work, a list cannot be a key.",
        ],
        example: {
          caption: ["Katalog kodi bo‘yicha kitob nomi", "Book title by catalogue code"],
          source:
            'kitoblar = {"B-101": "Alpomish", "B-205": "O‘tkan kunlar"}\nprint(kitoblar["B-205"])    # O‘tkan kunlar\nprint("B-999" in kitoblar)  # False\nkitoblar["B-310"] = "Kecha va kunduz"\nprint(len(kitoblar))        # 3',
        },
        activity: [
          "Kutubxona a’zolarining telefon raqamini ism bo‘yicha topish kerak. Ro‘yxat va lug‘at variantini solishtiring: 10 000 a’zo bo‘lganda qaysi biri tezroq va nima uchun?",
          "You need to find a library member's phone number by name. Compare a list and a dictionary: with 10,000 members, which is faster and why?",
        ],
        question: {
          prompt: [
            "Python lug‘atida kalit bo‘yicha qiymatni topish o‘rtacha qanday murakkablikka ega?",
            "On average, what is the complexity of finding a value by key in a Python dictionary?",
          ],
          options: [
            ["O(n²).", "O(n²)."],
            ["O(1).", "O(1)."],
            ["O(n log n).", "O(n log n)."],
          ],
          explanation: [
            "Xesh funksiyasi qiymat joyini darhol ko‘rsatadi, shuning uchun o‘rtacha O(1). Elementlarni birma-bir ko‘rish kerak emas.",
            "The hash function points straight to the value's location, so it is O(1) on average. No need to check items one by one.",
          ],
        },
        summary: [
          "Xesh-jadval (dict, set) kalit bo‘yicha amallarni o‘rtacha O(1) da bajaradi.",
          "A hash table (dict, set) handles key operations in O(1) on average.",
        ],
        minutes: 10,
      },
      {
        id: "dsa-trees",
        title: ["Daraxtlar va ikkilik qidiruv daraxti", "Trees and binary search trees"],
        objective: [
          "Ikkilik qidiruv daraxtida qidiruv qanday ishlashini va qachon sekinlashishini tushuntiring.",
          "Explain how searching a binary search tree works and when it slows down.",
        ],
        explanation: [
          "Daraxt — tugunlar ota-bola munosabati bilan bog‘langan tuzilma; eng yuqoridagi tugun ildiz deyiladi. Ikkilik daraxtda har bir tugunning ko‘pi bilan ikkita bolasi bor. Ikkilik qidiruv daraxtida (BST) chap tomondagi barcha qiymatlar tugundan kichik, o‘ng tomondagilar katta. Qidiruv ildizdan boshlanadi va har qadamda bir tomonni tanlaydi. Daraxt muvozanatli bo‘lsa, bu O(log n); qiymatlar saralangan tartibda qo‘shilib, daraxt zanjirga aylansa — O(n).",
          "A tree is a structure where nodes are joined by parent–child links; the top node is called the root. In a binary tree each node has at most two children. In a binary search tree (BST), every value on the left is smaller than the node and every value on the right is larger. A search starts at the root and picks one side at each step. When the tree is balanced this is O(log n); if values were inserted in sorted order and the tree becomes a chain, it is O(n).",
        ],
        example: {
          caption: ["40 ildizli BST da 25 ni qidirish", "Searching for 25 in a BST rooted at 40"],
          rows: [
            [
              ["1-qadam: 40", "Step 1: 40"],
              ["25 < 40, chapga o‘tamiz.", "25 < 40, go left."],
            ],
            [
              ["2-qadam: 20", "Step 2: 20"],
              ["25 > 20, o‘ngga o‘tamiz.", "25 > 20, go right."],
            ],
            [
              ["3-qadam: 25", "Step 3: 25"],
              ["Topildi — uch qadamda.", "Found — in three steps."],
            ],
          ],
        },
        activity: [
          "50, 30, 70, 20, 40, 60, 80 qiymatlarini shu tartibda bo‘sh BST ga qo‘shib, daraxtni chizing. So‘ng 10, 20, 30, 40 ni qo‘shib, ikkinchi daraxt chizing. Ular nimasi bilan farq qiladi?",
          "Insert 50, 30, 70, 20, 40, 60, 80 into an empty BST in that order and draw the tree. Then insert 10, 20, 30, 40 into a new tree and draw it. How do they differ?",
        ],
        question: {
          prompt: [
            "Qiymatlar o‘sish tartibida qo‘shilgan BST da qidiruv nima uchun sekinlashadi?",
            "Why does searching slow down in a BST built from values inserted in increasing order?",
          ],
          options: [
            ["Ildizda qiymat saqlanmaydi.", "The root stores no value."],
            ["BST da qidirish har doim O(n²).", "Searching a BST is always O(n²)."],
            [
              "Daraxt bir tomonga cho‘zilib, zanjirga aylanadi va qidiruv O(n) bo‘ladi.",
              "The tree leans to one side, becomes a chain and search becomes O(n).",
            ],
          ],
          explanation: [
            "Har bir yangi qiymat o‘ngga qo‘shiladi va daraxt ro‘yxatga o‘xshab qoladi. Muvozanatli daraxtda esa qidiruv O(log n).",
            "Each new value goes to the right and the tree ends up like a list. In a balanced tree, search is O(log n).",
          ],
        },
        summary: [
          "BST da qidiruv muvozanatli daraxtda O(log n), zanjirga aylangan daraxtda O(n).",
          "BST search is O(log n) in a balanced tree and O(n) when the tree becomes a chain.",
        ],
        minutes: 12,
      },
      {
        id: "dsa-recursion",
        title: ["Rekursiya", "Recursion"],
        objective: [
          "Rekursiv funksiyaning asosiy holati va rekursiv qadamini aniqlang.",
          "Identify the base case and the recursive step of a recursive function.",
        ],
        explanation: [
          "Rekursiv funksiya masalani o‘zining kichikroq nusxasiga keltirib, o‘zini chaqiradi. Unda ikkita qism bo‘lishi shart: asosiy holat — javob to‘g‘ridan-to‘g‘ri ma’lum bo‘lgan eng kichik masala, va rekursiv qadam — masalani asosiy holatga yaqinlashtiradigan chaqiruv. Asosiy holat bo‘lmasa, funksiya to‘xtamaydi va Python RecursionError beradi. Daraxtlar va «bo‘l va hukmron bo‘l» algoritmlari tabiiy ravishda rekursiv yoziladi.",
          "A recursive function calls itself on a smaller version of the same problem. It needs two parts: a base case — the smallest problem whose answer is known directly — and a recursive step — a call that moves the problem closer to the base case. Without a base case the function never stops and Python raises a RecursionError. Trees and divide-and-conquer algorithms are naturally written recursively.",
        ],
        example: {
          caption: ["Faktorialni hisoblash", "Computing a factorial"],
          source:
            "def faktorial(n):\n    if n <= 1:  # asosiy holat\n        return 1\n    return n * faktorial(n - 1)  # rekursiv qadam\n\nprint(faktorial(5))  # 120",
        },
        activity: [
          "faktorial(4) chaqiruvi uchun barcha chaqiruvlarni pastga qarab, keyin qaytgan qiymatlarni yuqoriga qarab yozing. So‘ng 1 dan n gacha sonlar yig‘indisini hisoblaydigan rekursiv funksiyaning asosiy holatini taklif qiling.",
          "For faktorial(4), write every call going down and then the returned values coming back up. Then propose the base case for a recursive function that sums the numbers from 1 to n.",
        ],
        question: {
          prompt: [
            "Rekursiv funksiyada asosiy holat bo‘lmasa nima bo‘ladi?",
            "What happens if a recursive function has no base case?",
          ],
          options: [
            [
              "Funksiya o‘zini to‘xtovsiz chaqiradi va Python RecursionError beradi.",
              "It calls itself endlessly and Python raises a RecursionError.",
            ],
            ["Funksiya darhol 0 qaytaradi.", "It returns 0 straight away."],
            [
              "Python uni avtomatik siklga aylantiradi.",
              "Python turns it into a loop automatically.",
            ],
          ],
          explanation: [
            "Asosiy holat rekursiyani to‘xtatadi. Usiz chaqiruvlar chegaraga yetguncha davom etadi va xato beradi.",
            "The base case stops the recursion. Without it, the calls continue until the limit is reached and an error is raised.",
          ],
        },
        summary: [
          "Rekursiyada doim asosiy holat va unga yaqinlashtiradigan rekursiv qadam bo‘lsin.",
          "Recursion always needs a base case and a recursive step that moves towards it.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "dsa-graphs-project",
    title: ["Graflar va amaliy loyiha", "Graphs and project"],
    lessons: [
      {
        id: "dsa-graphs",
        title: ["Graflar va qo‘shnilik ro‘yxati", "Graphs and adjacency lists"],
        objective: [
          "Grafni uchlar va qirralar orqali tasvirlang va uni qo‘shnilik ro‘yxati sifatida saqlang.",
          "Describe a graph by its vertices and edges and store it as an adjacency list.",
        ],
        explanation: [
          "Graf — uchlar (tugunlar) va ularni bog‘lovchi qirralar to‘plami. Xaritadagi joylar va yo‘llar, ijtimoiy tarmoqdagi odamlar va do‘stlik — barchasi graf. Qirra yo‘nalishli (bir tomonga) yoki yo‘nalishsiz (ikki tomonga) bo‘lishi mumkin. Qo‘shnilik ro‘yxatida har bir uch uchun uning qo‘shnilari ro‘yxati saqlanadi; Python da buni lug‘at bilan qilish qulay. Bu usul qirralar kam bo‘lgan katta graflarda xotirani tejaydi.",
          "A graph is a set of vertices (nodes) and the edges that join them. Places and roads on a map, people and friendships on a social network — all are graphs. An edge can be directed (one way) or undirected (both ways). An adjacency list stores, for each vertex, the list of its neighbours; in Python a dictionary is a convenient way to do this. This saves memory in large graphs with few edges.",
        ],
        example: {
          caption: ["Kutubxona binosi xaritasi", "A map of the library building"],
          source:
            'graf = {\n    "Kirish": ["Zal", "Kafe"],\n    "Zal": ["Kirish", "Arxiv"],\n    "Kafe": ["Kirish"],\n    "Arxiv": ["Zal"],\n}\nprint(graf["Zal"])       # [\'Kirish\', \'Arxiv\']\nprint(len(graf["Kirish"]))  # 2',
        },
        activity: [
          "Uyingiz yoki maktabingizdagi 5 ta xonani uch deb oling. Eshiklar qirralar bo‘lsin. Grafni qo‘shnilik ro‘yxati shaklida yozing va qaysi xonaning qo‘shnisi eng ko‘pligini toping.",
          "Take 5 rooms in your home or school as vertices and the doors as edges. Write the graph as an adjacency list and find which room has the most neighbours.",
        ],
        question: {
          prompt: [
            "Misoldagi grafda «Kafe» dan «Arxiv» ga to‘g‘ridan-to‘g‘ri qirra bormi?",
            "In the example graph, is there a direct edge from “Kafe” to “Arxiv”?",
          ],
          options: [
            ["Ha, chunki ikkalasi ham grafda bor.", "Yes, because both are in the graph."],
            [
              "Yo‘q, «Kafe» ning yagona qo‘shnisi «Kirish».",
              "No, “Kafe” has only one neighbour, “Kirish”.",
            ],
            ["Graf qirralarni saqlamaydi.", "The graph stores no edges."],
          ],
          explanation: [
            'Qo‘shnilik ro‘yxatida graf["Kafe"] faqat ["Kirish"] ni o‘z ichiga oladi. Arxivga borish uchun bir nechta qirradan o‘tish kerak.',
            'In the adjacency list, graf["Kafe"] holds only ["Kirish"]. Reaching the archive takes several edges.',
          ],
        },
        summary: [
          "Graf uchlar va qirralardan iborat; qo‘shnilik ro‘yxati uni ixcham saqlaydi.",
          "A graph is made of vertices and edges; an adjacency list stores it compactly.",
        ],
        minutes: 10,
      },
      {
        id: "dsa-bfs",
        title: ["Kenglik bo‘yicha qidiruv (BFS)", "Breadth-first search (BFS)"],
        objective: [
          "BFS yordamida vaznsiz grafda eng kam qirrali yo‘l uzunligini toping.",
          "Use BFS to find the fewest-edge path length in an unweighted graph.",
        ],
        explanation: [
          "Kenglik bo‘yicha qidiruv (BFS) boshlang‘ich uchdan boshlab avval barcha qo‘shnilarni, keyin ularning qo‘shnilarini va hokazo qatlam-qatlam ko‘rib chiqadi. Buning uchun navbat (FIFO) ishlatiladi, ko‘rilgan uchlar esa to‘plamda saqlanadi, shunda hech bir uch ikki marta qo‘shilmaydi. Vaznsiz grafda BFS manzilga birinchi yetganda topilgan qadamlar soni eng kichik bo‘ladi. Murakkablik O(V + E): har bir uch va qirra bir marta ko‘riladi.",
          "Breadth-first search (BFS) explores layer by layer from a starting vertex: first all its neighbours, then their neighbours and so on. It uses a queue (FIFO), and keeps visited vertices in a set so no vertex is added twice. In an unweighted graph, the step count when BFS first reaches the target is the smallest possible. The complexity is O(V + E): each vertex and edge is examined once.",
        ],
        example: {
          caption: [
            "Kafedan arxivgacha nechta eshik?",
            "How many doors from the café to the archive?",
          ],
          source:
            'from collections import deque\n\ngraf = {\n    "Kirish": ["Zal", "Kafe"],\n    "Zal": ["Kirish", "Arxiv"],\n    "Kafe": ["Kirish"],\n    "Arxiv": ["Zal"],\n}\n\ndef qadamlar(graf, boshi, oxiri):\n    navbat = deque([(boshi, 0)])\n    korilgan = {boshi}\n    while navbat:\n        joy, masofa = navbat.popleft()\n        if joy == oxiri:\n            return masofa\n        for qoshni in graf[joy]:\n            if qoshni not in korilgan:\n                korilgan.add(qoshni)\n                navbat.append((qoshni, masofa + 1))\n    return -1\n\nprint(qadamlar(graf, "Kafe", "Arxiv"))  # 3',
        },
        activity: [
          "Misoldagi grafda «Kirish» dan boshlab BFS navbatining holatini har qadamdan keyin yozing. Uchlar qaysi tartibda ko‘riladi?",
          "In the example graph, start BFS at “Kirish” and write the queue after every step. In what order are the vertices visited?",
        ],
        question: {
          prompt: [
            "BFS keyingi ko‘riladigan uchlarni saqlash uchun qaysi tuzilmadan foydalanadi?",
            "Which structure does BFS use to hold the vertices it will visit next?",
          ],
          options: [
            ["Stek (LIFO).", "A stack (LIFO)."],
            ["Saralangan ro‘yxat.", "A sorted list."],
            ["Navbat (FIFO).", "A queue (FIFO)."],
          ],
          explanation: [
            "Navbat yaqin uchlarni uzoqlaridan oldin ko‘rishni ta’minlaydi, shuning uchun BFS qatlam-qatlam yuradi. Stek esa chuqurlik bo‘yicha qidiruvga (DFS) xos.",
            "A queue makes near vertices come before far ones, so BFS moves layer by layer. A stack belongs to depth-first search (DFS).",
          ],
        },
        summary: [
          "BFS navbat bilan qatlam-qatlam yuradi va vaznsiz grafda eng qisqa yo‘lni topadi.",
          "BFS walks layer by layer with a queue and finds the shortest path in an unweighted graph.",
        ],
        minutes: 12,
      },
      {
        id: "dsa-project",
        title: ["Amaliy loyiha: to‘g‘ri tuzilmani tanlash", "Project: choose the right structure"],
        objective: [
          "Kutubxona vazifalari uchun mos ma’lumotlar tuzilmasi va algoritmni tanlab, tanlovni murakkablik bilan asoslang.",
          "Choose a data structure and algorithm for library tasks and justify each choice by its complexity.",
        ],
        explanation: [
          "Yaxshi tanlov savoldan boshlanadi: ma’lumot bilan qaysi amal eng ko‘p bajariladi? Kalit bo‘yicha tez topish kerak bo‘lsa — lug‘at. Kelish tartibida xizmat qilish kerak bo‘lsa — navbat. Oxirgi amalni bekor qilish kerak bo‘lsa — stek. Saralangan ma’lumotda tez-tez qidirilsa — saralash va ikkilik qidiruv. Joylar orasidagi yo‘l kerak bo‘lsa — graf va BFS. Har bir tanlovni Big O bilan asoslang va eng ko‘p ishlatiladigan amalni tezlashtiring.",
          "A good choice starts with a question: which operation happens most often on this data? For fast lookup by key — a dictionary. To serve in order of arrival — a queue. To undo the last action — a stack. For frequent searches on data that can be sorted — sort once and use binary search. For routes between places — a graph and BFS. Justify each choice with Big O and make the most frequent operation fast.",
        ],
        example: {
          caption: ["Bog‘ kutubxonasi uchun tanlovlar", "Choices for the Bog‘ library"],
          rows: [
            [
              ["Kod bo‘yicha kitobni topish", "Find a book by its code"],
              ["dict — o‘rtacha O(1).", "dict — O(1) on average."],
            ],
            [
              ["Kitob berish navbati", "Book-loan queue"],
              ["deque — append va popleft O(1).", "deque — append and popleft in O(1)."],
            ],
            [
              ["Katalog tahririni bekor qilish", "Undo a catalogue edit"],
              [
                "Stek — oxirgi o‘zgarish birinchi qaytariladi.",
                "Stack — the last change is undone first.",
              ],
            ],
            [
              ["Bino ichida eng qisqa yo‘l", "Shortest route inside the building"],
              ["Graf va BFS — O(V + E).", "Graph and BFS — O(V + E)."],
            ],
          ],
        },
        activity: [
          "Xayoliy maktab kutubxonasi uchun to‘rtta vazifa yozing. Har biri uchun tuzilma va algoritmni tanlang, eng ko‘p bajariladigan amalning Big O sini ko‘rsating va bitta muqobil variant nima uchun yomonroq ekanini tushuntiring.",
          "Write four tasks for a fictional school library. For each, choose a structure and algorithm, state the Big O of the most frequent operation, and explain why one alternative would be worse.",
        ],
        question: {
          prompt: [
            "Kutubxona har kuni minglab marta kitobni ISBN kodi bo‘yicha qidiradi. Qaysi tuzilma eng mos?",
            "The library looks up books by ISBN thousands of times a day. Which structure fits best?",
          ],
          options: [
            [
              "ISBN kalitli lug‘at, chunki qidiruv o‘rtacha O(1).",
              "A dictionary keyed by ISBN, because lookup is O(1) on average.",
            ],
            ["Saralanmagan ro‘yxat va chiziqli qidiruv.", "An unsorted list with linear search."],
            ["Faqat stek.", "A stack only."],
          ],
          explanation: [
            "Kalit bo‘yicha ko‘p qidiruv uchun xesh-jadval eng tez. Saralanmagan ro‘yxat O(n), stek esa faqat oxirgi elementga tez kirish beradi.",
            "For frequent lookups by key, a hash table is fastest. An unsorted list is O(n), and a stack only gives quick access to the last item.",
          ],
        },
        summary: [
          "Avval eng ko‘p bajariladigan amalni aniqlang, keyin uni tezlashtiradigan tuzilmani tanlang.",
          "Find the most frequent operation first, then choose the structure that makes it fast.",
        ],
        minutes: 12,
      },
    ],
  },
];
