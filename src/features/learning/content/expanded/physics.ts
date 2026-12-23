import type { ExpansionModule } from "./types.ts";

// School-level physics from zero (docs/science-courses/). Everyday examples only. Samples use whole
// numbers and SI symbols, because a sample is shared by both languages. g is rounded to 10 N/kg.
export const physicsModules: ExpansionModule[] = [
  {
    id: "phys-motion",
    title: ["O‘lchov va harakat", "Measurement and motion"],
    lessons: [
      {
        id: "phys-units",
        title: ["Kattalik va birliklar", "Quantities and units"],
        objective: [
          "Fizik kattalikni son va birlik bilan yozing, birliklarni bir-biriga aylantiring.",
          "Write a physical quantity as a number with a unit, and convert between units.",
        ],
        explanation: [
          "Fizika tabiatni o‘lchash orqali o‘rganadi. O‘lchash mumkin bo‘lgan xossa fizik kattalik deyiladi: uzunlik, massa, vaqt, harorat. Kattalik doim son va birlik bilan yoziladi: 5 m, 2 kg, 30 s. Xalqaro birliklar tizimida (SI) uzunlik metrda, massa kilogrammda, vaqt sekundda o‘lchanadi. Hisoblashdan oldin hamma kattalikni bitta tizimga keltiring, aks holda javob noto‘g‘ri chiqadi.",
          "Physics studies nature by measuring it. A property you can measure is a physical quantity: length, mass, time, temperature. A quantity is always written as a number with a unit: 5 m, 2 kg, 30 s. In the International System (SI), length is measured in metres, mass in kilograms and time in seconds. Convert everything to one system before you calculate, or the answer will be wrong.",
        ],
        example: {
          caption: ["Birliklarni aylantirish", "Converting units"],
          source:
            "1 km = 1000 m\n1 kg = 1000 g\n1 min = 60 s\n1 h = 60 min = 3600 s\n\n2 km = 2 × 1000 m = 2000 m\n3 min = 3 × 60 s = 180 s",
        },
        activity: [
          "Stolning uzunligini o‘lchang va natijani metr hamda santimetrda yozing. Keyin 45 minutlik dars necha sekund ekanini hisoblang.",
          "Measure the length of a table and write it in metres and in centimetres. Then work out how many seconds a 45-minute lesson lasts.",
        ],
        question: {
          prompt: [
            "Uydan maktabgacha 3 km. SI birligida bu qancha?",
            "It is 3 km from home to school. What is that in SI units?",
          ],
          options: [
            ["300 m", "300 m"],
            ["3000 m", "3000 m"],
            ["30 000 m", "30,000 m"],
          ],
          explanation: [
            "Bir kilometr 1000 metr. 3 × 1000 m = 3000 m.",
            "One kilometre is 1000 metres. 3 × 1000 m = 3000 m.",
          ],
        },
        summary: [
          "Fizik kattalik son va birlikdan iborat. Hisoblashdan oldin birliklarni SI ga keltiring.",
          "A physical quantity is a number with a unit. Convert units to SI before you calculate.",
        ],
        minutes: 8,
      },
      {
        id: "phys-speed",
        title: ["Tezlik", "Speed"],
        objective: [
          "Yo‘l va vaqt orqali o‘rtacha tezlikni hisoblang.",
          "Calculate average speed from distance and time.",
        ],
        explanation: [
          "Tezlik jism vaqt birligida qancha yo‘l bosishini ko‘rsatadi. O‘rtacha tezlikni topish uchun yo‘lni vaqtga bo‘lamiz: v = s / t. Bu yerda v — tezlik, s — yo‘l, t — vaqt. SI da tezlik m/s bilan o‘lchanadi, transportda esa ko‘pincha km/h ishlatiladi. km/h ni m/s ga aylantirish uchun sonni 3,6 ga bo‘ling. Shu formuladan yo‘lni ham topish mumkin: s = v · t.",
          "Speed shows how far an object travels in a unit of time. To find average speed, divide distance by time: v = s / t. Here v is speed, s is distance and t is time. In SI, speed is measured in m/s, while transport often uses km/h. To turn km/h into m/s, divide the number by 3.6. The same formula gives the distance: s = v · t.",
        ],
        example: {
          caption: ["100 metrga yugurish", "Running 100 metres"],
          source:
            "v = s / t\n\ns = 100 m\nt = 20 s\nv = 100 m / 20 s = 5 m/s\n\n36 km/h = 36000 m / 3600 s = 10 m/s",
        },
        activity: [
          "20 qadam yuring va vaqtni o‘lchang. Bir qadamingiz uzunligini ham o‘lchab, yurish tezligingizni m/s da hisoblang.",
          "Walk 20 steps and time yourself. Measure the length of one step, then work out your walking speed in m/s.",
        ],
        question: {
          prompt: [
            "Velosipedchi 600 metr yo‘lni 2 minutda bosib o‘tdi. O‘rtacha tezligi qancha?",
            "A cyclist covered 600 metres in 2 minutes. What was the average speed?",
          ],
          options: [
            ["300 m/s", "300 m/s"],
            ["12 m/s", "12 m/s"],
            ["5 m/s", "5 m/s"],
          ],
          explanation: [
            "Avval vaqtni sekundga aylantiramiz: 2 min = 120 s. Keyin 600 m / 120 s = 5 m/s.",
            "First convert the time: 2 min = 120 s. Then 600 m / 120 s = 5 m/s.",
          ],
        },
        summary: [
          "O‘rtacha tezlik — yo‘lning vaqtga nisbati: v = s / t.",
          "Average speed is distance divided by time: v = s / t.",
        ],
        minutes: 9,
      },
      {
        id: "phys-acceleration",
        title: ["Tezlanish", "Acceleration"],
        objective: [
          "Tezlik qanchalik tez o‘zgarishini tezlanish orqali ifodalang.",
          "Describe how quickly speed changes by using acceleration.",
        ],
        explanation: [
          "Avtobus bekatdan qo‘zg‘alganda tezligi asta-sekin oshadi. Tezlik bir sekundda qanchaga o‘zgarishini tezlanish ko‘rsatadi: a = (v₂ − v₁) / t. Bu yerda v₁ — boshlang‘ich tezlik, v₂ — oxirgi tezlik. Tezlanish m/s² bilan o‘lchanadi. 2 m/s² degani: tezlik har sekundda 2 m/s ga oshadi. Tormozlaganda tezlik kamayadi, shuning uchun tezlanish manfiy chiqadi. Tezlik o‘zgarmasa, tezlanish nolga teng.",
          "When a bus leaves a stop, its speed grows little by little. Acceleration shows how much the speed changes in one second: a = (v₂ − v₁) / t. Here v₁ is the starting speed and v₂ is the final speed. Acceleration is measured in m/s². 2 m/s² means the speed grows by 2 m/s every second. When braking, speed falls, so acceleration is negative. If speed does not change, acceleration is zero.",
        ],
        example: {
          caption: ["Avtobus qo‘zg‘aldi va to‘xtadi", "A bus starts and stops"],
          source:
            "a = (v₂ − v₁) / t\n\nv₁ = 0 m/s, v₂ = 10 m/s, t = 5 s\na = (10 − 0) / 5 = 2 m/s²\n\nv₁ = 10 m/s, v₂ = 0 m/s, t = 2 s\na = (0 − 10) / 2 = −5 m/s²",
        },
        activity: [
          "Liftda yoki avtobusda qaysi paytda sizni orqaga yoki oldinga tortganini eslang. Shu paytda tezlik oshganmi, kamayganmi yoki o‘zgarmaganmi — yozing.",
          "Recall when a lift or a bus pulled you backwards or forwards. Write whether the speed was rising, falling or steady at that moment.",
        ],
        question: {
          prompt: [
            "Avtomobil tezligi 4 sekundda 8 m/s dan 20 m/s ga oshdi. Tezlanishi qancha?",
            "A car’s speed rose from 8 m/s to 20 m/s in 4 seconds. What was its acceleration?",
          ],
          options: [
            ["3 m/s²", "3 m/s²"],
            ["5 m/s²", "5 m/s²"],
            ["12 m/s²", "12 m/s²"],
          ],
          explanation: [
            "Tezlik 20 − 8 = 12 m/s ga oshdi. 12 / 4 = 3 m/s².",
            "The speed grew by 20 − 8 = 12 m/s. 12 / 4 = 3 m/s².",
          ],
        },
        summary: [
          "Tezlanish tezlik har sekundda qanchaga o‘zgarishini ko‘rsatadi.",
          "Acceleration shows how much the speed changes every second.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "phys-forces",
    title: ["Kuchlar", "Forces"],
    lessons: [
      {
        id: "phys-mass-weight",
        title: ["Massa va og‘irlik", "Mass and weight"],
        objective: [
          "Massa bilan og‘irlikni farqlang va og‘irlikni hisoblang.",
          "Tell mass from weight and calculate weight.",
        ],
        explanation: [
          "Kundalik gapda massa va og‘irlik aralashib ketadi, fizikada esa ular boshqa-boshqa narsa. Massa jismda qancha modda borligini bildiradi va kilogrammda o‘lchanadi. U hamma joyda bir xil. Og‘irlik esa kuch: tinch turgan jism tortishish tufayli tayanchga shu kuch bilan bosadi. U nyutonda (N) o‘lchanadi: P = m · g. Yerda g ≈ 9,8 N/kg, hisoblashda uni 10 deb yaxlitlaymiz. Oyda tortishish taxminan olti marta kuchsiz, shuning uchun u yerda og‘irlik ham kichik.",
          "In everyday speech mass and weight get mixed up, but in physics they are different things. Mass tells how much matter an object has and is measured in kilograms. It is the same everywhere. Weight is a force: because of gravity, an object at rest presses on its support with this force. It is measured in newtons (N): P = m · g. On Earth g ≈ 9.8 N/kg, which we round to 10. Gravity on the Moon is about six times weaker, so weight there is smaller too.",
        ],
        example: {
          caption: ["60 kg massali kosmonavt", "An astronaut with a mass of 60 kg"],
          rows: [
            [
              ["Yerda", "On Earth"],
              ["Massa 60 kg. Og‘irlik 60 × 10 = 600 N.", "Mass 60 kg. Weight 60 × 10 = 600 N."],
            ],
            [
              ["Oyda", "On the Moon"],
              ["Massa 60 kg. Og‘irlik 60 × 1,6 = 96 N.", "Mass 60 kg. Weight 60 × 1.6 = 96 N."],
            ],
          ],
        },
        activity: [
          "Uchta mahsulot qadog‘idan massasini o‘qing. Har birining Yerdagi og‘irligini nyutonda hisoblang (g = 10 N/kg).",
          "Read the mass on three food packages. Work out the weight of each on Earth in newtons (g = 10 N/kg).",
        ],
        question: {
          prompt: [
            "Toshni Yerdan Oyga olib borsak, nima o‘zgaradi?",
            "What changes if we take a stone from Earth to the Moon?",
          ],
          options: [
            [
              "Massasi kamayadi, og‘irligi o‘zgarmaydi",
              "Its mass drops, its weight stays the same",
            ],
            [
              "Og‘irligi kamayadi, massasi o‘zgarmaydi",
              "Its weight drops, its mass stays the same",
            ],
            ["Massasi ham, og‘irligi ham o‘zgarmaydi", "Neither its mass nor its weight changes"],
          ],
          explanation: [
            "Toshdagi modda miqdori o‘sha-o‘sha, demak massa o‘zgarmaydi. Oyda tortishish kuchsizroq, shuning uchun og‘irlik kamayadi.",
            "The stone still has the same amount of matter, so its mass does not change. The Moon’s gravity is weaker, so the weight drops.",
          ],
        },
        summary: [
          "Massa — modda miqdori (kg), og‘irlik — kuch (N): P = m · g.",
          "Mass is the amount of matter (kg), weight is a force (N): P = m · g.",
        ],
        minutes: 9,
      },
      {
        id: "phys-newton",
        title: ["Nyuton qonunlari", "Newton’s laws"],
        objective: [
          "Kuch va harakat bog‘lanishini Nyutonning uchta qonuni bilan tushuntiring.",
          "Explain how force and motion are linked with Newton’s three laws.",
        ],
        explanation: [
          "Birinchi qonun: jismga kuch ta’sir qilmasa yoki kuchlar bir-birini muvozanatlasa, u tinch turadi yoki bir xil tezlikda to‘g‘ri harakatlanadi. Bu inersiya deyiladi. Ikkinchi qonun: kuch jismga tezlanish beradi, F = m · a. Massa katta bo‘lsa, shu tezlanish uchun ko‘proq kuch kerak. Uchinchi qonun: ikki jism bir-biriga teng va qarama-qarshi kuch bilan ta’sir qiladi. Siz yerni oyog‘ingiz bilan orqaga itarasiz, yer sizni oldinga itaradi.",
          "First law: if no force acts on an object, or the forces balance, it stays at rest or keeps moving in a straight line at the same speed. This is called inertia. Second law: a force gives an object acceleration, F = m · a. A larger mass needs more force for the same acceleration. Third law: two objects act on each other with equal and opposite forces. Your foot pushes the ground backwards, and the ground pushes you forwards.",
        ],
        example: {
          caption: ["Uch qonun kundalik hayotda", "The three laws in everyday life"],
          rows: [
            [
              ["Birinchi qonun", "First law"],
              [
                "Avtobus birdan to‘xtasa, yo‘lovchi oldinga siljiydi: u harakatini davom ettiradi.",
                "When a bus stops suddenly, a passenger lurches forward: they keep moving.",
              ],
            ],
            [
              ["Ikkinchi qonun", "Second law"],
              [
                "Bo‘sh aravani itarish yukli aravadan oson: 10 kg ga 2 m/s² berish uchun 20 N kerak.",
                "An empty cart is easier to push than a full one: 10 kg needs 20 N to get 2 m/s².",
              ],
            ],
            [
              ["Uchinchi qonun", "Third law"],
              [
                "Raketa gazni pastga otadi, gaz esa raketani yuqoriga itaradi.",
                "A rocket throws gas downwards, and the gas pushes the rocket upwards.",
              ],
            ],
          ],
        },
        activity: [
          "Kun davomida har bir qonunga bittadan misol toping. Har birida qaysi jismlar va qaysi kuchlar borligini yozing.",
          "Find one example of each law during your day. For each, write which objects and which forces take part.",
        ],
        question: {
          prompt: [
            "Odam qayiqdan qirg‘oqqa sakradi, qayiq esa orqaga surildi. Buni qaysi qonun tushuntiradi?",
            "A person jumped from a boat to the shore, and the boat moved backwards. Which law explains this?",
          ],
          options: [
            ["Birinchi qonun: inersiya", "The first law: inertia"],
            ["Ikkinchi qonun: F = m · a", "The second law: F = m · a"],
            ["Uchinchi qonun: ta’sir va aks ta’sir", "The third law: action and reaction"],
          ],
          explanation: [
            "Odam qayiqni orqaga itaradi, qayiq esa odamni oldinga itaradi. Kuchlar teng va qarama-qarshi — bu uchinchi qonun.",
            "The person pushes the boat backwards and the boat pushes the person forwards. The forces are equal and opposite, which is the third law.",
          ],
        },
        summary: [
          "Kuchsiz harakat o‘zgarmaydi, kuch tezlanish beradi, har bir ta’sirga aks ta’sir bor.",
          "Without a force motion does not change, a force gives acceleration, and every action has a reaction.",
        ],
        minutes: 10,
      },
      {
        id: "phys-pressure",
        title: ["Bosim", "Pressure"],
        objective: [
          "Bosim kuch va yuzaga qanday bog‘liqligini tushuntiring.",
          "Explain how pressure depends on force and area.",
        ],
        explanation: [
          "Bir xil kuch turli yuzaga turlicha ta’sir qiladi. Bosim yuza birligiga qancha kuch to‘g‘ri kelishini ko‘rsatadi: p = F / S. U paskalda (Pa) o‘lchanadi: 1 Pa = 1 N/m². Yuza kichraysa, bosim oshadi, shuning uchun o‘tkir pichoq yaxshi kesadi. Yuza kattalashsa, bosim kamayadi, shuning uchun sumkaning keng tasmasi yelkani kamroq og‘ritadi. Suyuqlik ham bosim beradi: chuqurroq sho‘ng‘isangiz, bosim ortadi.",
          "The same force acts differently on different areas. Pressure shows how much force falls on a unit of area: p = F / S. It is measured in pascals (Pa): 1 Pa = 1 N/m². A smaller area means more pressure, so a sharp knife cuts well. A larger area means less pressure, so a wide bag strap hurts your shoulder less. Liquids press too: the deeper you dive, the higher the pressure.",
        ],
        example: {
          caption: ["Bitta quti, ikki xil holat", "One box, two positions"],
          source:
            "p = F / S\n\nF = 200 N, S = 2 m²\np = 200 / 2 = 100 Pa\n\nF = 200 N, S = 1 m²\np = 200 / 1 = 200 Pa",
        },
        activity: [
          "Uydan bosimni oshirish uchun yasalgan ikkita narsa (masalan, igna) va kamaytirish uchun yasalgan ikkita narsa toping. Har birida yuza qanday tanlanganini yozing.",
          "Find two things at home made to raise pressure, such as a needle, and two made to lower it. For each, write how its area was chosen.",
        ],
        question: {
          prompt: [
            "Nega chang‘i kiygan odam qorga kamroq botadi?",
            "Why does a person on skis sink less into the snow?",
          ],
          options: [
            [
              "Chang‘i yuzani kattalashtirib, bosimni kamaytiradi",
              "Skis increase the area and lower the pressure",
            ],
            ["Chang‘i odamning og‘irligini kamaytiradi", "Skis lower the person’s weight"],
            [
              "Chang‘i bosimni oshirib, qorni ushlab turadi",
              "Skis raise the pressure and hold the snow",
            ],
          ],
          explanation: [
            "Og‘irlik o‘zgarmaydi, lekin u kattaroq yuzaga taqsimlanadi. p = F / S bo‘yicha bosim kamayadi.",
            "The weight does not change, but it is spread over a larger area. By p = F / S, the pressure drops.",
          ],
        },
        summary: [
          "Bosim — yuza birligiga tushadigan kuch: p = F / S.",
          "Pressure is the force on a unit of area: p = F / S.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "phys-energy",
    title: ["Energiya", "Energy"],
    lessons: [
      {
        id: "phys-work-power",
        title: ["Ish va quvvat", "Work and power"],
        objective: [
          "Mexanik ish va quvvatni hisoblang hamda ularni farqlang.",
          "Calculate mechanical work and power, and tell them apart.",
        ],
        explanation: [
          "Fizikada ish kuch jismni siljitganda bajariladi: A = F · s. Bu yerda F — harakat yo‘nalishidagi kuch, s — yo‘l. Ish joulda (J) o‘lchanadi. Devorni itarsangiz-u, u qimirlamasa, mexanik ish nolga teng. Quvvat ish qanchalik tez bajarilishini ko‘rsatadi: N = A / t. U vattda (W, darsliklarda Vt) o‘lchanadi. 1 W — bir sekundda 1 J ish degani.",
          "In physics, work is done when a force moves an object: A = F · s. Here F is the force along the motion and s is the distance. A stands for work, measured in joules (J). If you push a wall and it does not move, the mechanical work is zero. Power shows how quickly the work is done: N = A / t. N stands for power, measured in watts (W). 1 W means 1 J of work in one second.",
        ],
        example: {
          caption: ["Qutini surish", "Pushing a box"],
          source:
            "A = F · s\nF = 50 N, s = 4 m\nA = 50 × 4 = 200 J\n\nN = A / t\nA = 200 J, t = 10 s\nN = 200 / 10 = 20 W",
        },
        activity: [
          "Uydagi uchta elektr jihozning yorlig‘idan quvvatini (W) toping. Qaysi biri bir sekundda eng ko‘p energiya sarflashini yozing.",
          "Find the power (W) on the labels of three electrical devices at home. Write which one uses the most energy in one second.",
        ],
        question: {
          prompt: [
            "Ikki ishchi bir xil yukni bir xil balandlikka ko‘tardi: biri 10 sekundda, ikkinchisi 20 sekundda. Qaysi gap to‘g‘ri?",
            "Two workers lifted the same load to the same height: one in 10 seconds, the other in 20. Which statement is true?",
          ],
          options: [
            ["Birinchisi ko‘proq ish bajardi", "The first did more work"],
            ["Ikkinchisining quvvati katta", "The second had more power"],
            [
              "Ish teng, birinchisining quvvati katta",
              "The work is equal, the first had more power",
            ],
          ],
          explanation: [
            "Kuch va yo‘l bir xil, demak ish teng. Birinchisi uni tezroq bajardi, shuning uchun quvvati ikki marta katta.",
            "The force and the distance are the same, so the work is equal. The first did it faster, so the power was twice as large.",
          ],
        },
        summary: [
          "Ish — kuch bilan siljitish (J), quvvat — ishning tezligi (W).",
          "Work is moving something with a force (J), power is how fast the work is done (W).",
        ],
        minutes: 9,
      },
      {
        id: "phys-conservation",
        title: ["Energiyaning saqlanishi", "Conservation of energy"],
        objective: [
          "Energiya bir turdan boshqasiga o‘tishini misollarda ko‘rsating.",
          "Show in examples how energy changes from one form to another.",
        ],
        explanation: [
          "Energiya — ish bajarish qobiliyati. Balandda turgan jismda potensial energiya bor: Eₚ = m · g · h. Harakatlanayotgan jismda kinetik energiya bor: Eₖ = m · v² / 2. Energiya yo‘qdan paydo bo‘lmaydi va izsiz yo‘qolmaydi, u faqat bir turdan boshqasiga o‘tadi. Bu energiyaning saqlanish qonuni. Koptok sakrab-sakrab to‘xtaganda ham energiya yo‘qolmaydi: u ishqalanish tufayli issiqlikka va tovushga aylanadi.",
          "Energy is the ability to do work. An object held high has potential energy: Eₚ = m · g · h. A moving object has kinetic energy: Eₖ = m · v² / 2. Energy does not appear from nothing and does not vanish, it only changes from one form to another. This is the law of conservation of energy. Even when a bouncing ball stops, its energy is not lost: friction turns it into heat and sound.",
        ],
        example: {
          caption: ["Arg‘imchoqning uch holati", "Three positions of a swing"],
          rows: [
            [
              ["Eng yuqorida", "At the top"],
              [
                "Bir lahza to‘xtaydi: potensial energiya eng katta, kinetik energiya nol.",
                "It stops for a moment: potential energy is greatest, kinetic energy is zero.",
              ],
            ],
            [
              ["Pastga tushayotganda", "On the way down"],
              [
                "Potensial energiya kamayadi, kinetik energiya ortadi.",
                "Potential energy falls, kinetic energy grows.",
              ],
            ],
            [
              ["Eng pastda", "At the bottom"],
              [
                "Tezlik eng katta: kinetik energiya eng ko‘p.",
                "Speed is greatest: kinetic energy is at its largest.",
              ],
            ],
          ],
        },
        activity: [
          "Telefon zaryadlanishidan ekran yonishigacha energiya qanday turlarga o‘tishini strelkalar bilan chizing.",
          "Use arrows to draw how energy changes form from charging a phone to lighting its screen.",
        ],
        question: {
          prompt: [
            "Koptok balandlikdan tushmoqda. Havo qarshiligini hisobga olmasak, energiya qanday o‘zgaradi?",
            "A ball is falling from a height. Ignoring air resistance, how does its energy change?",
          ],
          options: [
            [
              "Potensial energiya kinetik energiyaga aylanadi",
              "Potential energy turns into kinetic energy",
            ],
            [
              "Kinetik energiya potensial energiyaga aylanadi",
              "Kinetic energy turns into potential energy",
            ],
            ["To‘liq energiya kamayib boradi", "The total energy keeps falling"],
          ],
          explanation: [
            "Balandlik kamaygani sari potensial energiya kamayadi, tezlik oshgani sari kinetik energiya ortadi. Yig‘indisi o‘zgarmaydi.",
            "As the height drops, potential energy falls, and as the speed grows, kinetic energy rises. Their sum stays the same.",
          ],
        },
        summary: [
          "Energiya yo‘qolmaydi, u faqat bir turdan boshqasiga o‘tadi.",
          "Energy is never lost, it only changes from one form to another.",
        ],
        minutes: 9,
      },
      {
        id: "phys-heat",
        title: ["Issiqlik", "Heat"],
        objective: [
          "Issiqlik uzatilishining uch turini ajrating.",
          "Tell apart the three ways heat is transferred.",
        ],
        explanation: [
          "Harorat zarralar qanchalik tez harakatlanishini bildiradi. Issiqlik esa issiqroq jismdan sovuqrog‘iga o‘tadigan energiya. U uch yo‘l bilan uzatiladi. Issiqlik o‘tkazuvchanlik: zarralar bir-biriga turtilib energiya beradi, metall buni yaxshi qiladi. Konveksiya: isigan suyuqlik yoki gaz yuqoriga ko‘tariladi, sovug‘i o‘rniga tushadi. Nurlanish: energiya nur bilan tarqaladi va unga modda kerak emas, shuning uchun u bo‘shliqdan ham o‘tadi.",
          "Temperature tells how fast the particles move. Heat is energy that passes from a hotter object to a colder one. It travels in three ways. Conduction: particles pass energy on by bumping into each other, and metals do this well. Convection: a warmed liquid or gas rises and the cold part sinks into its place. Radiation: energy spreads as rays and needs no matter, so it can cross empty space.",
        ],
        example: {
          caption: ["Oshxonadagi uch yo‘l", "Three ways in the kitchen"],
          rows: [
            [
              ["Issiqlik o‘tkazuvchanlik", "Conduction"],
              [
                "Issiq choydagi metall qoshiqning dastasi ham isiydi.",
                "The handle of a metal spoon in hot tea warms up too.",
              ],
            ],
            [
              ["Konveksiya", "Convection"],
              [
                "Qozondagi suv pastdan isib, yuqoriga ko‘tariladi va aylanadi.",
                "Water in a pot warms from below, rises and circulates.",
              ],
            ],
            [
              ["Nurlanish", "Radiation"],
              [
                "Yoniq pechka yonida yuzingiz isiydi, garchi unga tegmasangiz ham.",
                "Your face warms near a hot stove even though you do not touch it.",
              ],
            ],
          ],
        },
        activity: [
          "Termos choyni nega uzoq issiq saqlashini o‘ylang. U uch yo‘lning har birini qanday to‘sishini bittadan gap bilan yozing.",
          "Think about why a thermos keeps tea hot for long. Write one sentence on how it blocks each of the three ways.",
        ],
        question: {
          prompt: [
            "Quyosh issiqligi Yerga qaysi yo‘l bilan yetib keladi?",
            "How does the Sun’s heat reach the Earth?",
          ],
          options: [
            ["Issiqlik o‘tkazuvchanlik", "Conduction"],
            ["Nurlanish", "Radiation"],
            ["Konveksiya", "Convection"],
          ],
          explanation: [
            "Quyosh bilan Yer orasi deyarli bo‘shliq. Bo‘shliqdan faqat nurlanish o‘ta oladi.",
            "The space between the Sun and the Earth is almost empty. Only radiation can cross empty space.",
          ],
        },
        summary: [
          "Issiqlik issiqdan sovuqqa o‘tadi: o‘tkazuvchanlik, konveksiya va nurlanish orqali.",
          "Heat flows from hot to cold: by conduction, convection and radiation.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "phys-electricity",
    title: ["Elektr", "Electricity"],
    lessons: [
      {
        id: "phys-current",
        title: ["Tok va kuchlanish", "Current and voltage"],
        objective: [
          "Elektr toki, kuchlanish va yopiq zanjir nimaligini tushuntiring.",
          "Explain electric current, voltage and a closed circuit.",
        ],
        explanation: [
          "Elektr toki — zaryadlangan zarralarning tartibli harakati. Metall simda bu zarralar elektronlardir. Tok kuchi amperda (A) o‘lchanadi va bir sekundda qancha zaryad o‘tishini bildiradi. Kuchlanish voltda (V) o‘lchanadi va tokni zanjir bo‘ylab nima “itarayotganini” ko‘rsatadi, uni batareya yoki tarmoq beradi. Tok faqat yopiq zanjirda oqadi. Metallar tokni yaxshi o‘tkazadi (o‘tkazgich), plastmassa va rezina esa deyarli o‘tkazmaydi (izolyator).",
          "Electric current is the ordered movement of charged particles. In a metal wire these particles are electrons. Current is measured in amperes (A) and tells how much charge passes in one second. Voltage is measured in volts (V) and shows what “pushes” the current around the circuit; a battery or the mains provides it. Current flows only in a closed circuit. Metals carry current well (conductors), while plastic and rubber hardly do (insulators).",
        ],
        example: {
          caption: ["Suv quvuriga o‘xshatish", "Comparing it to a water pipe"],
          rows: [
            [
              ["Kuchlanish", "Voltage"],
              ["Nasos yaratgan bosim farqi", "The pressure difference made by a pump"],
            ],
            [
              ["Tok kuchi", "Current"],
              [
                "Bir sekundda quvurdan o‘tgan suv miqdori",
                "The amount of water passing in one second",
              ],
            ],
            [
              ["Uzilgan zanjir", "Broken circuit"],
              ["Yopilgan jo‘mrak: suv oqmaydi", "A closed tap: no water flows"],
            ],
          ],
        },
        activity: [
          "Batareyali fonar zanjirini chizing: batareya, kalit, lampa va simlar. Tok yo‘lini strelka bilan ko‘rsating.",
          "Draw the circuit of a battery torch: battery, switch, bulb and wires. Show the path of the current with arrows.",
        ],
        question: {
          prompt: [
            "Fonarda batareya va lampa bor, lekin kalit zanjirni uzib turibdi. Nima bo‘ladi?",
            "A torch has a battery and a bulb, but the switch breaks the circuit. What happens?",
          ],
          options: [
            ["Tok o‘tmaydi va lampa yonmaydi", "No current flows and the bulb does not light"],
            ["Lampa xiraroq yonadi", "The bulb lights more dimly"],
            ["Batareya tezroq tugaydi", "The battery runs out sooner"],
          ],
          explanation: [
            "Tok faqat yopiq zanjirda oqadi. Zanjir uzilgan, demak tok ham yo‘q.",
            "Current flows only in a closed circuit. The circuit is broken, so there is no current.",
          ],
        },
        summary: [
          "Kuchlanish tokni harakatga keltiradi, tok esa faqat yopiq zanjirda oqadi.",
          "Voltage drives the current, and current flows only in a closed circuit.",
        ],
        minutes: 9,
      },
      {
        id: "phys-ohm",
        title: ["Om qonuni", "Ohm’s law"],
        objective: [
          "Tok kuchi, kuchlanish va qarshilikni Om qonuni bilan hisoblang.",
          "Use Ohm’s law to calculate current, voltage and resistance.",
        ],
        explanation: [
          "Har bir sim va jihoz tokka qarshilik ko‘rsatadi. Qarshilik omda (Ω) o‘lchanadi. Om qonuni uchta kattalikni bog‘laydi: I = U / R. Bu yerda I — tok kuchi, U — kuchlanish, R — qarshilik. Kuchlanish ikki marta oshsa, tok ham ikki marta oshadi. Qarshilik ikki marta oshsa, tok ikki marta kamayadi. Formuladan qolgan ikkitasini ham topish mumkin: U = I · R va R = U / I.",
          "Every wire and device resists the current. Resistance is measured in ohms (Ω). Ohm’s law links three quantities: I = U / R. Here I is the current, U is the voltage and R is the resistance. If the voltage doubles, the current doubles. If the resistance doubles, the current halves. The formula gives the other two as well: U = I · R and R = U / I.",
        ],
        example: {
          caption: ["Bitta batareya, ikki xil lampa", "One battery, two different bulbs"],
          source:
            "I = U / R\n\nU = 12 V, R = 4 Ω\nI = 12 / 4 = 3 A\n\nU = 12 V, R = 6 Ω\nI = 12 / 6 = 2 A",
        },
        activity: [
          "Kuchlanish 24 V bo‘lsin. Qarshilik 2, 4, 8 va 12 Ω bo‘lganda tok kuchini hisoblab, jadval tuzing. Qanday bog‘lanish ko‘rdingiz?",
          "Take a voltage of 24 V. Calculate the current for resistances of 2, 4, 8 and 12 Ω and make a table. What pattern do you see?",
        ],
        question: {
          prompt: [
            "Kuchlanish 10 V, qarshilik 5 Ω. Tok kuchi qancha?",
            "The voltage is 10 V and the resistance is 5 Ω. What is the current?",
          ],
          options: [
            ["50 A", "50 A"],
            ["2 A", "2 A"],
            ["0,5 A", "0.5 A"],
          ],
          explanation: ["I = U / R = 10 / 5 = 2 A.", "I = U / R = 10 / 5 = 2 A."],
        },
        summary: [
          "Tok kuchi kuchlanishga to‘g‘ri, qarshilikka teskari bog‘liq: I = U / R.",
          "Current grows with voltage and falls with resistance: I = U / R.",
        ],
        minutes: 10,
      },
      {
        id: "phys-electric-safety",
        title: ["Elektr xavfsizligi", "Electrical safety"],
        objective: [
          "Uydagi elektr xavfini taniy oling va favqulodda holatda to‘g‘ri harakat qiling.",
          "Recognise electrical hazards at home and act correctly in an emergency.",
        ],
        explanation: [
          "Uy rozetkasidagi 220 V kuchlanish hayot uchun xavfli. Ho‘l teri quruq teriga qaraganda ancha kam qarshilik ko‘rsatadi, shuning uchun Om qonuni bo‘yicha tok kuchliroq bo‘ladi. Ho‘l qo‘l bilan jihozga tegmang, izolyatsiyasi yorilgan simni ishlatmang, bitta uzaytirgichga ko‘p kuchli jihoz ulamang. Avtomat o‘chirgich tok juda oshganda zanjirni uzadi, uni aylanib o‘tib bo‘lmaydi. Kimnidir tok ursa, unga qo‘l tekkizmang: avval elektrni shchitdan o‘chiring, keyin 103 ga qo‘ng‘iroq qiling.",
          "The 220 V in a wall socket is dangerous to life. Wet skin has much less resistance than dry skin, so by Ohm’s law the current is stronger. Do not touch devices with wet hands, do not use a cable with cracked insulation, and do not plug many powerful devices into one extension lead. A circuit breaker cuts the circuit when the current gets too high, so never bypass it. If someone is getting a shock, do not touch them: switch the power off at the panel first, then call an ambulance (103 in Uzbekistan).",
        ],
        example: {
          caption: ["Holat va to‘g‘ri harakat", "Situation and the right action"],
          rows: [
            [
              ["Rozetka qizib ketdi", "A socket feels hot"],
              [
                "Ishlatishni to‘xtating, shchitdan o‘chiring va elektrikni chaqiring.",
                "Stop using it, switch it off at the panel and call an electrician.",
              ],
            ],
            [
              ["Sim izolyatsiyasi yorilgan", "The cable insulation is cracked"],
              [
                "Jihozni ishlatmang, simni almashtiring.",
                "Do not use the device, replace the cable.",
              ],
            ],
            [
              ["Jihoz suvga tushdi", "A device fell into water"],
              [
                "Suvga qo‘l solmang. Avval elektrni shchitdan o‘chiring.",
                "Do not reach into the water. Switch the power off at the panel first.",
              ],
            ],
          ],
        },
        activity: [
          "Uydagi simlar va uzaytirgichlarni faqat ko‘zdan kechiring, hech narsani ochmang. Yorilgan yoki qizigan joy ko‘rsangiz, kattalarga ayting. Elektr shchiti qayerda ekanini bilib oling.",
          "Only look over the cables and extension leads at home, do not open anything. If you see a cracked or hot spot, tell an adult. Find out where the electrical panel is.",
        ],
        question: {
          prompt: [
            "Odamni tok urdi va u hali simga tegib turibdi. Birinchi nima qilasiz?",
            "Someone is getting a shock and is still touching the wire. What do you do first?",
          ],
          options: [
            ["Uni qo‘lidan tortib olaman", "Pull them away by the hand"],
            ["Ustiga suv sepaman", "Splash water on them"],
            ["Elektrni shchitdan o‘chiraman", "Switch the power off at the panel"],
          ],
          explanation: [
            "Unga tegsangiz, tok sizdan ham o‘tadi. Avval elektrni o‘chiring, keyin yordam bering va 103 ga qo‘ng‘iroq qiling.",
            "If you touch them, the current passes through you too. Switch the power off first, then help and call an ambulance.",
          ],
        },
        summary: [
          "Ho‘l qo‘l, yorilgan sim va ortiqcha yuklama xavfli. Baxtsiz hodisada avval elektrni o‘chiring.",
          "Wet hands, cracked cables and overload are dangerous. In an accident, switch the power off first.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "phys-waves",
    title: ["To‘lqinlar", "Waves"],
    lessons: [
      {
        id: "phys-sound",
        title: ["Tovush", "Sound"],
        objective: [
          "Tovush qanday hosil bo‘lishi va tarqalishini tushuntiring, masofani tovush orqali hisoblang.",
          "Explain how sound is made and travels, and use it to work out a distance.",
        ],
        explanation: [
          "Tovush jism tebranganda hosil bo‘ladi: gitara tori, karnay yoki ovoz paylari. Tebranish havo zarralarini siqib-siyraklashtiradi va to‘lqin bo‘lib tarqaladi. Tovushga modda kerak, shuning uchun bo‘shliqda tovush yo‘q. Havoda u taxminan 340 m/s, suvda qariyb 1500 m/s tezlikda tarqaladi. Chastota gersda (Hz) o‘lchanadi va tovush baland yoki past ohangda ekanini belgilaydi. Tebranish kengligi (amplituda) esa tovushning kuchini belgilaydi.",
          "Sound is made when something vibrates: a guitar string, a loudspeaker or vocal cords. The vibration squeezes and stretches the air and spreads as a wave. Sound needs matter, so there is no sound in empty space. It travels at about 340 m/s in air and about 1500 m/s in water. Frequency, measured in hertz (Hz), sets how high or low the note is. The size of the vibration (amplitude) sets how loud it is.",
        ],
        example: {
          caption: ["Aks-sado bilan masofani topish", "Finding a distance with an echo"],
          source:
            "s = v · t\n\nv = 340 m/s\nt = 2 s\n2 · s = v · t = 340 × 2 = 680 m\ns = 680 / 2 = 340 m",
        },
        activity: [
          "Chizg‘ichning bir uchini stolga bosib, ikkinchi uchini tebrating. Chiqib turgan qismini qisqartirsangiz, ohang qanday o‘zgaradi? Kuzatganingizni yozing.",
          "Press one end of a ruler to a table and flick the other end. How does the note change when the free part gets shorter? Write what you observed.",
        ],
        question: {
          prompt: [
            "Chaqmoqni ko‘rganingizdan 2 sekund keyin momaqaldiroq eshitildi. Chaqmoq taxminan qancha uzoqda edi?",
            "You heard thunder 2 seconds after seeing lightning. About how far away was the lightning?",
          ],
          options: [
            ["170 m", "170 m"],
            ["680 m", "680 m"],
            ["3400 m", "3400 m"],
          ],
          explanation: [
            "Yorug‘lik deyarli bir zumda yetib keladi. Tovush 2 sekundda 340 × 2 = 680 m yo‘l bosadi.",
            "Light arrives almost at once. In 2 seconds sound travels 340 × 2 = 680 m.",
          ],
        },
        summary: [
          "Tovush — moddada tarqaladigan tebranish. Havoda tezligi taxminan 340 m/s.",
          "Sound is a vibration that travels through matter. In air its speed is about 340 m/s.",
        ],
        minutes: 9,
      },
      {
        id: "phys-light",
        title: ["Yorug‘lik", "Light"],
        objective: [
          "Yorug‘likning to‘g‘ri tarqalishi, qaytishi va sinishini misollarda taniy oling.",
          "Recognise straight-line travel, reflection and refraction of light in examples.",
        ],
        explanation: [
          "Yorug‘lik bir jinsli muhitda to‘g‘ri chiziq bo‘ylab tarqaladi, shuning uchun soya hosil bo‘ladi. Bo‘shliqda uning tezligi sekundiga taxminan 300 000 km. Yorug‘lik ko‘zguga tushsa, qaytadi: tushish burchagi qaytish burchagiga teng. Bir muhitdan boshqasiga, masalan suvdan havoga o‘tganda yo‘nalishini o‘zgartiradi — bu sinish. Ko‘zoynak va lupa shu xossaga asoslangan. Jism rangi esa u qaysi nurlarni qaytarishiga bog‘liq: qizil olma asosan qizil nurni qaytaradi.",
          "In a uniform medium light travels in straight lines, which is why shadows form. In empty space its speed is about 300,000 km per second. When light hits a mirror it reflects: the angle in equals the angle out. When it passes from one medium to another, such as from water to air, it changes direction; this is refraction. Glasses and magnifiers rely on it. The colour of an object depends on which rays it reflects: a red apple mostly reflects red light.",
        ],
        example: {
          caption: ["Uchta hodisa", "Three effects"],
          rows: [
            [
              ["Soya", "Shadow"],
              [
                "Yorug‘lik to‘g‘ri tarqaladi va to‘siqni aylanib o‘tmaydi.",
                "Light travels straight and does not bend around the obstacle.",
              ],
            ],
            [
              ["Ko‘zgu", "Mirror"],
              [
                "Yorug‘lik silliq yuzadan bir xil burchakda qaytadi.",
                "Light reflects from a smooth surface at an equal angle.",
              ],
            ],
            [
              ["Kamalak", "Rainbow"],
              [
                "Tomchilarda oq yorug‘lik sinib, ranglarga ajraladi.",
                "In droplets white light refracts and splits into colours.",
              ],
            ],
          ],
        },
        activity: [
          "Chiroq bilan qo‘lingiz soyasini devorga tushiring. Qo‘lni chiroqqa yaqinlashtirsangiz, soya nega kattalashadi? Nurlarni chizib tushuntiring. Quyoshga yoki lazerga hech qachon tik qaramang.",
          "Cast the shadow of your hand on a wall with a lamp. Why does it grow when the hand moves closer to the lamp? Draw the rays to explain. Never look straight at the Sun or a laser.",
        ],
        question: {
          prompt: [
            "Suvli stakandagi qoshiq singandek ko‘rinadi. Sababi nima?",
            "A spoon in a glass of water looks broken. Why?",
          ],
          options: [
            [
              "Yorug‘lik suvdan havoga o‘tganda sinadi",
              "Light refracts as it passes from water to air",
            ],
            ["Yorug‘lik qoshiqdan qaytmaydi", "Light does not reflect from the spoon"],
            ["Suv qoshiqni egib qo‘yadi", "Water bends the spoon"],
          ],
          explanation: [
            "Qoshiq butun. Undan kelayotgan nur suvdan chiqishda yo‘nalishini o‘zgartiradi, ko‘zimiz esa uni boshqa joyda ko‘radi.",
            "The spoon is whole. The ray from it changes direction as it leaves the water, so our eyes see it in a different place.",
          ],
        },
        summary: [
          "Yorug‘lik to‘g‘ri tarqaladi, ko‘zgudan qaytadi va muhit o‘zgarganda sinadi.",
          "Light travels straight, reflects from mirrors and refracts when the medium changes.",
        ],
        minutes: 9,
      },
      {
        id: "phys-project",
        title: ["Loyiha: o‘z o‘lchovingiz", "Project: your own measurement"],
        objective: [
          "Kichik tajriba o‘tkazing: savol qo‘ying, o‘lchang, hisoblang va xulosa yozing.",
          "Run a small experiment: ask a question, measure, calculate and write a conclusion.",
        ],
        explanation: [
          "Fizik olim ishi savoldan boshlanadi. Savol o‘lchab bo‘ladigan bo‘lsin: “Men sekundiga necha metr yuraman?” Keyin nimani va qanday o‘lchashni rejalashtiring. O‘lchashni kamida uch marta takrorlang va o‘rtachasini oling, chunki har bir o‘lchashda kichik tasodifiy xato bor. Faqat bitta shartni o‘zgartiring, qolganini bir xil saqlang. Oxirida xulosani son va birlik bilan yozing, nimada xato bo‘lishi mumkinligini ham ayting.",
          "A physicist’s work starts with a question. Make it measurable: “How many metres do I walk in a second?” Then plan what to measure and how. Repeat the measurement at least three times and take the average, because every measurement has a small random error. Change only one condition and keep the rest the same. Finally, write the conclusion with a number and a unit, and say where an error could come from.",
        ],
        example: {
          caption: ["Yurish tezligi: uch marta o‘lchash", "Walking speed: three measurements"],
          source:
            "s = 20 m\n\nt₁ = 19 s\nt₂ = 21 s\nt₃ = 20 s\n\nt = (19 + 21 + 20) / 3 = 20 s\nv = s / t = 20 / 20 = 1 m/s",
        },
        activity: [
          "Bitta savol tanlang: yurish tezligi, mayatnikning tebranish vaqti yoki choyning sovish tezligi. Uch marta o‘lchang, o‘rtachasini hisoblang va besh gapli hisobot yozing: savol, usul, natija, xulosa, xato manbai.",
          "Pick one question: walking speed, the swing time of a pendulum or how fast tea cools. Measure three times, take the average and write a five-sentence report: question, method, result, conclusion, source of error.",
        ],
        question: {
          prompt: [
            "Nima uchun bitta o‘lchashni bir necha marta takrorlaymiz?",
            "Why do we repeat the same measurement several times?",
          ],
          options: [
            ["Natija kattaroq chiqishi uchun", "To get a larger result"],
            ["Birliklarni yozmaslik uchun", "To avoid writing the units"],
            [
              "Tasodifiy xatoning ta’sirini kamaytirish uchun",
              "To reduce the effect of random error",
            ],
          ],
          explanation: [
            "Har bir o‘lchash biroz farq qiladi. O‘rtacha qiymatda bu tasodifiy farqlar bir-birini qisman yo‘qotadi.",
            "Each measurement differs a little. In the average these random differences partly cancel out.",
          ],
        },
        summary: [
          "Yaxshi tajriba: aniq savol, takroriy o‘lchash, o‘rtacha qiymat va birlik bilan yozilgan xulosa.",
          "A good experiment has a clear question, repeated measurements, an average and a conclusion with units.",
        ],
        minutes: 12,
      },
    ],
  },
];
