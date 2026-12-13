const product = document.querySelector("#product");
const controls = Object.fromEntries(
  ["direction", "screen", "viewport", "language"].map((id) => [id, document.getElementById(id)]),
);
let step = 1;
const icons = {
  mark: "M3 8h16m-5-4 5 4-5 4M21 16H5m5-4-5 4 5 4",
  home: "m3 10 9-7 9 7v10H3z M9 20v-6h6v6",
  discover: "M21 21l-5-5m2-6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  chat: "M4 4h16v12H10l-6 4z M8 8h8m-8 4h6",
  catalog: "M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14",
  profile: "M5 20v-2a7 7 0 0 1 14 0v2m-3-12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  more: "M4 12h1m6 0h1m6 0h1",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6m-2-16-4 20",
  design: "m4 19 4-13 9 3 3 9zm4-13 4 8 8 4",
  data: "M4 4h16v16H4z M4 10h16M10 10v10",
  lock: "M7 10V7a5 5 0 0 1 10 0v3m-12 0h14v11H5z",
  flag: "M5 21V3l7 2 7-2v10l-7 2-7-2",
  bell: "M5 16h14l-2-4V8a5 5 0 0 0-10 0v4zm5 4h4",
  check: "m4 12 5 5L20 6",
};
const icon = (name) => '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>';
const t = (english, uzbek) => controls.language.value === "uz" ? uzbek : english;
const nav = () => [
  ["home", t("Home", "Bosh sahifa")], ["discover", t("Discover", "Hamkorlar")],
  ["chat", t("Chats", "Chatlar")], ["catalog", t("Learn", "O‘rganish")],
  ["profile", t("Profile", "Profil")],
];
const descriptions = {
  a: "Premium Gamified · Amber controls, plum surfaces and learning landmarks. Progress is the main visual story.",
  b: "Modern Professional · Cool paper, emerald actions and compact rows. Peer exchange is the main visual story.",
  c: "Professional Hybrid · A quiet, warm work surface with a forest-and-lime Learning identity.",
};

function action(label, target, style = "", mark = "") {
  return '<button type="button" class="action ' + style + '"' +
    (target ? ' data-go="' + target + '"' : ' aria-disabled="true"') + '>' +
    label + (mark ? icon(mark) : "") + '</button>';
}
const heading = (title, lead) => '<header class="headline"><h2>' + title + '</h2><p>' + lead + '</p></header>';
const brand = '<div class="brand"><span class="mark">' + icon("mark") + '</span>PeerSwap</div>';
const graph = '<svg class="art" aria-hidden="true" viewBox="0 0 290 185"><path class="stroke" opacity=".23" d="M18 148h246M27 120h246M41 92h246M53 64h220M74 34l-46 128M119 30 73 162m94-132-47 132m95-132-48 132m94-132-47 132"/><path class="shade" d="m53 89 79-37 67 30v21l-77 39-69-31z"/><path class="fill" d="m53 89 79-37 67 30-77 39z"/><path class="plate" d="m132 39 48-23 62 29-48 23z"/><path class="shade" d="m132 39 62 29 48-23v15l-48 24-62-30z"/><path class="plate" d="m66 129 40-18 48 23-41 18z"/><path class="stroke" d="m104 91 16 8 27-13m26-44 18-8m-6 14 24-11"/></svg>';
const terminal = '<svg class="art landmark" aria-hidden="true" viewBox="0 0 180 120"><path class="stroke" opacity=".36" d="M11 90h143M23 103h145M12 77h133"/><path class="shade" d="m34 75 80-30 39 21v16l-81 29-38-19z"/><path class="fill" d="m34 75 80-30 39 21-81 30z"/><path class="plate" d="M46 25h74v52H46z"/><path class="stroke terminal-stroke" d="M47 37h72m-61 9 11 8-11 8m17 0h16"/></svg>';
const peerData = [["AR", "Aziz Rasulov", "Python", "UI design"], ["MN", "Madina Nur", "UX research", "SQL"], ["OT", "Otabek Tursun", "HTML & CSS", "Python"]];
const courseData = [["code", "Python Beginner", "20 "], ["design", "HTML & CSS", "12 "], ["data", "SQL", "10 "]];
const person = (initials, name) => '<div class="person"><span class="avatar" aria-hidden="true">' + initials + '</span>' + name + '</div>';
const tag = (value) => '<span class="tag">' + value + '</span>';
const progress = '<div class="bar" aria-hidden="true"><span></span></div>';
const title = () => t("Python Beginner", "Boshlang‘ich Python");
const learnCTA = () => action(t("Continue Python", "Pythonni davom ettirish"), "journey", "", "arrow");
const peers = () => peerData.map(([initials, name, teach, learn]) =>
  '<article class="card"><div>' + person(initials, name) +
  '<div class="tags">' + tag(t("Teaches ", "O‘rgatadi: ") + teach) +
  tag(t("Learning ", "O‘rganadi: ") + learn) + '</div></div>' +
  action(t("View profile", "Profilni ko‘rish"), "profile", "secondary", "arrow") + '</article>',
).join("");

