import type { LessonStep } from "../course/types";

/**
 * Physics course in the step format (docs/science-courses/). The published lesson text and its
 * server-checked question come after these steps. `code` is shared by both languages: formulas,
 * whole numbers and SI symbols only.
 */
export const physicsSteps: Readonly<Record<string, readonly LessonStep[]>> = {
  "phys-units": [
    {
      kind: "read",
      text: [
        "O‘lchash mumkin bo‘lgan xossa fizik kattalik deyiladi: uzunlik, massa, vaqt.",
        "A property you can measure is a physical quantity: length, mass, time.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kattalik doim son va birlik bilan yoziladi. “Uzunligi 5” degan gap tugallanmagan: 5 metrmi yoki 5 santimetrmi?",
        "A quantity always has a number and a unit. “The length is 5” is unfinished: 5 metres or 5 centimetres?",
      ],
      code: "5 m\n2 kg\n30 s",
    },
    {
      kind: "quiz",
      prompt: ["Qaysi yozuv fizik kattalik?", "Which one is a physical quantity?"],
      choices: ["12", "12 kg", "kg"],
      answer: 1,
      why: ["Faqat 12 kg da ham son, ham birlik bor.", "Only 12 kg has both a number and a unit."],
    },
    {
      kind: "read",
      text: [
        "Hisoblashdan oldin birliklarni SI ga keltiring: metr, kilogramm, sekund.",
        "Before calculating, convert to SI units: metre, kilogram, second.",
      ],
      code: "1 km = 1000 m\n1 min = 60 s",
    },
    {
      kind: "quiz",
      prompt: ["2 minut necha sekund?", "How many seconds are in 2 minutes?"],
      choices: ["20 s", "100 s", "120 s"],
      answer: 2,
      why: [
        "1 minut 60 sekund, demak 2 × 60 = 120 s.",
        "1 minute is 60 seconds, so 2 × 60 = 120 s.",
      ],
    },
  ],
  "phys-speed": [
    {
      kind: "read",
      text: [
        "Tezlik jism bir sekundda (yoki soatda) qancha yo‘l bosishini ko‘rsatadi.",
        "Speed shows how far an object travels in one second (or hour).",
      ],
    },
    {
      kind: "read",
      text: [
        "Tezlikni topish uchun yo‘lni vaqtga bo‘ling. v — tezlik, s — yo‘l, t — vaqt.",
        "To find speed, divide distance by time. v is speed, s is distance, t is time.",
      ],
      code: "v = s / t\nv = 100 m / 20 s = 5 m/s",
    },
    {
      kind: "quiz",
      prompt: [
        "Bola 30 metrni 10 sekundda yurdi. Tezligi qancha?",
        "A child walked 30 metres in 10 seconds. What was the speed?",
      ],
      choices: ["3 m/s", "20 m/s", "300 m/s"],
      answer: 0,
      why: ["30 m / 10 s = 3 m/s.", "30 m / 10 s = 3 m/s."],
    },
    {
      kind: "quiz",
      prompt: [
        "Avtobus 10 m/s tezlikda 5 sekund yurdi. Qancha yo‘l bosdi?",
        "A bus drove at 10 m/s for 5 seconds. How far did it go?",
      ],
      code: "s = v · t",
      choices: ["2 m", "50 m", "15 m"],
      answer: 1,
      why: ["s = 10 × 5 = 50 m.", "s = 10 × 5 = 50 m."],
    },
  ],
  "phys-acceleration": [
    {
      kind: "read",
      text: [
        "Tezlik o‘zgarsa, jism tezlanish bilan harakatlanyapti. Qo‘zg‘alish ham, tormozlash ham tezlanishdir.",
        "If the speed changes, the object is accelerating. Both starting and braking are acceleration.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tezlanish tezlik bir sekundda qanchaga o‘zgarishini ko‘rsatadi. Birligi — m/s².",
        "Acceleration shows how much the speed changes in one second. Its unit is m/s².",
      ],
      code: "a = (v₂ − v₁) / t\na = (10 − 0) / 5 = 2 m/s²",
    },
    {
      kind: "quiz",
      prompt: [
        "Poyezd bir xil 20 m/s tezlikda to‘g‘ri ketyapti. Tezlanishi qancha?",
        "A train moves straight at a steady 20 m/s. What is its acceleration?",
      ],
      choices: ["20 m/s²", "10 m/s²", "0 m/s²"],
      answer: 2,
      why: [
        "Tezlik o‘zgarmayapti, demak tezlanish nol.",
        "The speed is not changing, so the acceleration is zero.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Velosipedchi tormoz bosdi. Tezlanish qanday ishorali bo‘ladi?",
        "A cyclist brakes. What sign does the acceleration have?",
      ],
      choices: [
        ["Musbat", "Positive"],
        ["Manfiy", "Negative"],
        ["Nol", "Zero"],
      ],
      answer: 1,
      why: ["Tezlik kamayadi, v₂ − v₁ manfiy chiqadi.", "The speed falls, so v₂ − v₁ is negative."],
    },
  ],
  "phys-mass-weight": [
    {
      kind: "read",
      text: [
        "Massa jismda qancha modda borligini bildiradi. U kilogrammda o‘lchanadi va hamma joyda bir xil.",
        "Mass tells how much matter an object has. It is measured in kilograms and is the same everywhere.",
      ],
    },
    {
      kind: "read",
      text: [
        "Og‘irlik — kuch. Tinch turgan jism tortishish tufayli tayanchga shu kuch bilan bosadi. Birligi — nyuton (N).",
        "Weight is a force. Because of gravity, an object at rest presses on its support with it. The unit is the newton (N).",
      ],
      code: "P = m · g\nP = 5 kg × 10 N/kg = 50 N",
    },
    {
      kind: "quiz",
      prompt: [
        "3 kg massali sumkaning Yerdagi og‘irligi qancha? (g = 10 N/kg)",
        "What does a 3 kg bag weigh on Earth? (g = 10 N/kg)",
      ],
      choices: ["3 N", "30 N", "13 N"],
      answer: 1,
      why: ["P = 3 × 10 = 30 N.", "P = 3 × 10 = 30 N."],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi biri og‘irlikning birligi?", "Which one is a unit of weight?"],
      choices: [
        ["Kilogramm (kg)", "Kilogram (kg)"],
        ["Metr (m)", "Metre (m)"],
        ["Nyuton (N)", "Newton (N)"],
      ],
      answer: 2,
      why: [
        "Og‘irlik — kuch, kuch esa nyutonda o‘lchanadi. Kilogramm — massa birligi.",
        "Weight is a force, and force is measured in newtons. The kilogram is a unit of mass.",
      ],
    },
  ],
  "phys-newton": [
    {
      kind: "read",
      text: [
        "Birinchi qonun: kuchlar muvozanatda bo‘lsa, tinch jism tinch qoladi, harakatlanayotgani esa o‘sha tezlikda to‘g‘ri ketaveradi.",
        "First law: when forces balance, an object at rest stays at rest and a moving one keeps going straight at the same speed.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Avtobus birdan to‘xtadi. Yo‘lovchi nega oldinga siljidi?",
        "The bus stopped suddenly. Why did the passenger lurch forward?",
      ],
      choices: [
        ["Tanasi harakatini davom ettirdi", "Their body kept moving"],
        ["Avtobus uni oldinga itardi", "The bus pushed them forward"],
        ["Og‘irligi ortdi", "Their weight increased"],
      ],
      answer: 0,
      why: [
        "Bu inersiya: avtobus to‘xtadi, yo‘lovchi esa avvalgi tezligini saqlashga intildi.",
        "This is inertia: the bus stopped, but the passenger tended to keep the old speed.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ikkinchi qonun: kuch tezlanish beradi. Massa qancha katta bo‘lsa, shuncha ko‘p kuch kerak.",
        "Second law: a force gives acceleration. The larger the mass, the more force you need.",
      ],
      code: "F = m · a\nF = 10 kg × 2 m/s² = 20 N",
    },
    {
      kind: "read",
      text: [
        "Uchinchi qonun: siz devorni itarsangiz, devor ham sizni shunday kuch bilan orqaga itaradi.",
        "Third law: when you push a wall, the wall pushes you back with the same force.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "5 kg massali aravachaga 3 m/s² tezlanish berish uchun qancha kuch kerak?",
        "How much force gives a 5 kg trolley an acceleration of 3 m/s²?",
      ],
      choices: ["8 N", "2 N", "15 N"],
      answer: 2,
      why: ["F = 5 × 3 = 15 N.", "F = 5 × 3 = 15 N."],
    },
  ],
  "phys-pressure": [
    {
      kind: "read",
      text: [
        "Bosim kuch qanday yuzaga taqsimlanganini ko‘rsatadi. Bir xil kuch kichik yuzada kattaroq bosim beradi.",
        "Pressure shows how a force is spread over an area. The same force on a smaller area gives more pressure.",
      ],
      code: "p = F / S\np = 200 N / 2 m² = 100 Pa",
    },
    {
      kind: "quiz",
      prompt: [
        "Nima uchun knopkaning uchi o‘tkir, boshi esa keng?",
        "Why does a drawing pin have a sharp tip and a wide head?",
      ],
      choices: [
        [
          "Uchi devorga katta bosim, boshi barmoqqa kichik bosim beradi",
          "The tip presses hard on the wall, the head presses gently on the finger",
        ],
        ["Knopka yengilroq bo‘lishi uchun", "To make the pin lighter"],
        ["Uchidagi kuch kattaroq bo‘lishi uchun", "To make the force at the tip larger"],
      ],
      answer: 0,
      why: [
        "Kuch ikkala tomonda deyarli teng. Farqni yuza yaratadi: kichik yuza — katta bosim.",
        "The force is nearly equal on both sides. The area makes the difference: a small area means high pressure.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kuch o‘zgarmadi, yuza ikki marta kattalashdi. Bosim qanday o‘zgaradi?",
        "The force stays the same and the area doubles. How does the pressure change?",
      ],
      choices: [
        ["Ikki marta oshadi", "It doubles"],
        ["Ikki marta kamayadi", "It halves"],
        ["O‘zgarmaydi", "It does not change"],
      ],
      answer: 1,
      why: [
        "p = F / S: maxraj ikki marta oshsa, natija ikki marta kamayadi.",
        "p = F / S: when the bottom doubles, the result halves.",
      ],
    },
    {
      kind: "read",
      text: [
        "Suyuqlik ham bosim beradi. Chuqurlik oshgani sari bosim ortadi, shuning uchun to‘g‘onning pastki qismi qalinroq quriladi.",
        "Liquids press too. Pressure grows with depth, which is why a dam is built thicker at the bottom.",
      ],
    },
  ],
  "phys-work-power": [
    {
      kind: "read",
      text: [
        "Mexanik ish kuch jismni siljitganda bajariladi. Jism qimirlamasa, ish nolga teng.",
        "Mechanical work is done when a force moves an object. If nothing moves, the work is zero.",
      ],
      code: "A = F · s\nA = 50 N × 4 m = 200 J",
    },
    {
      kind: "quiz",
      prompt: [
        "Odam devorni 100 N kuch bilan itardi, devor qimirlamadi. Mexanik ish qancha?",
        "A person pushed a wall with 100 N, and it did not move. How much mechanical work was done?",
      ],
      choices: ["100 J", "10 J", "0 J"],
      answer: 2,
      why: ["Yo‘l nol: A = 100 × 0 = 0 J.", "The distance is zero: A = 100 × 0 = 0 J."],
    },
    {
      kind: "read",
      text: [
        "Quvvat ish qanchalik tez bajarilishini ko‘rsatadi. Birligi — vatt (W).",
        "Power shows how quickly work is done. Its unit is the watt (W).",
      ],
      code: "N = A / t\nN = 200 J / 10 s = 20 W",
    },
    {
      kind: "quiz",
      prompt: [
        "Motor 5 sekundda 500 J ish bajardi. Quvvati qancha?",
        "A motor did 500 J of work in 5 seconds. What is its power?",
      ],
      choices: ["100 W", "2500 W", "505 W"],
      answer: 0,
      why: ["500 / 5 = 100 W.", "500 / 5 = 100 W."],
    },
  ],
  "phys-conservation": [
    {
      kind: "read",
      text: [
        "Balandda turgan jismda potensial energiya, harakatlanayotgan jismda kinetik energiya bor.",
        "An object held high has potential energy. A moving object has kinetic energy.",
      ],
      code: "Eₚ = m · g · h\nEₖ = m · v² / 2",
    },
    {
      kind: "quiz",
      prompt: [
        "Tokchada turgan kitobda qaysi energiya bor?",
        "What kind of energy does a book on a shelf have?",
      ],
      choices: [
        ["Kinetik", "Kinetic"],
        ["Potensial", "Potential"],
        ["Hech qanday", "None"],
      ],
      answer: 1,
      why: [
        "Kitob harakatlanmayapti, lekin balandda turibdi. Tushsa, ish bajara oladi.",
        "The book is not moving, but it is up high. If it falls, it can do work.",
      ],
    },
    {
      kind: "read",
      text: [
        "Energiya yo‘qolmaydi, faqat turini o‘zgartiradi. Tushayotgan koptokda potensial energiya kinetik energiyaga aylanadi.",
        "Energy is not lost, it only changes form. In a falling ball, potential energy turns into kinetic energy.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Velosiped tormozlandi va to‘xtadi. Kinetik energiyasi qayerga ketdi?",
        "A bicycle braked and stopped. Where did its kinetic energy go?",
      ],
      choices: [
        ["Izsiz yo‘qoldi", "It vanished"],
        ["Potensial energiyaga aylandi", "It became potential energy"],
        ["Issiqlikka aylandi", "It became heat"],
      ],
      answer: 2,
      why: [
        "Tormoz kolodkasi va g‘ildirak ishqalanib isiydi: kinetik energiya issiqlikka o‘tadi.",
        "The brake pad and the wheel rub and warm up: kinetic energy turns into heat.",
      ],
    },
  ],
  "phys-heat": [
    {
      kind: "read",
      text: [
        "Issiqlik doim issiqroq jismdan sovuqrog‘iga o‘tadi. Haroratlar tenglashganda uzatish to‘xtaydi.",
        "Heat always flows from the hotter object to the colder one. It stops when the temperatures are equal.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qo‘lingizda muz ushlab turibsiz. Issiqlik qayoqqa o‘tadi?",
        "You are holding an ice cube. Which way does the heat flow?",
      ],
      choices: [
        ["Muzdan qo‘lga", "From the ice to the hand"],
        ["Qo‘ldan muzga", "From the hand to the ice"],
        ["Hech qayoqqa", "Nowhere"],
      ],
      answer: 1,
      why: [
        "Qo‘l issiqroq, shuning uchun u energiya beradi va soviydi, muz esa eriydi.",
        "The hand is warmer, so it gives energy away and cools, while the ice melts.",
      ],
    },
    {
      kind: "read",
      text: [
        "Uch yo‘l bor. O‘tkazuvchanlik: jism orqali. Konveksiya: isigan suyuqlik yoki gaz ko‘tariladi. Nurlanish: nur bilan, bo‘shliqdan ham o‘tadi.",
        "There are three ways. Conduction: through a body. Convection: warm liquid or gas rises. Radiation: as rays, even through empty space.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Issiq choydagi metall qoshiqning dastasi isidi. Bu qaysi yo‘l?",
        "The handle of a metal spoon in hot tea got warm. Which way is this?",
      ],
      choices: [
        ["Issiqlik o‘tkazuvchanlik", "Conduction"],
        ["Konveksiya", "Convection"],
        ["Nurlanish", "Radiation"],
      ],
      answer: 0,
      why: [
        "Issiqlik metall ichidagi zarralar orqali bir uchidan ikkinchisiga o‘tdi.",
        "The heat passed through the particles of the metal from one end to the other.",
      ],
    },
  ],
  "phys-current": [
    {
      kind: "read",
      text: [
        "Elektr toki — zaryadlangan zarralarning tartibli harakati. Simda bu elektronlar.",
        "Electric current is the ordered movement of charged particles. In a wire these are electrons.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kuchlanish (V) tokni “itaradi”. Tok kuchi (A) bir sekundda qancha zaryad o‘tishini ko‘rsatadi.",
        "Voltage (V) “pushes” the current. Current (A) shows how much charge passes in one second.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Tok kuchi qaysi birlikda o‘lchanadi?", "What unit measures current?"],
      choices: [
        ["Volt (V)", "Volt (V)"],
        ["Vatt (W)", "Watt (W)"],
        ["Amper (A)", "Ampere (A)"],
      ],
      answer: 2,
      why: [
        "Amper — tok kuchi birligi. Volt — kuchlanish, vatt — quvvat birligi.",
        "The ampere is the unit of current. The volt is for voltage and the watt for power.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tok faqat yopiq zanjirda oqadi. Metall tokni o‘tkazadi, plastmassa va rezina esa deyarli o‘tkazmaydi.",
        "Current flows only in a closed circuit. Metal conducts it, while plastic and rubber hardly do.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nega sim ustiga plastmassa qoplanadi?", "Why is a wire covered with plastic?"],
      choices: [
        ["Tok bizga o‘tib ketmasligi uchun", "So the current does not pass into us"],
        ["Tok tezroq oqishi uchun", "So the current flows faster"],
        ["Kuchlanish oshishi uchun", "So the voltage rises"],
      ],
      answer: 0,
      why: [
        "Plastmassa izolyator: u tokni deyarli o‘tkazmaydi va odamni himoya qiladi.",
        "Plastic is an insulator: it hardly conducts and protects people.",
      ],
    },
  ],
  "phys-ohm": [
    {
      kind: "read",
      text: [
        "Qarshilik tokning oqishiga to‘sqinlik qiladi. U omda (Ω) o‘lchanadi.",
        "Resistance holds the current back. It is measured in ohms (Ω).",
      ],
    },
    {
      kind: "read",
      text: [
        "Om qonuni: tok kuchi kuchlanishni qarshilikka bo‘lganiga teng.",
        "Ohm’s law: current equals voltage divided by resistance.",
      ],
      code: "I = U / R\nI = 12 V / 4 Ω = 3 A",
    },
    {
      kind: "quiz",
      prompt: [
        "Batareya 6 V, lampa qarshiligi 3 Ω. Tok kuchi qancha?",
        "The battery gives 6 V and the bulb has 3 Ω. What is the current?",
      ],
      choices: ["18 A", "2 A", "9 A"],
      answer: 1,
      why: ["I = 6 / 3 = 2 A.", "I = 6 / 3 = 2 A."],
    },
    {
      kind: "quiz",
      prompt: [
        "Kuchlanish o‘zgarmadi, qarshilik ikki marta oshdi. Tok kuchi qanday o‘zgaradi?",
        "The voltage stays the same and the resistance doubles. How does the current change?",
      ],
      choices: [
        ["Ikki marta oshadi", "It doubles"],
        ["O‘zgarmaydi", "It does not change"],
        ["Ikki marta kamayadi", "It halves"],
      ],
      answer: 2,
      why: [
        "Qarshilik katta bo‘lsa, tok shuncha kichik: I = U / R.",
        "The larger the resistance, the smaller the current: I = U / R.",
      ],
    },
  ],
  "phys-electric-safety": [
    {
      kind: "read",
      text: [
        "Rozetkadagi 220 V hayot uchun xavfli. Ho‘l teri tokni osonroq o‘tkazadi, shuning uchun ho‘l qo‘l bilan jihozga tegmang.",
        "The 220 V in a socket is dangerous to life. Wet skin conducts more easily, so do not touch devices with wet hands.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Zaryadlagich simining qoplamasi yorilgan. Nima qilasiz?",
        "The covering of a charger cable is cracked. What do you do?",
      ],
      choices: [
        ["Ehtiyot bo‘lib ishlataveraman", "Keep using it carefully"],
        ["Ishlatmayman, yangisiga almashtiraman", "Stop using it and replace it"],
        ["Qog‘oz bilan o‘rab qo‘yaman", "Wrap it in paper"],
      ],
      answer: 1,
      why: [
        "Yorilgan joydan tok odamga o‘tishi yoki yong‘in chiqishi mumkin.",
        "Current can reach a person through the crack, or a fire can start.",
      ],
    },
    {
      kind: "read",
      text: [
        "Avtomat o‘chirgich tok juda oshsa, zanjirni uzadi. U tez-tez o‘chsa, uni majburlab yoqmang: sababini elektrik tekshirsin.",
        "A circuit breaker cuts the circuit when the current is too high. If it keeps tripping, do not force it: let an electrician find the cause.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kimnidir tok ursa, unga tegmang. Avval elektrni shchitdan o‘chiring, keyin 103 ga qo‘ng‘iroq qiling.",
        "If someone is getting a shock, do not touch them. Switch the power off at the panel, then call an ambulance (103).",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Nega bitta uzaytirgichga isitgich, choynak va dazmolni birga ulab bo‘lmaydi?",
        "Why should a heater, a kettle and an iron not share one extension lead?",
      ],
      choices: [
        ["Umumiy tok oshib, sim qizib ketadi", "The total current rises and the cable overheats"],
        ["Jihozlar sekin ishlaydi, xolos", "The devices only run slower"],
        ["Kuchlanish 440 V ga chiqadi", "The voltage rises to 440 V"],
      ],
      answer: 0,
      why: [
        "Uchala jihoz ham katta tok oladi. Sim bunga mo‘ljallanmagan bo‘lsa, qiziydi va yong‘in xavfi tug‘iladi.",
        "All three draw a large current. If the cable is not made for it, it heats up and may cause a fire.",
      ],
    },
  ],
  "phys-sound": [
    {
      kind: "read",
      text: [
        "Tovush tebranishdan hosil bo‘ladi va moddada to‘lqin bo‘lib tarqaladi. Bo‘shliqda tovush yo‘q.",
        "Sound comes from vibration and travels through matter as a wave. There is no sound in empty space.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Ochiq kosmosda portlash ovozi nega eshitilmaydi?",
        "Why can an explosion not be heard in open space?",
      ],
      choices: [
        ["U yerda juda sovuq", "It is too cold there"],
        ["Tovushni tashiydigan modda yo‘q", "There is no matter to carry the sound"],
        ["Tovush juda sekin tarqaladi", "The sound travels too slowly"],
      ],
      answer: 1,
      why: [
        "Tovushga zarralar kerak. Kosmosda ular deyarli yo‘q.",
        "Sound needs particles. In space there are almost none.",
      ],
    },
    {
      kind: "read",
      text: [
        "Chastota (Hz) ohangni belgilaydi: ko‘p tebransa, tovush ingichka. Tebranish kengligi esa tovush kuchini belgilaydi.",
        "Frequency (Hz) sets the note: faster vibration means a higher note. The size of the vibration sets the loudness.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Do‘stingiz sizdan 340 m uzoqda qarsak chaldi. Tovush qancha vaqtda yetib keladi?",
        "A friend claps 340 m away from you. How long does the sound take to reach you?",
      ],
      code: "v = 340 m/s\nt = s / v",
      choices: ["1 s", "3 s", "10 s"],
      answer: 0,
      why: ["340 / 340 = 1 s.", "340 / 340 = 1 s."],
    },
  ],
  "phys-light": [
    {
      kind: "read",
      text: [
        "Yorug‘lik to‘g‘ri chiziq bo‘ylab tarqaladi. To‘siq uni ushlab qolsa, orqasida soya hosil bo‘ladi.",
        "Light travels in straight lines. When something blocks it, a shadow forms behind.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ko‘zguda yorug‘lik qaytadi: tushish burchagi qaytish burchagiga teng.",
        "A mirror reflects light: the angle in equals the angle out.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Nur ko‘zguga 30° burchak ostida tushdi. Qanday burchak ostida qaytadi?",
        "A ray hits a mirror at 30°. At what angle does it reflect?",
      ],
      choices: ["15°", "60°", "30°"],
      answer: 2,
      why: ["Tushish va qaytish burchaklari teng: 30°.", "The two angles are equal: 30°."],
    },
    {
      kind: "read",
      text: [
        "Yorug‘lik suvdan havoga yoki havodan shishaga o‘tganda yo‘nalishini o‘zgartiradi. Bu sinish deyiladi.",
        "Light changes direction when it passes from water to air or from air to glass. This is called refraction.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi buyum yorug‘lik sinishiga asoslangan?", "Which object relies on refraction?"],
      choices: [
        ["Lupa", "A magnifying glass"],
        ["Yassi ko‘zgu", "A flat mirror"],
        ["Qalin parda", "A thick curtain"],
      ],
      answer: 0,
      why: [
        "Lupa shishasi nurlarni sindirib, tasvirni kattalashtiradi. Ko‘zgu qaytaradi, parda to‘sadi.",
        "The lens bends the rays and enlarges the image. A mirror reflects and a curtain blocks.",
      ],
    },
  ],
  "phys-project": [
    {
      kind: "read",
      text: [
        "Tajriba o‘lchab bo‘ladigan savoldan boshlanadi. “Men tez yuramanmi?” o‘rniga “Sekundiga necha metr yuraman?” deb so‘rang.",
        "An experiment starts with a measurable question. Instead of “Am I fast?” ask “How many metres do I walk in a second?”",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi savolni o‘lchab tekshirish mumkin?",
        "Which question can you test by measuring?",
      ],
      choices: [
        ["Qaysi choynak chiroyliroq?", "Which teapot is prettier?"],
        [
          "Qopqoqli choynakda suv necha minutda soviydi?",
          "How many minutes does water take to cool in a covered teapot?",
        ],
        ["Choy yaxshimi yoki kofe?", "Is tea better than coffee?"],
      ],
      answer: 1,
      why: [
        "Vaqtni soat bilan, haroratni termometr bilan o‘lchasa bo‘ladi. Qolganlari — did masalasi.",
        "You can measure time with a clock and temperature with a thermometer. The others are a matter of taste.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kamida uch marta o‘lchang va o‘rtachasini oling. Shunda tasodifiy xatoning ta’siri kamayadi.",
        "Measure at least three times and take the average. This reduces the effect of random error.",
      ],
      code: "t = (19 + 21 + 20) / 3 = 20 s",
    },
    {
      kind: "quiz",
      prompt: [
        "Qopqoqning ta’sirini tekshiryapsiz. Nimani o‘zgartirasiz?",
        "You are testing the effect of a lid. What do you change?",
      ],
      choices: [
        ["Faqat qopqoqni", "Only the lid"],
        ["Qopqoq va suv miqdorini", "The lid and the amount of water"],
        ["Hammasini birdan", "Everything at once"],
      ],
      answer: 0,
      why: [
        "Ikki narsani birga o‘zgartirsangiz, natijaga qaysi biri ta’sir qilganini bilolmaysiz.",
        "If you change two things together, you cannot tell which one caused the result.",
      ],
    },
  ],
};
