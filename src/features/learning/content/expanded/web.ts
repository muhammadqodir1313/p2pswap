import type { ExpansionModule } from "./types.ts";

export const webModules: ExpansionModule[] = [
  {
    id: "html-foundations",
    title: ["HTML asoslari", "HTML foundations"],
    lessons: [
      {
        id: "web-pages",
        title: ["Veb sahifa qanday ishlaydi?", "How a web page works"],
        objective: [
          "HTML bilan CSS brauzerga qanday ma’lumot berishini ajrata oling.",
          "Distinguish the information HTML and CSS give a browser.",
        ],
        explanation: [
          "Brauzer hujjatni tahlil qilib, undagi sarlavha, matn va havolalar orasidagi tuzilmani chiqaradi. CSS shu tuzilmaning qanday joylashishi va ko‘rinishini belgilaydi. HTML’dagi class nomi uslub qo‘llash uchun belgi bo‘la oladi.",
          "A browser parses the document into a structure of headings, text, and links. CSS specifies how that structure looks and is laid out. A class in HTML can serve as a styling hook.",
        ],
        example: {
          caption: [
            "Panel nomi matn tuzilmasidagi sarlavha",
            "A panel title is a heading in the document",
          ],
          source:
            '<h1 class="panel-title">Toolkit workshop</h1>\n<p>Build a useful tool in one hour.</p>',
        },
        activity: [
          "Uslub jadvali ulanmagan holatni tasavvur qiling. Ekranda qoladigan matn va yo‘qoladigan bezaklarni sanang.",
          "Imagine the stylesheet is missing. List the content that remains visible and the presentation that is lost.",
        ],
        question: {
          prompt: [
            "Uslub jadvali ulanmagan sahifada asosiy sarlavha qanday saqlanadi?",
            "How does the primary heading remain available when the stylesheet is missing?",
          ],
          options: [
            ["CSS matnni qayta yaratadi.", "CSS recreates its text."],
            [
              "HTML hujjatda h1 elementi qoladi.",
              "The HTML document still contains the h1 element.",
            ],
            [
              "Brauzer class nomidan sarlavha yozadi.",
              "The browser derives a heading from the class name.",
            ],
          ],
          explanation: [
            "Sarlavhaning matni va semantik o‘rni HTML elementiga tegishli. CSS uning ko‘rinishini o‘zgartiradi.",
            "The heading text and its semantic role belong to the HTML element. CSS changes its presentation.",
          ],
        },
        summary: [
          "Avval mazmun va tuzilmani yozing, so‘ng ko‘rinishni tuzing.",
          "Write the content and structure first, then add presentation.",
        ],
        minutes: 8,
      },
      {
        id: "web-document",
        title: ["HTML hujjatining tuzilishi", "Anatomy of an HTML document"],
        objective: [
          "Brauzer yorlig‘i nomini va ko‘rinadigan sahifa sarlavhasini kerakli joylarga yozing.",
          "Place the browser tab title and the visible page heading in the correct parts of a document.",
        ],
        explanation: [
          "DOCTYPE brauzerni standart rejimga yo‘naltiradi. head tarkibida hujjatga oid ma’lumot, body tarkibida esa o‘quvchi ko‘radigan mazmun joylashadi. html elementidagi lang sahifaning asosiy tilini bildiradi.",
          "The doctype directs browsers to standards mode. The head holds document metadata, while the body holds the content readers see. The lang attribute on html declares the page’s primary language.",
        ],
        example: {
          caption: [
            "Bitta sahifa va ikkita turli vazifali sarlavha",
            "One document with two different title roles",
          ],
          source:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>Studio access | Makerspace</title>\n  </head>\n  <body>\n    <h1>Studio access</h1>\n  </body>\n</html>',
        },
        activity: [
          "O‘zbekcha ustaxona sahifasi uchun tilni va ikkala sarlavhani o‘zgartiring. Qaysi matn yorliqda chiqishini ayting.",
          "Adapt the language and both titles for an Uzbek workshop page. Say which text appears on the browser tab.",
        ],
        question: {
          prompt: [
            "Brauzer yorlig‘idagi nomni o‘zgartirib, sahifadagi H1 matnini saqlash uchun qaysi elementni tahrirlaysiz?",
            "Which element changes the browser tab name while keeping the visible h1 unchanged?",
          ],
          options: [
            ["title", "title"],
            ["body", "body"],
            ["html", "html"],
          ],
          explanation: [
            "title hujjatning yorliqdagi nomini belgilaydi. Ishchi sahifada ko‘rinadigan sarlavhani h1 orqali alohida namoyish eting.",
            "The title supplies the document’s browser tab name. The h1 separately presents the visible heading.",
          ],
        },
        summary: [
          "head va body ma’lumotni vazifasiga qarab ajratadi.",
          "The head and body separate information by purpose.",
        ],
        minutes: 8,
      },
      {
        id: "web-headings",
        title: ["Sarlavha va xatboshilar", "Headings and paragraphs"],
        objective: [
          "Mazmun darajasiga mos sarlavhalar tuzing va xatboshini sarlavhadan ajrating.",
          "Build a heading hierarchy and separate paragraphs from headings.",
        ],
        explanation: [
          "Sarlavhalar darajasi bo‘limlar orasidagi aloqani bildiradi. Ushbu sahifada h1 umumiy mavzu, h2 bo‘lim, h3 shu bo‘lim ichidagi mavzu. Gaplar p elementlariga joylanadi.",
          "Heading levels express relationships between sections. In this page, h1 introduces the subject, h2 names a section, and h3 starts a subsection. Sentences belong in p elements.",
        ],
        example: {
          caption: ["Ochilgan bo‘lim va uning kichik bo‘limi", "A section with a subsection"],
          source:
            "<h1>Workshop handbook</h1>\n<h2>Safety</h2>\n<h3>Eye protection</h3>\n<p>Wear safety glasses at the cutting table.</p>\n<h2>Opening hours</h2>",
        },
        activity: [
          "Safety bo‘limi ostiga eshitish himoyasi bo‘yicha sarlavha va bitta gap qo‘shing. U Opening hours bilan bir darajada bo‘lmasligi kerak.",
          "Add a heading and one sentence about hearing protection under Safety. Keep it below the Opening hours level.",
        ],
        question: {
          prompt: [
            "Opening hours ichida faqat yakshanba jadvaliga kichik bo‘lim ochish uchun qaysi sarlavha mos?",
            "Which heading fits a Sunday-only subsection within Opening hours?",
          ],
          options: [
            ["h1", "h1"],
            ["h2", "h2"],
            ["h3", "h3"],
          ],
          explanation: [
            "Opening hours h2 bilan belgilangan. Uning to‘g‘ridan-to‘g‘ri ichidagi kichik bo‘limga h3 mos keladi.",
            "Opening hours is an h2. An immediate subsection within it fits at h3.",
          ],
        },
        summary: [
          "Sarlavha darajasini matn o‘lchamiga emas, bo‘lim tuzilmasiga qarab tanlang.",
          "Choose a heading level by section structure. Use CSS for size.",
        ],
        minutes: 8,
      },
      {
        id: "web-links-images",
        title: ["Havolalar va rasmlar", "Links and images"],
        objective: [
          "Mazmunli havola matni va axborot beradigan rasm uchun muqobil matn yozing.",
          "Write meaningful link text and an alternative for an informative image.",
        ],
        explanation: [
          "a elementidagi href manzilni, element ichidagi matn esa o‘quvchiga boradigan joyni bildiradi. img uchun alt rasmning vazifasiga mos bo‘ladi. Agar bezak yangi ma’lumot bermasa, bo‘sh alt ishlatilishi mumkin.",
          "An anchor’s href contains the destination, and its text tells readers where it goes. An img element’s alt should reflect the image’s purpose. Pure decoration can use an empty alt value.",
        ],
        example: {
          caption: [
            "Qavat rejasiga havola va yo‘lni tushuntiradigan alt",
            "A floor plan link and a route description",
          ],
          source:
            '<a href="/visit">Workshop directions</a>\n<img src="/images/floor-plan.png"\n     alt="Studio entrance is next to the main stairs.">',
        },
        activity: [
          "Misoldagi havola matnini ‘Bu yerni bosing’ bilan solishtiring. Manzil kontekstsiz o‘qilganda qaysi biri tushunarli ekanini tushuntiring.",
          "Compare the example’s link text with ‘Click here’. Explain which identifies the destination when read on its own.",
        ],
        question: {
          prompt: [
            "Rasm yuklanmasa, undagi yagona muhim yo‘l ko‘rsatmasini qaysi matn saqlab qoladi?",
            "If the image fails to load, which text preserves its only important direction?",
          ],
          options: [
            ["Rasm", "Image"],
            ["Ustaxona kirishi asosiy zina yonida.", "Studio entrance is next to the main stairs."],
            ["floor-plan.png", "floor-plan.png"],
          ],
          explanation: [
            "Mazmunli alt xuddi shu qarorni rasmsiz qabul qilish uchun yetarli axborotni beradi.",
            "A meaningful alternative gives readers enough of the same information to act without the image.",
          ],
        },
        summary: [
          "Havolada maqsadni, rasmda esa foydali mazmunni yetkazing.",
          "Communicate the destination in links and the useful content in image alternatives.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "structured-content",
    title: ["Mazmun tuzilmasi", "Structured content"],
    lessons: [
      {
        id: "web-lists",
        title: ["Ro‘yxatlar", "Lists"],
        objective: [
          "Tartib ma’noga ta’sir qiladigan joyda tartibli ro‘yxat ishlating.",
          "Use an ordered list where changing the order changes the meaning.",
        ],
        explanation: [
          "ol ketma-ketlik yoki darajani, ul esa tartibi shart bo‘lmagan guruhni bildiradi. Har bir band li ichida yoziladi. Raqamni qo‘lda p matniga qo‘shish bandlar orasidagi strukturaviy bog‘lanishni bermaydi.",
          "An ol represents a sequence or ranking. A ul groups items whose order is not essential. Put each item in an li. Typing numbers into separate paragraphs does not create list structure.",
        ],
        example: {
          caption: ["Qulfni yopish tartibi", "A sequence for locking the studio"],
          source:
            "<ol>\n  <li>Turn off the drill.</li>\n  <li>Unplug the extension cord.</li>\n  <li>Lock the cabinet.</li>\n</ol>",
        },
        activity: [
          "Ustaxonaga olib kelinadigan uchta buyum ro‘yxatini tuzing. Ularni qayta tartiblash maqsadga ta’sir qilishini tekshiring.",
          "Build a three-item packing list. Check whether reordering the items changes its purpose.",
        ],
        question: {
          prompt: [
            "Bosqichlar bajarilish tartibiga bog‘liq bo‘lsa, qaysi tuzilma ma’noni aniq yetkazadi?",
            "Which structure expresses that steps have a required order?",
          ],
          options: [
            ["ol ichidagi li elementlari", "li elements inside an ol"],
            ["Har band uchun alohida h2", "A separate h2 for every item"],
            ["ul ichidagi qatorlar", "Rows inside a ul"],
          ],
          explanation: [
            "Tartibli ro‘yxat bosqichlar almashishi ma’noga ta’sir qilishini ko‘rsatadi.",
            "The ordered list expresses that changing the order affects the process.",
          ],
        },
        summary: [
          "ol va ul ni bezak uchun emas, bandlar munosabati uchun tanlang.",
          "Choose ol or ul based on the relationship between items.",
        ],
        minutes: 8,
      },
      {
        id: "web-tables",
        title: ["Ma’lumot jadvallari", "Data tables"],
        objective: [
          "Sarlavha va hujayra orasidagi aloqani ifodalagan jadval tuzing.",
          "Build a table that expresses the link between headers and data cells.",
        ],
        explanation: [
          "Jadval qator va ustun bo‘yicha taqqoslanadigan ma’lumotga mos keladi. caption jadval mavzusini bildiradi. th sarlavha hujayrasi, td oddiy qiymat. scope=col sarlavha uning ostidagi ustunga tegishli ekanini bildiradi.",
          "Tables suit data that readers compare along rows and columns. A caption names the table’s subject. A th marks a header, while a td holds an ordinary value. scope=col associates the header with its column.",
        ],
        example: {
          caption: ["Mahalliy to‘garak jadvali", "A local club timetable"],
          source:
            '<table>\n  <caption>Workshop hours</caption>\n  <thead>\n    <tr><th scope="col">Day</th><th scope="col">Opens</th></tr>\n  </thead>\n  <tbody><tr><td>Saturday</td><td>09:00</td></tr></tbody>\n</table>',
        },
        activity: [
          "Hafta oxiriga ikkinchi qator qo‘shing. Day va Opens ustunlari qiymatlari adashib ketmaganini tekshiring.",
          "Add a second weekend row. Check that the day and opening time sit under the intended headers.",
        ],
        question: {
          prompt: [
            "09:00 qaysi ustun sarlavhasiga tegishli ekanini jadval tuzilmasida qanday belgilaysiz?",
            "How should the markup indicate which column heading applies to 09:00?",
          ],
          options: [
            ["09:00 atrofida strong ishlating.", "Wrap 09:00 with strong."],
            ["Vaqt qiymatini caption ichiga ko‘chiring.", "Move the time value into the caption."],
            [
              'Vaqt sarlavhasi uchun th scope="col" ishlating.',
              'Use th scope="col" for the time header.',
            ],
          ],
          explanation: [
            "scope ustun aloqasini aniqlaydi. Qalin shrift ko‘rinishni o‘zgartiradi, lekin bunday aloqani bermaydi.",
            "Scope explicitly specifies the column relationship. Bold styling only changes presentation.",
          ],
        },
        summary: [
          "Jadvalning sarlavhasi va hujayralar aloqasini o‘qish vositalariga ham bildiring.",
          "Give both readers and assistive technology clear table structure.",
        ],
        minutes: 8,
      },
      {
        id: "web-semantic",
        title: ["Semantik HTML", "Semantic HTML"],
        objective: [
          "Sahifa mazmunining asosiy qismlariga mos semantik elementlarni tanlang.",
          "Choose semantic elements for a page’s main regions.",
        ],
        explanation: [
          "header va footer yordamchi ma’lumotlar uchun joy beradi. nav asosan navigatsiya havolalarini, main esa sahifaning asosiy va betakror mazmunini qamrab oladi. Semantik elementni CSS ko‘rinishidan mustaqil tanlash mumkin.",
          "Header and footer provide space for supporting information. Nav groups major navigation, and main contains the page’s unique primary content. You can select a semantic element independently of its CSS.",
        ],
        example: {
          caption: [
            "Menyu va ustaxona e’loni alohida hududlarda",
            "Navigation and workshop announcement in separate regions",
          ],
          source:
            '<header><nav aria-label="Pages"><a href="/">Home</a></nav></header>\n<main>\n  <h1>Tool lending</h1>\n  <p>Choose a tool and check its availability.</p>\n</main>\n<footer><p>Community studio</p></footer>',
        },
        activity: [
          "Menyu, aloqa ma’lumoti va asosiy e’lonni o‘z ichiga olgan sahifa chizing. Har biriga mos hudud nomini yozing.",
          "Sketch a page with navigation, contact details, and a main announcement. Label each region with the appropriate element.",
        ],
        question: {
          prompt: [
            "Turli sahifalarda o‘zgarmaydigan menyu va faqat shu sahifaga tegishli asbob e’loni qayerda joylashadi?",
            "Where should the repeated menu and the page-specific tool announcement live?",
          ],
          options: [
            ["Ikkalasi ham footer ichida", "Both inside footer"],
            ["Menyu nav ichida, e’lon main ichida", "Menu in nav, announcement in main"],
            ["Menyu main ichida, e’lon nav ichida", "Menu in main, announcement in nav"],
          ],
          explanation: [
            "nav sayt bo‘ylab yo‘nalishlarni guruhlaydi, main esa ushbu sahifaning asosiy mazmunini ifodalaydi.",
            "Nav groups the site’s navigation destinations. Main identifies this page’s dominant content.",
          ],
        },
        summary: [
          "Elementlar foydalanuvchiga sahifa hududlarini tushunish va ularga o‘tishda yordam beradi.",
          "Semantic regions help users understand and navigate a page.",
        ],
        minutes: 8,
      },
      {
        id: "web-forms",
        title: ["Formalar va kiritish maydonlari", "Forms and inputs"],
        objective: [
          "Ko‘rinadigan label bilan kiritish maydonini bog‘lang va tugma vazifasini aniq nomlang.",
          "Connect a visible label to an input and give the button a clear action name.",
        ],
        explanation: [
          "label elementidagi for input elementidagi id bilan aynan bir xil bo‘lishi kerak. type=email brauzerga kutilgan qiymat formatini bildiradi, required esa bo‘sh qiymatni standart yuborishda rad etadi. Bu kichik misol formaning tuzilishini o‘rgatadi.",
          "A label’s for must exactly match the input’s id. A type of email informs the browser of the expected format, and required blocks empty values during standard form submission. This example teaches form structure.",
        ],
        example: {
          caption: ["Ustaxona yangiliklariga yozilish formasi", "A workshop update form"],
          source:
            '<form>\n  <label for="updates-email">Email for updates</label>\n  <input id="updates-email" name="email" type="email" required>\n  <button type="submit">Subscribe</button>\n</form>',
        },
        activity: [
          "Ikkinchi maydon uchun alohida id va label yozing. Bir xil id ikki marta ishlatilmaganiga e’tibor bering.",
          "Write a separate id and label for a second input. Ensure the two inputs do not share an id.",
        ],
        question: {
          prompt: [
            "Label matnini bosganda email maydoniga fokus o‘tishini qaysi juftlik ta’minlaydi?",
            "Which pair lets clicking the label move focus to the email input?",
          ],
          options: [
            [
              'label for="updates-email" va input id="updates-email"',
              'label for="updates-email" and input id="updates-email"',
            ],
            [
              'label for="email" va input id="updates-email"',
              'label for="email" and input id="updates-email"',
            ],
            ['Ikkala elementga ham type="email"', 'type="email" on both elements'],
          ],
          explanation: [
            "Label input bilan for va id qiymatlari mos kelganda bog‘lanadi.",
            "The label associates with the input when the for and id values match.",
          ],
        },
        summary: [
          "Har bir maydonning ko‘rinadigan nomi va to‘g‘ri bog‘lanishini saqlang.",
          "Give every input a visible and correctly associated label.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "css-foundations",
    title: ["CSS asoslari", "CSS foundations"],
    lessons: [
      {
        id: "web-selectors",
        title: ["CSS selektorlari", "CSS selectors"],
        objective: [
          "Element, class va id selektorlari qamrovini farqlang.",
          "Distinguish the scope of type, class, and ID selectors.",
        ],
        explanation: [
          "p barcha p elementlarini tanlaydi. .notice notice klassiga ega elementlarni, #opening esa opening identifikatoriga ega elementni tanlaydi. Qayta ishlatiladigan uslub uchun class tanlash bir nechta elementni birlashtirishga yordam beradi.",
          "A p selector targets paragraph elements. .notice targets elements with the notice class, and #opening targets the element whose ID is opening. A class is useful when multiple elements share a reusable style.",
        ],
        example: {
          caption: ["Faqat ogohlantirish matniga chegara", "A border for notice text"],
          source:
            ".notice {\n  border-inline-start: 3px solid #4a6411;\n  padding-inline-start: 0.75rem;\n}",
        },
        activity: [
          "Bir oddiy p va ikki xil .notice elementi yozing. Qoida uchta elementning qaysilariga qo‘llanishini belgilang.",
          "Write one plain p and two different elements with .notice. Mark which elements the rule matches.",
        ],
        question: {
          prompt: [
            "Barcha .notice elementlari ko‘rinsin, oddiy xatboshilar o‘zgarmasin. Qaysi selektor mos?",
            "Which selector styles all elements with the notice class while leaving plain paragraphs alone?",
          ],
          options: [
            ["p", "p"],
            ["#notice", "#notice"],
            [".notice", ".notice"],
          ],
          explanation: [
            "Nuqta class selektorini bildiradi. # belgisi id, faqat teg nomi esa element turini tanlaydi.",
            "The dot selects a class. The hash selects an ID, and a bare tag selects by element type.",
          ],
        },
        summary: [
          "Uslub qoidasi kimga qo‘llanishini selektor boshqaradi.",
          "The selector controls which elements receive a rule.",
        ],
        minutes: 8,
        language: "css",
      },
      {
        id: "web-type-color",
        title: ["Rang va tipografika", "Color and typography"],
        objective: [
          "Asosiy matnga o‘qiladigan rang jufti, shrift o‘lchami va satr balandligi tanlang.",
          "Choose a readable color pair, font size, and line height for body copy.",
        ],
        explanation: [
          "color yozuv rangini, background-color uning fonini belgilaydi. Ranglarni juft holda tekshiring. Birliksiz 1.55 line-height shrift o‘lchamiga nisbatan hisoblanadi, shu bois matn kattalashganda satrlar oralig‘i ham moslashadi.",
          "Color sets text color and background-color sets its backing color. Evaluate the pair together. A unitless line-height of 1.55 scales with font size, keeping space between lines when text grows.",
        ],
        example: {
          caption: ["Yorug‘ fonda asosiy matn uslubi", "Body text on a light surface"],
          source:
            "body {\n  font-family: system-ui, sans-serif;\n  font-size: 1rem;\n  line-height: 1.55;\n  color: #202124;\n  background-color: #ffffff;\n}",
        },
        activity: [
          "Matn o‘lchami 16px dan 20px ga o‘zgarganda taxminiy satr balandligini 1.55 ga ko‘paytirib hisoblang.",
          "Calculate the effective line height for 16px and 20px text using the same multiplier of 1.55.",
        ],
        question: {
          prompt: [
            "Matn 20px ga kattalashganda qaysi qiymat satrlar oralig‘ini shriftga mutanosib saqlaydi?",
            "Which line-height value preserves the relative line spacing when text grows to 20px?",
          ],
          options: [
            ["1.55", "1.55"],
            ["18px", "18px"],
            ["0", "0"],
          ],
          explanation: [
            "Birliksiz qiymat shrift o‘lchamiga ko‘paytiriladi. 20px va 1.55 taxminan 31px satr balandligini beradi.",
            "A unitless value multiplies the font size. 20px at 1.55 yields approximately 31px of line height.",
          ],
        },
        summary: [
          "Shrift va fonni sinab ko‘ring va satrlar uchun moslashuvchan oraliq bering.",
          "Test text against its background and keep line spacing proportional.",
        ],
        minutes: 8,
        language: "css",
      },
      {
        id: "web-box",
        title: ["Quti modeli", "The box model"],
        objective: [
          "Berilgan width, padding va border qiymatlaridan elementning band qilgan kengligini hisoblang.",
          "Compute the outer width of an element from its declared width, padding, and border.",
        ],
        explanation: [
          "Standart content-box rejimida width faqat kontent kengligini bildiradi. Ichki bo‘shliq va chegara unga qo‘shiladi. border-box rejimida esa width ichiga kontent, padding va border birga kiradi. Margin ikkala holatda tashqarida qoladi.",
          "Under content-box, width describes only the content area. Padding and border add to it. Under border-box, the declared width includes content, padding, and border. Margin remains outside either box.",
        ],
        example: {
          caption: [
            "160px ichiga sig‘adigan karta va chegara",
            "A card and border that fit inside 160px",
          ],
          source:
            ".note {\n  box-sizing: border-box;\n  width: 160px;\n  padding: 12px;\n  border: 2px solid #333;\n}",
        },
        activity: [
          "Shu kartani content-box rejimida hisoblang. Chap va o‘ngdagi padding va border uchun ikkita ulushni qo‘shing.",
          "Calculate the same card under content-box. Count padding and border on both left and right.",
        ],
        question: {
          prompt: [
            "content-box ishlatilsa, misoldagi kartaning tashqi border-box kengligi qancha bo‘ladi?",
            "With content-box, how wide is the card’s outer border box?",
          ],
          options: [
            ["160px", "160px"],
            ["188px", "188px"],
            ["172px", "172px"],
          ],
          explanation: [
            "160px kontentga ikkita 12px padding va ikkita 2px border qo‘shiladi. Jami 188px.",
            "The 160px content width gains two 12px paddings and two 2px borders. The sum is 188px.",
          ],
        },
        summary: [
          "Kenglikni tahlil qilayotganda avval box-sizing qiymatini tekshiring.",
          "Check box-sizing first when reasoning about widths.",
        ],
        minutes: 9,
        language: "css",
      },
      {
        id: "web-spacing",
        title: ["Margin, padding va border", "Margin, padding, and border"],
        objective: [
          "Ichki bo‘shliq, tashqi oraliq va chiziqli chegarani vazifasiga ko‘ra farqlang.",
          "Distinguish inside spacing, outside spacing, and the edge itself.",
        ],
        explanation: [
          "Padding kontent bilan border orasidagi oraliq. Margin border tashqarisidagi joy. Border esa element chetini chizishi mumkin. Masalan, kartaning matni chiziqqa tegib turgan bo‘lsa, muammo ichki oraliqqa tegishli.",
          "Padding creates space between content and border. Margin stays outside the border. The border itself can draw the edge. If text touches a card’s outline, the problem concerns inside spacing.",
        ],
        example: {
          caption: [
            "Bildirishnoma ichida va tashqarisidagi oraliq",
            "Spacing inside and outside a notice",
          ],
          source:
            ".alert {\n  margin-block: 1rem;\n  padding: 0.75rem 1rem;\n  border: 1px solid #57606a;\n}",
        },
        activity: [
          "Tashqi margin va ichki paddingni navbat bilan nol deb tasavvur qiling. Qaysi o‘zgarishda matn chetga yaqinlashishini belgilang.",
          "Imagine setting the outside margin and inside padding to zero separately. Identify which change moves the text toward the edge.",
        ],
        question: {
          prompt: [
            "Qo‘shni kartalar orasidagi masofani o‘zgartirmasdan, matnni o‘z kartasining chegarasidan uzoqlashtirish uchun qaysi xususiyatni oshirasiz?",
            "Which property moves text away from its own card border without directly changing the outside gap?",
          ],
          options: [
            ["margin", "margin"],
            ["border-width", "border-width"],
            ["padding", "padding"],
          ],
          explanation: [
            "Padding matn va border orasidagi joyni oshiradi. Margin kartadan tashqarida qoladi.",
            "Padding increases the distance between text and border. Margin belongs outside the card.",
          ],
        },
        summary: [
          "Kerakli oraliq qutining ichidami yoki tashqarisidami, shuni aniqlang.",
          "Identify whether the desired spacing belongs inside or outside the box.",
        ],
        minutes: 8,
        language: "css",
      },
    ],
  },
  {
    id: "layout",
    title: ["Joylashuv", "Layout"],
    lessons: [
      {
        id: "web-position",
        title: ["Display va position", "Display and positioning"],
        objective: [
          "Mutlaq joylangan belgi uchun to‘g‘ri tayanch elementni belgilang.",
          "Choose a containing element for an absolutely positioned badge.",
        ],
        explanation: [
          "Oddiy oqimda block elementlar o‘z satrini egallaydi, inline elementlar esa matn satrida davom etadi. position:absolute elementni oqimdan chiqaradi. Bu misolda position:relative berilgan karta belgi koordinatalari uchun tayanch bo‘ladi.",
          "In normal flow, block boxes start on their own lines, while inline content continues within a line. Position absolute takes a box out of normal flow. Here the relatively positioned card anchors the badge’s offsets.",
        ],
        example: {
          caption: [
            "Belgi kartaning yuqori burchagiga biriktiriladi",
            "A badge anchored to the card corner",
          ],
          source:
            ".card { position: relative; }\n.card-badge {\n  position: absolute;\n  inset-block-start: 0.5rem;\n  inset-inline-end: 0.5rem;\n}",
        },
        activity: [
          "Kartaga sarlavha qo‘shilganini tasavvur qiling. Belgi uzun sarlavhani yopmasligi uchun qaysi tomonda joy qoldirish kerakligini belgilang.",
          "Imagine adding a long card title. Mark where you would reserve space so the badge does not cover it.",
        ],
        question: {
          prompt: [
            "Misolda belgi kartaga nisbatan joylashishi uchun kartaga qaysi qoida kerak?",
            "Which rule makes the sample badge position itself relative to the card?",
          ],
          options: [
            ["position: relative", "position: relative"],
            ["display: inline", "display: inline"],
            ["position: static", "position: static"],
          ],
          explanation: [
            "Relativ joylashgan ajdod ushbu mutlaq element uchun tayanch qutini hosil qiladi.",
            "The relatively positioned ancestor establishes the containing block for this absolute element.",
          ],
        },
        summary: [
          "Oqimdan chiqarilgan element boshqa mazmunni yopmasligini tekshiring.",
          "Check that an out-of-flow element does not obscure content.",
        ],
        minutes: 9,
        language: "css",
      },
      {
        id: "web-flexbox",
        title: ["Flexbox", "Flexbox"],
        objective: [
          "Tugmalar guruhini bitta asosiy o‘qda joylashtiring va tor ekranda qatorga o‘ting.",
          "Lay out a group of actions along one main axis and allow wrapping on narrow screens.",
        ],
        explanation: [
          "Flexbox bir asosiy o‘q bo‘ylab elementlarni tarqatadi. flex-wrap:wrap joy yetishmasa yangi qatorga o‘tkazadi. gap elementlar va qatorlar orasidagi oraliq uchun ishlaydi. Ushbu misolda justify-content:end bo‘sh joy qolganda qatorni oxirga tekislaydi.",
          "Flexbox lays items along a main axis. flex-wrap: wrap allows a new line when space runs out. Gap provides spacing between items and lines. Here justify-content: end aligns each line to the end when free space remains.",
        ],
        example: {
          caption: [
            "Joy yetmasa qatorga ajraladigan amallar",
            "An action row that wraps when needed",
          ],
          source:
            ".actions {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: end;\n  gap: 0.5rem;\n}",
        },
        activity: [
          "Uchta keng tugma va tor konteynerni chizing. Qaysi tugma keyingi qatorga o‘tishini ularning manba tartibiga qarab ayting.",
          "Sketch three wide buttons in a narrow container. Predict which moves down based on their source order.",
        ],
        question: {
          prompt: [
            "Tugmalar sig‘may qolganda yangi qatorga o‘tishi uchun qaysi deklaratsiya kerak?",
            "Which declaration lets buttons move to a new line when they no longer fit?",
          ],
          options: [
            ["gap: 0", "gap: 0"],
            ["justify-content: end", "justify-content: end"],
            ["flex-wrap: wrap", "flex-wrap: wrap"],
          ],
          explanation: [
            "Wrap konteynerga navbatdagi elementni yangi qatorga qo‘yishga ruxsat beradi. Justify-content mavjud qator ichidagi bo‘sh joyni taqsimlaydi.",
            "Wrap permits the next item to start a new line. Justify-content distributes space within a line.",
          ],
        },
        summary: [
          "Bir o‘qli guruhlar uchun flex va tor ekranlar uchun wrap ni birga ko‘rib chiqing.",
          "Use flex for one-dimensional groups and consider wrapping for narrow widths.",
        ],
        minutes: 8,
        language: "css",
      },
      {
        id: "web-grid",
        title: ["CSS Grid", "CSS Grid"],
        objective: [
          "Bir nechta qator bo‘ylab teng ustunlar hosil qiladigan shablon tanlang.",
          "Choose a template that creates equal columns across several rows.",
        ],
        explanation: [
          "Grid ustunlar va qatorlar bo‘yicha joylashishni boshqaradi. repeat() bir xil o‘lchamli treklarni takrorlaydi. minmax(0, 1fr) uzun mazmun bo‘lganda ham trekning teng ulushga qisqarishini ta’minlaydi; matnning o‘zi uchun ham mos o‘ralish kerak.",
          "Grid controls layout across columns and rows. Repeat creates repeated tracks, and minmax(0, 1fr) lets each share shrink even with long content. The content itself still needs appropriate wrapping.",
        ],
        example: {
          caption: ["Ikki teng ustunli kartalar", "Cards in two equal columns"],
          source:
            ".resource-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 1rem;\n}",
        },
        activity: [
          "Konteyner 33rem, ustun oralig‘i 1rem bo‘lsa, ikkala ustun kengligini hisoblang. Uchinchi karta qayerga tushishini chizing.",
          "With a 33rem container and a 1rem column gap, calculate each column width. Sketch where a third card goes.",
        ],
        question: {
          prompt: [
            "Misoldagi ikki ustun va bitta 1rem oraliq uchun konteyner 33rem bo‘lsa, har bir ustun qancha?",
            "For two columns and one 1rem gap in a 33rem container, how wide is each track?",
          ],
          options: [
            ["17rem", "17rem"],
            ["16rem", "16rem"],
            ["32rem", "32rem"],
          ],
          explanation: [
            "Avval 1rem oraliqni ayiring. Qolgan 32rem ikki teng ulushga bo‘linadi.",
            "Subtract the 1rem gap first. The remaining 32rem is split into two equal shares.",
          ],
        },
        summary: [
          "Grid bo‘sh joyni treklar orasida taqsimlaydi; gap ham umumiy kenglikka kiradi.",
          "Grid divides available space among tracks, with gaps taking up space too.",
        ],
        minutes: 9,
        language: "css",
      },
      {
        id: "web-responsive",
        title: ["Moslashuvchan dizayn va media so‘rovi", "Responsive design and media queries"],
        objective: [
          "Avval tor ekran uchun tartib belgilang, keyin yetarli kenglikda qo‘shimcha ustun bering.",
          "Define a narrow-screen default, then add columns when the viewport has room.",
        ],
        explanation: [
          "Media so‘rovi shart bajarilganda qo‘shimcha qoida qo‘llaydi. Avval bitta ustun bilan boshlasangiz, barcha kengliklar ishlaydigan asosiy tartibga ega bo‘ladi. Chegarani qurilma nomidan emas, mazmun sig‘ishiga qarab tanlang.",
          "A media query applies additional rules when its condition is true. A single-column default gives every viewport a usable starting point. Choose the breakpoint based on content fit rather than a device name.",
        ],
        example: {
          caption: ["Keng ekranda ikkita panelga o‘tish", "Two panels when the viewport has room"],
          source:
            ".layout { display: grid; gap: 1rem; }\n@media (min-width: 48rem) {\n  .layout { grid-template-columns: 2fr 1fr; }\n}",
        },
        activity: [
          "47rem va 52rem oynalarda ikkita panel qayerda joylashishini chizing. Har birida o‘qish yo‘nalishi tushunarli ekanini tekshiring.",
          "Sketch the panels at viewport widths of 47rem and 52rem. Check that the reading sequence makes sense in each.",
        ],
        question: {
          prompt: [
            "Ko‘rish oynasi aynan 48rem bo‘lsa, qaysi tartib amal qiladi?",
            "At a viewport width of exactly 48rem, which layout applies?",
          ],
          options: [
            ["2fr va 1fr o‘lchamli ikki ustun", "Two columns sized 2fr and 1fr"],
            ["Faqat bitta ustun", "One column only"],
            [
              "Media so‘rovi barcha qoidalarni olib tashlaydi.",
              "The media query removes all styles.",
            ],
          ],
          explanation: [
            "min-width chegaraning o‘zini ham qamrab oladi. Shuning uchun 48rem da ikki ustun qoidasiga o‘tiladi.",
            "Min-width includes the boundary itself. The two-column rule therefore applies at 48rem.",
          ],
        },
        summary: [
          "Tartib almashadigan nuqtada chegaraning har ikki tomonini tekshiring.",
          "Test on both sides of the point where the layout changes.",
        ],
        minutes: 9,
        language: "css",
      },
    ],
  },
  {
    id: "web-project",
    title: ["Veb sahifa loyihasi", "Build a web page"],
    lessons: [
      {
        id: "web-accessibility",
        title: ["Qulay interfeys asoslari", "Accessible interface fundamentals"],
        objective: [
          "Havola va tugmani vazifasiga qarab tanlang va klaviatura fokusini ko‘rinadigan qiling.",
          "Choose links and buttons according to their purpose and keep keyboard focus visible.",
        ],
        explanation: [
          "Havola boshqa manzilga o‘tadi. Tugma joriy sahifadagi amalni boshlaydi. Oddiy HTML boshqaruvlari klaviatura bilan ishlash uchun tayyor. Fokus halqasi klaviatura foydalanuvchisiga navbatdagi amal qayerdaligini ko‘rsatadi.",
          "A link navigates to a destination. A button initiates an action on the current page. Native HTML controls support keyboard interaction. A visible focus outline tells keyboard users where their next action will apply.",
        ],
        example: {
          caption: [
            "Yo‘l ko‘rsatmasi uchun havola va ochish amali uchun tugma",
            "A directions link and a button for an in-page action",
          ],
          source:
            '<a href="/directions">Get directions</a>\n<button type="button">Show equipment details</button>',
        },
        activity: [
          "Tugma va havola tartibini yozing. Tab bilan o‘tilganda ikkalasida ham fokus ko‘rinishi va matn amalni tushuntirishi uchun nazorat ro‘yxati tuzing.",
          "Write the expected Tab order. Create a checklist requiring visible focus and meaningful text for both controls.",
        ],
        question: {
          prompt: [
            "Brauzer ayni sahifadagi qatlamni ochishi kerak bo‘lsa, qaysi nazorat bu amalni tabiiy ifodalaydi?",
            "Which native control fits a command that opens a panel on the current page?",
          ],
          options: [
            ["Havolasiz span", "A span without a link"],
            ['button type="button"', 'button type="button"'],
            ['href="/directions" bo‘lgan a', "An anchor pointing to /directions"],
          ],
          explanation: [
            "Tugma amal bajarilishini ifodalaydi va klaviatura ko‘magiga ega. Manzilli havola boshqa joyga o‘tishni bildiradi.",
            "A button represents a command and has native keyboard support. A link with a destination represents navigation.",
          ],
        },
        summary: [
          "Interaktiv elementni standart HTML bilan boshlang va fokus yo‘lini tekshiring.",
          "Start with native controls and check the focus path.",
        ],
        minutes: 8,
      },
      {
        id: "web-components",
        title: ["Qayta ishlatiladigan komponent uslubi", "Reusable component styling"],
        objective: [
          "Bir komponentning asosiy qoidalari va bitta variantini alohida yozing.",
          "Separate shared component styles from styles for a variant.",
        ],
        explanation: [
          "Asosiy class barcha nusxalarga tegishli o‘lcham va bo‘shliqlarni saqlaydi. Variant class faqat farq qiladigan belgilarni qo‘shadi. Elementga ikkala class berilganda u umumiy qoidalarni ham, o‘ziga xos rang yoki chegarani ham oladi.",
          "A base class holds spacing and shape shared by all instances. A variant class adds only what changes. Applying both classes to one element keeps the shared styles and applies its specific color or border.",
        ],
        example: {
          caption: [
            "Standart karta va ogohlantirish varianti",
            "A shared card with a warning variant",
          ],
          source:
            ".tile {\n  padding: 1rem;\n  border: 1px solid #657282;\n  border-radius: 0.5rem;\n}\n.tile--warning { border-color: #965100; }",
        },
        activity: [
          "Ogohlantirish kartasi uchun qaysi ikkita class HTML’da bo‘lishini yozing. Keyin border-radius ni o‘zgartirish kerak bo‘lsa, bitta joyni tanlang.",
          "Write the two classes you would apply to a warning card. Identify the single rule to edit when border radius changes for every card.",
        ],
        question: {
          prompt: [
            "Ogohlantirish qutisi umumiy padding va boshqa chegara rangini olishi uchun qaysi class atributi mos?",
            "Which class attribute gives a warning card the shared padding and its own border color?",
          ],
          options: [
            ['class="tile--warning"', 'class="tile--warning"'],
            ['class="warning"', 'class="warning"'],
            ['class="tile tile--warning"', 'class="tile tile--warning"'],
          ],
          explanation: [
            "tile umumiy dizaynni beradi va tile--warning faqat chegara rangini o‘zgartiradi.",
            "Tile supplies the shared styles, and tile--warning customizes only the border color.",
          ],
        },
        summary: [
          "Umumiy tuzilma va variantni alohida saqlash tahrirni osonlashtiradi.",
          "Keeping shared structure and variants separate makes editing easier.",
        ],
        minutes: 8,
        language: "css",
      },
      {
        id: "web-section",
        title: ["Moslashuvchan sahifa bo‘limi", "Build a responsive page section"],
        objective: [
          "Bitta ustundan ikkitasiga o‘tadigan mazmun blokini mantiqiy DOM tartibida tuzing.",
          "Build a content section that changes from one column to two while retaining a logical DOM order.",
        ],
        explanation: [
          "Avval qisqa tanishtiruv, keyin amaliy tafsilotlarni HTML’da shu tartibda yozing. Keng ekranda CSS ular uchun ikki trek ochishi mumkin. DOM tartibi saqlansa, telefon, klaviatura va o‘qish vositalarida mazmun ketma-ketligi bir xil qoladi.",
          "Put the introduction first and the practical details second in HTML. A CSS grid can place them into two tracks on wide screens. Keeping the DOM order stable gives phones, keyboards, and reading tools the same meaningful sequence.",
        ],
        example: {
          caption: [
            "Mobil tartibni saqlaydigan keng ekran shabloni",
            "A wide-screen layout that preserves source order",
          ],
          source:
            ".event-summary { display: grid; gap: 1.5rem; }\n@media (min-width: 54rem) {\n  .event-summary {\n    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);\n  }\n}",
        },
        activity: [
          "Ustaxona e’loni uchun chapda voqea maqsadi, o‘ngda sana va manzilni joylashtiring. 320px ekranda sarlavha va ma’lumotlar o‘ralishini tekshiring.",
          "Lay out an event’s purpose followed by date and location. At 320px, check that heading and details can wrap and remain readable.",
        ],
        question: {
          prompt: [
            "Tafsilotlar telefon ekranida tanishtiruvdan keyin o‘qilishi uchun qaysi yondashuv mustahkam?",
            "What reliably keeps the details after the introduction on a phone?",
          ],
          options: [
            [
              "Ularni HTML’da shu tartibda yozib, kichik ekranda bitta ustundan foydalanish.",
              "Write them in that HTML order and use one column at narrow widths.",
            ],
            ["Ikkala bo‘limga ham position:absolute berish.", "Position both regions absolutely."],
            ["Tafsilotlarni mobil ekranda yashirish.", "Hide the details on mobile."],
          ],
          explanation: [
            "Manba tartibi asboblar bo‘yicha izchil o‘qishni saqlaydi. Oddiy bitta ustun shu tartibga mos tushadi.",
            "Source order keeps reading consistent across input and access methods. A normal single column follows the same sequence.",
          ],
        },
        summary: [
          "Avval mazmun tartibini tuzing, keyin ekranga qarab uni vizual joylashtiring.",
          "Set the content order first, then adapt the visual arrangement to the screen.",
        ],
        minutes: 10,
        language: "css",
      },
      {
        id: "web-landing",
        title: ["Mini-loyiha: kirish sahifasi", "Mini-project: build a landing page"],
        objective: [
          "Ustaxona uchun mazmunli sarlavha, yo‘l ko‘rsatuvchi havola va mobilga mos qisqa sahifa tayyorlang.",
          "Put together a concise workshop landing page with a meaningful heading, navigation link, and mobile layout.",
        ],
        explanation: [
          "Maqsadni bitta gapda belgilang: tashrif buyuruvchi tadbirni tushunishi va kirish yo‘lini topishi kerak. Sarlavha, izoh, amaliy ma’lumot va manzilli havola bilan boshlang. Shundan keyin rang, o‘ralish va fokusni ikki ekran kengligida ko‘rib chiqing.",
          "Set a clear goal: a visitor understands the event and can find directions. Start with a heading, description, practical details, and a link with a destination. Then check contrast, wrapping, and focus at two viewport widths.",
        ],
        example: {
          caption: [
            "Ustaxona kirish sahifasining boshlang‘ich tuzilishi",
            "Starter structure for a workshop landing page",
          ],
          source:
            '<main>\n  <h1>Open studio morning</h1>\n  <p>Try three basic hand tools on Saturday.</p>\n  <section aria-labelledby="visit-title">\n    <h2 id="visit-title">Plan your visit</h2>\n    <p>Saturday at 10:00. Entry is free.</p>\n    <a href="/visit">Read the studio directions</a>\n  </section>\n</main>',
        },
        activity: [
          "Sahifaga o‘zingizning uydirma ustaxona ma’lumotlaringizni joylang. Tekshirish: birinchi sarlavha maqsadni aytadi, yo‘nalish havolasi manzilni nomlaydi, 320px da qatorlar sig‘adi, Tab bilan boshqaruvlar ishlaydi.",
          "Add details for your own fictional workshop. Check that the first heading states the purpose, the directions link names its destination, lines fit at 320px, and controls work with Tab.",
        ],
        question: {
          prompt: [
            "Sahifa tayyor degan xulosaga kelish uchun qaysi tekshiruv foydalanuvchining asosiy maqsadini sinaydi?",
            "Which final check exercises the visitor’s main task?",
          ],
          options: [
            ["Faqat kartaning chegara rangini tekshirish.", "Check only the card border color."],
            [
              "Sarlavhani o‘qib, klaviatura bilan yo‘nalish havolasini topib ochish.",
              "Read the heading and find and open the directions link with the keyboard.",
            ],
            [
              "Faqat katta ekranda bo‘sh joyga qarash.",
              "Look at whitespace on a large screen only.",
            ],
          ],
          explanation: [
            "Topshiriq tadbir maqsadini tushunish va manzilni topishni talab qiladi. Klaviatura bilan amaliy yo‘lni sinash ikkisini ham tekshiradi.",
            "The task involves understanding the event and finding directions. Walking the keyboard path tests both outcomes.",
          ],
        },
        summary: [
          "Mini-loyihani ko‘rinish va foydalanuvchi vazifasi bo‘yicha alohida tekshiring.",
          "Review the mini-project for visual quality and successful task completion.",
        ],
        minutes: 14,
      },
    ],
  },
];