function home() {
  const layout = controls.direction.value;
  const lead = layout === "a" ? t("Continue where you left off", "To‘xtagan joyingizdan davom eting")
    : layout === "b" ? t("Your exchanges", "Sizning almashinuvlaringiz") : t("Find your next skill exchange", "Keyingi ko‘nikma almashinuvini toping");
  if (layout === "b") {
    return heading(lead, t("Pick up the conversations that move your skills forward.", "Ko‘nikmalaringizni rivojlantiradigan suhbatlarni davom ettiring.")) +
      '<div class="grid two"><article class="card"><h3>' + t("Exchange inbox", "Almashinuv xabarlari") + '</h3><div class="list"><div class="list-item">' +
      person("AR", "Aziz Rasulov") + '<p class="muted">Python ↔ UI design</p></div></div>' +
      action(t("Open chats", "Chatlarni ochish"), "chat", "", "arrow") + '</article><article class="card"><h3>' + title() + '</h3>' + progress + learnCTA() + '</article></div>' +
      '<h3 class="section-head">' + t("Find your next peer", "Yangi hamkor toping") + '</h3><div class="discovery"><div class="grid">' + peers() + '</div></div>';
  }
  return '<section class="hero"><div class="hero-content"><p>' + (layout === "a" ? t("Your Learning Journey", "Sizning o‘quv yo‘lingiz") : t("Peer exchange", "Hamkorlik")) +
    '</p><h2>' + lead + '</h2><p>' + t("Practice Python, then bring a question to your next peer exchange.", "Pythonni mashq qiling, keyin savolingizni hamkoringizga bering.") +
    '</p>' + (layout === "a" ? learnCTA() : action(t("Browse peers", "Hamkorlarni ko‘rish"), "discover", "", "arrow")) + '</div>' + graph + '</section><div class="grid two section-head"><article class="card"><h3>' + t("Skill exchange", "Ko‘nikma almashinuvi") + '</h3>' +
    person("AR", "Aziz Rasulov") + '<p class="muted">Python ↔ UI design</p>' + action(t("Open chat", "Chatni ochish"), "chat", "secondary") +
    '</article><article class="card"><h3>' + t("Your practice", "Sizning mashqlaringiz") + '</h3><p>' + title() + '</p>' +
    progress + '<p class="muted">' + t("8 of 20 lessons practiced", "20 darsdan 8 tasi mashq qilindi") + '</p>' + learnCTA() + '</article></div>';
}

function discover() {
  return '<div class="discovery">' + heading(t("Find a learning partner", "O‘quv hamkorini toping"), t("See what each person can teach and wants to learn.", "Har bir hamkor nimani o‘rgatishi va o‘rganishini ko‘ring.")) +
    '<div class="filters"><label class="search">' + icon("discover") + '<input aria-label="' + t("Filter skills", "Ko‘nikmalarni filtrlash") +
    '" placeholder="' + t("Find by skill", "Ko‘nikma bo‘yicha qidiring") + '"></label>' + action(t("Reciprocal matches", "O‘zaro mos hamkorlar"), "", "secondary") +
    '</div><div class="grid" id="peer-results">' + peers() + '</div></div>';
}

function catalog() {
  return heading(t("Learning Catalog", "O‘quv katalogi"), t("Build a skill at your own pace before practicing it with a peer.", "Ko‘nikmani hamkor bilan mashq qilishdan avval mustaqil o‘rganing.")) +
    '<section class="hero"><div class="hero-content"><p>' + t("In progress", "Davom etmoqda") + '</p><h2>' + title() + '</h2>' + learnCTA() +
    '</div>' + graph + '</section><h3 class="section-head">' + t("Explore courses", "Kurslarni ko‘ring") + '</h3><div class="grid">' +
    courseData.map(([glyph, name, count], index) => '<article class="card"><div class="course-cover">' + icon(glyph) +
    '</div><h3>' + name + '</h3><p class="muted">' + count + t("lessons", "dars") + '</p>' +
    action(t("View course", "Kursni ko‘rish"), index === 0 ? "journey" : "", "secondary") + '</article>').join("") + '</div>';
}

