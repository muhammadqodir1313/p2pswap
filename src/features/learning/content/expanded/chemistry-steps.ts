import type { LessonStep } from "../course/types";

/**
 * Chemistry course in the step format (docs/science-courses/). The published lesson text and its
 * server-checked question come after these steps. `code` is shared by both languages: formulas and
 * numbers only. No step describes a hazardous experiment.
 */
export const chemistrySteps: Readonly<Record<string, readonly LessonStep[]>> = {
  "chem-states": [
    {
      kind: "read",
      text: [
        "Hamma narsa mayda zarralardan iborat. Moddaning holati shu zarralar qanday joylashganiga bog‘liq.",
        "Everything is made of tiny particles. The state of matter depends on how they are arranged.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qattiq: zarralar zich, o‘rnida tebranadi. Suyuq: yaqin, lekin siljiydi. Gaz: uzoqda, erkin uchadi.",
        "Solid: packed close, vibrating in place. Liquid: close but sliding. Gas: far apart, flying freely.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi holatda modda butun idishni to‘ldiradi?",
        "In which state does matter fill the whole container?",
      ],
      choices: [
        ["Qattiq", "Solid"],
        ["Suyuq", "Liquid"],
        ["Gaz", "Gas"],
      ],
      answer: 2,
      why: [
        "Gaz zarralari erkin uchadi va bor joyning hammasiga tarqaladi.",
        "Gas particles fly freely and spread through all the space there is.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Isitilganda zarralar bilan nima bo‘ladi?",
        "What happens to the particles when matter is heated?",
      ],
      choices: [
        ["Tezroq harakatlanadi", "They move faster"],
        ["Kattalashadi", "They get bigger"],
        ["To‘xtab qoladi", "They stop"],
      ],
      answer: 0,
      why: [
        "Harorat — zarralar harakatining o‘lchovi. Shuning uchun muz isiganda eriydi.",
        "Temperature is a measure of particle motion. That is why ice melts when it warms.",
      ],
    },
  ],
  "chem-mixtures": [
    {
      kind: "read",
      text: [
        "Sof modda bitta moddadan iborat. Aralashmada bir nechta modda bor va har biri o‘z xossasini saqlaydi.",
        "A pure substance is one substance. A mixture holds several, and each keeps its own properties.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi biri aralashma?", "Which one is a mixture?"],
      choices: [
        ["Distillangan suv", "Distilled water"],
        ["Havo", "Air"],
        ["Toza temir", "Pure iron"],
      ],
      answer: 1,
      why: [
        "Havoda azot, kislorod va boshqa gazlar aralashgan.",
        "Air is a mix of nitrogen, oxygen and other gases.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ajratish uchun farqni toping: zarra kattaligi bo‘lsa — filtr, magnit xossasi bo‘lsa — magnit, erigan modda bo‘lsa — bug‘latish.",
        "To separate, find a difference: particle size means a filter, magnetism means a magnet, a dissolved solid means evaporation.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Loyqa suvdagi qumni qanday ajratasiz?",
        "How do you separate sand from muddy water?",
      ],
      choices: [
        ["Filtrlab", "By filtering"],
        ["Magnit bilan", "With a magnet"],
        ["Muzlatib", "By freezing"],
      ],
      answer: 0,
      why: [
        "Qum zarralari filtr teshigidan katta, suv esa o‘tib ketadi.",
        "Sand grains are larger than the holes in the filter, and water passes through.",
      ],
    },
  ],
  "chem-changes": [
    {
      kind: "read",
      text: [
        "Fizik o‘zgarishda modda o‘sha-o‘sha qoladi. Kimyoviy o‘zgarishda esa yangi modda hosil bo‘ladi.",
        "In a physical change the substance stays the same. In a chemical change a new substance forms.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qog‘ozni yirtdingiz. Bu qanday o‘zgarish?",
        "You tore a sheet of paper. What kind of change is it?",
      ],
      choices: [
        ["Fizik", "Physical"],
        ["Kimyoviy", "Chemical"],
        ["Hech qanday o‘zgarish yo‘q", "No change at all"],
      ],
      answer: 0,
      why: [
        "Bo‘laklar hali ham qog‘oz. Yangi modda paydo bo‘lmadi.",
        "The pieces are still paper. No new substance appeared.",
      ],
    },
    {
      kind: "read",
      text: [
        "Belgilar: rang o‘zgarishi, gaz, cho‘kma, yangi hid, issiqlik yoki yorug‘lik. Lekin bitta belgi hali isbot emas.",
        "Signs: a new colour, gas, a solid settling, a new smell, heat or light. But one sign alone is not proof.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Suv qaynab, pufakchalar chiqdi. Bu kimyoviy o‘zgarishmi?",
        "Water boiled and bubbles appeared. Is it a chemical change?",
      ],
      choices: [
        ["Ha, chunki gaz chiqdi", "Yes, because gas came out"],
        ["Ha, chunki harorat yuqori", "Yes, because it is hot"],
        ["Yo‘q, bug‘ ham suvning o‘zi", "No, the vapour is still water"],
      ],
      answer: 2,
      why: [
        "Suv faqat holatini o‘zgartirdi. Bug‘ sovisa, yana suvga aylanadi.",
        "Water only changed state. When the vapour cools, it becomes water again.",
      ],
    },
  ],
  "chem-atoms": [
    {
      kind: "read",
      text: [
        "Atom markazida yadro bor. Unda protonlar (+) va neytronlar (zaryadsiz) turadi.",
        "At the centre of an atom is the nucleus. It holds protons (+) and neutrons (no charge).",
      ],
    },
    {
      kind: "read",
      text: [
        "Yadro atrofida manfiy zaryadli elektronlar harakatlanadi. Neytral atomda elektronlar soni protonlar soniga teng.",
        "Negatively charged electrons move around the nucleus. A neutral atom has as many electrons as protons.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi zarra manfiy zaryadli?", "Which particle has a negative charge?"],
      choices: [
        ["Proton", "Proton"],
        ["Elektron", "Electron"],
        ["Neytron", "Neutron"],
      ],
      answer: 1,
      why: [
        "Elektron manfiy, proton musbat, neytronning zaryadi yo‘q.",
        "The electron is negative, the proton is positive and the neutron has no charge.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Neytral kislorod atomida 8 ta elektron bor. Protonlar nechta?",
        "A neutral oxygen atom has 8 electrons. How many protons does it have?",
      ],
      choices: ["4", "16", "8"],
      answer: 2,
      why: [
        "Zaryadlar tenglashishi kerak: 8 proton va 8 elektron.",
        "The charges must balance: 8 protons and 8 electrons.",
      ],
    },
  ],
  "chem-elements": [
    {
      kind: "read",
      text: [
        "Element — protonlari soni bir xil atomlar turi. 1 ta proton — vodorod, 6 ta — uglerod, 8 ta — kislorod.",
        "An element is a kind of atom with the same number of protons. 1 proton is hydrogen, 6 is carbon, 8 is oxygen.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Atom yadrosida 6 ta proton bor. Bu qaysi element?",
        "An atom has 6 protons in its nucleus. Which element is it?",
      ],
      choices: [
        ["Vodorod", "Hydrogen"],
        ["Kislorod", "Oxygen"],
        ["Uglerod", "Carbon"],
      ],
      answer: 2,
      why: ["Uglerodning tartib raqami 6.", "The atomic number of carbon is 6."],
    },
    {
      kind: "read",
      text: [
        "Belgida birinchi harf katta, ikkinchisi kichik. Shuning uchun Co va CO boshqa-boshqa narsa.",
        "In a symbol the first letter is a capital and the second is small. So Co and CO are different things.",
      ],
      code: "Co\nCO = C + O",
    },
    {
      kind: "quiz",
      prompt: ["Temirning belgisi qaysi?", "Which is the symbol for iron?"],
      choices: ["Fe", "Te", "Ti"],
      answer: 0,
      why: [
        "Fe lotincha ferrum so‘zidan olingan. Te — tellur, Ti — titan.",
        "Fe comes from the Latin word ferrum. Te is tellurium and Ti is titanium.",
      ],
    },
  ],
  "chem-periodic": [
    {
      kind: "read",
      text: [
        "Davriy jadvalda elementlar protonlar soni bo‘yicha tartiblangan. Qator — davr, ustun — guruh.",
        "The periodic table orders elements by number of protons. A row is a period and a column is a group.",
      ],
    },
    {
      kind: "read",
      text: [
        "Bitta asosiy guruhdagi elementlarning tashqi elektronlari soni teng, shuning uchun ular o‘xshash reaksiyalarga kirishadi.",
        "Elements in one main group have equal numbers of outer electrons, so they react in similar ways.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Litiy (Li) 1-guruhda. Xossasi qaysi elementga ko‘proq o‘xshaydi?",
        "Lithium (Li) is in group 1. Which element does it resemble most?",
      ],
      choices: [
        ["Natriy (Na), 1-guruh", "Sodium (Na), group 1"],
        ["Xlor (Cl), 17-guruh", "Chlorine (Cl), group 17"],
        ["Neon (Ne), 18-guruh", "Neon (Ne), group 18"],
      ],
      answer: 0,
      why: [
        "Li va Na bitta guruhda: ikkalasida ham bittadan tashqi elektron bor.",
        "Li and Na share a group: each has one outer electron.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nega neon deyarli reaksiyaga kirishmaydi?", "Why does neon hardly react?"],
      choices: [
        ["U juda og‘ir", "It is very heavy"],
        ["Tashqi elektron qavati to‘lgan", "Its outer electron shell is full"],
        ["Unda proton yo‘q", "It has no protons"],
      ],
      answer: 1,
      why: [
        "Tashqi qavati to‘la atomga elektron olish ham, berish ham shart emas.",
        "An atom with a full outer shell does not need to take or give electrons.",
      ],
    },
  ],
  "chem-molecules": [
    {
      kind: "read",
      text: [
        "Metallmas atomlar elektronlarni o‘rtaga qo‘yadi. Umumiy elektron jufti ularni ushlab turadi — bu kovalent bog‘.",
        "Non-metal atoms share electrons. The shared pair holds them together, and this is a covalent bond.",
      ],
    },
    {
      kind: "read",
      text: [
        "Shunday bog‘langan atomlar guruhi — molekula. Suvda bitta kislorod va ikkita vodorod bor.",
        "A group of atoms joined this way is a molecule. Water has one oxygen and two hydrogens.",
      ],
      code: "H − O − H",
    },
    {
      kind: "quiz",
      prompt: [
        "Karbonat angidrid CO₂ molekulasida nechta atom bor?",
        "How many atoms are in one molecule of carbon dioxide, CO₂?",
      ],
      choices: ["2", "3", "4"],
      answer: 1,
      why: [
        "1 ta uglerod va 2 ta kislorod: jami 3 ta atom.",
        "1 carbon and 2 oxygens make 3 atoms in all.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Kovalent bog‘ nima?", "What is a covalent bond?"],
      choices: [
        ["Atomlarning yelimlanishi", "Atoms being glued"],
        ["Yadrolarning qo‘shilib ketishi", "Nuclei merging"],
        ["Umumiy elektron jufti", "A shared pair of electrons"],
      ],
      answer: 2,
      why: [
        "Ikkala atom ham umumiy elektronlarni o‘ziga tortadi va shu bilan birga turadi.",
        "Both atoms attract the shared electrons, and that keeps them together.",
      ],
    },
  ],
  "chem-ions": [
    {
      kind: "read",
      text: [
        "Atom elektron bersa, musbat ionga aylanadi. Elektron olsa, manfiy ionga aylanadi.",
        "An atom that gives an electron becomes a positive ion. One that takes an electron becomes a negative ion.",
      ],
      code: "Na → Na⁺ + e⁻\nCl + e⁻ → Cl⁻",
    },
    {
      kind: "quiz",
      prompt: [
        "Xlor atomi bitta elektron oldi. Zaryadi qanday bo‘ldi?",
        "A chlorine atom took one electron. What is its charge now?",
      ],
      choices: ["+1", "0", "−1"],
      answer: 2,
      why: [
        "Elektron manfiy zaryadli. Bittasi ortiqcha bo‘lsa, zaryad −1.",
        "An electron is negative. One extra electron makes the charge −1.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qarama-qarshi zaryadlar tortishadi. Na⁺ va Cl⁻ shunday birikib, osh tuzini hosil qiladi. Bu ion bog‘.",
        "Opposite charges attract. Na⁺ and Cl⁻ join this way to form table salt. This is an ionic bond.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Nega sho‘r suv tok o‘tkazadi?", "Why does salt water conduct electricity?"],
      choices: [
        ["Unda erkin harakatlanadigan ionlar bor", "It has ions that move freely"],
        ["Suv sovuqroq bo‘ladi", "The water is colder"],
        ["Tuz magnit xossasiga ega", "Salt is magnetic"],
      ],
      answer: 0,
      why: [
        "Tok — zaryadlangan zarralar harakati. Erigan tuzdagi ionlar shu ishni bajaradi.",
        "Current is the movement of charged particles. The ions from dissolved salt do that job.",
      ],
    },
  ],
  "chem-formulas": [
    {
      kind: "read",
      text: [
        "Belgidan keyingi kichik son — indeks. U shu element atomlari sonini bildiradi. Yozilmagan bo‘lsa, 1 ga teng.",
        "The small number after a symbol is a subscript. It counts the atoms of that element. If it is missing, it equals 1.",
      ],
      code: "H₂O → H: 2, O: 1",
    },
    {
      kind: "quiz",
      prompt: [
        "Ammiak NH₃ da nechta vodorod atomi bor?",
        "How many hydrogen atoms are in ammonia, NH₃?",
      ],
      choices: ["3", "1", "4"],
      answer: 0,
      why: ["H dan keyingi indeks 3 ga teng.", "The subscript after H is 3."],
    },
    {
      kind: "read",
      text: [
        "Formula oldidagi katta son — koeffitsiyent. U molekulalar sonini bildiradi va hamma atomga ko‘paytiriladi.",
        "The large number in front is a coefficient. It counts molecules and multiplies every atom.",
      ],
      code: "3 H₂O → H: 6, O: 3",
    },
    {
      kind: "quiz",
      prompt: [
        "2 H₂O da jami nechta vodorod atomi bor?",
        "How many hydrogen atoms are there in total in 2 H₂O?",
      ],
      choices: ["2", "4", "3"],
      answer: 1,
      why: [
        "2 ta molekula, har birida 2 ta H: 2 × 2 = 4.",
        "2 molecules with 2 H each: 2 × 2 = 4.",
      ],
    },
  ],
  "chem-equations": [
    {
      kind: "read",
      text: [
        "Reaksiyada atomlar yo‘qolmaydi, faqat qayta guruhlanadi. Shuning uchun tenglamaning ikki tomonida atomlar soni teng.",
        "Atoms are not lost in a reaction, they only regroup. So both sides of an equation have equal numbers of atoms.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Bu yozuvda qaysi element teng emas?", "Which element is not balanced here?"],
      code: "H₂ + O₂ → H₂O",
      choices: [
        ["Vodorod", "Hydrogen"],
        ["Kislorod", "Oxygen"],
        ["Hammasi teng", "All are balanced"],
      ],
      answer: 1,
      why: [
        "Chapda 2 ta kislorod, o‘ngda 1 ta.",
        "There are 2 oxygens on the left and 1 on the right.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tenglash uchun faqat formula oldidagi koeffitsiyentni o‘zgartiring. Indeksga tegmang: aks holda modda boshqa bo‘lib qoladi.",
        "To balance, change only the coefficient in front of a formula. Leave subscripts alone, or it becomes another substance.",
      ],
      code: "2 H₂ + O₂ → 2 H₂O",
    },
    {
      kind: "quiz",
      prompt: [
        "Azot vodorod bilan ammiak hosil qiladi. Bo‘sh joyga qaysi son mos?",
        "Nitrogen and hydrogen form ammonia. Which number fits the gap?",
      ],
      code: "N₂ + __ H₂ → 2 NH₃",
      choices: ["1", "2", "3"],
      answer: 2,
      why: [
        "O‘ngda 2 × 3 = 6 ta H bor. Chapda ham 6 ta bo‘lishi uchun 3 ta H₂ kerak.",
        "The right side has 2 × 3 = 6 H. To get 6 on the left you need 3 H₂.",
      ],
    },
  ],
  "chem-mass": [
    {
      kind: "read",
      text: [
        "Reaksiyaga kirishgan moddalar massasi hosil bo‘lgan moddalar massasiga teng.",
        "The mass of what reacts equals the mass of what forms.",
      ],
      code: "C + O₂ → CO₂\n12 g + 32 g = 44 g",
    },
    {
      kind: "quiz",
      prompt: [
        "4 g vodorod 32 g kislorod bilan to‘liq birikdi. Necha gramm suv hosil bo‘ldi?",
        "4 g of hydrogen combined fully with 32 g of oxygen. How many grams of water formed?",
      ],
      choices: ["36 g", "28 g", "32 g"],
      answer: 0,
      why: ["4 + 32 = 36 g.", "4 + 32 = 36 g."],
    },
    {
      kind: "read",
      text: [
        "O‘tin yonsa, ozgina kul qoladi. Massa yo‘qolmadi: karbonat angidrid va suv bug‘i havoga chiqib ketdi.",
        "When wood burns, a little ash remains. The mass is not lost: carbon dioxide and water vapour went into the air.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Yopiq idishda reaksiya ketdi va gaz hosil bo‘ldi. Idishning umumiy massasi qanday o‘zgaradi?",
        "A reaction in a closed vessel made a gas. How does the total mass of the vessel change?",
      ],
      choices: [
        ["Kamayadi", "It falls"],
        ["O‘zgarmaydi", "It does not change"],
        ["Ortadi", "It grows"],
      ],
      answer: 1,
      why: [
        "Gaz idish ichida qoldi, hech qanday atom chiqib ketmadi.",
        "The gas stayed inside, so no atoms left the vessel.",
      ],
    },
  ],
  "chem-rate": [
    {
      kind: "read",
      text: [
        "Reaksiya uchun zarralar yetarli energiya bilan to‘qnashishi kerak. To‘qnashuv ko‘paysa, reaksiya tezlashadi.",
        "To react, particles must collide with enough energy. More collisions make a faster reaction.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Nega ovqat muzlatkichda sekinroq buziladi?",
        "Why does food spoil more slowly in a fridge?",
      ],
      choices: [
        ["U yerda qorong‘i", "It is dark there"],
        ["Past haroratda reaksiyalar sekinlashadi", "Reactions slow down at a low temperature"],
        ["Muzlatkichda kislorod yo‘q", "There is no oxygen in a fridge"],
      ],
      answer: 1,
      why: [
        "Sovuqda zarralar sekin harakatlanadi va kamroq to‘qnashadi. Mikroblar ham sekin ko‘payadi.",
        "In the cold, particles move slowly and collide less often. Microbes also multiply slowly.",
      ],
    },
    {
      kind: "read",
      text: [
        "Yana uch omil: konsentratsiya, tegish yuzasi va katalizator. Katalizator tezlashtiradi, lekin o‘zi sarflanmaydi.",
        "Three more factors: concentration, contact surface and a catalyst. A catalyst speeds things up but is not used up.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Tanamizda katalizator vazifasini nima bajaradi?",
        "What acts as a catalyst in our bodies?",
      ],
      choices: [
        ["Suv", "Water"],
        ["Osh tuzi", "Table salt"],
        ["Fermentlar", "Enzymes"],
      ],
      answer: 2,
      why: [
        "Fermentlar, masalan so‘lakdagi ferment, ovqat parchalanishini tezlashtiradi.",
        "Enzymes, such as the one in saliva, speed up the breakdown of food.",
      ],
    },
  ],
  "chem-concentration": [
    {
      kind: "read",
      text: [
        "Eritma — erigan modda va erituvchi. Sho‘r suvda tuz erigan modda, suv esa erituvchi.",
        "A solution is a solute and a solvent. In salt water, salt is the solute and water is the solvent.",
      ],
    },
    {
      kind: "read",
      text: [
        "Massa ulushi: erigan modda massasini butun eritma massasiga bo‘lamiz. Eritma massasi — suv va erigan modda yig‘indisi.",
        "Mass fraction: divide the mass of the solute by the mass of the whole solution, which is water plus solute.",
      ],
      code: "w = m₁ / m₂ × 100%\nw = 10 / (10 + 90) × 100% = 10%",
    },
    {
      kind: "quiz",
      prompt: [
        "5 g tuz 95 g suvda eritildi. Eritma massasi qancha?",
        "5 g of salt is dissolved in 95 g of water. What is the mass of the solution?",
      ],
      choices: ["90 g", "95 g", "100 g"],
      answer: 2,
      why: [
        "Tuz yo‘qolmadi, u suvning ichida: 5 + 95 = 100 g.",
        "The salt did not vanish, it is in the water: 5 + 95 = 100 g.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Shu eritmada tuzning massa ulushi qancha?",
        "What is the mass fraction of salt in that solution?",
      ],
      choices: ["5%", "95%", "19%"],
      answer: 0,
      why: ["5 / 100 × 100% = 5%.", "5 / 100 × 100% = 5%."],
    },
  ],
  "chem-acids": [
    {
      kind: "read",
      text: [
        "pH eritmaning kislotali yoki ishqoriyligini ko‘rsatadi. 7 dan kichik — kislotali, 7 — neytral, 7 dan katta — ishqoriy.",
        "pH shows whether a solution is acidic or basic. Below 7 is acidic, 7 is neutral, above 7 is basic.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Sovunli suvning pH qiymati taxminan 9. U qanday?",
        "Soapy water has a pH of about 9. What is it?",
      ],
      choices: [
        ["Ishqoriy", "Basic"],
        ["Kislotali", "Acidic"],
        ["Neytral", "Neutral"],
      ],
      answer: 0,
      why: [
        "9 soni 7 dan katta, demak eritma ishqoriy.",
        "9 is above 7, so the solution is basic.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kislota va asos bir-birini neytrallaydi: tuz va suv hosil bo‘ladi.",
        "An acid and a base neutralise each other: a salt and water form.",
      ],
      code: "HCl + NaOH → NaCl + H₂O",
    },
    {
      kind: "read",
      text: [
        "Kuchli kislota ham, kuchli ishqor ham terini kuydiradi. Tozalash vositalarini bir-biriga hech qachon aralashtirmang.",
        "Strong acids and strong bases both burn skin. Never mix cleaning products with each other.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Nega ikki xil tozalash vositasini aralashtirib bo‘lmaydi?",
        "Why must two cleaning products not be mixed?",
      ],
      choices: [
        ["Rangi xunuk bo‘lib qoladi", "The colour turns ugly"],
        ["Zaharli gaz chiqishi mumkin", "They can give off a poisonous gas"],
        ["Tezroq tugab qoladi", "They run out sooner"],
      ],
      answer: 1,
      why: [
        "Vositalar o‘zaro reaksiyaga kirishib, nafas yo‘llari uchun xavfli gaz chiqarishi mumkin.",
        "They can react with each other and release a gas that is dangerous to breathe.",
      ],
    },
  ],
  "chem-project": [
    {
      kind: "read",
      text: [
        "Tanish moddani to‘rtta savol bilan tasvirlang: formulasi, sof yoki aralashma, holati, eritmasining pH qiymati.",
        "Describe a familiar substance with four questions: its formula, pure or mixture, its state and the pH of its solution.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Osh tuzining formulasi qaysi?", "What is the formula of table salt?"],
      choices: ["H₂O", "NaCl", "CO₂"],
      answer: 1,
      why: [
        "Osh tuzi natriy va xlordan iborat: NaCl.",
        "Table salt is made of sodium and chlorine: NaCl.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Oshxonadagi sirka nima?", "What is kitchen vinegar?"],
      choices: [
        ["Sof modda", "A pure substance"],
        ["Kimyoviy element", "A chemical element"],
        ["Sirka kislotasi va suv aralashmasi", "A mixture of acetic acid and water"],
      ],
      answer: 2,
      why: [
        "Yorlig‘ida foiz yozilgan bo‘ladi, masalan 9%. Qolgan qismi asosan suv.",
        "The label shows a percentage, such as 9%. The rest is mostly water.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ma’lumotni yorliqdan va darslikdan oling. Moddani ta’mi yoki hidi bilan tekshirmang, yorliqsiz idishni ochmang.",
        "Take the facts from the label and a textbook. Do not test by taste or smell, and do not open an unlabelled container.",
      ],
    },
  ],
};
