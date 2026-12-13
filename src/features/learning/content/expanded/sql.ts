import type { ExpansionModule } from "./types.ts";

export const sqlModules: ExpansionModule[] = [
  {
    id: "relational-data",
    title: ["Relyatsion ma’lumotlar", "Relational data"],
    lessons: [
      {
        id: "sql-databases",
        title: ["Relyatsion ma’lumotlar bazasi", "What a relational database is"],
        objective: [
          "Qo‘lyozma ro‘yxatdagi takroriy ma’lumotni bog‘langan jadvallarga ajrating.",
          "Separate repeated information in a paper ledger into related tables.",
        ],
        explanation: [
          "Kutubxonaning ijara daftarida bir kitob nomi ko‘p marta takrorlanishi mumkin. Relyatsion bazada kitoblar ro‘yxati va ijaralar alohida jadvallarda turadi. Ijara yozuvi kitobni uning identifikatori orqali ko‘rsatadi. Bu yo‘lda barcha misollar xayoliy kutubxona va SQLite sintaksisidan foydalanadi.",
          "A library’s loan ledger can repeat a book title many times. A relational database keeps the book list and loan records in different tables. A loan refers to its book by identifier. This path uses a fictional library and SQLite syntax.",
        ],
        example: {
          caption: [
            "Kitob va ijara bitta identifikator orqali bog‘lanadi",
            "Book and loan records meet through one identifier",
          ],
          rows: [
            [
              ["books: id=2, title=Clay", "books: id=2, title=Clay"],
              ["loans: id=11, book_id=2, days=5", "loans: id=11, book_id=2, days=5"],
            ],
            [
              [
                "books: id=2 yozuvi nomni bir marta saqlaydi.",
                "The books record with id=2 stores the title once.",
              ],
              [
                "loans: id=12 ham book_id=2 orqali o‘sha kitobga qaraydi.",
                "Loan id=12 also refers to that book through book_id=2.",
              ],
            ],
          ],
        },
        activity: [
          "Clay kitobi uchun uchinchi ijara yozuvini qog‘ozda yarating. Qaysi qiymat har bir ijarada o‘zgarishi va qaysi qiymat takrorlanishi mumkinligini belgilang.",
          "Sketch a third loan for Clay. Mark which identifier changes per loan and which one may repeat.",
        ],
        question: {
          prompt: [
            "Clay kitobining nomi o‘zgarsa, ma’lumot modelida qaysi o‘zgarish kifoya?",
            "If Clay is renamed, which change is sufficient in this data model?",
          ],
          options: [
            [
              "Har bir ijara qatoriga yangi nomni yozish.",
              "Copy the new title into every loan record.",
            ],
            [
              "Faqat books jadvalidagi id=2 yozuvining title qiymatini yangilash.",
              "Update the title of the book record with id=2.",
            ],
            [
              "Har bir ijaraning book_id qiymatini kitob nomiga aylantirish.",
              "Replace each loan’s book_id with the new title.",
            ],
          ],
          explanation: [
            "Ijaralar kitobning o‘zgarmas identifikatoriga qaraydi. Nomi faqat books jadvalidagi yozuvda saqlanadi.",
            "Loans refer to the book’s stable identifier. The title lives in a single books record.",
          ],
        },
        summary: [
          "Bog‘lanish takroriy matnni kamaytiradi va bir faktni bitta joyda saqlashga yordam beradi.",
          "Relationships reduce repeated text and let one fact live in one place.",
        ],
        minutes: 9,
      },
      {
        id: "sql-rows-columns",
        title: ["Jadval, qator va ustun", "Tables, rows, and columns"],
        objective: [
          "Jadvalda bitta yozuv nimani ifodalashini va uning ustunlarini tushuntiring.",
          "Explain what one record represents and what each column describes.",
        ],
        explanation: [
          "Ustun bir xususiyatni ifodalaydi. Qator bir yozuvning shu xususiyatlar bo‘yicha qiymatlarini birlashtiradi. Masalan, books jadvalidagi har bir qator bitta kitob, shelf esa javon nomi. Ustunlarni qatorlar bilan adashtirish keyingi so‘rovni noto‘g‘ri tuzishga olib keladi.",
          "A column represents one property. A row groups the values of those properties for one record. In books, one row is one book and shelf holds a shelf name. Swapping the roles of rows and columns makes later queries harder to reason about.",
        ],
        example: {
          caption: [
            "books jadvalining ikki qatori va uch ustuni",
            "Two rows and three columns from books",
          ],
          rows: [
            [
              ["id · title · shelf", "id · title · shelf"],
              ["Yozuv nimani anglatadi?", "What does this record represent?"],
            ],
            [
              ["1 · Atlas · maps", "1 · Atlas · maps"],
              ["Maps javonidagi Atlas.", "Atlas on the maps shelf."],
            ],
            [
              ["2 · Clay · crafts", "2 · Clay · crafts"],
              ["Crafts javonidagi Clay.", "Clay on the crafts shelf."],
            ],
          ],
        },
        activity: [
          "Beam nomli, crafts javonida turadigan uchinchi kitob uchun qator yozing. Amaldagi ustunlar yetarliligini tekshiring.",
          "Write the row for a third book named Beam on the crafts shelf. Check whether any new column is needed.",
        ],
        question: {
          prompt: [
            "Ro‘yxatga yangi kitob qo‘shilganda, jadvalning qaysi qismi odatda ko‘payadi?",
            "When you add a new book, which part of this table normally grows?",
          ],
          options: [
            ["Bitta qator qo‘shiladi.", "One row is added."],
            ["Har bir kitob uchun yangi ustun ochiladi.", "A column is added for each book."],
            [
              "Barcha sarlavhalar yangi nomga almashtiriladi.",
              "Every header changes to match the new title.",
            ],
          ],
          explanation: [
            "Kitoblar bir xil xususiyatlarga ega bo‘lgani uchun tayyor ustunlar ishlatiladi. Yangi kitob yangi qator bo‘ladi.",
            "Each book uses the same set of properties, so the existing columns apply. A new book adds a row.",
          ],
        },
        summary: [
          "Nimani qatorga qo‘shish va nimani ustunga ajratish yozuvning ma’nosiga bog‘liq.",
          "The meaning of one record determines what belongs in a row or a column.",
        ],
        minutes: 9,
      },
      {
        id: "sql-keys",
        title: ["Birlamchi va tashqi kalitlar", "Primary and foreign keys"],
        objective: [
          "Qaysi kalit yozuvni yagona belgilashi va qaysi kalit unga murojaat qilishini aniqlang.",
          "Identify the key that uniquely names a record and the key that refers to it.",
        ],
        explanation: [
          "Birlamchi kalit jadval ichidagi yozuvni yagona aniqlaydi. Tashqi kalit boshqa jadvaldagi mavjud identifikatorga ishora qiladi. Bir kitob bir necha bor ijaraga berilsa, loans jadvalida book_id takrorlanishi mumkin, lekin har ijaraning id si boshqa bo‘ladi.",
          "A primary key identifies one record in its own table. A foreign key refers to a key in another table. If a book is loaned several times, its book_id repeats in loans, while every loan has a distinct id.",
        ],
        example: {
          caption: ["Ijara qatorining kalitlari", "Keys in a loan record"],
          source:
            "CREATE TABLE loans (\n  id INTEGER PRIMARY KEY,\n  book_id INTEGER NOT NULL REFERENCES books(id),\n  days INTEGER\n);",
        },
        activity: [
          "id=11 va id=12 ikkisi ham Clay kitobiga tegishli bo‘lishi mumkinligini tushuntiring. Nega ikkala yozuv ham id=11 bo‘la olmasligini ayting.",
          "Explain why loans 11 and 12 can both refer to Clay. Say why they cannot both have id=11.",
        ],
        question: {
          prompt: [
            "Bitta kitobni ikki xil ijaraga bog‘lashda qaysi qiymatni takrorlash mumkin?",
            "Which value can repeat when two different loans refer to the same book?",
          ],
          options: [
            ["Ijaraning birlamchi id qiymati", "The loan’s primary id"],
            ["books jadvalidagi ikkita bir xil birlamchi id", "Two identical primary IDs in books"],
            ["loans qatorlaridagi book_id", "The book_id in loan rows"],
          ],
          explanation: [
            "book_id ko‘p ijara qatoridan bitta kitobga murojaat qilishi mumkin. Har bir qatorning id qiymati yagona bo‘ladi.",
            "Many loan rows can refer to the same book_id. Each loan’s own id must be unique.",
          ],
        },
        summary: [
          "Birlamchi kalit ‘qaysi yozuv?’, tashqi kalit esa ‘qaysi yozuvga bog‘langan?’ savoliga javob beradi.",
          "A primary key answers ‘which record?’ and a foreign key answers ‘related to which record?’",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "reading-data",
    title: ["Ma’lumotni o‘qish", "Reading data"],
    lessons: [
      {
        id: "sql-select",
        title: ["SELECT bilan ustunlarni tanlash", "Choose columns with SELECT"],
        objective: [
          "Natijaga faqat savol uchun kerakli ustunlarni chiqaring.",
          "Return only the columns needed to answer a question.",
        ],
        explanation: [
          "SELECT natijaning ustunlarini, FROM ma’lumot olinadigan jadvalni belgilaydi. Masalan, kitob joyini ko‘rsatish uchun title va shelf kerak, id esa foydalanuvchiga shart emas. Ustunlarni ochiq sanash natijani tushunarli qiladi.",
          "SELECT specifies the result columns, and FROM names their source table. A shelf guide needs title and shelf. Internal IDs are unnecessary for that task. Naming the columns explicitly makes the result easier to interpret.",
        ],
        example: {
          caption: [
            "Atlas va qolgan kitoblar uchun nom va javon chiqadi",
            "Titles and shelves for Atlas and the other books",
          ],
          source: "SELECT title, shelf\nFROM books;",
        },
        activity: [
          "Xuddi shu jadvaldan faqat nomlar ro‘yxatini olish uchun natija ustunlarini qayta yozing. Jadval nomini o‘zgartirmang.",
          "Rewrite the projection to return a list of titles only. Keep the same table.",
        ],
        question: {
          prompt: [
            "Misoldagi so‘rov natijasida qaysi ustunlar chiqadi?",
            "Which columns does the sample query return?",
          ],
          options: [
            ["id, title, shelf", "id, title, shelf"],
            ["title, shelf", "title, shelf"],
            ["Faqat shelf", "shelf only"],
          ],
          explanation: [
            "SELECT dan keyingi nomlar natijadagi ustunlarni va ularning tartibini belgilaydi.",
            "The names after SELECT define the result columns and their order.",
          ],
        },
        summary: [
          "Natija shaklini oldindan yozsangiz, kerakli ustunlarni tanlash osonlashadi.",
          "Write the expected result shape before choosing columns.",
        ],
        minutes: 9,
      },
      {
        id: "sql-where",
        title: ["WHERE bilan qatorlarni saralash", "Filter rows with WHERE"],
        objective: [
          "Aniq shartga mos qatorlar va natijada chiqariladigan ustunlar orasidagi farqni tushuntiring.",
          "Separate the row filter from the columns shown in the result.",
        ],
        explanation: [
          "WHERE shart rost bo‘lgan qatorlarni qoldiradi. Matn qiymati SQL’da bir tirnoq bilan yoziladi. Misolda Clay va Beam crafts javoniga tegishli; Atlas maps javonida, Fern plants javonida. Shart shelf bo‘yicha bo‘lsa ham SELECT natijada title ni chiqarishi mumkin.",
          "WHERE keeps rows where the condition is true. SQL string literals use single quotes. Clay and Beam are on crafts, Atlas is on maps, and Fern is on plants. The filter can use shelf even when SELECT returns only title.",
        ],
        example: {
          caption: ["Faqat crafts javonidagi kitob nomlari", "Titles from the crafts shelf"],
          source: "SELECT title\nFROM books\nWHERE shelf = 'crafts';",
        },
        activity: [
          "Shartni plants javoniga moslang. Natija nechta qator va qanday nomdan iborat bo‘lishini ayting.",
          "Change the condition to the plants shelf and predict the row count and title.",
        ],
        question: {
          prompt: [
            "Misol qaysi kitoblarni qaytaradi?",
            "Which books qualify for the sample query?",
          ],
          options: [
            ["Atlas va Fern", "Atlas and Fern"],
            ["Faqat Clay", "Clay only"],
            ["Clay va Beam", "Clay and Beam"],
          ],
          explanation: [
            "Ikkala qatorning shelf qiymati crafts. So‘rov tartib bermagan, shuning uchun ularning qaytish ketma-ketligiga tayanmang.",
            "Both rows have shelf equal to crafts. The query supplies no order, so do not rely on their return sequence.",
          ],
        },
        summary: [
          "WHERE qatorlarni tanlaydi, SELECT esa ko‘rinadigan ustunlarni tanlaydi.",
          "WHERE chooses rows, and SELECT chooses visible columns.",
        ],
        minutes: 9,
      },
      {
        id: "sql-order-limit",
        title: ["ORDER BY va LIMIT", "Sort and limit results"],
        objective: [
          "Eng katta yoki kichik qiymatlarni aniq va takrorlanadigan tartibda oling.",
          "Return the highest or lowest values with an explicit, repeatable order.",
        ],
        explanation: [
          "ORDER BY days DESC kunlar soni ko‘p yozuvlarni oldinga qo‘yadi. Ikki yozuvda kunlar teng bo‘lsa, id ASC kichik identifikatorni avval chiqaradi. LIMIT 2 shu tartibdagi birinchi ikki qatorni qoldiradi. Mazkur namunalarda 10→3, 11→5, 12→2, 13→6 va 14→NULL kun.",
          "ORDER BY days DESC puts higher day counts first. If two rows have the same count, id ASC puts the smaller identifier first. LIMIT 2 keeps the first two of that ordering. Sample loan lengths are 10→3, 11→5, 12→2, 13→6, and 14→NULL.",
        ],
        example: {
          caption: ["Muddati ma’lum eng uzoq ikki ijara", "Two longest loans with known lengths"],
          source:
            "SELECT id, days\nFROM loans\nWHERE days IS NOT NULL\nORDER BY days DESC, id ASC\nLIMIT 2;",
        },
        activity: [
          "ASC qiymatini kunlar uchun qo‘llang. Endi birinchi ikkita id ni toping va teng muddatga qanday qoida ishlashini ayting.",
          "Switch the direction for days to ASC. Predict the first two IDs and describe how equal lengths would be ordered.",
        ],
        question: {
          prompt: [
            "Asl so‘rovda id qiymatlari qaysi tartibda chiqadi?",
            "In what order do IDs appear in the original query?",
          ],
          options: [
            ["13, 11", "13, 11"],
            ["10, 12", "10, 12"],
            ["11, 13", "11, 13"],
          ],
          explanation: [
            "6 kun 5 kundan oldin keladi. Filtr qiymati noma’lum ijarani chiqarib tashlaydi va LIMIT ikki qator qoldiradi.",
            "Six days sorts before five. The filter drops the unknown length, and LIMIT keeps two rows.",
          ],
        },
        summary: [
          "Top-N uchun kerakli tartib va teng qiymatlar bo‘yicha qoida yozing.",
          "For a top-N result, specify the intended order and a tie-breaker.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "aggregation",
    title: ["Filtrlash va jamlash", "Filtering and aggregation"],
    lessons: [
      {
        id: "sql-conditions",
        title: ["Mantiqiy shartlarni birlashtirish", "Combine logical conditions"],
        objective: [
          "AND, OR va qavslar qator tanlovini qanday o‘zgartirishini toping.",
          "Predict how AND, OR, and parentheses change which rows qualify.",
        ],
        explanation: [
          "AND ikkala shartni, OR kamida bittasini talab qiladi. Qavslar o‘quvchiga qaysi shartlar avval birlashtirilishini ko‘rsatadi. Misolda Atlas va Clay kitoblari 1 yoki 2 raqamli, ammo faqat kamida to‘rt kunlik yozuvlar qoldiriladi.",
          "AND requires both conditions, while OR requires at least one. Parentheses make the intended grouping clear. Here IDs 1 and 2 refer to Atlas and Clay, and only loans of at least four days should pass.",
        ],
        example: {
          caption: ["Ikki kitobdan faqat uzoqroq ijaralar", "Longer loans for either of two books"],
          source: "SELECT id\nFROM loans\nWHERE (book_id = 1 OR book_id = 2)\n  AND days >= 4;",
        },
        activity: [
          "10 (1,3), 11 (2,5), 12 (2,2), 13 (3,6), 14 (1,NULL) yozuvlarini har bir shart bo‘yicha tekshiring.",
          "Trace the conditions for 10 (1,3), 11 (2,5), 12 (2,2), 13 (3,6), and 14 (1,NULL).",
        ],
        question: {
          prompt: [
            "Qaysi ijara ikkala talabni qanoatlantiradi?",
            "Which loan satisfies both requirements?",
          ],
          options: [
            ["10 va 11", "10 and 11"],
            ["11", "11"],
            ["11 va 13", "11 and 13"],
          ],
          explanation: [
            "11 ikkinchi kitobga tegishli va muddati 5 kun. 13 uzoq davom etgan bo‘lsa ham, uchinchi kitobga tegishli.",
            "Loan 11 belongs to book 2 and lasts five days. Loan 13 is long enough but belongs to book 3.",
          ],
        },
        summary: [
          "Qator shartini avval kitob tanlovi, keyin muddat mezoni kabi kichik qismlarga bo‘ling.",
          "Break a row filter into parts such as book selection and duration.",
        ],
        minutes: 9,
      },
      {
        id: "sql-aggregate",
        title: ["COUNT, SUM va AVG", "COUNT, SUM, and AVG"],
        objective: [
          "Qator sanog‘i va faqat ma’lum qiymatlar bo‘yicha hisobni ajrating.",
          "Distinguish the row count from aggregates over known values.",
        ],
        explanation: [
          "COUNT(*) qatorlarni sanaydi. COUNT(days) days qiymati NULL bo‘lmagan qatorlarni sanaydi. SUM va AVG ham NULL ni hisobdan chetda qoldiradi. Namuna beshta ijara yozuvidan iborat va muddatlar 3, 5, 2, 6, NULL.",
          "COUNT(*) counts rows. COUNT(days) counts rows whose days value is not NULL. SUM and AVG also ignore NULL inputs. Our five loan lengths are 3, 5, 2, 6, and NULL.",
        ],
        example: {
          caption: [
            "Qancha ijara bor va qanchasining muddati ma’lum?",
            "How many loans exist, and how many have a known length?",
          ],
          source:
            "SELECT COUNT(*) AS loan_rows,\n       COUNT(days) AS known_lengths,\n       SUM(days) AS total_days,\n       AVG(days) AS average_days\nFROM loans;",
        },
        activity: [
          "NULL ni qoldirib va uni xato ravishda nolga aylantirib ikki o‘rtacha hisoblang. Natijalar nima uchun farq qilishini yozing.",
          "Calculate the average once with NULL ignored and once with it incorrectly turned into zero. Explain the difference.",
        ],
        question: {
          prompt: [
            "So‘rovdagi known_lengths va average_days natijalari qaysi?",
            "What are the result values of known_lengths and average_days?",
          ],
          options: [
            ["5 va 3,2", "5 and 3.2"],
            ["5 va 4", "5 and 4"],
            ["4 va 4", "4 and 4"],
          ],
          explanation: [
            "To‘rtta ma’lum qiymatning yig‘indisi 16. O‘rtacha 16/4 = 4. Beshinchi yozuv COUNT(*) ga kiradi, AVG bo‘luvchisiga kirmaydi.",
            "Four known values sum to 16. Their average is 16/4 = 4. The fifth row counts in COUNT(*) and does not enter the AVG denominator.",
          ],
        },
        summary: [
          "Noma’lum muddatni nol kun deb talqin qilishdan oldin ma’lumotning ma’nosini tekshiring.",
          "Check the meaning of missing data before interpreting it as zero.",
        ],
        minutes: 11,
      },
      {
        id: "sql-group-having",
        title: ["GROUP BY va HAVING", "GROUP BY and HAVING"],
        objective: [
          "Hisobni guruhga ajrating va natijaviy guruhlarni mezon bilan saralang.",
          "Aggregate by group and filter the resulting groups.",
        ],
        explanation: [
          "GROUP BY book_id har bir kitobga alohida guruh beradi. COUNT(*) shu guruh ichidagi qatorlarni sanaydi. HAVING agregat natijasiga shart qo‘yadi. Namunada 1 va 2-kitoblar ikkitadan, 3-kitob bitta ijaraga ega.",
          "GROUP BY book_id builds one group per book. COUNT(*) counts rows within each group. HAVING applies a condition to the aggregate result. In the sample, books 1 and 2 each have two loans, and book 3 has one.",
        ],
        example: {
          caption: [
            "Kamida ikki marta ijaraga berilgan kitoblarning IDlari",
            "Book IDs with at least two loans",
          ],
          source:
            "SELECT book_id, COUNT(*) AS loan_count\nFROM loans\nGROUP BY book_id\nHAVING COUNT(*) >= 2\nORDER BY book_id;",
        },
        activity: [
          "Talabni ‘aniq bir marta’ ga o‘zgartiring. HAVING qoidasi va natijadagi book_id ni yozing.",
          "Change the requirement to ‘exactly once’. Write the HAVING condition and predict the resulting book_id.",
        ],
        question: {
          prompt: [
            "Har bir kitobning ijara sonini hisoblagandan keyin kamida ikkita talabi qaysi bo‘limga yoziladi?",
            "Where does the at-least-two condition belong once each book’s loan count is calculated?",
          ],
          options: [
            ["HAVING", "HAVING"],
            ["FROM", "FROM"],
            ["WHERE", "WHERE"],
          ],
          explanation: [
            "COUNT(*) qiymati guruh tuzilgandan keyin ma’lum bo‘ladi. Shuning uchun agregat sharti HAVING orqali beriladi.",
            "COUNT(*) is available once the group is formed. HAVING filters using that aggregate.",
          ],
        },
        summary: [
          "WHERE kiruvchi qatorlarni, HAVING yig‘ilgan guruhlarni saralaydi.",
          "WHERE filters input rows, and HAVING filters aggregate groups.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "relationships",
    title: ["Jadvallar bog‘lanishi", "Relationships"],
    lessons: [
      {
        id: "sql-relationships",
        title: ["Jadvallar orasidagi munosabatlar", "Relationships between tables"],
        objective: [
          "Bitta kitobga ko‘p ijara mos kelganda natija soni nima uchun ortishini tushuntiring.",
          "Explain why a match can yield multiple rows when one book has several loans.",
        ],
        explanation: [
          "Kitobdan ijaraga munosabat ‘birga ko‘p’. Kitobdagi bitta id loans jadvalida har bir mos qator bilan alohida juftlashadi. Shuning uchun bog‘lashdan so‘ng Clay ikki qatorda uchraydi: uning ikki ijarasi bor.",
          "Books to loans is a one-to-many relationship. One book ID pairs separately with each matching loan. Clay therefore appears on two joined rows, one for each of its loans.",
        ],
        example: {
          caption: [
            "Juftliklar ikkita alohida hodisani aks ettiradi",
            "Two pairs represent distinct loan events",
          ],
          rows: [
            [
              ["books.id=2 · Clay", "books.id=2 · Clay"],
              ["loans.id=11 · book_id=2 · days=5", "loans.id=11 · book_id=2 · days=5"],
            ],
            [
              ["books.id=2 · Clay", "books.id=2 · Clay"],
              ["loans.id=12 · book_id=2 · days=2", "loans.id=12 · book_id=2 · days=2"],
            ],
          ],
        },
        activity: [
          "Atlas uchun ikkita ijara va Beam uchun bitta ijara bo‘lsa, ularning kitob nomlari nechta mos qatorga chiqishini qo‘lda chizing.",
          "Sketch the matching rows for Atlas with two loans and Beam with one. Count how often each title appears.",
        ],
        question: {
          prompt: [
            "Clay va unga tegishli ikki ijara juftlanganda natijadagi ikki qator nimani anglatadi?",
            "What do the two matching rows for Clay represent?",
          ],
          options: [
            ["Clay nomli ikkita kitob bor.", "There are two separate books named Clay."],
            ["Bitta kitobga ikki alohida ijara mos keladi.", "Two separate loans match one book."],
            [
              "Har jadval uchun faqat bittadan qator chiqadi.",
              "Exactly one row comes from each table, regardless of matches.",
            ],
          ],
          explanation: [
            "Har bir juftlik ijaraning o‘z id qiymati bilan ajraladi, ammo juftlikdagi kitob id qiymati bir xil.",
            "Each pair has a different loan ID and the same book ID.",
          ],
        },
        summary: [
          "Bog‘lashdan oldin munosabatni biling, natijani sanaganda yozuv darajasini tekshiring.",
          "Know the relationship before joining and check what one row represents before counting.",
        ],
        minutes: 9,
      },
      {
        id: "sql-inner-join",
        title: ["INNER JOIN", "Match rows with INNER JOIN"],
        objective: [
          "Faqat ikki jadvalda ham mos qiymatga ega yozuvlarni birlashtiring.",
          "Combine records only where the keys match on both sides.",
        ],
        explanation: [
          "INNER JOIN ON shartini qanoatlantirgan qator juftliklarini chiqaradi. Kitobda hech qanday ijara bo‘lmasa, uning jufti yo‘q va natijaga kirmaydi. Misolda Fern ijaraga berilmagan, Clay esa ikki mos ijaraga ega.",
          "INNER JOIN returns row pairs that satisfy the ON condition. A book without a loan has no matching partner and is absent from the result. Fern has no loan in the sample, and Clay has two.",
        ],
        example: {
          caption: [
            "Mavjud ijaralar yonida kitob nomi chiqadi",
            "Show book titles beside existing loans",
          ],
          source:
            "SELECT b.title, l.id AS loan_id\nFROM books AS b\nINNER JOIN loans AS l ON l.book_id = b.id\nORDER BY l.id;",
        },
        activity: [
          "Qaysi jadvalning ustuni b.id va qaysi jadvalniki l.book_id ekanini belgilang. Fern uchun juft qidiring.",
          "Identify the source table for b.id and l.book_id. Try finding an eligible pair for Fern.",
        ],
        question: {
          prompt: [
            "Misoldagi qaysi kitob uchun INNER JOIN hech qanday qator qaytarmaydi?",
            "Which sample book produces no result row in this INNER JOIN?",
          ],
          options: [
            ["Fern", "Fern"],
            ["Clay", "Clay"],
            ["Atlas", "Atlas"],
          ],
          explanation: [
            "Fern uchun loans jadvalida book_id=4 qatori mavjud emas. INNER JOIN mos juftlik bo‘lishini talab qiladi.",
            "There is no loan with book_id=4. INNER JOIN requires a match.",
          ],
        },
        summary: [
          "Ichki bog‘lash faqat ON shartiga mos juftliklarni saqlaydi.",
          "An inner join keeps only the pairs that satisfy its ON condition.",
        ],
        minutes: 10,
      },
      {
        id: "sql-left-join",
        title: ["LEFT JOIN va yetishmagan qiymatlar", "LEFT JOIN and missing values"],
        objective: [
          "Chap jadvaldagi yozuvlarni saqlab, o‘ng jadvaldagi yo‘q juftlikni toping.",
          "Preserve left-side records and identify missing matches on the right.",
        ],
        explanation: [
          "LEFT JOIN chap tomondagi hamma qatorlarni saqlaydi. Mos ijara topilmasa, o‘ng tomondan olinadigan qiymatlar NULL bo‘ladi. `l.id IS NULL` bu yerda mos kelmagan kitoblarni qidiradi, chunki mos ijaraning birlamchi id qiymati NULL bo‘lmaydi.",
          "LEFT JOIN retains all left-side rows. When a loan is missing, the values from the right side are NULL. Here `l.id IS NULL` finds unmatched books because a matching loan’s primary ID cannot be NULL.",
        ],
        example: {
          caption: [
            "Hali ijaraga chiqmagan kitobni topish",
            "Find a book that has never been loaned",
          ],
          source:
            "SELECT b.title\nFROM books AS b\nLEFT JOIN loans AS l ON l.book_id = b.id\nWHERE l.id IS NULL;",
        },
        activity: [
          "WHERE ni olib tashlasangiz Fern qatori qanday ko‘rinishini yozing. Keyin mavjud ijara bilan days=NULL kelgan Atlas yozuvini ajrating.",
          "Predict the Fern row if the WHERE clause is removed. Distinguish it from Atlas’s existing loan with days=NULL.",
        ],
        question: {
          prompt: [
            "LEFT JOIN da Fern uchun l.id qiymati nimaga teng?",
            "What is l.id for Fern in the LEFT JOIN result before WHERE?",
          ],
          options: [
            ["0", "0"],
            ["Fern kitobining id qiymati", "Fern’s book ID"],
            ["NULL", "NULL"],
          ],
          explanation: [
            "Fern chap jadvalda bor, ijaralar jadvalida esa unga mos yozuv yo‘q. SQL mos kelmagan o‘ng qiymatlarni NULL bilan beradi.",
            "Fern exists on the left with no matching loan on the right. SQL supplies NULL for those unmatched right-side values.",
          ],
        },
        summary: [
          "Mos hodisa yo‘qligini mos hodisadagi qiymatning noma’lumligidan ajrating.",
          "Distinguish no matching event from a matching event with an unknown value.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "query-project",
    title: ["Amaliy so‘rov loyihasi", "Practical queries"],
    lessons: [
      {
        id: "sql-subqueries",
        title: ["Ichki so‘rovlar", "Subqueries"],
        objective: [
          "Bitta hisoblangan mezonni tashqi so‘rovda qator tanlash uchun ishlating.",
          "Use a computed threshold from a subquery to filter the outer result.",
        ],
        explanation: [
          "Ichki so‘rov qavs ichida yoziladi. AVG(days) bitta son qaytaradi; tashqi so‘rov har bir ma’lum days qiymatini shu son bilan solishtiradi. Kutubxona misolida ma’lum muddatlar o‘rtachasi to‘rt kun.",
          "A subquery sits inside parentheses. AVG(days) returns one value, and the outer query compares each known duration with it. The library sample’s average known length is four days.",
        ],
        example: {
          caption: [
            "O‘rtacha davomiylikdan uzun ijaralar",
            "Loans lasting longer than the average",
          ],
          source:
            "SELECT id, days\nFROM loans\nWHERE days > (SELECT AVG(days) FROM loans)\nORDER BY id;",
        },
        activity: [
          "Markaziy qiymatni oldindan hisoblang. Keyin 3, 5, 2, 6 va NULL qiymatlaridan qaysilari ‘4 dan katta’ ekanini belgilang.",
          "Compute the threshold first. Then mark which of 3, 5, 2, 6, and NULL pass ‘greater than 4’.",
        ],
        question: {
          prompt: ["Qaysi ijara identifikatorlari chiqadi?", "Which loan IDs are returned?"],
          options: [
            ["11 va 13", "11 and 13"],
            ["10 va 12", "10 and 12"],
            ["Barcha beshta id", "All five IDs"],
          ],
          explanation: [
            "11 va 13 mos ravishda 5 va 6 kun, ikkalasi 4 dan katta. NULL bilan taqqoslash rost deb hisoblanmaydi.",
            "Loans 11 and 13 last five and six days, both above four. The comparison with NULL does not evaluate as true.",
          ],
        },
        summary: [
          "Ichki so‘rov qaytaradigan qiymatning shakli va ma’nosini aniqlab oling.",
          "Check the shape and meaning of the inner result before using it.",
        ],
        minutes: 10,
      },
      {
        id: "sql-filter-groups",
        title: ["Filtrlash va jamlashni birlashtirish", "Combine row and group filters"],
        objective: [
          "Agregatga ta’sir qiladigan hodisalarni WHERE, natijaviy guruhlarni HAVING orqali tanlang.",
          "Choose which events to aggregate with WHERE and which groups to keep with HAVING.",
        ],
        explanation: [
          "Avval qator mezoni, masalan ‘muddati ma’lum’, kiruvchi yozuvlarni tanlaydi. So‘ng guruh hosil bo‘ladi va SUM shu guruh uchun hisoblanadi. HAVING jami kunlar chegarasiga ko‘ra guruhni qoldiradi. Bu ikki mezon turli darajada ishlaydi.",
          "A row rule such as ‘known length’ first selects contributing events. The query then forms groups and computes SUM for each. HAVING keeps groups whose total meets the threshold. The two filters operate at different levels.",
        ],
        example: {
          caption: [
            "Uzoqroq jami muddatga ega kitoblar",
            "Books whose total known loan length reaches the threshold",
          ],
          source:
            "SELECT book_id, SUM(days) AS total_days\nFROM loans\nWHERE days IS NOT NULL\nGROUP BY book_id\nHAVING SUM(days) >= 7\nORDER BY book_id;",
        },
        activity: [
          "1-kitob uchun 3, 2-kitob uchun 5+2, 3-kitob uchun 6 hisoblang. Chegarani 6 ga tushirsangiz natijaga qaysi kitob qo‘shiladi?",
          "Calculate 3 for book 1, 5+2 for book 2, and 6 for book 3. Which book joins the result if the threshold falls to six?",
        ],
        question: {
          prompt: [
            "Asl so‘rovda qaysi book_id qaytadi?",
            "Which book_id is returned by the original query?",
          ],
          options: [
            ["1", "1"],
            ["3", "3"],
            ["2", "2"],
          ],
          explanation: [
            "Ikkinchi kitobning ma’lum muddatlari 5 va 2. Aynan yetti kunlik jami kiritilgan chegaraga mos keladi.",
            "Book 2 has known lengths of five and two days. The total of exactly seven meets the inclusive threshold.",
          ],
        },
        summary: [
          "Qaysi hodisalar jamlanishi va qaysi jami natijalar ko‘rsatilishini alohida belgilang.",
          "State which events contribute and which totals should be reported as separate decisions.",
        ],
        minutes: 10,
      },
      {
        id: "sql-analysis-project",
        title: ["Mini-loyiha: kutubxona hisoboti", "Mini-project: library report"],
        objective: [
          "Javon bo‘yicha ma’lum muddatli ijaralar soni va jami kunlarni hisoblab, natijaning chegarasini tushuntiring.",
          "Calculate counts and totals of known-length loans by shelf and explain the report’s boundary.",
        ],
        explanation: [
          "Kutubxonachi javon bo‘yicha ma’lum ijara muddatlarini solishtirmoqchi. Har hodisaning kitobiga bog‘laning, noma’lum muddatlarni ajrating va javon bo‘yicha jamlang. Crafts javonida Clay (5, 2) va Beam (6), maps javonida Atlas (3 va NULL), plants javonida esa ijarasiz Fern bor.",
          "A librarian wants to compare known loan durations by shelf. Join each event to its book, exclude unknown lengths, and group by shelf. Crafts contains Clay (5, 2) and Beam (6), maps contains Atlas (3 and NULL), and plants contains unloaned Fern.",
        ],
        example: {
          caption: ["Javonlar bo‘yicha ma’lum ijara muddatlari", "Known loan lengths by shelf"],
          source:
            "SELECT b.shelf, COUNT(*) AS known_loans,\n       SUM(l.days) AS total_days\nFROM books AS b\nINNER JOIN loans AS l ON l.book_id = b.id\nWHERE l.days IS NOT NULL\nGROUP BY b.shelf\nORDER BY total_days DESC, b.shelf;",
        },
        activity: [
          "Crafts va maps natijalarini qo‘lda yozing. Plants javoni nima uchun yo‘qligini izohlang. Tekshirish mezoni: har javonda bitta qator, ma’lum muddatlar sanalgan va guruhlar jami kun bo‘yicha tartiblangan.",
          "Write the crafts and maps results by hand. Explain why plants is absent. Check for one row per included shelf, known durations only, and ordering by total days.",
        ],
        question: {
          prompt: [
            "Hisobotning birinchi qatori qanday bo‘lishi kerak?",
            "What should the first report row be?",
          ],
          options: [
            ["maps: 2 ijara, 3 kun", "maps: 2 loans, 3 days"],
            ["crafts: 3 ijara, 13 kun", "crafts: 3 loans, 13 days"],
            ["plants: 1 ijara, 0 kun", "plants: 1 loan, 0 days"],
          ],
          explanation: [
            "Crafts uchun uchta ma’lum muddat 5+2+6 = 13. Maps uchun ma’lum qiymat 3, o‘simlik javonida bog‘lanadigan ijara yo‘q.",
            "Crafts has three known lengths totaling 5+2+6 = 13. Maps has one known length of three. The plants shelf has no matching loan.",
          ],
        },
        summary: [
          "Hisobotni namuna qatorlarida tekshiring, so‘ng qamrovi va cheklovini yozing.",
          "Validate the report against sample rows, then state what it includes and what it leaves out.",
        ],
        minutes: 15,
      },
    ],
  },
];