function stone(index) {
  const shape = index === 3 ? "9 24 25 9 54 9 68 24 54 44 25 44" : "8 24 24 12 55 12 68 24 55 38 24 38";
  const glyph = ["M30 24l7 6 13-11", "M29 22l6 5-6 5m11 0h9", "M31 19h17v14H31z M35 24h9m-9 4h6", "M34 33V18l13 2v8l-13-2"][index];
  return '<svg viewBox="0 0 76 56" aria-hidden="true"><polygon transform="translate(0 8)" class="stone-side" points="' + shape +
    '"/><polygon class="stone-top" points="' + shape + '"/><path class="stone-ring" d="m14 24 13-8h25l10 8-10 10H27z"/><path class="stone-mark" d="' + glyph + '"/></svg>';
}

function journey() {
  const linear = controls.direction.value === "b";
  const lessons = [t("What Python does", "Python qanday ishlaydi?"), t("Print and basic syntax", "Print va asosiy sintaksis"), t("Variables and reassignment", "O‘zgaruvchilar va qiymatni yangilash"), t("Book loan report", "Kitob qarzlari hisoboti")];
  return heading(title(), t("Python Journey", "Python o‘quv yo‘li")) + '<div class="journey-grid"><section class="map"><h3>' + t("Getting started", "Python bilan boshlash") +
    '</h3><svg class="path" viewBox="0 0 240 320" preserveAspectRatio="none" aria-hidden="true"><path d="' + (linear ? "M90 10V302" : "M95 10C95 54 145 51 145 92S95 127 95 166 145 210 145 245") +
    '"/></svg>' + (linear ? "" : terminal) + '<div class="stops">' + lessons.map((name, index) => '<button class="stop ' + (step === index ? "current" : "") +
    '" aria-pressed="' + (step === index) + '" aria-label="' + name + '" data-step="' + index + '">' + stone(index) + (linear ? '<span>' + name + '</span>' : "") + '</button>').join("") +
    '</div></section><aside class="stack"><div class="card"><p class="muted">' + (step === 3 ? t("Mini-project · Locked", "Mini-loyiha · Yopiq") : t("Python lesson", "Python darsi")) +
    '</p><h3>' + lessons[step] + '</h3>' + (step === 3 ? '<p>' + t("Practice functions and collections first.", "Avval funksiyalar va to‘plamlarni mashq qiling.") + '</p>' :
    action(step === 0 ? t("Review lesson", "Darsni takrorlash") : t("Open lesson", "Darsni ochish"), "workspace", "", "arrow")) +
    '</div><div class="card"><h3>' + t("Later chapters", "Keyingi boblar") +
    '</h3><div class="list"><div class="list-item">' + t("Working with data", "Ma’lumotlar bilan ishlash") +
    '</div><div class="list-item">' + t("Decisions", "Shartli qarorlar") + '</div><div class="list-item">' +
    t("Loops and collections", "Takrorlash va to‘plamlar") + '</div></div></div></aside></div>';
}

function workspace() {
  return heading(t("Print and basic syntax", "Print va asosiy sintaksis"), t("Python Beginner / Lesson 2", "Boshlang‘ich Python / 2-dars")) +
    '<div class="workspace"><article class="activity stack"><h3>' + t("Predict the output", "Chiqishni taxmin qiling") + '</h3><p>' +
    t("Python runs each print call in order. What appears on the second line?", "Python print chaqiruvlarini tartib bilan bajaradi. Ikkinchi satrda nima chiqadi?") +
    '</p><div class="list"><label class="list-item"><input type="radio" name="choice"> 3</label><label class="list-item"><input type="radio" name="choice"> 8</label></div><div>' +
    action(t("Check answer", "Javobni tekshirish"), "", "") + ' ' + action(t("Hint", "Ko‘rsatma"), "", "secondary") + '</div></article><article class="editor"><div class="row"><strong>practice.py</strong>' +
    '<button class="action" disabled>' + t("Run Python", "Pythonni ishga tushirish") + '</button></div><pre><span class="comment"># Predict the second line</span>\nprint(3)\nprint(8)</pre><p class="comment">' +
    t("No program output yet.", "Hozircha dastur natijasi yo‘q.") + '</p></article></div>';
}

function chat() {
  return heading(t("Chats", "Chatlar"), t("Talk through a skill after both peers agree.", "Ikkala hamkor rozi bo‘lgach, ko‘nikmalarni muhokama qiling.")) +
    '<div class="thread-layout"><aside class="card stack">' + person("AR", "Aziz Rasulov") + '<p class="muted">Python ↔ UI design</p>' +
    person("MN", "Madina Nur") + '</aside><article class="thread"><div class="row">' + person("AR", "Aziz Rasulov") +
    tag(t("Request accepted", "So‘rov qabul qilindi")) + '</div><p class="bubble">' + t("Which part of Python would you like to practice?", "Pythonning qaysi qismini mashq qilmoqchisiz?") +
    '</p><p class="bubble mine">' + t("Loops first. Then I can show you a Figma layout.", "Avval takrorlash. Keyin Figma maketini ko‘rsataman.") + '</p><div class="composer row"><label class="search"><input aria-label="' +
    t("Message", "Xabar") + '" placeholder="' + t("Write a message", "Xabar yozing") + '"></label>' + action(t("Send", "Yuborish"), "", "", "arrow") + '</div></article></div>';
}

