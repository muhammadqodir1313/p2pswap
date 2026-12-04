import type { ExpansionModule } from "./types.ts";

export const marketingModules: ExpansionModule[] = [
  {
    id: "marketing-foundations",
    title: ["Marketing asoslari", "Marketing foundations"],
    lessons: [
      {
        id: "marketing-digital-intro",
        title: ["Raqamli marketing nima?", "What is digital marketing?"],
        objective: [
          "Raqamli kanal, mazmun va o‘lchanadigan harakatni bitta maqsadga bog‘lang.",
          "Connect a digital channel, a useful message, and a measurable action to one goal.",
        ],
        explanation: [
          "Raqamli marketing mos odamlarga foydali taklifni internet orqali yetkazib, javobni kuzatadi. Xayoliy Chiroq ustaxonasi velosiped ta’miri bo‘yicha dars uchun joylarni to‘ldirmoqchi. Sahifadagi ro‘yxatdan o‘tish darsga qiziqishni ko‘rishga yordam beradi, postdagi layk esa boshqa signal.",
          "Digital marketing uses online channels to bring a relevant offer to people and learn from their response. The fictional Chiroq workshop wants to fill a bicycle repair class. A completed signup helps it track interest in a place. A post like tells it something different.",
        ],
        example: {
          caption: ["Ustaxona uchun ikki signal", "Two signals for the workshop"],
          rows: [
            [
              ["Qamrov", "Reach"],
              ["Dars e’lonini ko‘rgan odamlar soni.", "People who saw the class announcement."],
            ],
            [
              ["Maqsadga mos harakat", "Action tied to the goal"],
              [
                "Dars shaklini to‘ldirgan noyob tashrifchilar soni.",
                "Unique visitors who completed the class signup.",
              ],
            ],
          ],
        },
        activity: [
          "Yaqin atrofdagi xayoliy tadbirni tanlang. Kimga, qaysi kanal orqali va qaysi harakatni so‘rab murojaat qilishingizni uchta qisqa satrda yozing.",
          "Choose a fictional local event. Write three short lines naming the audience, channel, and action you want people to take.",
        ],
        question: {
          prompt: [
            "Maqsad dars joylarini to‘ldirish bo‘lsa, qaysi ko‘rsatkich to‘g‘ridan-to‘g‘ri mos keladi?",
            "If the goal is to fill the class, which measure is most directly aligned?",
          ],
          options: [
            ["E’londagi shrift o‘lchami.", "The font size on the announcement."],
            [
              "Yakunlangan, takrorlanmagan dars yoziluvlari.",
              "Completed, deduplicated class signups.",
            ],
            ["Jamoa joylagan suratlar soni.", "The number of photos the team posted."],
          ],
          explanation: [
            "Yakunlangan yoziluv joy olishga intilgan odamni sanaydi. Surat yoki shrift soni bu natijani bevosita o‘lchamaydi.",
            "A completed signup counts someone taking the action to reserve a place. Photo count and font size do not measure that outcome.",
          ],
        },
        summary: [
          "Maqsadni avval belgilang, kanal va natija ko‘rsatkichini shunga mos tanlang.",
          "Choose the goal first, then align both the channel and the measure to it.",
        ],
        minutes: 10,
      },
      {
        id: "marketing-audience",
        title: ["Maqsadli auditoriyani tanlash", "Define a target audience"],
        objective: [
          "Auditoriyani odamning vazifasi va vaziyati orqali aniqlang.",
          "Describe your audience by the job they need to do and their circumstances.",
        ],
        explanation: [
          "«Hammaning diqqati» amaliy yo‘l ko‘rsatmaydi. Qachon, qayerda va nima uchun taklif kerak bo‘lishini ko‘ring. Velosipedda uyga qatnovchilar yo‘lda teshilgan kamerani almashtirishni, dam olish kuni velosipedda sayohat qiluvchilar esa uzoq yo‘l uchun asbob tanlashni istashi mumkin.",
          "An audience of everyone offers little guidance. Ask when, where, and why the offer matters. Bicycle commuters may want to fix a puncture on the way home, while weekend riders may want to choose tools for a long outing.",
        ],
        example: {
          caption: [
            "Bir dars uchun ikkita auditoriya chegarasi",
            "Two ways to scope the class audience",
          ],
          rows: [
            [
              ["Juda keng", "Too broad"],
              ["Onlayn e’lonni ko‘ra oladigan barcha odamlar.", "Anyone who can see an online ad."],
            ],
            [
              ["Aniq vaziyat", "Concrete situation"],
              [
                "Hafta ichi velosipedda qatnaydigan va yo‘lda teshilgan kamerani almashtirishni o‘rganmoqchi bo‘lgan boshlovchilar.",
                "Beginner bicycle commuters who want to handle a puncture on the road.",
              ],
            ],
          ],
        },
        activity: [
          "Bir dars uchun ikki guruh yozing. Har biri uchun ehtiyoj, cheklov va bu ehtiyojni tekshiradigan suhbat savolini bering.",
          "Describe two groups for one class. List a need, a constraint, and one interview question to investigate each group.",
        ],
        question: {
          prompt: [
            "Dars faqat chorshanba kuni ishdan keyin o‘tkazilsa, qaysi segment tekshirish uchun asosliroq?",
            "If the class runs only after work on Wednesdays, which segment is the most useful starting hypothesis?",
          ],
          options: [
            [
              "Yoshi yoki joyidan qat’i nazar barcha internet foydalanuvchilari.",
              "All internet users, regardless of age or location.",
            ],
            [
              "Jamoa a’zolarining qarindoshlari, ularning vazifasi noma’lum.",
              "Team members’ relatives whose needs are unknown.",
            ],
            [
              "Chorshanba kechasi yaqin hududdan kela oladigan va dars mavzusiga ehtiyoji bor yangi o‘rganuvchilar.",
              "Nearby beginners who need the skill and can attend on Wednesday evenings.",
            ],
          ],
          explanation: [
            "Oxirgi segment mavzu, joy va vaqt chekloviga mos. Bu taxminni qisqa suhbatlar bilan tekshirish mumkin.",
            "The last segment fits the topic, location, and time constraint. Brief interviews can test the hypothesis.",
          ],
        },
        summary: [
          "Vazifa va cheklovga asoslangan segment mazmun va kanal tanlash uchun yo‘l ko‘rsatadi.",
          "A segment based on the task and constraints guides message and channel choices.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-value-proposition",
        title: ["Taklif qiymatini tushuntirish", "Explain the value proposition"],
        objective: [
          "Aniq auditoriyaga bitta foydali natijani va uni qanday berishingizni yozing.",
          "State one useful outcome for an audience and say how the offer delivers it.",
        ],
        explanation: [
          "Qiymat taklifi foydalanuvchining «Bu menga nima beradi?» savoliga javob beradi. Xususiyat — ustaxona asboblari borligi. Foyda — qatnashchi o‘z velosipediga mos sozlashni ustoz nazorati ostida mashq qilishi. Natija aniq bo‘lsin va uni taklif haqiqatan bera olsin.",
          "A value proposition answers “What do I get out of this?” Having workshop tools is a feature. Practising a repair on your own bicycle with an instructor is a benefit. Name an outcome that the offer can actually deliver.",
        ],
        example: {
          caption: ["Ustaxona e’lonidagi ikki jumla", "Two lines for a class announcement"],
          rows: [
            [
              ["Faqat xususiyat", "Feature only"],
              ["«Bizda ta’mirlash asboblari bor».", "We have repair tools."],
            ],
            [
              ["Aniq foyda va usul", "Specific benefit and method"],
              [
                "«Darsda ustoz bilan teshilgan kamerani almashtirib ko‘ring. Asboblarni ustaxona beradi.»",
                "Practise replacing a punctured inner tube with an instructor. The workshop provides tools.",
              ],
            ],
          ],
        },
        activity: [
          "«Mahsulotimiz juda qulay» jumlasini kimga, qaysi natijani va qanday yordam berishini aytadigan taklifga aylantiring. Asossiz kafolat qo‘shmang.",
          "Rewrite “our product is very convenient” with a specific audience, outcome, and method. Leave out unsupported guarantees.",
        ],
        question: {
          prompt: [
            "Boshlovchi qatnashchilar uchun qaysi jumla aniq va tekshiriladigan foydani bildiradi?",
            "Which statement offers beginners a specific benefit that can be checked?",
          ],
          options: [
            [
              "Darsda ustoz bilan teshilgan kamerani bir marta almashtirib mashq qilasiz.",
              "In class, you practise replacing a punctured inner tube once with an instructor.",
            ],
            [
              "Eng zo‘r ta’mir mutaxassisiga aylanasiz.",
              "You will become the best repair specialist.",
            ],
            [
              "Ustaxona haqida ko‘proq ma’lumot bor.",
              "More information about the workshop is available.",
            ],
          ],
          explanation: [
            "Birinchi jumla darsda tekshirish mumkin bo‘lgan natija va yordam usulini belgilaydi. Mutaxassis bo‘lish kafolati dalilsiz.",
            "The first line names a practice outcome and the support provided. A promise of becoming an expert is unsupported.",
          ],
        },
        summary: [
          "Foyda, kim uchun ekani va uni qanday olish mumkinligini bitta fikrda bog‘lang.",
          "Connect the audience, benefit, and method in one clear statement.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "customer-understanding",
    title: ["Mijozni tushunish", "Customer understanding"],
    lessons: [
      {
        id: "marketing-personas",
        title: ["Dalilga asoslangan persona", "Create an evidence-based persona"],
        objective: [
          "Xatti-harakat va ehtiyojga asoslangan qisqa persona yozing.",
          "Write a short persona grounded in behaviour and needs.",
        ],
        explanation: [
          "Persona o‘xshash vaziyatdagi odamlarning ehtiyojini eslatadigan vakillik tavsifi. Foydali bo‘lishi uchun real kuzatuv yoki izlanishga tayanadi, taxmin bo‘lsa shunday belgilanadi. Shaxsiy ism yoki telefon raqami o‘rniga vazifa, to‘siq va qaror mezonini yozing.",
          "A persona is a representative description that keeps a group’s needs in view. Ground it in observation or research, and label assumptions. Use the task, barriers, and decision criteria rather than collecting names or phone numbers.",
        ],
        example: {
          caption: [
            "Fikriy namunada persona uchun dalil",
            "Evidence and assumptions in a fictional persona",
          ],
          rows: [
            [
              ["Kuzatuv", "Observation"],
              [
                "Besh suhbatdan uchtasida qatnovchilar asbob olib yurmasligini aytdi.",
                "In three of five interviews, commuters said they do not carry tools.",
              ],
            ],
            [
              ["Tekshiriladigan taxmin", "Assumption to test"],
              [
                "Ular uyga qaytish yo‘lida yaqin, qisqa mashg‘ulotni afzal ko‘rishi mumkin.",
                "They may prefer a short class near their route home.",
              ],
            ],
          ],
        },
        activity: [
          "Persona varag‘iga vazifa, to‘siq va qaror mezonini yozing. Dalil yetishmaydigan har bir fikr yoniga «tekshirish kerak» deb qo‘ying.",
          "Write a persona with a task, barrier, and decision criterion. Mark any claims that still need research.",
        ],
        question: {
          prompt: [
            "Qaysi yozuv persona uchun dalilni taxmindan yaxshiroq ajratadi?",
            "Which entry best distinguishes persona evidence from a hypothesis?",
          ],
          options: [
            [
              "Barcha qatnovchilar telefon dasturlaridan zerikkan.",
              "All commuters are tired of phone apps.",
            ],
            [
              "Besh suhbatdan uchtasida asbob yo‘qligi aytildi. Qisqa darsga moyillikni tekshiramiz.",
              "Three of five interviews mentioned having no tools. We will test interest in a short class.",
            ],
            [
              "Shaxsiy ism va telefon raqami guruh ehtiyojini to‘liq bildiradi.",
              "Names and phone numbers fully explain what the group needs.",
            ],
          ],
          explanation: [
            "Ikkinchi yozuv kichik suhbat natijasini aytadi va undan chiqqan fikrni tekshirilishi kerakligini ko‘rsatadi.",
            "The second entry names the limited evidence and keeps the proposed inference open to testing.",
          ],
        },
        summary: [
          "Personani dalil bilan yangilang va shaxsiy ma’lumot o‘rniga vaziyatni yozing.",
          "Update the persona with evidence and focus on the situation instead of personal information.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-journeys",
        title: ["Mijoz yo‘lini xaritalash", "Map a customer journey"],
        objective: [
          "Tanishishdan keyingi foydalanishgacha aloqa nuqtalari va to‘siqlarni joylashtiring.",
          "Map touchpoints and friction from discovery through follow-up.",
        ],
        explanation: [
          "Mijoz yo‘li odam boshidan kechirgan qadamlarni ko‘rsatadi. Uni kompaniya ichki ish ro‘yxati bilan aralashtirmang. E’lonni ko‘rish, dars jadvalini tekshirish, joy olish va borish bo‘yicha xatni ochish har xil aloqa nuqtalaridir.",
          "A customer journey follows the steps a person actually takes. It is distinct from the company’s internal task list. Seeing a post, checking the timetable, reserving a place, and opening a directions email are different touchpoints.",
        ],
        example: {
          caption: ["Darsga birinchi marta borish yo‘li", "The first-time class journey"],
          rows: [
            [
              ["Tanlash payti", "Consideration"],
              [
                "Jadvalni tekshiradi. Yo‘l masofasi noma’lum bo‘lsa, savol tug‘iladi.",
                "Checks the timetable. An unclear location creates doubt.",
              ],
            ],
            [
              ["Yozilgandan keyin", "After signup"],
              [
                "Tasdiqlash xatidan manzil va kerakli buyumlarni topadi.",
                "Finds the address and what to bring in the confirmation email.",
              ],
            ],
          ],
        },
        activity: [
          "Odam ko‘radigan yoki ishlatadigan to‘rtta aloqa nuqtasini chizing. Har biri uchun bitta savol yoki noaniqlik yozing.",
          "Sketch four touchpoints the visitor uses. For each, write one question or uncertainty the visitor might have.",
        ],
        question: {
          prompt: [
            "Mijoz «Nima olib kelishim kerak?» deb yozilgandan so‘ng so‘radi. Qaysi aloqa nuqtasi shu savolga eng bevosita javob beradi?",
            "Someone asks what to bring after signing up. Which touchpoint answers that question most directly?",
          ],
          options: [
            ["Dastlabki e’lonning ko‘rishlar soni.", "The initial post’s view count."],
            [
              "Jamoaning ichki surat tanlash yig‘ilishi.",
              "The team’s internal photo-selection meeting.",
            ],
            [
              "Ro‘yxatdan o‘tishdan keyingi tasdiqlash xati.",
              "The post-signup confirmation email.",
            ],
          ],
          explanation: [
            "Tasdiqlash xati ayni vaqtda o‘qiladi va kerakli buyumlarni tushuntirishi mumkin. Ko‘rishlar soni yoki ichki yig‘ilish odamga javob bermaydi.",
            "The confirmation email reaches the person at the relevant step and can list what to bring. View counts and internal meetings do not answer the question.",
          ],
        },
        summary: [
          "Har aloqa nuqtasini odamning o‘sha bosqichdagi savoli bilan juftlang.",
          "Pair each touchpoint with the question the visitor has at that stage.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-funnels",
        title: ["Marketing voronkasini o‘qish", "Read a marketing funnel"],
        objective: [
          "Ketma-ket bosqichlar orasidagi o‘tish va yo‘qotishni hisoblang.",
          "Calculate movement and drop-off between successive funnel steps.",
        ],
        explanation: [
          "Voronka kelishilgan ketma-ket bosqichlardagi odamlar sonini jamlaydi. Bitta davr va bir xil hisoblash birligi ishlating. 100 noyob tashrifchidan 40 tasi shaklni boshlasa va 25 tasi tugatsa, boshlaganlarning 15 tasi tugatmagan. Bu bosqich sababni o‘zidan-o‘zi ko‘rsatmaydi.",
          "A funnel groups people into agreed stages. Keep the period and counting unit consistent. If 100 unique visitors arrive, 40 start the form and 25 finish, 15 starters did not finish. That step alone does not tell you why.",
        ],
        example: {
          caption: ["Bir haftalik xayoliy voronka", "A fictional one-week funnel"],
          rows: [
            [
              ["Sahifa → shaklni boshlash", "Landing page → form start"],
              ["100 → 40. 40 ÷ 100 = 40% o‘tish.", "100 → 40. 40 ÷ 100 = 40% progression."],
            ],
            [
              ["Shaklni boshlash → yakunlash", "Form start → completion"],
              ["40 → 25. 25 ÷ 40 = 62,5% o‘tish.", "40 → 25. 25 ÷ 40 = 62.5% progression."],
            ],
          ],
        },
        activity: [
          "60 tashrif, 30 boshlash va 18 yakunlash uchun ikkala o‘tish foizini toping. Qaysi bosqichni chuqurroq tekshirishga arzigulik taxminni yozing.",
          "Calculate both step rates for 60 visits, 30 starts, and 18 completions. Write a hypothesis about which step to investigate further.",
        ],
        question: {
          prompt: [
            "100 tashrifdan 40 kishi shaklni boshladi va 25 kishi tugatdi. Boshlaganlardan nechtasi tugatmadi?",
            "Of 100 visitors, 40 started the form and 25 finished it. How many starters did not finish?",
          ],
          options: [
            ["15 kishi.", "15 people."],
            ["25 kishi.", "25 people."],
            ["75 kishi.", "75 people."],
          ],
          explanation: [
            "40 dan yakunlagan 25 ni ayiramiz: 15. Savol barcha tashrifchilar haqida emas, shaklni boshlaganlar haqida.",
            "Subtract the 25 completions from 40 starts to get 15. The question concerns starters rather than all visitors.",
          ],
        },
        summary: [
          "Foiz va yo‘qotish uchun to‘g‘ri boshlang‘ich bosqichni ishlating.",
          "Use the right starting stage for each progression rate and drop-off count.",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "channels-content",
    title: ["Kanallar va kontent", "Channels and content"],
    lessons: [
      {
        id: "marketing-social",
        title: ["Ijtimoiy tarmoq uchun foydali e’lon", "Write a useful social post"],
        objective: [
          "Post mazmuni, format va bitta harakatga chorlashni tanlang.",
          "Choose a message, format, and one call to action for a social post.",
        ],
        explanation: [
          "Ijtimoiy tarmoqdagi e’lon tez o‘qilishi va keyingi qadam ravshan bo‘lishi kerak. Dars haqida qisqa lavha e’tibor tortishi mumkin, ammo mazmuni ovozga bog‘liq bo‘lsa yozma izoh qo‘shing. Qiziqqan odamga taqvim yoki ro‘yxatdan o‘tish sahifasiga borish yo‘lini ko‘rsating.",
          "A social post needs to be quick to understand and clear about the next step. A short class clip can draw attention. Add captions if its meaning depends on sound. Help interested people find the timetable or signup page.",
        ],
        example: {
          caption: [
            "Bitta dars uchun ikki post tuzilishi",
            "Two structures for the same class post",
          ],
          rows: [
            [
              ["Mavhum", "Vague"],
              [
                "«Zo‘r yangilik!» Qachon va kimga ekani aytilmagan.",
                "Great news! It leaves out when and who it is for.",
              ],
            ],
            [
              ["Foydali", "Useful"],
              [
                "«Yangi velosipedchilar uchun 45 daqiqalik shina darsi. Chorshanba, 18:30. Bo‘sh joylarni tekshiring.»",
                "A 45-minute tyre class for new riders. Wednesday at 6:30 pm. Check available spaces.",
              ],
            ],
          ],
        },
        activity: [
          "Bitta xayoliy ustaxona posti yozing. Birinchi satr foydani aytsin, keyingi satrlar vaqt va harakatga chorlashni bersin. Videoga ovozsiz ham tushuniladigan izoh taklif qiling.",
          "Draft a post for an imaginary workshop. Lead with the benefit, add the time, and end with one action. Suggest a caption that makes a clip understandable without sound.",
        ],
        question: {
          prompt: [
            "Postni ko‘rgan odamga yozilishdan oldin joy bor-yo‘qligini ko‘rish kerak. Qaysi harakatga chorlash mos?",
            "Someone should be able to check availability before registering. Which call to action fits?",
          ],
          options: [
            ["Har qanday joyga bosing.", "Click anywhere."],
            ["Darsdagi bo‘sh joylarni tekshiring.", "Check available class spaces."],
            ["Biz haqimizda nimadir biling.", "Learn something about us."],
          ],
          explanation: [
            "Aniq harakat qaysi savolga javob topilishini aytadi. Boshqa variantlar tanlov natijasini tushuntirmaydi.",
            "The specific action tells the visitor which question it will answer. The other labels leave the outcome unclear.",
          ],
        },
        summary: [
          "Bir postda foydani va bajarish mumkin bo‘lgan bitta keyingi qadamni ravshan ayting.",
          "Make the benefit and one achievable next action clear in each post.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-content",
        title: ["Kontent yordamida savolga javob berish", "Answer a question with content"],
        objective: [
          "Auditoriyaning haqiqiy savoliga foydali va to‘g‘ri formatda javob yozing.",
          "Choose a useful format and answer one real audience question.",
        ],
        explanation: [
          "Kontent marketingi odam dars haqida qaror qilishidan avval ham yordam beradi. Mavzuni auditoriya savolidan boshlang. Agar odamlar nima olib kelishni so‘rasa, qisqa tekshirish ro‘yxati uzoq reklama matnidan amaliyroq. E’londan farqli ravishda javob o‘zi ham foyda beradi.",
          "Content marketing can help before someone decides to sign up. Start with an audience question. If people ask what to bring, a short checklist may serve them better than a long promotional page. The answer is useful on its own.",
        ],
        example: {
          caption: ["Ustaxona uchun savol va format", "Two workshop questions and formats"],
          rows: [
            [
              ["«Nima olib kelaman?»", "What should I bring?"],
              [
                "Qisqa ro‘yxat: velosiped, mos kamera bo‘lsa u, qolgan asbob ustaxonada bor.",
                "Short checklist: bicycle, matching tube if you have one, with other tools provided.",
              ],
            ],
            [
              ["«Darsda nima qilamiz?»", "What happens in class?"],
              [
                "Uch qadamli reja: namoyish → juftlikda mashq → o‘zini tekshirish.",
                "Three-step outline: demonstration → paired practice → self-check.",
              ],
            ],
          ],
        },
        activity: [
          "Ustaxona haqida tez-tez berilishi mumkin bo‘lgan savol tanlang. Uch bandli javob yozing va kim ekanini aniqlovchi keraksiz ma’lumot so‘ramang.",
          "Pick a likely workshop question. Write a three-point answer without requesting identifying information you do not need.",
        ],
        question: {
          prompt: [
            "Yangi qatnashchi nima olib kelishni bilmaydi. Qaysi kontent bu savolga bevosita yordam beradi?",
            "A first-time attendee does not know what to bring. Which piece of content addresses the need directly?",
          ],
          options: [
            ["Ustaxona tarixi haqida uzun maqola.", "A long article about the workshop’s history."],
            ["Yangi logotip ranglarining rasmi.", "An image of the new logo colours."],
            [
              "Olib kelish kerak bo‘lgan buyumlar va ustaxona beradigan asboblar ro‘yxati.",
              "A checklist of what to bring and what the workshop provides.",
            ],
          ],
          explanation: [
            "Ro‘yxat aniq qarorni qo‘llab-quvvatlaydi: qaysi buyumni tayyorlash va qaysi birini olib kelmaslik.",
            "The checklist lets the attendee decide what to prepare and what is already supplied.",
          ],
        },
        summary: [
          "Kontentni formatdan emas, hal qilinadigan savoldan boshlang.",
          "Start with the question to answer, then choose the format.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-search-email",
        title: ["Qidiruv va elektron xat asoslari", "Search and email fundamentals"],
        objective: [
          "Qidiruv niyati bilan rozilik asosida yuboriladigan xabarni farqlang.",
          "Distinguish search intent from a permission-based email message.",
        ],
        explanation: [
          "Qidiruv sahifasi hozir javob izlayotgan odamga mos ma’lumot beradi. Tushunarli sarlavha va sanasi ko‘rsatilgan tavsif yordam beradi. Elektron xat orqali esa yuboriladigan xabar turiga rozi bo‘lgan odam bilan aloqa qilasiz. Dars haqida amaliy eslatma va keyingi reklama obunasi har xil maqsadga xizmat qiladi.",
          "A search page serves someone looking for an answer now. A plain title and dated description help them choose. Email reaches people who have agreed to that kind of message. A logistical class reminder and a subscription for future promotions serve different purposes.",
        ],
        example: {
          caption: ["Bir taklifning ikki kanaldagi matni", "One offer in two channels"],
          rows: [
            [
              ["Qidiruv sahifasi", "Search landing page"],
              [
                "«Boshlovchilar uchun velosiped ta’miri darsi» sarlavhasi, joy va jadval.",
                "Beginner bicycle repair class as the title, with location and schedule.",
              ],
            ],
            [
              ["Eslatma xati", "Reminder email"],
              [
                "Dars ishtirokchisiga vaqt, manzil va olib kelinadigan buyumlar yoziladi.",
                "Give registered attendees the time, address, and what to bring.",
              ],
            ],
          ],
        },
        activity: [
          "Dars uchun qidiruvga mos bitta sarlavha va darsga yozilgan odam uchun eslatma mavzusi yozing. Ular ikki xil vazifani bajarishini tekshiring.",
          "Write a search-friendly page title and a reminder subject for someone who registered. Check that they serve distinct tasks.",
        ],
        question: {
          prompt: [
            "Bir kishi faqat chorshanbadagi dars tafsilotlari yozilgan xatga rozi bo‘ldi. Shu manzilni yangi reklama ro‘yxatiga qo‘shishdan oldin nima qilasiz?",
            "Someone agreed only to receive details for Wednesday’s class. What should happen before adding the address to a promotional list?",
          ],
          options: [
            [
              "Reklama xatlariga alohida ravshan tanlov bering va rozilikdan keyin qo‘shing.",
              "Offer a separate clear choice for promotional emails and add the address only after consent.",
            ],
            [
              "Darsga yozilishi barcha keyingi reklama uchun yetarli deb hisoblang.",
              "Treat registration as consent to all future promotions.",
            ],
            [
              "O‘zingizning ro‘yxatingizda so‘rov yubormay avtomatik qo‘shing.",
              "Add it automatically to your list without asking.",
            ],
          ],
          explanation: [
            "Amaliy eslatmaga rozilik taklif xatlariga ham rozilik degani emas. Alohida tanlov odam nazoratini saqlaydi.",
            "Agreeing to a logistical update does not establish permission for future offers. A separate choice preserves control.",
          ],
        },
        summary: [
          "Kanalning vazifasi va xabar oluvchining kutgan narsasiga mos matn tayyorlang.",
          "Match the message to what the channel is for and what the recipient expects.",
        ],
        minutes: 12,
      },
    ],
  },
  {
    id: "measurement",
    title: ["O‘lchash va tajriba", "Measurement and experimentation"],
    lessons: [
      {
        id: "marketing-kpis",
        title: ["Maqsad va KPI ni bog‘lash", "Connect a goal to a KPI"],
        objective: [
          "Vaqt doirasi va hisoblash usuli bor natija ko‘rsatkichini tanlang.",
          "Choose an outcome measure with a time period and counting rule.",
        ],
        explanation: [
          "KPI — maqsad sari siljishni kuzatadigan asosiy ko‘rsatkich. Maqsad natijani ifodalaydi, KPI esa uni qanday o‘lchashni belgilaydi. 12 o‘rinli dars uchun haftadagi noyob tasdiqlangan yoziluvni sanash, postlar sonini kuzatishdan ko‘ra joylar to‘lishi haqida aniqroq dalil beradi.",
          "A key performance indicator tracks progress toward a goal. The objective describes the result and the KPI specifies the measure. For a 12-place class, unique confirmed signups over the week say more about filling seats than the number of posts.",
        ],
        example: {
          caption: [
            "Chiroq ustaxonasining xayoliy o‘lchov rejasi",
            "A fictional workshop measurement plan",
          ],
          rows: [
            [
              ["Maqsad", "Objective"],
              [
                "Yakshanba 18:00 gacha 12 o‘rindan 10 tasini band qilish.",
                "Reserve 10 of 12 places by Sunday at 6 pm.",
              ],
            ],
            [
              ["Asosiy ko‘rsatkich", "Primary metric"],
              [
                "Shu muddatgacha tasdiqlangan, takrorlanmagan yoziluvlar. Bekor qilingan joylar hisobdan chiqariladi.",
                "Deduplicated confirmed signups by that deadline, excluding cancelled places.",
              ],
            ],
          ],
        },
        activity: [
          "Yetti kunlik xayoliy dars uchun maqsad yozing. Asosiy ko‘rsatkichni, muddatini va ikki marta yozilgan odamni qanday sanashingizni belgilang.",
          "Write a goal for a fictional seven-day promotion. Specify the main metric, deadline, and how duplicate signups are counted.",
        ],
        question: {
          prompt: [
            "Maqsad 10 kishini haqiqatan darsga olib kelish. Qaysi KPI ro‘yxatdan o‘tishning o‘zi emas, ayni natijani o‘lchaydi?",
            "The goal is to have 10 people actually attend. Which KPI measures this result rather than signups alone?",
          ],
          options: [
            ["E’lonning barcha ko‘rishlari.", "All announcement views."],
            [
              "Kelganligi qayd etilgan noyob qatnashchilar soni.",
              "Unique attendees checked in at the class.",
            ],
            ["Shaklni ochganlar soni.", "Number of people who opened the signup form."],
          ],
          explanation: [
            "Kelganlik qaydi qatnashuvni tasdiqlaydi. Ko‘rish yoki shakl ochish qatnashishni kafolatlamaydi.",
            "Check-in records attendance. Viewing a post or opening a form does not show who attended.",
          ],
        },
        summary: [
          "Ko‘rsatkichni qaror qabul qilinadigan haqiqiy natija bilan bog‘lang.",
          "Choose a metric that measures the result the decision actually depends on.",
        ],
        minutes: 11,
      },
      {
        id: "marketing-conversion-rate",
        title: ["Konversiya va faollikni hisoblash", "Calculate conversion and engagement rates"],
        objective: [
          "Belgilangan auditoriya uchun konversiya foizini hisoblang va faollikdan farqlang.",
          "Calculate conversion for a defined audience and distinguish it from engagement.",
        ],
        explanation: [
          "Bu darsda konversiya — bitta noyob tashrifchi dars shaklini o‘lchov davrida tugatishi. Foiz: shaklni tugatgan noyob tashrifchilar ÷ shu davrdagi barcha noyob sahifa tashrifchilari × 100. Faollik uchun platformada aniq belgilangan harakatni ishlating. Masalan, postni saqlash darsga yozilish hisoblanmaydi.",
          "In this example, conversion means a unique visitor completing the class form during the measurement period. Divide unique visitors who finished by all unique landing page visitors in that period, then multiply by 100. Define the engagement action separately. Saving a post is not the same as registering.",
        ],
        example: {
          caption: [
            "Bir kampaniyaning xayoliy ikki o‘lchovi",
            "Two fictional measurements for one campaign",
          ],
          rows: [
            [
              ["Darsga yozilish foizi", "Signup rate"],
              [
                "120 noyob tashrifchidan 18 tasi shaklni tugatdi. 18 ÷ 120 × 100 = 15%.",
                "18 of 120 unique visitors completed signup. 18 ÷ 120 × 100 = 15%.",
              ],
            ],
            [
              ["Postni saqlash foizi", "Post save rate"],
              [
                "200 noyob ko‘ruvchidan 30 tasi postni saqladi. 30 ÷ 200 × 100 = 15%.",
                "30 of 200 unique viewers saved the post. 30 ÷ 200 × 100 = 15%.",
              ],
            ],
          ],
        },
        activity: [
          "90 noyob tashrifchi 9 ta yoziluv bergan holatni hisoblang. Keyin odamlar yo‘q davr uchun foizni «aniqlanmaydi» deb aytishni mashq qiling.",
          "Calculate the result for 90 unique visitors and 9 signups. Then explain why the rate is undefined for a period with no visitors.",
        ],
        question: {
          prompt: [
            "Shu hafta sahifaga 80 noyob odam kirdi va 12 tasi ro‘yxatdan o‘tishni yakunladi. Konversiya necha foiz?",
            "This week 80 unique people visited the page and 12 completed signup. What was the conversion rate?",
          ],
          options: [
            ["12%.", "12%."],
            ["6,7%.", "6.7%."],
            ["15%.", "15%."],
          ],
          explanation: [
            "12 ÷ 80 = 0,15. 100 ga ko‘paytirib, 15% olamiz. Maxraj ayni davrdagi noyob tashrifchilar soni.",
            "12 ÷ 80 is 0.15. Multiply by 100 to get 15%. The denominator is the unique visitors from the same period.",
          ],
        },
        summary: [
          "Har bir foiz yonida sanalgan amal va maxrajni ko‘rsating.",
          "Give the event and denominator alongside each percentage.",
        ],
        minutes: 12,
      },
      {
        id: "marketing-experiment",
        title: ["Kichik kampaniya tajribasi", "Plan a small campaign experiment"],
        objective: [
          "Bir omilni o‘zgartirib, natijani o‘lchash rejasini oldindan yozing.",
          "Change one factor and specify how you will measure it before running a test.",
        ],
        explanation: [
          "Sarlavha ta’sirini tekshirmoqchi bo‘lsangiz, ikki variantda sarlavhadan boshqa narsalarni bir xil qiling. Tashrifchilarni tasodifiy taqsimlash bir xil turdagi odamlar ikkala variantga tushishiga yordam beradi. Boshlashdan avval asosiy ko‘rsatkich, vaqt va yetarli ma’lumot bo‘lmasa qanday xulosa chiqarishni belgilang.",
          "To test a headline, keep the rest of the experience the same across two versions. Random assignment helps make the groups comparable. Define the main metric, timing, and how you will report an inconclusive result before you start.",
        ],
        example: {
          caption: ["Bir xayoliy sarlavha sinovining rejasi", "A fictional headline test plan"],
          rows: [
            [
              ["Variant A va B", "Variants A and B"],
              [
                "Ikkalasida ham bir xil jadval, narx va yoziluv shakli. A dars davomiyligini, B mashq natijasini aytadi.",
                "Both use the same timetable, price, and signup form. A names the class length and B names the practical outcome.",
              ],
            ],
            [
              ["O‘lchov", "Measurement"],
              [
                "Bir xil muddatdagi noyob sahifa tashrifchilaridan shaklni tugatganlar ulushi.",
                "Share of unique landing page visitors who finish the form during the same period.",
              ],
            ],
          ],
        },
        activity: [
          "Bitta sarlavhani ikki turda yozing. Nimani bir xil saqlashingizni, qanday taqsimlashingizni va qanday natijani yetarli deb hisoblamasligingizni ayting.",
          "Write two versions of a headline. Note what stays fixed, how visitors are assigned, and what would leave the result inconclusive.",
        ],
        question: {
          prompt: [
            "Faqat sarlavha ta’sirini tekshirish uchun qaysi reja mos?",
            "Which design isolates the headline most directly?",
          ],
          options: [
            [
              "Bir vaqtda odamlarni tasodifiy ajrating. Sahifada faqat sarlavhani almashtiring.",
              "Randomly assign visitors during the same period and change only the headline.",
            ],
            [
              "Bir hafta sarlavhani, keyingi hafta sarlavha bilan birga narxni ham almashtiring.",
              "Change the headline one week and both headline and price the next week.",
            ],
            [
              "Yangi sarlavhani faqat avval yozilgan odamlarga ko‘rsating.",
              "Show the new headline only to people who already signed up.",
            ],
          ],
          explanation: [
            "O‘zgarmas sharoit va tasodifiy ajratish farqni sarlavha bilan bog‘lash uchun kuchliroq asos beradi. Kichik tanlama dalilni baribir cheklaydi.",
            "Keeping conditions fixed and assigning people randomly gives stronger evidence about the headline. A small sample can still leave the result uncertain.",
          ],
        },
        summary: [
          "Testdan oldin o‘zgaruvchi, ko‘rsatkich va baholash rejasini belgilab oling.",
          "Specify the change, metric, and evaluation plan before the test.",
        ],
        minutes: 13,
      },
    ],
  },
  {
    id: "marketing-project",
    title: ["Amaliy marketing", "Practical marketing"],
    lessons: [
      {
        id: "marketing-brief",
        title: ["Kampaniya uchun topshiriq yozish", "Write a campaign brief"],
        objective: [
          "Maqsad, auditoriya, taklif, kanal, muddat va o‘lchovni bitta matnga joylang.",
          "Put the objective, audience, offer, channel, timing, and measure in one short brief.",
        ],
        explanation: [
          "Topshiriq ishtirokchilarga bir xil vazifani anglatadi. «Post tayyorlang» nima uchun ekanini aytmaydi. Yaxshi topshiriq foydalanuvchi ehtiyoji va asosiy harakatni bildiradi. Ma’lumotni kim tayyorlashi va natija qachon ko‘rib chiqilishi ham aniq bo‘lsin.",
          "A brief gives contributors a common job. “Make a post” does not explain the purpose. A useful brief states the audience need and primary action, and names who prepares the material and when results will be reviewed.",
        ],
        example: {
          caption: [
            "Xayoliy ustaxona topshirig‘ining qismlari",
            "Parts of a fictional workshop brief",
          ],
          rows: [
            [
              ["Kim va nima", "Who and what"],
              [
                "Yaqin atrofdagi boshlovchi qatnovchi. 45 daqiqada kamerani almashtirib mashq qilish. Amal: bo‘sh joyni tekshirish.",
                "Nearby new cyclists. Practise changing a tube in 45 minutes. Action: check available spaces.",
              ],
            ],
            [
              ["Qachon va qanday o‘lchanadi", "When and how to measure"],
              [
                "Dushanba post, juma yakuni. Tasdiqlangan noyob yoziluvlar va bekor qilingan joylarni alohida ko‘rish.",
                "Publish Monday and review Friday. Count unique confirmed signups and track cancelled places separately.",
              ],
            ],
          ],
        },
        activity: [
          "Boshqa xayoliy dars uchun olti satrli topshiriq yozing: maqsad, auditoriya, taklif, kanal va amal, muddat, o‘lchov. Jamoa uni izohsiz tushunishi mumkinligini tekshiring.",
          "Write a six-line brief for another fictional class: objective, audience, offer, channel and action, deadline, and measure. Check that a teammate can act on it without further explanation.",
        ],
        question: {
          prompt: [
            "Jamoa «Ishtirokchilar kelmadimi yoki e’lon umuman qiziqtirmadimi?» savolini keyin tekshirmoqchi. Qaysi ko‘rsatkich jufti ikkala holatni ajratishga yordam beradi?",
            "The team wants to tell whether signups were scarce or registered people did not show up. Which pair of measures can distinguish those cases?",
          ],
          options: [
            [
              "Chop etilgan rasmlar va logotip ranglari soni.",
              "Number of images published and colours in the logo.",
            ],
            [
              "Tasdiqlangan yoziluvlar va kelganligi qayd etilgan qatnashuvchilar.",
              "Confirmed signups and checked-in attendees.",
            ],
            ["E’lonning sarlavha uzunligi va tugma joyi.", "Headline length and button location."],
          ],
          explanation: [
            "Yoziluv va kelganlikni alohida sanash ro‘yxatdan o‘tish bilan qatnashishdagi yo‘qotishni ko‘rsatadi.",
            "Counting signups and attendance separately exposes the gap between reserving and attending.",
          ],
        },
        summary: [
          "Kampaniya topshirig‘ida jamoa nima qilishi bilan natija nimadan bilinishi yonma-yon tursin.",
          "A brief pairs what the team will do with how it will recognise the outcome.",
        ],
        minutes: 12,
      },
      {
        id: "marketing-evaluate-results",
        title: ["Natijalarni hisoblab baholash", "Evaluate campaign results"],
        objective: [
          "Mutlaq son va foizni birga o‘qib, natija chegarasini ifodalang.",
          "Read volumes and rates together and state what the evidence can support.",
        ],
        explanation: [
          "Xayoliy hisobotda A kanal 200 tashrifdan 20 ta, B kanal 40 tashrifdan 8 ta yoziluv berdi. A ko‘proq umumiy yoziluv olib keldi, B kuzatilgan foizda yuqori. Kanal tashrifchilari tasodifiy tanlanmagan bo‘lsa, bu farq kanalning o‘zi natijaga sabab bo‘lganini isbotlamaydi.",
          "In a fictional report, channel A produced 20 signups from 200 visits and channel B produced 8 from 40. A supplied more signups overall and B had a higher observed rate. Without random assignment, this comparison does not establish that the channel itself caused the difference.",
        ],
        example: {
          caption: ["Ikki kanalning xayoliy natijasi", "Two fictional channel outcomes"],
          rows: [
            [
              ["A kanali", "Channel A"],
              [
                "200 tashrif, 20 yoziluv. 20 ÷ 200 = 10%.",
                "200 visits and 20 signups. 20 ÷ 200 = 10%.",
              ],
            ],
            [
              ["B kanali", "Channel B"],
              ["40 tashrif, 8 yoziluv. 8 ÷ 40 = 20%.", "40 visits and 8 signups. 8 ÷ 40 = 20%."],
            ],
          ],
        },
        activity: [
          "Natijani uch satrda yozing: ko‘proq yoziluv qayerda, yuqori foiz qayerda, sabab haqida nima noma’lum. Yana qanday ma’lumot kerakligini ayting.",
          "Write three lines: which channel had more signups, which had a higher rate, and what remains unknown about causation. Name one more item of evidence you would want.",
        ],
        question: {
          prompt: [
            "Jadvaldan qaysi xulosa bevosita chiqadi?",
            "Which conclusion follows directly from the table?",
          ],
          options: [
            ["B kanali hamma kelgusi davrda yutadi.", "Channel B will win in all future periods."],
            ["A va B bir xil natija bergan.", "Channels A and B produced the same result."],
            [
              "A ko‘proq yoziluv bergan, B da kuzatilgan yoziluv foizi yuqoriroq.",
              "A brought more signups, while B had the higher observed signup rate.",
            ],
          ],
          explanation: [
            "20 yoziluv 8 dan katta, 20% esa 10% dan katta. Ular ikki xil ko‘rsatkich bo‘lgani uchun ikkala fakt bir vaqtning o‘zida to‘g‘ri.",
            "Twenty signups exceeds eight, and 20% exceeds 10%. Both statements can be true because they describe different measures.",
          ],
        },
        summary: [
          "Foiz bilan yonma-yon hajmni ko‘rsating va kuzatuvni sababiy xulosa bilan aralashtirmang.",
          "Report volume with the rate and separate the observed result from causal claims.",
        ],
        minutes: 13,
      },
      {
        id: "marketing-strategy",
        title: ["Amaliy loyiha: marketing strategiyasi", "Project: plan a marketing strategy"],
        objective: [
          "Auditoriya, taklif, kampaniya va baholashni tekshiriladigan rejaga yig‘ing.",
          "Combine an audience, offer, campaign, and evaluation plan into one testable strategy.",
        ],
        explanation: [
          "Xayoliy Chiroq ustaxonasi kelasi chorshanba darsidagi 12 o‘rinni to‘ldirmoqchi. Yaqin atrofdagi boshlovchi qatnovchilar uchun yozing. Bitta asosiy kanal va foydali kontent tanlang. Tajriba uchun bitta farq kiriting, yoziluvlarning qanday sanalishini va kam foydali natijaga qanday javob berishni avval yozing.",
          "The fictional Chiroq workshop wants to fill 12 places in next Wednesday’s class. Write for nearby beginner bicycle commuters. Choose one main channel and one useful piece of content. Test one change and decide in advance how to count signups and respond if evidence is weak.",
        ],
        example: {
          caption: ["Reja tekshiruv ro‘yxati", "A planning checklist"],
          rows: [
            [
              ["E’longacha", "Before launch"],
              [
                "Bitta auditoriya va tekshiriladigan foyda. Bitta asosiy amal. Rozilikka mos kanal. Ikki variantda faqat sarlavha farq qiladi.",
                "One audience and a checkable benefit. One main action. A permission-appropriate channel. Only the headline differs between variants.",
              ],
            ],
            [
              ["Natijadan keyin", "After the campaign"],
              [
                "Muddat ichidagi noyob tasdiqlangan yoziluv va tashrifni alohida sanang. Past hajmni belgilang va keyingi o‘zgarishni asoslang.",
                "Count unique confirmed signups and visits in the specified period. Flag low volume and justify the next change.",
              ],
            ],
          ],
        },
        activity: [
          "Bir betlik reja tuzing. Ro‘yxatdagi har mezon yoniga o‘z matningizdan dalil qo‘ying. Hamkoringizdan maxraj va qaror qoidasi tushunarliligini tekshirishni so‘rang. O‘ylab topilgan natijalarni haqiqiy deb yozmang.",
          "Write a one-page plan. For each criterion, point to evidence in your draft. Ask a peer to check the denominator and the decision rule. Keep any invented results explicitly fictional.",
        ],
        question: {
          prompt: [
            "Hali kampaniya boshlanmagan. Qaysi xulosa loyiha daliliga mos?",
            "The campaign has not started. Which claim matches the available evidence?",
          ],
          options: [
            [
              "Biz reja, ko‘rsatkich va tekshirish mezonlarini tayyorladik. Natija hali noma’lum.",
              "The plan, measurement, and decision criteria are ready. The outcome is still unknown.",
            ],
            [
              "Yangi sarlavha yoziluvni albatta ikki baravar qiladi.",
              "The new headline will certainly double signups.",
            ],
            [
              "Rejaning o‘zi 12 ta joy to‘lganini tasdiqlaydi.",
              "The plan proves that all 12 seats are filled.",
            ],
          ],
          explanation: [
            "Yozilgan reja tajribani boshlash uchun dalil. Haqiqiy yoziluv yoki natija tasdiqlanmagan.",
            "The draft shows readiness to try the plan. It provides no evidence of actual signups or results.",
          ],
        },
        summary: [
          "Kampaniya rejasini aniq yozing, real natija haqida esa uni o‘lchaganingizdan keyin xulosa qiling.",
          "Make the campaign plan explicit and draw conclusions after measuring the outcome.",
        ],
        minutes: 17,
      },
    ],
  },
];
