import type { ExpansionModule } from "./types.ts";

// School-level chemistry from zero (docs/science-courses/). Activities are safe observations with
// food, water and paper: no lesson describes a hazardous experiment or a synthesis. Atomic masses in the samples are rounded to whole numbers.
export const chemistryModules: ExpansionModule[] = [
  {
    id: "chem-matter",
    title: ["Modda", "Matter"],
    lessons: [
      {
        id: "chem-states",
        title: ["Modda va uning holatlari", "Matter and its states"],
        objective: [
          "Qattiq, suyuq va gaz holatlarini zarralar joylashuvi orqali tushuntiring.",
          "Explain solids, liquids and gases through how their particles are arranged.",
        ],
        explanation: [
          "Atrofdagi hamma narsa moddadan, modda esa juda mayda zarralardan iborat. Qattiq jismda zarralar zich joylashadi va o‘rnida tebranadi, shuning uchun shakl ham, hajm ham saqlanadi. Suyuqlikda zarralar yaqin, lekin bir-birining yonidan siljiydi: hajm saqlanadi, shakl idishga moslashadi. Gazda zarralar uzoqda va erkin uchadi: gaz butun idishni to‘ldiradi. Isitilganda zarralar tezroq harakatlanadi. Oddiy bosimda muz 0 °C da eriydi, suv 100 °C da qaynaydi.",
          "Everything around us is made of matter, and matter is made of tiny particles. In a solid, particles are packed close and vibrate in place, so both shape and volume stay. In a liquid, particles are close but slide past each other: the volume stays, the shape follows the container. In a gas, particles are far apart and fly freely, so a gas fills the whole container. Heating makes particles move faster. At normal pressure ice melts at 0 °C and water boils at 100 °C.",
        ],
        example: {
          caption: ["Suvning uch holati", "The three states of water"],
          rows: [
            [
              ["Muz", "Ice"],
              [
                "Zarralar tartibli joylashgan. Shakli va hajmi bor.",
                "Particles sit in order. It has its own shape and volume.",
              ],
            ],
            [
              ["Suv", "Water"],
              [
                "Zarralar siljiydi. Hajmi bor, shakli stakanga moslashadi.",
                "Particles slide. It has a volume and takes the shape of the glass.",
              ],
            ],
            [
              ["Suv bug‘i", "Water vapour"],
              [
                "Zarralar erkin uchadi. Butun xonaga tarqaladi.",
                "Particles fly freely. It spreads through the whole room.",
              ],
            ],
          ],
        },
        activity: [
          "Likopchaga muz bo‘lagini qo‘ying va har 5 minutda ko‘rganingizni yozing. Zarralar bilan nima sodir bo‘layotganini uch gapda tushuntiring.",
          "Put an ice cube on a saucer and write what you see every 5 minutes. Explain in three sentences what is happening to the particles.",
        ],
        question: {
          prompt: [
            "Muz erib suvga aylandi. Nima o‘zgardi?",
            "Ice melted into water. What changed?",
          ],
          options: [
            [
              "Zarralarning joylashuvi va harakati",
              "The arrangement and movement of the particles",
            ],
            ["Zarralar boshqa moddaga aylandi", "The particles became a different substance"],
            ["Zarralar soni ko‘paydi", "The number of particles grew"],
          ],
          explanation: [
            "Muz ham, suv ham bir xil zarralardan iborat. Faqat ular endi erkinroq siljiydi.",
            "Ice and water are made of the same particles. They simply move more freely now.",
          ],
        },
        summary: [
          "Moddaning holati zarralar qanday joylashgani va harakatlanishiga bog‘liq.",
          "The state of matter depends on how its particles are arranged and move.",
        ],
        minutes: 8,
      },
      {
        id: "chem-mixtures",
        title: ["Sof modda va aralashma", "Pure substances and mixtures"],
        objective: [
          "Sof moddani aralashmadan farqlang va mos ajratish usulini tanlang.",
          "Tell a pure substance from a mixture and choose a way to separate it.",
        ],
        explanation: [
          "Sof modda bitta turdagi moddadan iborat, masalan distillangan suv yoki toza osh tuzi. Aralashmada esa ikki yoki undan ko‘p modda birga turadi va har biri o‘z xossasini saqlaydi. Ba’zi aralashmalarda qismlar ko‘rinib turadi: qum va suv. Ba’zilari bir xil ko‘rinadi: sho‘r suv yoki havo. Aralashmani ajratish uchun qismlarning farqidan foydalanamiz: zarra kattaligi, qaynash harorati, magnitga tortilishi.",
          "A pure substance contains only one kind of substance, such as distilled water or clean table salt. A mixture holds two or more substances together, and each keeps its own properties. In some mixtures you can see the parts: sand and water. Others look uniform: salt water or air. To separate a mixture, we use a difference between its parts: particle size, boiling point or attraction to a magnet.",
        ],
        example: {
          caption: ["Aralashma va ajratish usuli", "Mixture and way to separate it"],
          rows: [
            [
              ["Qum va suv", "Sand and water"],
              [
                "Filtrlash: suv o‘tadi, qum filtrda qoladi.",
                "Filtering: water passes, sand stays on the filter.",
              ],
            ],
            [
              ["Temir qirindisi va qum", "Iron filings and sand"],
              ["Magnit: faqat temir tortiladi.", "A magnet: only the iron is attracted."],
            ],
            [
              ["Suv va yog‘", "Water and oil"],
              [
                "Tindirish: yog‘ yuqoriga chiqadi, uni quyib olish mumkin.",
                "Settling: the oil rises and can be poured off.",
              ],
            ],
          ],
        },
        activity: [
          "Bir qoshiq osh tuzini suvda eriting, yassi likopchaga quying va bir necha kun deraza yoniga qo‘ying. Suv bug‘langach, nima qolganini yozing.",
          "Dissolve a spoon of table salt in water, pour it into a flat saucer and leave it by a window for a few days. Write what remains when the water is gone.",
        ],
        question: {
          prompt: [
            "Suvda erigan tuzni qanday qaytarib olasiz?",
            "How can you get dissolved salt back from water?",
          ],
          options: [
            ["Filtr qog‘ozidan o‘tkazaman", "Pass it through filter paper"],
            ["Magnit tutaman", "Hold a magnet to it"],
            ["Suvni bug‘lataman", "Evaporate the water"],
          ],
          explanation: [
            "Erigan tuz zarralari filtr teshigidan ham o‘tib ketadi. Suv bug‘lansa, tuz idishda qoladi.",
            "Dissolved salt particles pass even through a filter. When the water evaporates, the salt stays in the dish.",
          ],
        },
        summary: [
          "Aralashmadagi moddalar xossasini saqlaydi, shuning uchun ularni shu xossalar farqi bilan ajratamiz.",
          "Substances in a mixture keep their properties, so we separate them by the differences.",
        ],
        minutes: 8,
      },
      {
        id: "chem-changes",
        title: ["Fizik va kimyoviy o‘zgarish", "Physical and chemical change"],
        objective: [
          "Yangi modda hosil bo‘lgan-bo‘lmaganiga qarab o‘zgarish turini aniqlang.",
          "Decide the type of change by checking whether a new substance formed.",
        ],
        explanation: [
          "Fizik o‘zgarishda modda o‘sha-o‘sha qoladi, faqat shakli yoki holati o‘zgaradi: qog‘oz yirtiladi, muz eriydi, shakar suvda eriydi. Kimyoviy o‘zgarishda esa boshqa xossali yangi modda hosil bo‘ladi: temir zanglaydi, qog‘oz yonadi, sut achiydi. Kimyoviy o‘zgarishning belgilari: rang o‘zgarishi, gaz chiqishi, cho‘kma tushishi, hid paydo bo‘lishi, issiqlik yoki yorug‘lik ajralishi. Bitta belgi hali isbot emas: suv qaynaganda ham pufak chiqadi, lekin u suvligicha qoladi.",
          "In a physical change the substance stays the same and only its shape or state changes: paper tears, ice melts, sugar dissolves in water. In a chemical change a new substance with different properties forms: iron rusts, paper burns, milk sours. Signs of a chemical change are a new colour, gas, a solid settling out, a new smell, and heat or light. One sign is not proof: boiling water makes bubbles too, yet it is still water.",
        ],
        example: {
          caption: ["Qaysi biri yangi modda berdi?", "Which one made a new substance?"],
          rows: [
            [
              ["Sham erishi", "Wax melting"],
              ["Fizik: mum qotsa, yana o‘sha mum.", "Physical: when it sets, it is the same wax."],
            ],
            [
              ["Sham yonishi", "Wax burning"],
              [
                "Kimyoviy: mum bug‘i kislorod bilan karbonat angidrid va suv hosil qiladi.",
                "Chemical: wax vapour and oxygen form carbon dioxide and water.",
              ],
            ],
            [
              ["Olma qorayishi", "An apple browning"],
              [
                "Kimyoviy: kesilgan joydagi moddalar kislorod bilan birikadi.",
                "Chemical: substances on the cut surface combine with oxygen.",
              ],
            ],
          ],
        },
        activity: [
          "Oshxonada bir kun davomida ko‘rgan oltita o‘zgarishni yozing. Har birini fizik yoki kimyoviy deb belgilang va sababini ayting.",
          "Write down six changes you see in the kitchen during a day. Mark each as physical or chemical and give your reason.",
        ],
        question: {
          prompt: ["Qaysi biri kimyoviy o‘zgarish?", "Which one is a chemical change?"],
          options: [
            ["Shakarning suvda erishi", "Sugar dissolving in water"],
            ["Temir mixning zanglashi", "An iron nail rusting"],
            ["Shisha idishning sinishi", "A glass jar breaking"],
          ],
          explanation: [
            "Zang — temirdan butunlay boshqa xossali yangi modda. Qolgan ikkitasida modda o‘zgarmaydi.",
            "Rust is a new substance with properties quite unlike iron. In the other two the substance stays the same.",
          ],
        },
        summary: [
          "Yangi modda hosil bo‘lsa — kimyoviy o‘zgarish, bo‘lmasa — fizik.",
          "If a new substance forms, the change is chemical. If not, it is physical.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "chem-atom",
    title: ["Atom", "The atom"],
    lessons: [
      {
        id: "chem-atoms",
        title: ["Atom tuzilishi", "Structure of the atom"],
        objective: [
          "Atomni proton, neytron va elektronlar orqali tasvirlang.",
          "Describe an atom by its protons, neutrons and electrons.",
        ],
        explanation: [
          "Atom markazida yadro bor. Yadroda musbat zaryadli protonlar va zaryadsiz neytronlar turadi. Yadro atrofida manfiy zaryadli elektronlar harakatlanadi. Atom neytral bo‘ladi, chunki elektronlar soni protonlar soniga teng. Atom massasining deyarli hammasi yadroda, lekin yadro atomdan taxminan 100 000 marta kichik. Elektronlar yadro atrofida qavatlarga joylashadi. Eng tashqi qavatdagi elektronlar atom boshqalar bilan qanday bog‘lanishini belgilaydi.",
          "At the centre of an atom is the nucleus. It holds protons with a positive charge and neutrons with no charge. Electrons with a negative charge move around it. An atom is neutral because it has as many electrons as protons. Almost all of its mass is in the nucleus, yet the nucleus is about 100,000 times smaller than the atom. Electrons sit in shells around the nucleus. Those in the outermost shell decide how the atom bonds with others.",
        ],
        example: {
          caption: ["Atomning uch zarrasi", "The three particles of an atom"],
          rows: [
            [
              ["Proton", "Proton"],
              ["Yadroda, zaryadi +1", "In the nucleus, charge +1"],
            ],
            [
              ["Neytron", "Neutron"],
              ["Yadroda, zaryadi 0", "In the nucleus, charge 0"],
            ],
            [
              ["Elektron", "Electron"],
              [
                "Yadro atrofida, zaryadi −1, massasi juda kichik",
                "Around the nucleus, charge −1, with a tiny mass",
              ],
            ],
          ],
        },
        activity: [
          "Uglerod atomining modelini chizing: 6 proton, 6 neytron, 6 elektron. Birinchi qavatga 2 ta, ikkinchisiga 4 ta elektron joylang.",
          "Draw a model of a carbon atom: 6 protons, 6 neutrons, 6 electrons. Put 2 electrons in the first shell and 4 in the second.",
        ],
        question: {
          prompt: [
            "Neytral atomda 6 ta proton bor. Unda nechta elektron bor?",
            "A neutral atom has 6 protons. How many electrons does it have?",
          ],
          options: [
            ["0 ta", "0"],
            ["3 ta", "3"],
            ["6 ta", "6"],
          ],
          explanation: [
            "Atom neytral bo‘lishi uchun musbat va manfiy zaryadlar teng bo‘lishi kerak: 6 proton — 6 elektron.",
            "For the atom to be neutral, positive and negative charges must be equal: 6 protons, 6 electrons.",
          ],
        },
        summary: [
          "Atom — yadro (proton va neytron) hamda uning atrofidagi elektronlar.",
          "An atom is a nucleus of protons and neutrons with electrons around it.",
        ],
        minutes: 9,
      },
      {
        id: "chem-elements",
        title: ["Kimyoviy elementlar", "Chemical elements"],
        objective: [
          "Elementni protonlar soni va belgisi orqali aniqlang.",
          "Identify an element by its number of protons and its symbol.",
        ],
        explanation: [
          "Kimyoviy element — yadrosida bir xil sonda proton bo‘lgan atomlar turi. Shu son tartib raqami deyiladi. Vodorodda 1 ta, uglerodda 6 ta, kislorodda 8 ta proton bor. Bugun 118 ta element ma’lum. Har birining xalqaro belgisi bor: bitta yoki ikkita lotin harfi. Birinchisi doim katta, ikkinchisi kichik yoziladi: Co — kobalt elementi, CO esa uglerod va kisloroddan iborat birikma. Ba’zi belgilar lotincha nomdan olingan: Fe — temir (ferrum), Na — natriy (natrium).",
          "A chemical element is a kind of atom with the same number of protons in its nucleus. That number is the atomic number. Hydrogen has 1 proton, carbon 6 and oxygen 8. Today 118 elements are known. Each has an international symbol of one or two Latin letters. The first is always a capital and the second is small: Co is the element cobalt, while CO is a compound of carbon and oxygen. Some symbols come from Latin names: Fe is iron (ferrum), Na is sodium (natrium).",
        ],
        example: {
          caption: ["Ko‘p uchraydigan elementlar", "Common elements"],
          rows: [
            [
              ["H, 1 proton", "H, 1 proton"],
              ["Vodorod: suv tarkibida bor", "Hydrogen: part of water"],
            ],
            [
              ["O, 8 proton", "O, 8 protons"],
              ["Kislorod: nafas olamiz", "Oxygen: we breathe it"],
            ],
            [
              ["Fe, 26 proton", "Fe, 26 protons"],
              ["Temir: po‘lat tarkibida bor", "Iron: part of steel"],
            ],
            [
              ["Cl, 17 proton", "Cl, 17 protons"],
              ["Xlor: osh tuzi tarkibida bor", "Chlorine: part of table salt"],
            ],
          ],
        },
        activity: [
          "Mineral suv yoki don mahsuloti yorlig‘ini o‘qing. Unda yozilgan elementlarni (masalan, kalsiy, magniy, temir) belgisi bilan yozib chiqing.",
          "Read the label on mineral water or cereal. List the elements it names, such as calcium, magnesium and iron, with their symbols.",
        ],
        question: {
          prompt: [
            "Atom qaysi elementga tegishli ekanini nima belgilaydi?",
            "What decides which element an atom belongs to?",
          ],
          options: [
            ["Protonlar soni", "The number of protons"],
            ["Neytronlar soni", "The number of neutrons"],
            ["Moddaning harorati", "The temperature of the substance"],
          ],
          explanation: [
            "Protonlar soni o‘zgarsa, element ham boshqa bo‘ladi. Neytronlar soni esa bitta elementda har xil bo‘lishi mumkin.",
            "If the number of protons changes, it is a different element. The number of neutrons can vary within one element.",
          ],
        },
        summary: [
          "Elementni protonlar soni belgilaydi. Belgisi: bitta katta harf yoki katta va kichik harf.",
          "The number of protons defines an element. Its symbol is one capital letter, or a capital and a small one.",
        ],
        minutes: 8,
      },
      {
        id: "chem-periodic",
        title: ["Davriy jadval", "The periodic table"],
        objective: [
          "Davriy jadvalda guruh va davrdan foydalanib, element xossasini taxmin qiling.",
          "Use groups and periods in the periodic table to predict an element’s properties.",
        ],
        explanation: [
          "Davriy jadvalda elementlar protonlar soni ortib borishi tartibida joylashgan. Gorizontal qator davr, vertikal ustun guruh deyiladi. Asosiy guruhlardagi elementlarning tashqi qavatida elektronlar soni bir xil, shuning uchun xossalari o‘xshash. Metallar asosan chapda va markazda, metallmaslar o‘ng yuqorida. Dmitriy Mendeleyev 1869-yilda jadvalini tuzganda hali kashf etilmagan elementlarga bo‘sh joy qoldirgan va ularning xossalarini oldindan aytgan.",
          "The periodic table lists elements in order of increasing number of protons. A horizontal row is a period and a vertical column is a group. Elements in the same main group have the same number of outer electrons, so their properties are similar. Metals are mostly on the left and in the middle, and non-metals are at the upper right. When Dmitri Mendeleev drew up his table in 1869, he left gaps for undiscovered elements and predicted their properties.",
        ],
        example: {
          caption: ["Uch guruh, uch xil xulq", "Three groups, three behaviours"],
          rows: [
            [
              ["1-guruh: Li, Na, K", "Group 1: Li, Na, K"],
              [
                "Tashqi qavatda 1 elektron. Juda faol metallar.",
                "One outer electron. Very reactive metals.",
              ],
            ],
            [
              ["17-guruh: F, Cl, Br", "Group 17: F, Cl, Br"],
              [
                "Tashqi qavatda 7 elektron. Faol metallmaslar.",
                "Seven outer electrons. Reactive non-metals.",
              ],
            ],
            [
              ["18-guruh: He, Ne, Ar", "Group 18: He, Ne, Ar"],
              [
                "Tashqi qavat to‘lgan. Deyarli reaksiyaga kirishmaydi.",
                "A full outer shell. They hardly react.",
              ],
            ],
          ],
        },
        activity: [
          "Davriy jadvaldan bitta elementni tanlang. Tartib raqami, guruhi, davri va metall yoki metallmasligini yozing. Xossasi qaysi qo‘shnisiga o‘xshashini taxmin qiling.",
          "Pick an element from the periodic table. Write its atomic number, group, period and whether it is a metal. Predict which neighbour it resembles.",
        ],
        question: {
          prompt: [
            "Natriy (Na) va kaliy (K) xossalari nega o‘xshash?",
            "Why do sodium (Na) and potassium (K) have similar properties?",
          ],
          options: [
            ["Atomlarining massasi teng", "Their atoms have the same mass"],
            [
              "Bir guruhda: tashqi elektronlari soni teng",
              "They are in one group: equal outer electrons",
            ],
            ["Ikkalasi bitta davrda joylashgan", "They are both in the same period"],
          ],
          explanation: [
            "Ikkalasi ham 1-guruhda, tashqi qavatida bittadan elektron bor. Davrlari esa har xil: 3 va 4.",
            "Both are in group 1 with one outer electron. Their periods differ: 3 and 4.",
          ],
        },
        summary: [
          "Davr — qator, guruh — ustun. Bitta guruhdagi elementlar o‘xshash xossali.",
          "A period is a row and a group is a column. Elements in one group behave alike.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "chem-bonds",
    title: ["Bog‘lanish", "Bonding"],
    lessons: [
      {
        id: "chem-molecules",
        title: ["Molekula va kovalent bog‘", "Molecules and covalent bonds"],
        objective: [
          "Atomlar umumiy elektronlar orqali qanday molekula hosil qilishini tushuntiring.",
          "Explain how atoms share electrons to form molecules.",
        ],
        explanation: [
          "Ko‘p atomlar tashqi qavatini to‘ldirishga intiladi. Metallmas atomlar buni elektronlarni o‘rtaga qo‘yib qiladi: ikkala atom umumiy elektron juftini ushlab turadi. Bu kovalent bog‘ deyiladi. Shunday bog‘langan atomlar guruhi — molekula. Suv molekulasida bitta kislorod atomi ikkita vodorod atomi bilan bog‘langan: H₂O. Molekuladagi atomlar bir xil bo‘lishi ham mumkin: O₂, N₂. Modda xossasi alohida atomlarga emas, molekula tuzilishiga bog‘liq.",
          "Many atoms tend to fill their outer shell. Non-metal atoms do it by sharing electrons: both atoms hold a shared pair. This is a covalent bond. A group of atoms joined this way is a molecule. In a water molecule one oxygen atom is bonded to two hydrogen atoms: H₂O. The atoms in a molecule can also be the same: O₂, N₂. The properties of a substance depend on the structure of the molecule, not on the separate atoms.",
        ],
        example: {
          caption: ["Molekula tarkibi", "What the molecule contains"],
          rows: [
            [
              ["H₂O, suv", "H₂O, water"],
              ["2 ta vodorod, 1 ta kislorod", "2 hydrogen, 1 oxygen"],
            ],
            [
              ["CO₂, karbonat angidrid", "CO₂, carbon dioxide"],
              ["1 ta uglerod, 2 ta kislorod", "1 carbon, 2 oxygen"],
            ],
            [
              ["O₂, kislorod gazi", "O₂, oxygen gas"],
              ["2 ta kislorod", "2 oxygen"],
            ],
          ],
        },
        activity: [
          "Plastilin va tish kovlagichlar bilan H₂O, CO₂ va CH₄ molekulalari modelini yasang. Har birida markaziy atomga nechta atom birikkanini sanang.",
          "Use modelling clay and toothpicks to build models of H₂O, CO₂ and CH₄. Count how many atoms are joined to the central one.",
        ],
        question: {
          prompt: [
            "Suv molekulasida atomlarni nima ushlab turadi?",
            "What holds the atoms together in a water molecule?",
          ],
          options: [
            ["Magnit maydoni", "A magnetic field"],
            ["Umumiy elektron juftlari", "Shared pairs of electrons"],
            ["Hech narsa, ular shunchaki aralashgan", "Nothing, they are simply mixed"],
          ],
          explanation: [
            "Kislorod har bir vodorod bilan bittadan umumiy elektron juft hosil qiladi — bu kovalent bog‘.",
            "Oxygen shares one pair of electrons with each hydrogen, which is a covalent bond.",
          ],
        },
        summary: [
          "Kovalent bog‘ — umumiy elektron jufti. Shunday bog‘langan atomlar molekula hosil qiladi.",
          "A covalent bond is a shared pair of electrons. Atoms joined this way form a molecule.",
        ],
        minutes: 9,
      },
      {
        id: "chem-ions",
        title: ["Ionlar va ion bog‘", "Ions and ionic bonds"],
        objective: [
          "Atom qanday qilib ionga aylanishini va ion bog‘ini tushuntiring.",
          "Explain how an atom becomes an ion and what an ionic bond is.",
        ],
        explanation: [
          "Atom elektron berishi yoki olishi mumkin. Elektron bersa, protonlar ko‘payib qoladi va u musbat ionga aylanadi. Elektron olsa, manfiy ion bo‘ladi. Metallar odatda elektron beradi, metallmaslar oladi. Natriy bitta elektronini xlorga bersa, Na⁺ va Cl⁻ hosil bo‘ladi. Qarama-qarshi zaryadlar bir-birini tortadi — bu ion bog‘. Osh tuzi kristalida juda ko‘p Na⁺ va Cl⁻ navbatma-navbat joylashgan. Tuz suvda eriganda ionlar ajraladi, shuning uchun sho‘r suv tok o‘tkazadi.",
          "An atom can give away or take electrons. If it gives one away, protons outnumber electrons and it becomes a positive ion. If it takes one, it becomes a negative ion. Metals usually give electrons and non-metals take them. When sodium gives one electron to chlorine, Na⁺ and Cl⁻ form. Opposite charges attract, and this is an ionic bond. In a salt crystal a huge number of Na⁺ and Cl⁻ ions alternate. When salt dissolves in water the ions separate, so salt water conducts electricity.",
        ],
        example: {
          caption: ["Osh tuzi qanday hosil bo‘ladi", "How table salt forms"],
          source: "Na → Na⁺ + e⁻\nCl + e⁻ → Cl⁻\n\nNa⁺ + Cl⁻ → NaCl\n(+1) + (−1) = 0",
        },
        activity: [
          "Magniy (Mg) ikkita elektron beradi, xlor bitta oladi. Bitta magniyga nechta xlor kerakligini zaryadlarni tenglab toping va formulasini yozing.",
          "Magnesium (Mg) gives two electrons and chlorine takes one. Balance the charges to find how many chlorines one magnesium needs, then write the formula.",
        ],
        question: {
          prompt: [
            "Natriy atomi bitta elektronini berdi. Nima hosil bo‘ldi?",
            "A sodium atom gave away one electron. What formed?",
          ],
          options: [
            ["Musbat ion Na⁺", "A positive ion, Na⁺"],
            ["Manfiy ion Na⁻", "A negative ion, Na⁻"],
            ["Neytral atom Na", "A neutral atom, Na"],
          ],
          explanation: [
            "Natriyda 11 ta proton bor, elektronlar esa 10 ta qoldi. Umumiy zaryad +1.",
            "Sodium has 11 protons and now only 10 electrons. The total charge is +1.",
          ],
        },
        summary: [
          "Elektron bergan atom musbat, olgan atom manfiy ion bo‘ladi. Ularning tortishuvi — ion bog‘.",
          "An atom that gives electrons becomes positive, one that takes them negative. Their attraction is an ionic bond.",
        ],
        minutes: 9,
      },
      {
        id: "chem-formulas",
        title: ["Formulani o‘qish", "Reading a formula"],
        objective: [
          "Kimyoviy formuladan har bir element atomlari sonini toping.",
          "Find the number of atoms of each element from a chemical formula.",
        ],
        explanation: [
          "Kimyoviy formula moddada qaysi elementlar va qanday nisbatda borligini ko‘rsatadi. Belgidan keyingi pastki kichik son — indeks: u shu elementning atomlari sonini bildiradi. Indeks yozilmagan bo‘lsa, u 1 ga teng. Qavs ortidagi indeks qavs ichidagi hamma atomga tegishli: Ca(OH)₂ da 1 ta Ca, 2 ta O va 2 ta H bor. Formula oldidagi katta son — koeffitsiyent. U nechta molekula borligini bildiradi va hamma indekslarga ko‘paytiriladi.",
          "A chemical formula shows which elements a substance contains and in what ratio. The small lower number after a symbol is a subscript: it gives the number of atoms of that element. If no subscript is written, it equals 1. A subscript after a bracket applies to every atom inside: Ca(OH)₂ has 1 Ca, 2 O and 2 H. The large number in front of a formula is a coefficient. It says how many molecules there are and multiplies every subscript.",
        ],
        example: {
          caption: ["Atomlarni sanash", "Counting atoms"],
          source:
            "H₂O        H: 2   O: 1\nCO₂        C: 1   O: 2\nCa(OH)₂    Ca: 1  O: 2  H: 2\n\n3 H₂O      H: 3 × 2 = 6   O: 3 × 1 = 3",
        },
        activity: [
          "Quyidagi formulalarda har bir element atomini sanang: NaHCO₃, C₆H₁₂O₆, 2 NH₃. Natijani jadvalga yozing.",
          "Count the atoms of each element in these formulas: NaHCO₃, C₆H₁₂O₆, 2 NH₃. Put the results in a table.",
        ],
        question: {
          prompt: [
            "2 CO₂ yozuvida jami nechta kislorod atomi bor?",
            "How many oxygen atoms are there in total in 2 CO₂?",
          ],
          options: [
            ["2 ta", "2"],
            ["3 ta", "3"],
            ["4 ta", "4"],
          ],
          explanation: [
            "Bitta CO₂ da 2 ta kislorod bor, molekula esa 2 ta: 2 × 2 = 4.",
            "One CO₂ has 2 oxygen atoms and there are 2 molecules: 2 × 2 = 4.",
          ],
        },
        summary: [
          "Indeks — molekuladagi atomlar soni, koeffitsiyent — molekulalar soni.",
          "A subscript counts atoms in a molecule, a coefficient counts molecules.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "chem-reactions",
    title: ["Reaksiyalar", "Reactions"],
    lessons: [
      {
        id: "chem-equations",
        title: ["Reaksiya tenglamasi", "Chemical equations"],
        objective: [
          "Oddiy reaksiya tenglamasini koeffitsiyentlar yordamida tenglashtiring.",
          "Balance a simple chemical equation with coefficients.",
        ],
        explanation: [
          "Reaksiyada atomlar yo‘qolmaydi va yangidan paydo bo‘lmaydi, ular faqat qayta guruhlanadi. Tenglamaning chap tomonida boshlang‘ich moddalar, o‘ng tomonida mahsulotlar yoziladi. Ikki tomonda har bir element atomlari soni teng bo‘lishi kerak. Buning uchun formula oldiga koeffitsiyent qo‘yamiz. Indeksni o‘zgartirib bo‘lmaydi: H₂O ni H₂O₂ qilsangiz, bu endi suv emas, vodorod peroksid. Bitta elementdan boshlang, kislorodni oxirida tenglang.",
          "In a reaction atoms are not lost and do not appear from nothing, they only regroup. Starting substances go on the left of the equation and products on the right. Each element must have the same number of atoms on both sides. To achieve this we place coefficients in front of formulas. Never change a subscript: if you turn H₂O into H₂O₂, it is no longer water but hydrogen peroxide. Start with one element and leave oxygen for last.",
        ],
        example: {
          caption: ["Suv hosil bo‘lishi", "Forming water"],
          source:
            "H₂ + O₂ → H₂O\nO: 2 ≠ 1\n\nH₂ + O₂ → 2 H₂O\nO: 2 = 2   H: 2 ≠ 4\n\n2 H₂ + O₂ → 2 H₂O\nO: 2 = 2   H: 4 = 4",
        },
        activity: [
          "Qog‘ozda tenglashtiring: N₂ + H₂ → NH₃. Har qadamda ikkala tomondagi atomlarni sanab, yozib boring.",
          "Balance on paper: N₂ + H₂ → NH₃. At each step count and write down the atoms on both sides.",
        ],
        question: {
          prompt: [
            "Metan yonishi. Qaysi tenglama to‘g‘ri tenglashtirilgan?",
            "Methane burns. Which equation is balanced correctly?",
          ],
          options: [
            ["CH₄ + 2 O₂ → CO₂ + 2 H₂O", "CH₄ + 2 O₂ → CO₂ + 2 H₂O"],
            ["CH₄ + O₂ → CO₂ + H₂O", "CH₄ + O₂ → CO₂ + H₂O"],
            ["CH₄ + O₂ → CO₂ + 2 H₂O", "CH₄ + O₂ → CO₂ + 2 H₂O"],
          ],
          explanation: [
            "Birinchisida ikkala tomonda ham 1 ta C, 4 ta H va 4 ta O bor.",
            "In the first one both sides have 1 C, 4 H and 4 O.",
          ],
        },
        summary: [
          "Tenglamaning ikki tomonida atomlar soni teng. Faqat koeffitsiyentni o‘zgartiring.",
          "Both sides of an equation have equal atoms. Change only the coefficients.",
        ],
        minutes: 10,
      },
      {
        id: "chem-mass",
        title: ["Massaning saqlanishi", "Conservation of mass"],
        objective: [
          "Massaning saqlanish qonunidan foydalanib, noma’lum massani toping.",
          "Use the law of conservation of mass to find an unknown mass.",
        ],
        explanation: [
          "Reaksiyaga kirishgan moddalar massasi hosil bo‘lgan moddalar massasiga teng. Sababi oddiy: atomlar soni o‘zgarmaydi, ular faqat boshqacha bog‘lanadi. Bu qonunni XVIII asrda Mixail Lomonosov va Antuan Lavuazye tajribada ko‘rsatgan. Ba’zan massa kamaygandek tuyuladi: o‘tin yonib, ozgina kul qoladi. Aslida qolgan massa gaz bo‘lib havoga chiqib ketgan. Idish yopiq bo‘lsa, tarozi ko‘rsatkichi o‘zgarmaydi.",
          "The mass of the substances that react equals the mass of the substances that form. The reason is simple: the number of atoms does not change, they only bond differently. In the 18th century Mikhail Lomonosov and Antoine Lavoisier showed this law by experiment. Sometimes mass seems to vanish: wood burns and leaves a little ash. In fact the rest went into the air as gas. In a closed vessel the reading on the scale does not change.",
        ],
        example: {
          caption: ["Uglerod yonishi", "Burning carbon"],
          source: "C + O₂ → CO₂\n\n12 g + 32 g = 44 g\n\nm(O₂) = 44 g − 12 g = 32 g",
        },
        activity: [
          "Gazli suv shishasini oching, gazi chiqib ketguncha kuting. Ochishdan oldin va keyin oshxona tarozisida o‘lchang. Farq qayerga ketganini yozing.",
          "Weigh a bottle of sparkling water on a kitchen scale, open it and let the gas escape, then weigh it again. Write where the difference went.",
        ],
        question: {
          prompt: [
            "Yopiq idishda 10 g A modda 6 g B modda bilan to‘liq reaksiyaga kirishdi. Mahsulotlar massasi qancha?",
            "In a closed vessel, 10 g of substance A reacted fully with 6 g of substance B. What is the mass of the products?",
          ],
          options: [
            ["4 g", "4 g"],
            ["16 g", "16 g"],
            ["60 g", "60 g"],
          ],
          explanation: [
            "Massa saqlanadi: 10 g + 6 g = 16 g.",
            "Mass is conserved: 10 g + 6 g = 16 g.",
          ],
        },
        summary: [
          "Reaksiyadan oldingi va keyingi umumiy massa teng, gaz chiqib ketsa ham.",
          "Total mass before and after a reaction is equal, even if a gas escapes.",
        ],
        minutes: 8,
      },
      {
        id: "chem-rate",
        title: ["Reaksiya tezligi", "Reaction rate"],
        objective: [
          "Reaksiya tezligiga ta’sir qiluvchi omillarni kundalik misollarda ko‘rsating.",
          "Show what affects reaction rate with everyday examples.",
        ],
        explanation: [
          "Reaksiya sodir bo‘lishi uchun zarralar bir-biriga yetarli energiya bilan to‘qnashishi kerak. To‘qnashuv ko‘paysa, reaksiya tezlashadi. Harorat oshsa, zarralar tezroq harakatlanadi. Konsentratsiya oshsa, zarralar zichroq bo‘ladi. Modda maydalansa, tegish yuzasi kattalashadi. Katalizator reaksiyani tezlashtiradi, lekin o‘zi sarflanmaydi. Tanamizdagi fermentlar ham katalizatorlardir. Muzlatkichda ovqat sekin buziladi, chunki past haroratda reaksiyalar ham sekinlashadi.",
          "For a reaction to happen, particles must collide with enough energy. More collisions mean a faster reaction. At a higher temperature particles move faster. At a higher concentration they are packed closer. Crushing a substance gives a larger contact surface. A catalyst speeds up a reaction but is not used up. Enzymes in our bodies are catalysts too. Food spoils slowly in a fridge because reactions slow down at a low temperature.",
        ],
        example: {
          caption: ["Omil va misol", "Factor and example"],
          rows: [
            [
              ["Harorat", "Temperature"],
              ["Sut issiq joyda tezroq achiydi.", "Milk sours faster in a warm place."],
            ],
            [
              ["Yuza", "Surface"],
              [
                "Mayda payraxa katta xodadan tezroq yonadi.",
                "Small splinters burn faster than a large log.",
              ],
            ],
            [
              ["Katalizator", "Catalyst"],
              [
                "So‘lakdagi ferment kraxmalni parchalashni tezlashtiradi.",
                "An enzyme in saliva speeds up the breakdown of starch.",
              ],
            ],
          ],
        },
        activity: [
          "Ikkita bir xil ko‘piruvchi vitamin tabletkasini oling. Birini sovuq, birini iliq suvga soling va qaysi biri tezroq tugashini o‘lchang. Natijani zarralar orqali tushuntiring.",
          "Take two identical fizzy vitamin tablets. Put one in cold and one in warm water and time which finishes first. Explain the result through particles.",
        ],
        question: {
          prompt: [
            "Ko‘piruvchi tabletka maydalansa, suvda tezroq ko‘piradi. Nega?",
            "A crushed fizzy tablet reacts faster in water. Why?",
          ],
          options: [
            ["Tabletkaning massasi ortadi", "The mass of the tablet grows"],
            ["Suv sovib qoladi", "The water gets colder"],
            ["Suvga tegadigan yuza kattalashadi", "The surface touching the water grows"],
          ],
          explanation: [
            "Massa o‘zgarmaydi, lekin mayda bo‘laklarning umumiy yuzasi katta. Zarralar tez-tez to‘qnashadi.",
            "The mass is the same, but small pieces have a larger total surface. Particles collide more often.",
          ],
        },
        summary: [
          "Harorat, konsentratsiya, yuza va katalizator reaksiya tezligini oshiradi.",
          "Temperature, concentration, surface area and a catalyst speed up a reaction.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "chem-solutions",
    title: ["Eritmalar", "Solutions"],
    lessons: [
      {
        id: "chem-concentration",
        title: ["Eritma va konsentratsiya", "Solutions and concentration"],
        objective: [
          "Erigan moddaning massa ulushini foizda hisoblang.",
          "Calculate the mass fraction of a dissolved substance as a percentage.",
        ],
        explanation: [
          "Eritma — bir modda boshqasida bir tekis tarqalgan aralashma. Eriydigan modda erigan modda, uni erituvchi suyuqlik esa erituvchi deyiladi. Konsentratsiya eritmada qancha erigan modda borligini bildiradi. Massa ulushi shunday topiladi: w = m₁ / m₂ × 100%. Bu yerda m₁ — erigan modda massasi, m₂ — butun eritma massasi. Ko‘p uchraydigan xato: m₂ o‘rniga faqat suv massasini olish. Eritma massasi suv va erigan modda yig‘indisiga teng.",
          "A solution is a mixture in which one substance is spread evenly through another. The substance that dissolves is the solute, and the liquid that dissolves it is the solvent. Concentration tells how much solute a solution holds. The mass fraction is w = m₁ / m₂ × 100%. Here m₁ is the mass of the solute and m₂ is the mass of the whole solution. A common mistake is to use only the mass of water for m₂. The mass of the solution is the water plus the solute.",
        ],
        example: {
          caption: ["Sho‘r suv", "Salt water"],
          source:
            "w = m₁ / m₂ × 100%\n\nm₁ = 10 g (NaCl)\nm(H₂O) = 90 g\nm₂ = 10 + 90 = 100 g\n\nw = 10 / 100 × 100% = 10%",
        },
        activity: [
          "Choyingizga necha gramm shakar solishingizni oshxona tarozisida o‘lchang. Choy massasi 200 g bo‘lsa, shakarning massa ulushini hisoblang.",
          "Weigh the sugar you put in your tea on a kitchen scale. If the tea weighs 200 g, work out the mass fraction of sugar.",
        ],
        question: {
          prompt: [
            "20 g shakar 80 g suvda eritildi. Shakarning massa ulushi qancha?",
            "20 g of sugar is dissolved in 80 g of water. What is the mass fraction of sugar?",
          ],
          options: [
            ["25%", "25%"],
            ["20%", "20%"],
            ["80%", "80%"],
          ],
          explanation: [
            "Eritma massasi 20 + 80 = 100 g. Demak 20 / 100 × 100% = 20%. 25% — faqat suvga bo‘lganda chiqadigan xato javob.",
            "The solution weighs 20 + 80 = 100 g. So 20 / 100 × 100% = 20%. 25% is the mistake you get by dividing by the water alone.",
          ],
        },
        summary: [
          "Massa ulushi — erigan modda massasining butun eritma massasiga nisbati.",
          "The mass fraction is the solute’s mass divided by the mass of the whole solution.",
        ],
        minutes: 9,
      },
      {
        id: "chem-acids",
        title: ["Kislota, asos va pH", "Acids, bases and pH"],
        objective: [
          "pH shkalasi bo‘yicha eritmaning kislotali yoki ishqoriyligini aniqlang.",
          "Use the pH scale to tell whether a solution is acidic or basic.",
        ],
        explanation: [
          "Kislotali eritmada H⁺ ionlari ko‘p bo‘ladi: limon sharbati, sirka. Ishqoriy eritmada OH⁻ ionlari ko‘p: sovunli suv, soda eritmasi. pH shkalasi odatda 0 dan 14 gacha: 7 dan kichik — kislotali, 7 — neytral, 7 dan katta — ishqoriy. Kislota va asos aralashsa, bir-birini neytrallaydi, tuz va suv hosil bo‘ladi. Kuchli kislota ham, kuchli ishqor ham terini kuydiradi. Tozalash vositalarini hech qachon bir-biriga aralashtirmang: zaharli gaz chiqishi mumkin.",
          "An acidic solution has many H⁺ ions: lemon juice, vinegar. A basic solution has many OH⁻ ions: soapy water, baking soda solution. The pH scale usually runs from 0 to 14: below 7 is acidic, 7 is neutral and above 7 is basic. When an acid and a base mix, they neutralise each other and form a salt and water. Strong acids and strong bases both burn skin. Never mix cleaning products with each other: they can give off a poisonous gas.",
        ],
        example: {
          caption: ["Taxminiy pH qiymatlari", "Approximate pH values"],
          rows: [
            [
              ["Limon sharbati", "Lemon juice"],
              ["pH ≈ 2, kislotali", "pH ≈ 2, acidic"],
            ],
            [
              ["Toza suv", "Pure water"],
              ["pH = 7, neytral", "pH = 7, neutral"],
            ],
            [
              ["Sovunli suv", "Soapy water"],
              ["pH ≈ 9–10, ishqoriy", "pH ≈ 9–10, basic"],
            ],
          ],
        },
        activity: [
          "Qizil karamni kattalar yordamida issiq suvda ivitib, rangli suvini oling. Alohida stakanlarda unga ozgina limon sharbati va ozgina ichimlik sodasi qo‘shing. Rang qanday o‘zgarganini yozing.",
          "With an adult, soak red cabbage in hot water and keep the coloured liquid. In separate glasses add a little lemon juice and a little baking soda. Write how the colour changed.",
        ],
        question: {
          prompt: [
            "Eritmaning pH qiymati 3. Bu qanday eritma?",
            "A solution has a pH of 3. What kind of solution is it?",
          ],
          options: [
            ["Neytral", "Neutral"],
            ["Ishqoriy", "Basic"],
            ["Kislotali", "Acidic"],
          ],
          explanation: [
            "pH 7 dan kichik, demak eritma kislotali. Qiymat qancha kichik bo‘lsa, kislotalilik shuncha kuchli.",
            "The pH is below 7, so the solution is acidic. The smaller the value, the more acidic it is.",
          ],
        },
        summary: [
          "pH 7 dan kichik — kislotali, 7 — neytral, 7 dan katta — ishqoriy.",
          "pH below 7 is acidic, 7 is neutral and above 7 is basic.",
        ],
        minutes: 9,
      },
      {
        id: "chem-project",
        title: ["Loyiha: uydagi moddalar xaritasi", "Project: a map of substances at home"],
        objective: [
          "Uydagi xavfsiz moddalarni kimyo tilida tasvirlab, bitta jadval tuzing.",
          "Describe safe substances at home in the language of chemistry in one table.",
        ],
        explanation: [
          "Endi o‘rganganlaringizni birlashtiring. Oshxonadagi beshta tanish moddani tanlang: suv, osh tuzi, shakar, ichimlik sodasi, sirka. Har biri uchun to‘rtta savolga javob bering: formulasi qanday, sof moddami yoki aralashma, xona haroratida qaysi holatda, suvdagi eritmasi kislotali, neytral yoki ishqoriymi. Ma’lumotni yorliqdan va darslikdan oling, ta’mini ko‘rib tekshirmang. Yorlig‘i yo‘q idishni ochmang va hidlamang. Har moddani qanday saqlash kerakligini ham yozing.",
          "Now bring together what you have learned. Pick five familiar substances from the kitchen: water, table salt, sugar, baking soda, vinegar. For each, answer four questions: what is its formula, is it pure or a mixture, what state is it in at room temperature, and is its solution in water acidic, neutral or basic. Take the facts from labels and a textbook, and never test by tasting. Do not open or smell an unlabelled container. Also write how each one should be stored.",
        ],
        example: {
          caption: ["Xaritaning boshlanishi", "The start of the map"],
          rows: [
            [
              ["Osh tuzi, NaCl", "Table salt, NaCl"],
              [
                "Deyarli sof modda, qattiq. Eritmasi neytral. Quruq joyda saqlanadi.",
                "Nearly pure, solid. Its solution is neutral. Keep it dry.",
              ],
            ],
            [
              ["Ichimlik sodasi, NaHCO₃", "Baking soda, NaHCO₃"],
              [
                "Sof modda, qattiq. Eritmasi kuchsiz ishqoriy. Yopiq idishda saqlanadi.",
                "Pure, solid. Its solution is weakly basic. Keep it in a closed container.",
              ],
            ],
            [
              ["Sirka", "Vinegar"],
              [
                "Sirka kislotasi (CH₃COOH) va suv aralashmasi, suyuq, kislotali.",
                "A mixture of acetic acid (CH₃COOH) and water, liquid, acidic.",
              ],
            ],
          ],
        },
        activity: [
          "Beshta moddadan iborat jadvalingizni to‘ldiring. Oxiriga oiladagilar uchun kimyoviy xavfsizlikning uchta qoidasini yozing.",
          "Complete your table of five substances. At the end, write three rules of chemical safety for your family.",
        ],
        question: {
          prompt: [
            "Yorlig‘i yo‘q idishda noma’lum suyuqlik topdingiz. Nima qilasiz?",
            "You found an unknown liquid in an unlabelled container. What do you do?",
          ],
          options: [
            [
              "Ochmayman, hidlamayman va kattalarga aytaman",
              "Leave it closed, do not smell it, and tell an adult",
            ],
            ["Hidlab, nima ekanini aniqlayman", "Smell it to find out what it is"],
            ["Boshqa vositaga qo‘shib sinab ko‘raman", "Add it to another product to test it"],
          ],
          explanation: [
            "Noma’lum moddaning bug‘i ham zararli bo‘lishi mumkin. Uni aralashtirish esa xavfli reaksiya berishi mumkin.",
            "Even the vapour of an unknown substance can be harmful. Mixing it could start a dangerous reaction.",
          ],
        },
        summary: [
          "Har bir tanish moddaning formulasi, holati va xossasi bor. Noma’lum moddaga tegmang.",
          "Every familiar substance has a formula, a state and properties. Leave unknown ones alone.",
        ],
        minutes: 12,
      },
    ],
  },
];