function profile() {
  return heading(t("Your profile", "Profilingiz"), t("Let peers know what you can teach and want to learn.", "Hamkorlarga nimani o‘rgatishingiz va o‘rganishingizni bildiring.")) +
    '<article class="card row"><div>' + person("LK", "Laylo Karimova") + '<p class="muted">Toshkent</p></div>' + action(t("Edit profile", "Profilni tahrirlash"), "", "secondary") +
    '</article><div class="grid two section-head"><article class="card"><h3>' + t("I can teach", "O‘rgata olaman") + '</h3>' + tag("UI/UX Dizayn") +
    '</article><article class="card"><h3>' + t("I’m learning", "O‘rganyapman") + '</h3>' + tag("Python") + progress + '</article></div>';
}

function more() {
  return heading(t("More", "Ko‘proq"), t("Learning, profile and account tools", "O‘qish, profil va hisob vositalari")) +
    '<div class="card stack more-sheet">' + action(t("Learning Catalog", "O‘quv katalogi"), "catalog", "secondary", "catalog") +
    action(t("Notifications", "Bildirishnomalar"), "", "secondary", "bell") + action(t("Profile", "Profil"), "profile", "secondary", "profile") + '</div>';
}

function components() {
  return heading(t("Buttons, icons and nodes", "Tugmalar, belgilar va dars nuqtalari"), t("Action hierarchy and graphical states for this direction.", "Bu yo‘nalishdagi amallar va grafik holatlar.")) +
    '<div class="card"><div class="sample-row">' + action("Continue", "journey", "", "arrow") + action("Review", "workspace", "secondary") +
    action("Cancel", "home", "tertiary") + action("Remove", "", "danger") + '<button class="action" disabled>Unavailable</button><button class="action" disabled>Saving…</button></div>' +
    '<div class="sample-row"><span class="muted">Home, Discover, Chat, Learn, Profile, Alert</span><div class="sample-icons">' +
    ["home", "discover", "chat", "catalog", "profile", "bell"].map(icon).join("") + '</div></div><div class="sample-row">' +
    ["Practiced", "Current", "Available", "Project"].map((label, index) => '<div><div class="stop ' + (index === 1 ? "current" : "") + '">' + stone(index) + '</div>' + label + '</div>').join("") + '</div></div>';
}

const screens = { home, discover, catalog, journey, workspace, chat, profile, more, components };
function render() {
  const direction = controls.direction.value;
  const screen = controls.screen.value;
  product.dataset.direction = direction;
  product.dataset.screen = screen;
  product.dataset.viewport = controls.viewport.value;
  product.lang = controls.language.value;
  document.querySelector("#direction-note").textContent = descriptions[direction];
  const navigation = (items) => items.map(([key, label]) => '<button type="button" data-go="' + key + '"' +
    (key === screen ? ' aria-current="page"' : "") + '>' + icon(key) + label + '</button>').join("");
  const bar = navigation(nav());
  const dock = navigation([...nav().slice(0, 3), ["more", t("More", "Ko‘proq")]]);
  product.innerHTML = '<div class="layout"><nav class="rail" aria-label="Desktop navigation">' + brand + bar +
    person("LK", "Laylo Karimova") + '</nav><div class="pane"><header class="topline">' + brand +
    '<span class="trail">PeerSwap / ' + controls.screen.selectedOptions[0].textContent + '</span><nav class="topnav" aria-label="Top navigation">' +
    bar + '</nav>' + icon("bell") + '</header><section class="main-content">' + screens[screen]() +
    '</section><nav class="dock" aria-label="Mobile navigation">' + dock + '</nav></div></div>';
}

for (const control of Object.values(controls)) control.addEventListener("change", render);
product.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.go) {
    controls.screen.value = button.dataset.go;
    render();
    product.querySelector(".main-content h2")?.setAttribute("tabindex", "-1");
    product.querySelector(".main-content h2")?.focus();
  } else if (button.dataset.step) {
    step = Number(button.dataset.step);
    render();
    product.querySelector('[data-step="' + step + '"]')?.focus();
  }
});
product.addEventListener("input", (event) => {
  if (controls.screen.value !== "discover") return;
  const phrase = event.target.value.trim().toLowerCase();
  for (const card of product.querySelectorAll("#peer-results .card")) card.hidden = !card.textContent.toLowerCase().includes(phrase);
});
render();
