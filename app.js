"use strict";
const $ = (q) => document.querySelector(q),
  modal = $("#modal"),
  root = $("#site");
const money = (n) =>
  n.toLocaleString("ru-RU", { useGrouping: "always" }) + " ₽";
const esc = (s) =>
  String(s ?? "").replace(/[<>"'&]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const I = (k, w = 24) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[k]}</svg>`;
// Frame the original Biointegra pack shot without redrawing the label.
const img = (file, alt = "", cls = "") => {
  if (file === "biointegra.webp")
    return `<svg class="packshot" role="img" aria-label="${esc(alt)}" viewBox="32 143 370 370">
      <image href="assets/biointegra.webp" width="399" height="600" clip-path="url(#packFrame)"/>
    </svg>`;
  return `<img src="assets/${file}" alt="${esc(alt)}" class="${cls}">`;
};
const L = (href, title, cls = "") =>
  `<a href="#${href}" class="${cls}">${title}</a>`;
const B = (cmd, title, cls = "btn", label = "") =>
  `<button type="button" data-do="${cmd}" class="${cls}" ${label ? 'aria-label="' + label + '"' : ""}>${title}</button>`;
const action = (href, title, outline = false) =>
  L(href, title, "btn" + (outline ? " outline" : ""));
const split = (a, b, cls = "") =>
  `<div class="split ${cls}"><div>${a}</div><div>${b}</div></div>`;
const panel = (html, cls = "") =>
  `<div class="panel stack ${cls}">${html}</div>`;
const head = (title, r = "") =>
  `<div class="heading"><h2>${title}</h2>${r}</div>`;
const tag = (t) => `<div class="tag">${t}</div>`,
  para = (t) => `<p>${t}</p>`;
const demo =
  "<small>Демонстрационный режим. Данные не отправляются, деньги не списываются.</small>";
const h = copy[1].map((s) => s.replace(/^!/, ""));
const cats = h.slice(10, 16),
  phone = "8 (800) 100-5-112";
const goods = [
  ["Тест-полоски ДИАКОНТ, 50 шт.", 590, "strips.jpg", 0, "ДИАКОНТ", "Хит"],
  ["Глюкометр ДИАКОНТ Классика", 1500, "meter.jpg", 1, "ДИАКОНТ", "Хит"],
  ["Мазь БИОИНТЕГРА, 60 г", 870, "biointegra.webp", 4, "БИОИНТЕГРА"],
  ["Сахарозаменитель Свитли Премиум", 490, "sweet.jpg", 5, "Свитли Премиум"],
  ["Глюкометр ДИАКОНТ Коннект", 1990, "connect.jpg", 1, "ДИАКОНТ"],
  ["Глюкометр ДИАКОНТ Войс", 2250, "voice.jpg", 1, "ДИАКОНТ"],
  ["Глюкометр СПУТНИК", 1450, "sputnik.png", 1, "СПУТНИК"],
  ["Тест-полоски СПУТНИК, 50 шт.", 550, "sputnik-strips.jpg", 0, "СПУТНИК"],
  ["Ланцеты для автопрокалывателя, 100 шт.", 350, "lancet.webp", 2, ""],
  ["Иглы для инсулиновых шприц-ручек, 100 шт.", 940, "needle.webp", 3, ""],
].map(([title, price, image, cat, brand, badge], id) => ({
  title,
  price,
  image,
  cat,
  brand,
  badge,
  id,
  out: badge === "Под заказ",
  pack: id === 0 ? 1 : 0,
}));
const meters = [1, 5, 4, 6];
const shipping = 500;
const defaults = {
  cart: { 0: 2 },
  liked: [0, 1, 2, 3],
  logged: false,
  club: false,
  spent: 2,
  orders: [],
  notice: true,
  plan: 3,
  points: 900,
};
let state = structuredClone(defaults);
try {
  Object.assign(
    state,
    JSON.parse(localStorage.getItem("diabetrus:v2") || "{}"),
  );
} catch {}
function save() {
  try {
    localStorage.setItem("diabetrus:v2", JSON.stringify(state));
  } catch {}
}
let profile = {
    name: "Анна Иванова",
    email: "example@mail.ru",
    phone: "",
    city: "Челябинск",
  },
  pick = 1,
  comparison = 5,
  otherPrice = "",
  otherShipping = "0",
  requestedPoints = 0,
  quiz = [],
  filters = {},
  page = 1,
  receipt = null;
const count = () => Object.values(state.cart).reduce((a, b) => a + b, 0);
const club = () => state.logged && state.club,
  limit = () => (state.plan === 12 ? 24 : 6);
const unit = (p) => (club() && p.pack ? p.pack * 390 : p.price);
const packs = () =>
  Object.entries(state.cart).reduce((a, [id, q]) => a + goods[id].pack * q, 0);
const remaining = () => limit() - state.spent - packs();
const orgVK = "https://vk.com/diabet_174";
const vk = `<a href="${orgVK}" target="_blank" rel="noopener" class="vk" aria-label="ВКонтакте"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path fill="white" d="M2 6h3.5c.3 4.7 2.4 6.7 4.2 7.1V6H13v4c1.8-.2 3.8-2 4.5-4H21c-.6 2.7-2.5 4.7-4.1 5.5 1.6.7 4 2.5 5 6H18c-.8-2.2-2.5-4-5-4.3v4.3h-.5C5 17.5 2.2 13.1 2 6Z"/></svg></a>`;
const info = [
  ["about", "Об организациях"],
  ["delivery", "Доставка и оплата"],
  ["club", "Клуб"],
  ["school", "Школа диабета"],
  ["contacts", "Контакты"],
];
const nav = [
  ["cat/0", "Тест-полоски"],
  ["cat/1", "Глюкометры"],
  ["cat/2", "Ланцеты"],
  ["cat/3", "Иглы"],
  ["cat/4", "Мази"],
  ["cat/5", "Сахарозаменители"],
  ["brands", "Бренды"],
];
const links = (arr) => arr.map(([k, t]) => L(k, t)).join("");
const search = () =>
  `<form class="search" data-form="search"><button aria-label="Найти">${I("search", 20)}</button><input name="term" placeholder="Поиск товаров и брендов" aria-label="Поиск товаров и брендов" required maxlength="100"></form>`;
const logo = () => L("home", img("logo.png", "Жизнь с диабетом"), "logo");
function header() {
  return `<header class="wrap"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="packFrame"><path d="M78 187 Q78 173 88 173 Q155 170 225 173 Q235 173 235 186 L235 244 Q235 249 226 249 L226 254 Q234 257 234 271 L234 353 Q249 341 277 346 C372 350 381 474 290 483 Q254 490 221 461 Q153 468 88 461 Q77 460 78 444 L78 271 Q78 258 88 254 L88 249 Q78 249 78 244Z"/></clipPath>
  </defs></svg><div class="top"><span>Челябинск · Доставка по России</span><nav>${links(info)}</nav><div class="mobile">${L("contacts", "Контакты")}${B("menu", "Покупателям", "")}</div><div class="social">${vk}</div></div>
 <div class="mainbar">${logo()}${search()}<a href="tel:88001005112" class="phone">${phone}<small>Звонок бесплатный</small></a>
 <div class="icons"><a href="#favorites" aria-label="Избранное">${I("heart")}</a>${B("account", I("user-round"), "", "Личный кабинет")}<a href="#cart" aria-label="Корзина">${I("shopping-cart", 20)}<b id="cnt">${count()}</b></a></div></div>
 <nav class="categories">${B("menu", "Каталог товаров")}${links(nav)}</nav></header>`;
}
function footer() {
  const groups = [
    [
      "Покупателям",
      [
        info[1],
        ["returns", "Возврат и обмен"],
        ["faq", "Вопросы и ответы"],
        ["reviews", "Отзывы"],
        ["wholesale", "Оптовые поставки"],
      ],
    ],
    ["Каталог", [...nav.slice(0, 6), ["picker", "Подбор тест-полосок"]]],
    [
      "Ассоциация",
      [
        ["about", "Об организациях"],
        ["org-contacts", "Контакты МОО"],
        info[3],
        ["paper", "Газета «ЖИЗНЬ С ДИАБЕТОМ»"],
        info[2],
        ["project", "Доступный самоконтроль"],
      ],
    ],
    [
      "Контакты магазина",
      [
        ["contacts", phone],
        ["contacts", "info@diabetrus.ru"],
        ["contacts", "Челябинск"],
        ["contacts", "Все контакты"],
      ],
    ],
  ];
  return `<footer><div class="wrap">${logo()}${vk}<div class="footgrid">${groups.map(([t, l]) => `<div><b>${t}</b>${links(l)}</div>`).join("")}</div>
<small>Имеются противопоказания. Перед применением проконсультируйтесь с врачом.</small><small>© ${new Date().getFullYear()} Жизнь с диабетом　 ·　 ${L("docs", "Политика конфиденциальности")}　 ·　 МИР</small>
<small>Прототип для согласования. Цены, отзывы, наличие и условия клуба показаны для примера. ${B("reset", "Сбросить демо", "link")}</small></div></footer>`;
}
function intro() {
  return `<section class="intro"><div class="heroCopy"><div>${h[0]}</div><h1>${h[1]}</h1><p>${h[2]}</p><div class="row">${action("catalog", h[3])}${B("quiz", h[4], "btn outline")}</div></div>${img("diacont-home.webp", "Домашний самоконтроль с глюкометром ДИАКОНТ Коннект")}</section>
<div class="benefits">${["calendar-days", "shield-check", "truck", "badge-percent"].map((k, i) => `<div>${I(k, 30)}${h[5 + i]}</div>`).join("")}</div>`;
}
const categories = () =>
  `<div class="grid cats">${[0, 1, 8, 9, 2, 3].map((id, i) => L("cat/" + i, img(goods[id].image, cats[i]) + "<b>" + cats[i] + "</b>")).join("")}</div>`;
function fav(id) {
  let liked = state.liked.includes(id);
  return B(
    "like:" + id,
    I("heart", 21),
    "fav" + (liked ? " liked" : ""),
    liked ? "Убрать из избранного" : "В избранное",
  );
}
const buy = (p) =>
  B(
    p.out ? "stock:" + p.id : "add:" + p.id,
    p.out ? "Сообщить о поступлении" : "В корзину",
    p.out ? "btn outline" : "btn",
  );
function cards(ids) {
  return `<div class="grid cards">${ids
    .map((id) => {
      const p = goods[id];
      return `<div class="product"><div class="row between"><span class="badge ${p.out ? "grey" : p.badge === "−20%" ? "sale" : ""}">${p.badge || "В наличии"}</span>${fav(id)}</div>${L("item/" + id, img(p.image, p.title) + "<strong>" + p.title + "</strong>")}<small>Рейтинг 4,8 · 124 отзыва</small><b class="price">${money(unit(p))}</b>${buy(p)}</div>`;
    })
    .join("")}</div>`;
}
// Both layers share the same coordinates, including when the banner is cropped.
// The two axes of the print follow the long and short edges of the card.
const pointsArt = `<svg class="pointsArt" viewBox="0 0 1672 941" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <image href="assets/points.webp?v=4" width="1672" height="941"/>
  <image href="assets/logo.png" width="212" height="212" transform="matrix(1 -.16 .148 1 1128 363)" style="mix-blend-mode:multiply"/>
</svg>`;
function feature(k, file, route, cls = "") {
  return `<section class="feature ${cls}">${cls === "points" ? pointsArt : ""}<div class="stack">${tag(h[k])}<h2>${h[k + 1]}</h2>${para(h[k + 2])}${k === 31 ? `<div class="row steps">${h.slice(34, 37).join("　　 ")}</div>${B("quiz", h[37])}` : action(route, h[k + 3], k === 62)}</div>${file ? img(file, k === 31 ? "ДИАКОНТ Коннект" : "") : ""}</section>`;
}
const schoolCards = (ids = [0, 1, 2]) =>
  `<div class="grid three stories">${ids.map((i) => L("article/" + i, img(["diacont-reading", "food", "feet"][i] + ".webp",i === 0 ? "Глюкометр ДИАКОНТ Коннект" : "") + "<h3>" + h[41 + i * 2] + "</h3><small>" + h[42 + i * 2] + "</small>")).join("")}</div>`;
function reviews(all = false) {
  return `<div class="grid ${all ? "two" : "three"}">${Array.from({ length: all ? 6 : 3 }, (_, i) => panel(`<b>${copy[36][3 + i * 2].slice(1)}</b><span class="stars">★★★★★</span>${para(copy[36][4 + i * 2].slice(1))}`, "review")).join("")}</div>`;
}
const orgPhones = '<a href="tel:+73512311120">8 (351) 231-11-20</a><a href="tel:+73517750074">8 (351) 775-00-74</a>';
const orgEmail = '<a href="mailto:life_diabetes@mail.ru">life_diabetes@mail.ru</a>';
function orgs(full = false) {
  const t = copy.org;
  const intro = `<div class="org mint">${img("logo.png", "Жизнь с диабетом")}<div class="stack"><h2>${t[0]}</h2><h3>${t[1]}</h3>${para(t[2])}
    <address class="orgDetails"><div>${I("map-pin", 19)}${copy.address}</div><div>${I("phone", 19)}${orgPhones}</div><div>${I("mail", 19)}${orgEmail}</div></address>
    ${full ? action("org-contacts", "Контакты организации", true) : action("about", "Об организации", true)}</div></div>`;
  const rda = `<div class="org">${img("rda.webp", "РДА")}<div><h3>${t[3]}</h3>${para(t[4])}</div></div>`;
  return `<section class="stack orgIntro">${intro}${full ? organizationStory() : ""}${rda}</section>`;
}
const album = [
  ["archive/05.webp", "Вручение премии Законодательного Собрания Челябинской области в сфере здравоохранения"],
  ["archive/04.webp", "Награда и удостоверение лауреата Вячеслава Викторовича Степанова, 2021 год"],
  ["joslin.webp", "Медаль Джослина"],
  ["mayorov.webp", "Медаль имени А. Ю. Майорова"],
  ["archive/10.webp", "Международный форум"],
  ["archive/event-3.webp", "Групповое занятие в школе диабета"],
  ["archive/event-7.webp", "Вручение общественного знака «Доверие»"],
  ["archive/event-18.webp", "Победа команды на первом чемпионате России"],
  ["archive/event-20.webp", "Новогодний праздник для детей"],
  ["archive/event-27.webp", "Встреча РДА и Всероссийского общества слепых"],
  ["archive/event-39.webp", "Авторская школа диабета"],
  ["archive/event-40.webp", "Участники школы со справочниками «Ваши права»"],
  ["archive/event-42.webp", "Занятие йогой для детей и взрослых"],
  ["archive/event-45.webp", "Индивидуальная консультация в школе диабета"],
  ["archive/event-54.webp", "Благодарственное письмо Всероссийского общества слепых, 2024 год"],
  ["archive/03.webp", "Медаль Джослина и средства самоконтроля ДИАКОНТ"],
];
const films = [
  ["health", "Программа «Здоровье»", "03:49", "Первое вручение медали Джослина в Челябинской области"],
  ["rda", "Юбилей РДА", "02:48", "Встречи, праздники и спортивные события разных лет"],
];
function photoButton(i, label = true) {
  const [file, caption] = album[i];
  return B("photo:" + i, `<span><img loading="lazy" src="assets/${file}" alt=""><i>${I("plus", 22)}</i></span>${label ? esc(caption) : ""}`, "albumPhoto", "Увеличить фото · " + esc(caption));
}
function openPhoto(i) {
  if (!album[i]) return;
  const [file, caption] = album[i];
  const focus = modal.querySelector(":focus")?.dataset.do?.split(":")[0];
  pop("Фотоархив МОО", img(file, caption) +
    `<div class="albumControls">
      ${B("prevphoto:" + (i + album.length - 1) % album.length, I("arrow-left"), "close", "Предыдущее фото")}
      <div aria-live="polite"><small>${i + 1} из ${album.length}</small>${esc(caption)}</div>
      ${B("nextphoto:" + (i + 1) % album.length, I("arrow-right"), "close", "Следующее фото")}</div>`, "photoView");
  if (focus) modal.querySelector('[data-do^="' + focus + '"]')?.focus({preventScroll:true});
}
modal.addEventListener("keydown", (e) => {
  if (!modal.classList.contains("photoView") || modal.classList.contains("evidence")) return;
  const cmd = {ArrowLeft:"prevphoto", ArrowRight:"nextphoto"}[e.key];
  if (cmd) modal.querySelector('[data-do^="' + cmd + '"]').click();
});
const awards = {
  joslin: ["Медаль Джослина", 2, "В 1948 году в Бостоне команда врача Эллиота Джослина начала награждать людей, проживших с диабетом 25 лет. Со временем всё больше людей перешагивали этот рубеж.", "В 1970 году в центре Джослина появилась бронзовая медаль за 50 лет жизни с диабетом. В Челябинской области её впервые вручили в 2016 году."],
  mayorov: ["Медаль имени А. Ю. Майорова", 3, "Российская диабетическая ассоциация учредила медаль «За 50 мужественных лет с сахарным диабетом» в память об эндокринологе Александре Юрьевиче Майорове, президенте ассоциации и одном из создателей школ диабета в России.", "Первые медали вручили в 2023 году на конференции, посвящённой Всемирному дню борьбы с диабетом."]
};
const awardDate = p => new Date(p.date + "T12:00:00").toLocaleDateString("ru-RU", {day:"numeric",month:"long",year:"numeric"});
function portrait(p) {
  const src = p.photo.startsWith("data:image/") ? p.photo : "assets/" + p.photo;
  return `<img loading="lazy" src="${esc(src)}" alt="${esc(p.name)}">`;
}
function showPerson(id) {
  const p = medalists[id];
  if (!p) return;
  const papers = (p.documents || []).map((doc, i) =>
    B("paperView:" + id + ":" + i,
      `${img(esc(doc.file))}<span><strong>${esc(doc.title)}</strong><small>${esc(doc.caption)}</small></span>${I("plus", 20)}`,
      "lifePaper", "Увеличить · " + esc(doc.title))
  ).join("");
  pop(esc(p.name), `<div class="lifeGrid">
    <div class="lifeMedia">
      ${B("paperView:" + id + ":photo", portrait(p) + "<i>" + I("plus", 20) + "</i>", "lifePhoto", "Увеличить фото награждения")}
      ${papers}
    </div>
    <div class="stack">${tag(awards[p.medal][0])}<b>Вручение · ${awardDate(p)}</b>
      ${p.story.split(/\n{2,}/).map(line => para(esc(line))).join("")}
      ${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener" class="link">Публикация о вручении ↗</a>` : ""}
    </div></div>`, "large lifeStory");
}
function showEvidence(id, key) {
  const p = medalists[id];
  if (!p) return;
  const photo = key === "photo";
  const doc = !photo && p.documents?.[Number(key)];
  if (!photo && !doc) return;
  const title = photo ? "Вручение медали" : doc.title;
  const full = photo ? portrait(p) : img(esc(doc.file), doc.title);
  pop(esc(title),
    `<div class="evidenceBar">${B("life:" + id, I("arrow-left",18)+" К истории", "link")}
      <small>${esc(p.name)} · ${photo ? awardDate(p) : esc(doc.caption)}</small>
    </div><button type="button" class="evidenceZoom" data-do="magnify" aria-label="Увеличить" aria-pressed="false">${full}</button>`, "photoView evidence");
  modal.querySelector(".evidenceBar button").focus({preventScroll:true});
}
function awardGroup(key) {
  const [title, i, start, end] = awards[key];
  const count = medalists.filter(p => p.medal === key).length;
  return `<div class="medals">${photoButton(i,false)}<div class="stack"><h3>${title}</h3><p>${start}</p><p>${end}</p></div></div>
    <div class="recipientGrid${count > 2 ? " groupThree" : ""}">${medalists.map((p,j) => p.medal === key ? B("life:"+j,
      `<span>${portrait(p)}</span><strong>${esc(p.name)}</strong><small>Вручение · ${awardDate(p)}</small><b>Читать историю ${I("arrow-right",18)}</b>`,
      "lifeCard") : "").join("")}</div>`;
}
function organizationStory() {
  return `<section class="chair">
    ${img("chairman.webp", "Вячеслав Викторович Степанов")}
    <div class="stack">${tag("Председатель МОО")}
      <h2>Вячеслав Викторович Степанов</h2>
      <p>В 2006 году создал МОО «Диабетическое общество инвалидов „ЖИЗНЬ С ДИАБЕТОМ“» и с тех пор руководит организацией.</p>
      <p>Инициировал создание Совета общественных организаций при Министерстве здравоохранения Челябинской области. Имеет высшее образование.</p>
      <p class="awardNote">Лауреат премии Законодательного Собрания Челябинской области в сфере здравоохранения.</p>
      <div class="proof">${photoButton(0,false)}${photoButton(1,false)}</div>
    </div>
  </section>
  <section class="stack tributes">${tag("Награды и истории")}
    <h2>50 лет жизни с диабетом</h2>
    ${awardGroup("joslin")}${awardGroup("mayorov")}
  </section>
  <section class="stack archive">${tag("Фотоархив")}<h2>Жизнь организации</h2>
    <div class="albumGrid">${album.slice(4).map((_,i)=>photoButton(i+4)).join("")}</div>
  </section>
  <section class="stack">${tag("Видеоархив")}<h2>События в кадре</h2>
    <div class="filmGrid">${films.map(([file,title,length,desc],i)=>B("film:"+i,
      `<span><img src="assets/archive/${file}.webp" loading="lazy" alt=""><i>${I("play",25)}</i><small>${length}</small></span><strong>${title}</strong><p>${desc}</p>`, "filmCard", "Смотреть · "+title)).join("")}</div>
  </section>`;
}
function orgHeader(route) {
  return `<header class="orgBar">${L("about", img("logo.png","Жизнь с диабетом"),"logo")}
    <nav>${L("about","Об организациях",route === "about" ? "current" : "")}
    ${L("org-contacts","Контакты",route === "org-contacts" ? "current" : "")}</nav>
    ${L("home", I("arrow-left",18)+" В магазин","orgBack")}</header>`;
}
function orgContacts() {
  return `<h1>Контакты организации</h1>
    <section class="contactGrid">
    <div class="stack panel mint">${img("logo.png", "Жизнь с диабетом")}<h3>${copy.org[1]}</h3>
      <address class="orgDetails"><div>${I("map-pin",20)}${copy.address}</div></address>
    </div>
    <div class="stack panel contactLinks">
      <div>${I("phone")}<div><small>Телефоны МОО</small>${orgPhones}</div></div>
      <div>${I("mail")}<div><small>Электронная почта</small>${orgEmail}</div></div>
      <div>${vk}<div><small>ВКонтакте</small><a href="${orgVK}" target="_blank" rel="noopener">diabet_174</a></div></div>
    </div></section>`;
}
function orgFooter() {
  return `<footer class="orgFoot"><div class="wrap row between">${L("about","МОО «ЖИЗНЬ С ДИАБЕТОМ»")}${L("org-contacts","Контакты организации")}${vk}</div></footer>`;
}

function step(cmd, v, min = 1, max = 99) {
  return `<span class="step">${B(cmd + ":-1", "−", v <= min ? "dim" : "", "Уменьшить")}<b>${v}</b>${B(cmd + ":1", "+", v >= max ? "dim" : "", "Увеличить")}</span>`;
}
function compareResult() {
  const ours = goods[0].price * comparison + shipping;
  const price = Math.round(Number(otherPrice) * 100);
  const delivery = Math.round(Number(otherShipping) * 100);
  if (!otherPrice || price < 1 || price > 99999999 || delivery < 0 || delivery > 99999999)
    return "Введите цену за упаковку для сравнения";
  const theirs = price * comparison + delivery;
  const delta = theirs - ours * 100;
  return `<div class="line">У другого продавца<b>${money(theirs / 100)}</b></div>
    <h3>${delta === 0 ? "Стоимость одинакова" : (delta > 0 ? "У нас дешевле на " : "У другого продавца дешевле на ") + money(Math.abs(delta) / 100)}</h3>`;
}
function project() {
  const price = goods[0].price;
  return `<section class="stack" id="project"><div class="feature project"><div class="stack">${tag("Народный проект")}<h2>Доступный самоконтроль</h2><p>Объединяем людей с диабетом, чтобы сделать регулярные покупки тест-полосок доступнее. Сравните стоимость заказа с учётом доставки.</p>${action("club", "Как участвовать в клубе")}</div>${img("project.webp")}</div>
${head("Сравните стоимость тест-полосок")}
<div class="split calc">
  <div class="stack panel">
    <div class="pack">${img("strips.jpg", "Тест-полоски ДИАКОНТ")}<div class="stack">${tag("ДИАКОНТ · 50 шт.")}<h2>${money(price)}</h2>${(price/50).toLocaleString("ru-RU", {minimumFractionDigits:2})} ₽ за полоску${action("item/0", "К товару", true)}</div></div>
    <div class="row between"><b>Упаковок в заказе</b>${step("compare", comparison)}</div>
    <div class="line">Доставка СДЭК<b>${money(shipping)}</b></div>
    <h3 class="line">У нас с доставкой<b>${money(comparison * price + shipping)}</b></h3>
  </div>
  <div class="bill panel mint stack">
    <h3>У другого продавца</h3>
    <p>Укажите цену такой же упаковки из 50 полосок. При бесплатном самовывозе оставьте доставку равной нулю.</p>
    <div class="split">
      <label>Цена за упаковку, ₽<input type="number" inputmode="decimal" id="otherPrice" min="0.01" max="999999.99" step="0.01" placeholder="Введите цену" value="${esc(otherPrice)}"></label>
      <label>Доставка за заказ, ₽<input type="number" inputmode="decimal" id="otherShipping" min="0" max="999999.99" step="0.01" value="${esc(otherShipping)}"></label>
    </div>
    <div class="stack" id="comparisonTotal" role="status">${compareResult()}</div>
  </div>
</div>
<small>Пример расчёта по розничной цене из демокаталога. Сравниваем одинаковое количество упаковок с учётом доставки. Клубные цены, баллы и взносы в расчёт не входят.</small></section>`;
}
const movie = () =>
  `<section class="feature video"><div class="stack">${tag("Видеообзор · 01:06")}<h2>Как работает глюкометр ДИАКОНТ</h2><p>Как устроена тест-полоска, куда её вставлять и где на экране появится результат измерения.</p>${B("video", I("play", 18) + " Смотреть обзор")}<small>Архивный ролик. Сравнение цен относится к периоду его создания.</small></div>${B("video", img("meter.jpg") + I("play", 28), "poster", "Смотреть обзор глюкометра ДИАКОНТ")}</section>`;
const issueUrl = "assets/issue-2026.pdf";
const paper = () =>
  `<section class="feature news">
    <a class="paperBg" href="${issueUrl}" target="_blank" rel="noopener" aria-label="Открыть газету «ЖИЗНЬ С ДИАБЕТОМ» за 2026 год в новой вкладке">
      ${img("issue-2026.webp", "Первая полоса газеты «ЖИЗНЬ С ДИАБЕТОМ»")}
    </a>
    <div class="stack">${tag("Федеральная газета · Раз в год")}
      <h2>«ЖИЗНЬ С ДИАБЕТОМ»</h2>
      <h3>Выпуск 2026 года</h3>
      <p>Как проверить точность глюкометра, что изменилось за три года федерального проекта «Борьба с сахарным диабетом» и о чём рассказывают долгожители.</p>
      <div class="row"><a class="btn" href="${issueUrl}" target="_blank" rel="noopener">Читать выпуск</a>
      <a class="link" href="${issueUrl}" download="ЖИЗНЬ С ДИАБЕТОМ 2026.pdf">Скачать PDF</a></div>
      <small>8 страниц · 7,1 МБ · Откроется в новой вкладке</small>
    </div>
  </section>`;
const song = () =>
  `<section id="song">${B("listen", I("play"), "listen", "Слушать гимн")}<div>${tag("Гимн организации")}<h3>Жизнь с диабетом</h3></div><div class="wave">${Array.from({ length: 80 }, (_, i) => `<i style="height:${9 + Math.abs(Math.sin(i * 0.155) * Math.sin(i * 1.93)) * 49}px"></i>`).join("")}<input type="range" min="0" max="240" value="0" aria-label="Позиция воспроизведения"></div><span id="time">00:00 / 04:00</span><audio preload="none" src="assets/anthem.mp3"></audio></section>`;
function home() {
  return (
    intro() +
    `<section>${head(h[9])}${categories()}</section>
<section>${head(h[18])}${cards([0, 1, 2, 3])}</section>
${state.notice ? `<aside class="notice row between">${L("club", "Для участников клуба действуют специальные цены. Узнать условия")}${B("dismiss", I("x", 20), "", "Закрыть")}</aside>` : ""}
${project()}${feature(31, "diacont-quiz.webp", "", "quiz")}${movie()}
<section>${head('<span class="tag">' + h[38] + "</span>" + h[39], action("school", h[40], true))}${schoolCards()}</section>
${feature(47, "", "points", "points")}${feature(62, "club.webp", "club", "clubPromo")}
${orgs()}${paper()}${song()}
<section>${head(h[51], L("reviews", "Все отзывы →"))}${reviews()}</section>
${feature(58, "diacont-supply.webp", "wholesale", "wholesale")}`
  );
}
function field(
  name,
  title,
  hint = "",
  type = "text",
  value = "",
  optional = false,
) {
  return `<label>${title}<input name="${name}" placeholder="${esc(hint)}" type="${type}" value="${esc(value)}" maxlength="100" ${optional ? "" : "required"}></label>`;
}
const check = (title, name = "confirm", required = true) =>
  `<label class="check"><input type="checkbox" name="${name}" ${required ? "required" : ""}>${title}</label>`;
const form = (name, body, button) =>
  `<form class="stack" data-form="${name}">${body}<button class="btn">${button}</button>${demo}</form>`;
const crumbs = (t) =>
  `<div class="crumbs">${L("home", "Главная")} / ${esc(t)}</div><h1>${esc(t)}</h1>`;
const allIds = goods.map((g) => g.id);
function select(name, arr, active) {
  return `<select name="${name}" aria-label="${name === "sort" ? "Сортировка" : "Выбор варианта"}">${arr.map((t, i) => `<option value="${i}" ${+active === i ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
}
function catalogue(c, term = "", brand = "") {
  const ids = allIds.filter((i) => {
    let p = goods[i];
    return (
      (c == null || p.cat === c) &&
      (!brand || brand === p.brand) &&
      (!term ||
        [p.title, p.brand, cats[p.cat]]
          .join(" ")
          .toLowerCase()
          .includes(term.toLowerCase().replace(/diacont/g, "диаконт")))
    );
  });
  if (term && !ids.length)
    return (
      crumbs("Ничего не найдено") +
      split(
        "<h2>Попробуйте другой запрос</h2><p>Проверьте название товара или выберите категорию каталога.</p>",
        panel("<h3>Поиск</h3>" + search()),
      ) +
      categories()
    );
  const brands = [...new Set(ids.map((i) => goods[i].brand).filter(Boolean))],
    f = filters;
  let list = ids.filter((i) => {
    let p = goods[i];
    return (
      (!Number(f.category) || p.cat === +f.category - 1) &&
      (!Number(f.brand) || p.brand === brands[f.brand - 1]) &&
      (!f.available || !p.out) &&
      unit(p) >= Number(f.min || 0) &&
      unit(p) <= Number(f.max || 999999)
    );
  });
  list.sort(
    (a, b) =>
      Number(goods[a].out) - Number(goods[b].out) ||
      [0, 1, -1][f.sort || 0] * (unit(goods[a]) - unit(goods[b])),
  );
  const title = term
    ? "Поиск по запросу «" + term + "»"
    : brand || cats[c] || "Каталог товаров";
  const filter = `<form data-form="filters" class="stack"><h3>${I("sliders-horizontal", 20)} Фильтры</h3><b>Цена, ₽</b><div class="split"><input type="number" min="0" name="min" value="${esc(f.min)}" placeholder="От" aria-label="От"><input type="number" min="0" name="max" value="${esc(f.max)}" placeholder="До" aria-label="До"></div>
 ${brands.length ? `<label>Бренд${select("brand", ["Все бренды", ...brands], f.brand)}</label>` : ""}
 <label class="check"><input name="available" type="checkbox" ${f.available ? "checked" : ""}>Только в наличии</label>
 ${c == null ? "<label>Тип товара" + select("category", ["Все товары", ...cats], f.category) + "</label>" : ""}
 <div class="row"><button class="btn">Применить</button>${B("clear", "Сбросить", "link")}</div></form>`;
  return (
    crumbs(title) +
    (c === 0 || c === 1
      ? `<aside class="notice row between"><div><h3>Подберите совместимые расходники</h3>Выберите модель глюкометра</div>${action("picker", "Выбрать глюкометр", true)}</aside>`
      : "") +
    `<div class="collection"><details class="panel filters" ${innerWidth > 850 ? "open" : ""}><summary>Фильтры</summary>${filter}</details><div class="stack"><div class="row between"><b>Найдено товаров — ${list.length}</b>${select("sort", ["Сначала популярные", "Сначала дешевле", "Сначала дороже"], f.sort)}</div>
 ${list.length ? cards(list.slice((page - 1) * 6, page * 6)) : "<p>По выбранным условиям товаров нет. Попробуйте сбросить фильтры.</p>"}
 <div class="row center">${Array.from({ length: Math.ceil(list.length / 6) }, (_, i) => B("page:" + (i + 1), i + 1, "page " + (page === i + 1 ? "active" : ""))).join("")}</div></div></div>`
  );
}
const desc = (p) => {
  if (p.cat === 0)
    return `В упаковке 50 тест-полосок ${p.brand}. Сверьте модель прибора со списком на упаковке перед покупкой.`;
  if (p.cat === 1)
    return `${p.title}. Для подбора тест-полосок выберите модель в разделе «Подбор тест-полосок» и сверьтесь с инструкцией к прибору.`;
  return p.title + ". Перед применением ознакомьтесь с инструкцией производителя.";
};
function item(id) {
  const p = goods[id] || goods[0];
  return (
    crumbs(p.title) +
    `<div class="split item"><div class="picture">${img(p.image, p.title)}</div><div class="stack">
 ${tag((p.out ? "Нет в наличии" : "В наличии") + " · Артикул D-" + (100 + p.id))}${L("reviews", "Рейтинг 4,8 · 124 отзыва")}<h2>${money(unit(p))}</h2>
 ${p.pack ? panel("<h3>Клубная цена — " + money(p.pack * 390) + "</h3><p>Пример расчёта. Лимит — 6 упаковок на 3 месяца.</p>" + L("club", "Условия клуба →"), "mint") : ""}
 <div class="row purchase">${p.out ? "" : step("quantity", pick)}${buy(p)}${fav(p.id)}</div>
 <h3>Доставка и оплата</h3><p>Доставка по России — 500 ₽. Выберите пункт выдачи СДЭК при оформлении. Оплата онлайн.</p>${L("returns", "Возврат и обмен →")}</div></div>
 <div class="stack">${details("Описание", desc(p), true)}${details("Характеристики", cats[p.cat] + (p.brand ? " · " + p.brand : "") + (p.pack ? " · " + p.pack * 50 + " шт." : ""))}${details("Документы", "Регистрационное удостоверение, сертификаты и инструкция пока не загружены.")}</div>
 ${p.cat === 1 && p.brand === "ДИАКОНТ" ? movie() : ""}<section>${head("С этим товаром покупают") + cards((p.brand === "СПУТНИК" ? [7, 6, 8, 2, 3] : [0, 1, 8, 2, 3]).filter((i) => i !== p.id).slice(0, 4))}</section>`
  );
}
const details = (t, body, open = false) =>
  `<details class="panel" ${open ? "open" : ""}><summary>${t}</summary><p>${body}</p></details>`;
function picker(model) {
  if (!["0", "1", "2", "3"].includes(model)) model = undefined;
  return (
    crumbs("Подбор тест-полосок") +
    `<div class="center stack"><h2>Подберём расходники для вашего прибора</h2><p>Выберите модель глюкометра</p></div><div class="split picker">${panel(
      form(
        "picker",
        '<h3>Ваш глюкометр</h3><label>Модель глюкометра' +
          select(
            "model",
            meters.map((i) => goods[i].title),
            model,
          ) +
          "</label>",
        "Показать товары",
      ),
      "mint",
    )}${img("diacont-supply.webp")}</div>
 ${model == null ? "" : "<section>" + head("Расходники для " + goods[meters[model]].title.replace("Глюкометр ", "")) + "<p>Перед покупкой уточните совместимость полосок и тип прокалывателя по инструкции к вашему комплекту.</p>" + cards([meters[model] === 6 ? 7 : 0, 8]) + "</section>"}`
  );
}

const keys = () => Object.keys(state.cart);
const subtotal = () =>
  keys().reduce((s, id) => s + unit(goods[id]) * state.cart[id], 0);
// Only retail items are eligible. Cap each unit before multiplying by quantity.
function pointsLimit() {
  if (!state.logged || club()) return 0;
  const cap = keys().reduce((sum, id) =>
    sum + Math.floor(unit(goods[id]) / 2) * state.cart[id], 0);
  return Math.min(cap, state.points);
}
const redeemed = () => Math.min(requestedPoints, pointsLimit());
const total = () => subtotal() + shipping - redeemed();
function pointsPanel() {
  if (club()) return "<small>Во время действия клубных цен баллы недоступны.</small>";
  if (!state.logged) return `<div class="stack bonusBox"><b>Оплатите баллами до 50% стоимости товаров</b>
    <small>Доставка оплачивается отдельно. Для списания войдите в кабинет вне клуба.</small>
    ${B("retail", "Проверить списание в демо", "link")}</div>`;
  const cap = pointsLimit();
  requestedPoints = redeemed();
  return `<div class="stack bonusBox">
    <div class="line"><b>Баллы</b><span>На счёте · ${state.points}</span></div>
    <small>До 50% цены каждого товара. Доставка оплачивается отдельно. 1 балл = 1 ₽.</small>
    ${cap ? `<label>Списать баллов<input id="pointsInput" inputmode="numeric" type="number" min="0" step="1" max="${cap}" placeholder="0" value="${requestedPoints || ""}" aria-describedby="pointsHint"></label>
    <div class="row between">${B("usepoints", "Списать максимум", "link")}${B("clearpoints", "Сбросить", "link")}</div>
    <small id="pointsHint" role="status">Доступно к списанию до ${cap} баллов</small>` : ""}
    <div class="line">Оплата баллами<b id="discount">${money(0 - redeemed())}</b></div>
  </div>`;
}
function updatePoints(value) {
  const cap = pointsLimit();
  const amount = Math.floor(Number(value) || 0);
  requestedPoints = Math.max(0, Math.min(cap, amount));
  const input = $("#pointsInput");
  if (value !== "") input.value = requestedPoints;
  $("#pointsHint").textContent = amount > cap ? "Применён максимум — " + cap + " баллов" : "Доступно к списанию до " + cap + " баллов";
  $("#discount").textContent = money(0 - redeemed());
  $("#orderTotal").textContent = money(total());
}
function mini(id, q, editable = false, amount = unit(goods[id])) {
  const p = goods[id];
  return `<div class="mini">${L("item/" + id, img(p.image, p.title))}<div class="stack"><b>${L("item/" + id, p.title)}</b><small>${money(amount)} × ${q} = ${money(amount * q)}</small></div>${editable ? `<div class="row">${step("qty:" + id, q)}${B("remove:" + id, I("trash-2", 20), "", "Удалить товар")}</div>` : ""}</div>`;
}
function cart(checkout = false) {
  const empty = keys().length === 0;
  const summary = panel(
    `<h3>Ваш заказ</h3>${
      checkout
        ? keys()
            .map((id) => mini(id, state.cart[id]))
            .join("")
        : ""
    }<div class="line">Товары<b>${money(subtotal())}</b></div><div class="line">Доставка СДЭК<b>${money(shipping)}</b></div>${club() && packs() ? '<div class="line">Уже учтена скидка клуба<b>' + money(packs() * (goods[0].price - unit(goods[0]))) + "</b></div>" : ""}${pointsPanel()}<h3 class="line">Итого <b id="orderTotal" aria-live="polite">${money(total())}</b></h3>${checkout ? '<button class="btn" form="checkout">Перейти к оплате</button>' : action("checkout", "Оформить заказ")}<small>Только онлайн-оплата</small>`,
    "mint",
  );
  if (empty)
    return (
      crumbs("Корзина") +
      panel(
        "<h2>В корзине пока пусто</h2>" +
          action("catalog", "Перейти в каталог"),
      )
    );
  if (checkout && club() && remaining() < 0)
    return (
      crumbs("Клубный лимит превышен") +
      panel(
        "Уменьшите количество товаров в корзине до " +
          (limit() - state.spent) +
          " уп." +
          action("cart", "Вернуться в корзину"),
      )
    );
  if (checkout)
    return (
      crumbs("Оформление заказа") +
      `<div class="basket"><form class="stack" id="checkout" data-form="checkout"><h3>1. Контактные данные</h3>
${field("name", "ФИО", "Иванова Анна Сергеевна", "text", state.logged ? profile.name : "") + field("phone", "Телефон", "+7 (___) ___-__-__", "tel", profile.phone) + field("email", "E-mail", "example@mail.ru", "email", state.logged ? profile.email : "")}
<h3>2. Доставка СДЭК</h3>${field("town", "Населённый пункт", "", "text", profile.city)}<label>Пункт выдачи<select name="point" required><option value="">Выберите пункт выдачи</option><option>Центральный · демо</option><option>Северный · демо</option></select></label>
<h3>3. Оплата онлайн</h3><p>Банковская карта. В прототипе используется имитация оплаты.</p>
${check('Я ознакомился с <a class="link" href="#returns">условиями возврата и обмена</a> и условиями обработки данных.')}${demo}</form>${summary}</div>`
    );
  return (
    crumbs("Корзина") +
    `<div class="basket"><div class="stack">${club() ? panel(remaining() < 0 ? "Сократите заказ на " + -remaining() + " уп. для соблюдения лимита." : "<h3>Клубные цены применены</h3>Остаток ДИАКОНТ после покупки — " + remaining() + " уп. до " + until(), "mint") : L("club", "Узнать о клубных ценах →", "notice")}${keys()
      .map((id) => mini(id, state.cart[id], true))
      .join(
        "",
      )}${action("catalog", "Продолжить покупки", true)}</div>${summary}</div>`
  );
}
const until = () => state.until || "6 марта 2027 г.";
function clubPage() {
  let c = copy[11];
  return (
    crumbs(c[1]) +
    `<div class="feature"><div class="stack">${tag(c[2])}<h2>${c[3]}</h2><p>${c[4]}</p>${B("account", c[5].slice(1))}</div>${img("club.webp")}</div>
<div class="grid three">${[6, 9, 12].map((i) => panel(tag(c[i]) + "<h3>" + c[i + 1] + "</h3>" + para(c[i + 2]))).join("")}</div>
${split(panel("<h3>" + c[15] + "</h3>" + para(c[16]) + "<small>" + c[17] + "</small>"), panel("<h3>" + c[18] + '</h3><div class="line">3 месяца <b>1 000 ₽</b></div><div class="line">12 месяцев <b>3 000 ₽</b></div>' + para(c[24]) + B("membership", "Подробнее в кабинете"), "mint"))}`
  );
}
const accNav = [
  ["account", "Обзор"],
  ["orders", "Мои заказы"],
  ["membership", "Клуб и лимиты"],
  ["ref", "Пригласить друга"],
  ["personal", "Личные данные"],
];
const sampleOrders = [
  {
    id: 1024,
    price: 1480,
    items: [
      [0, 2, 390],
      [8, 1, 200],
    ],
    date: "6 декабря",
    status: "Оплачен",
  },
  {
    id: 1007,
    price: 1090,
    items: [[0, 1, 590]],
    date: "14 ноября",
    status: "Доставлен",
  },
];
function orders() {
  return [...state.orders, ...sampleOrders];
}
function orderCard(o) {
  return panel(
    `<div class="row between"><h3>№ ${o.id} · ${o.status}</h3><b>${money(o.price)}</b></div><small>${o.date} · СДЭК · Доставка 500 ₽</small>${o.items.map((x) => mini(x[0], x[1], false, x[2])).join("")}<div class="row">${B("order:" + o.id, "Подробнее о заказе", "btn outline")}${B("repeat:" + o.id, "Повторить заказ", "btn outline")}</div>`,
  );
}
let pendingPlan = null, approvedPlan = null;
const inMembership = () => state.logged && routeInfo()[0] === "membership";
// Display only. The bank integration must set recipient and purpose server-side.
const bankFields = [
  ["ИНН", "7451239637"], ["КПП", "744901001"], ["ОГРН", "1067400010325"],
  ["Банк", "ООО «Банк Точка»"], ["БИК", "044525104"],
  ["Расчётный счёт", "40703810905270000030"], ["Корреспондентский счёт", "30101810745374525104"],
  ["Юридический адрес", copy.address]
];
const beneficiary = () => `<details class="beneficiary">
  <summary>Банковские реквизиты МОО</summary>
  <small>Демонстрационная форма. Не используйте эти данные для перевода.</small>
  <dl>${bankFields.map(([label,value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
  </details>`;
const paymentDetails = () =>
  `<div class="paymentDetails"><small>Получатель</small><p>${copy[12][9]}</p><small>Назначение платежа</small><p class="purpose">${copy[12][15]}</p></div>`;
function membership() {
  const c = copy[12];
  return split(
    `<div class="stack">${img("club.webp", "", "wide")}<h3>${c[8]}</h3>${paymentDetails()}${beneficiary()}<small>Сначала организация проверит заявку. Только после одобрения в кабинете появится возможность внести взнос. В демоверсии проверка и оплата имитируются.</small></div>`,
    panel(
      form(
        "membership",
        `<h3>Выберите срок участия</h3><label class="choice"><input type="radio" name="months" value="3" checked>3 месяца <b>1 000 ₽</b></label><label class="choice"><input type="radio" name="months" value="12">12 месяцев <b>3 000 ₽</b></label>${check("Вношу средства от своего имени и со своего счёта")}<small>Демоусловия для тест-полосок ДИАКОНТ — 390 ₽ за 50 шт. Лимит на 3 месяца — 6 упаковок, на год — 24.</small>`,
        "Отправить на проверку",
      ),
      "mint",
    ),
  );
}
function account(route) {
  const name = esc(profile.name),
    item = accNav.find(([a]) => a === route);
  const title =
    route === "account"
      ? "Личный кабинет"
      : route === "expired"
        ? "Участие в клубе"
        : item?.[1] || "Личный кабинет";
  const bar = `<aside class="accountNav"><b>${I("user", 22)} ${name}</b>${accNav.map(([a, t]) => L(a, t, a === route ? "active" : "")).join("")}${B("logout", "Выйти", "")}</aside>`;
  let body = "";
  if (route === "orders") body = orders().map(orderCard).join("");
  else if (route === "membership") body = membership();
  else if (route === "ref")
    body = split(
      panel(
        "<h3>Приглашайте близких.<br>Получайте 5% бонусами.</h3>" +
          para(copy[14][9]) +
          para(
            "Баллами можно оплатить до 50% стоимости каждого товара по розничной цене. Доставка оплачивается отдельно. За повторные заказы приглашённого бонусы ему начисляются по правилам программы.",
          ),
        "mint",
      ),
      panel(
        '<h3>Реферальная ссылка</h3><input readonly id="ref" value="https://diabetrus.ru/?ref=anna1024" aria-label="Реферальная ссылка">' +
          B("copyref", I("copy", 18) + " Скопировать") +
          "<h3>Статистика</h3>12 переходов · 4 регистрации · 2 заказа",
      ),
    );
  else if (route === "personal")
    body = panel(
      form(
        "profile",
        field("name", "ФИО", "", "text", profile.name) +
          field("email", "E-mail", "", "email", profile.email) +
          field(
            "phone",
            "Телефон",
            "+7 (___) ___-__-__",
            "tel",
            profile.phone,
            true,
          ) +
          field("city", "Населённый пункт", "", "text", profile.city) +
          B("password", "Изменить пароль", "link"),
        "Сохранить изменения",
      ),
    );
  else if (route === "expired" || !club())
    body = split(
      panel(
        "<h3>" +
          (route === "expired" ? "Срок клубных цен завершён" : "Клубные цены") +
          "</h3>Сейчас действуют обычные цены. История заказов сохранена." +
          action("membership", "Выбрать срок участия"),
        "mint",
      ),
      panel(
        "<h3>Программа баллов</h3>" +
          "<b>Баланс · " + state.points + " " + new Intl.PluralRules("ru").select(state.points).replace("one", "балл").replace("few", "балла").replace("many", "баллов") + "</b>" + para(h[49]) +
          action("orders", "Мои заказы", true),
      ),
    );
  else
    body = `<div class="feature dashboard"><div class="stack">${tag("Жизнь с диабетом / Клуб")}<h2>Забота о вас — каждый день</h2>Участие активно до ${until()}${action("membership", "Управлять участием", true)}</div>${img("club.webp")}</div>
 <div class="grid three">${[state.plan + " мес. · Срок участия", limit() - state.spent + " уп. · Доступно", orders().length + " · Заказы"].map((t) => panel("<b>" + t + "</b>")).join("")}</div>
 ${panel(`<h3>Ваши доступные лимиты</h3>ДИАКОНТ · использовано ${state.spent} из ${limit()} упаковок<progress max="${limit()}" value="${state.spent}"></progress><p>Осталось ${limit() - state.spent} уп. до ${until()}</p>${action("cat/0", "Купить расходники")}`)}
 ${state.demoContribution ? panel(`<h3>Спасибо за поддержку!</h3><b>Демонстрационный взнос · ${money(state.demoContribution)}</b>${paymentDetails()}${demo}`) : ""}
 <h3>Последний заказ</h3>${orderCard(orders()[0])}`;
  return (
    crumbs(title) +
    `<div class="account">${bar}<div class="stack">${body}<div class="row demoTools"><small>Показать режим</small>${B("mode:active", "Участник", "link")}${B("mode:expired", "Срок истёк", "link")}${B("mode:normal", "Вне клуба", "link")}</div></div></div>`
  );
}
function contact(wholesale) {
  const c = copy[wholesale ? 23 : 22];
  return (
    crumbs(c[1]) +
    split(
      `<div class="stack"><h2>${c[2]}</h2><p>${c[3]}</p>${wholesale ? img("diacont-supply.webp", "", "wide") : `<div class="stack shopLinks"><a href="tel:+78001005112">${I("phone",20)} ${phone}</a><a href="mailto:info@diabetrus.ru">${I("mail",20)} info@diabetrus.ru</a></div>`}</div>`,
      panel(
        form(
          "request",
          "<h3>" +
            c[4] +
            "</h3>" +
            (wholesale
              ? field("firm", "Организация", "Название компании") +
                field("phone", "Телефон", "", "tel")
              : "") +
            field("name", wholesale ? "Контактное лицо" : "Имя") +
            field("email", "E-mail", "", "email") +
            '<label>Сообщение<textarea placeholder="Ваш вопрос" required></textarea></label>',
          wholesale ? "Оставить заявку" : "Отправить",
        ),
        "grey",
      ),
    )
  );
}
function article(id) {
  let c = copy[27],
    t = h[41 + id * 2],
    sections = [5, 7, 9, 11, 13, 15].map((i) => [c[i], c[i + 1]]);
  if (id === 1)
    sections = [
      [
        "С чего начать",
        "Запишите, что вы обычно едите в течение недели. Сохраните привычное расписание и отметьте, в какое время обедать удобнее всего. С этим дневником проще подготовиться к консультации.",
      ],
      [
        "Покупки на неделю",
        "Составьте список продуктов для нескольких привычных блюд и сравните размер порций на этикетках. Обратите внимание, на какой вес указано количество углеводов.",
      ],
      [
        "Вопросы к специалисту",
        "Обсудите с врачом или диетологом размер порций, режим питания и ваши предпочтения. Индивидуальные рекомендации зависят от лечения.",
      ],
    ];
  if (id === 2)
    sections = [
      [
        "Ежедневный осмотр",
        "Выберите удобное место с хорошим освещением. Чтобы увидеть подошвы, можно использовать зеркало или попросить близкого человека помочь.",
      ],
      [
        "Обувь и носки",
        "Проверяйте внутреннюю поверхность обуви перед тем, как её надеть. Следите за складками и грубыми швами, которые могут натирать кожу.",
      ],
      [
        "Когда задать вопрос врачу",
        "Если заметили повреждение кожи, покраснение или отёк, свяжитесь с медицинским специалистом. Обсудите на приёме, как подбирать обувь и средства ухода.",
      ],
    ];
  return (
    crumbs(t) +
    `<div class="article"><div class="stack"><small>${id ? h[42 + id * 2] : c[2]}</small>${img(["diacont-reading", "food", "feet"][id] + ".webp", t, "wide")}${id ? "" : para(c[3]) + para(c[4])}${sections.map(([a, b], i) => `<h3 id="part${i}">${a}</h3><p>${b}</p>`).join("")}${id ? "" : panel("<b>" + c[17] + "</b>" + c[18], "mint")}<small>${c[19]}</small>${id ? "" : "<b>Источники</b><small>" + c[21] + "<br>" + c[22] + "</small>"}
<h3>Поделиться</h3><div class="row"><a class="btn outline" href="https://vk.com/share.php?url=${encodeURIComponent(location.href)}" target="_blank" rel="noopener">ВКонтакте</a>${B("copyarticle", "Скопировать ссылку", "btn outline")}</div></div>
${panel("<h3>В этой статье</h3>" + sections.map(([a], i) => B("jump:part" + i, i + 1 + ". " + a, "link")).join(""), "mint")}</div><section>${head("Читайте также", action("school", "Все статьи", true))}${schoolCards([0, 1, 2].filter((k) => k !== id))}</section>`
  );
}

function view(route, arg) {
  const n = Number(arg),
    t = copy[24],
    faq = copy[25];
  switch (route) {
    case "catalog":
      return catalogue();
    case "cat":
      return catalogue(n);
    case "search":
      return catalogue(null, arg);
    case "item":
      return item(n);
    case "cart":
    case "checkout":
      return cart(route === "checkout");
    case "favorites":
      return (
        crumbs("Избранное") +
        (state.liked.length
          ? cards(state.liked)
          : panel(
              "Здесь будут товары, которые вы отметили сердечком." +
                action("catalog", "Перейти в каталог"),
            ))
      );
    case "brands":
      return (
        crumbs("Бренды") +
        '<div class="grid">' +
        [...new Set(goods.map(p => p.brand).filter(Boolean))]
          .map((b) => action("brand/" + b, b, true))
          .join("") +
        "</div>" +
        cards([0, 1, 6, 7])
      );
    case "brand":
      return catalogue(null, "", arg);
    case "club":
      return clubPage();
    case "account":
    case "orders":
    case "membership":
    case "ref":
    case "personal":
    case "expired":
      return state.logged
        ? account(route)
        : crumbs("Личный кабинет") +
            panel(
              "Войдите, чтобы увидеть свои заказы и условия участия в клубе." +
                B("account", "Войти"),
            );
    case "picker":
      return picker(arg);
    case "result":
      return (
        crumbs("Подходящие модели") +
        para(
          "Сравните особенности приборов и стоимость расходников перед покупкой.",
        ) +
        cards([...new Set([
          quiz.includes("voice") ? 5 : quiz.includes("connect") ? 4 : quiz.includes("cheap") ? 6 : 1,
          ...meters,
        ])]) +
        B("quiz", "Пройти подбор заново", "btn outline")
      );
    case "school":
      return (
        crumbs("Школа диабета") +
        `<div class="row">${["Все статьи", "Профилактика", "Питание", "Уход"].map((a, i) => action("school/" + i, a, i !== (n || 0))).join("")}</div>` +
        schoolCards([1, 2, 3].includes(n) ? [n - 1] : undefined) +
        paper()
      );
    case "article":
      return article([1, 2].includes(n) ? n : 0);
    case "paper":
      return crumbs("Газета «ЖИЗНЬ С ДИАБЕТОМ»") + paper() + song();
    case "project":
      return (
        crumbs("Доступный самоконтроль") +
        project() +
        movie() +
        cards(meters)
      );
    case "org-contacts":
      return orgContacts();
    case "about":
      return crumbs("Об организациях") + orgs(true) + song() + paper();
    case "contacts":
    case "wholesale":
      return contact(route === "wholesale");
    case "delivery":
      return (
        crumbs(t[1]) +
        split(
          panel(I("truck", 36) + "<h3>" + t[2] + "</h3>" + t[3], "mint"),
          panel(I("credit-card", 36) + "<h3>" + t[4] + "</h3>" + t[5]),
        ) +
        action("catalog", "Перейти в каталог")
      );
    case "faq":
      return (
        crumbs(faq[1]) +
        [2, 4, 6, 8].map((i) => details(faq[i], faq[i + 1], i === 2)).join("") +
        action("contacts", "Задать вопрос", true)
      );
    case "docs":
      return (
        crumbs("Документы и условия") +
        details(
          "Реквизиты продавца",
          "Реквизиты будут добавлены после согласования.",
          true,
        ) +
        details("Оферта", "Текст оферты на согласовании.") +
        details(
          "Политика конфиденциальности",
          "Прототип не отправляет формы на сервер. Для демонстрации корзины и избранного используется хранилище браузера.",
        ) +
        action("returns", "Возврат и обмен", true)
      );
    case "returns":
      return (
        crumbs("Возврат и обмен") +
        panel(
          "Проект условий магазина. Тест-полоски надлежащего качества возврату не подлежат. Обмен глюкометра предусмотрен при заводском браке. По вопросам качества свяжитесь с магазином. Условия требуют юридического согласования." +
            action("contacts", "Связаться с нами"),
        )
      );
    case "points":
      return (
        crumbs("Программа баллов") +
        feature(47, "", "account", "points").replace(
          "Как работают баллы",
          "Личный кабинет",
        ) +
        panel(
          "Начисляем 5% за повторные покупки вне клуба. Один балл равен одному рублю. Можно списать до 50% стоимости каждого товара по розничной цене. Доставка и взносы оплачиваются отдельно. Во время действия клубных цен списание недоступно." +
            action("ref", "Пригласить друга"),
        )
      );
    case "reviews":
      return (
        crumbs("Отзывы покупателей") +
        "<small>" +
        copy[36][2] +
        "</small>" +
        reviews(true) +
        '<div class="row center">' +
        B("review", "Оставить отзыв") +
        "</div>"
      );
    case "reset":
      return (
        crumbs("Восстановление пароля") +
        split(
          "<h2>Забыли пароль?</h2><p>Укажите адрес аккаунта, чтобы получить ссылку для восстановления доступа.</p>",
          panel(
            form(
              "recover",
              field("email", "E-mail", "", "email"),
              "Отправить ссылку",
            ),
            "grey",
          ),
        )
      );
    case "thanks": {
      const o = orders()[0];
      return (
        crumbs("Спасибо за заказ!") +
        panel(
          "<h2>Заказ № " +
            o.id +
            " · " +
            o.status +
            "</h2>" +
            esc(o.place || "Челябинск") +
            " · " +
            money(o.price) +
            " с доставкой" +
            demo +
            action("orders", "Мои заказы") +
            action("catalog", "Продолжить покупки", true),
          "mint",
        )
      );
    }
    case "failed":
      return (
        crumbs("Оплата не завершена") +
        panel(
          "Корзина сохранена. Можно повторить оформление." +
            action("checkout", "Вернуться к оплате"),
        )
      );
    default:
      return home();
  }
}
function routeInfo() {
  let [route, ...args] = location.hash.slice(1).split("/");
  let arg;
  try {
    arg = args.length ? decodeURIComponent(args.join("/")) : undefined;
  } catch {}
  return [route || "home", arg];
}
function render(scroll = false) {
  const [route, arg] = routeInfo();
  const inOrg = route === "about" || route === "org-contacts";
  root.innerHTML =
    (inOrg ? orgHeader(route) : header()) +
    `<main id="content" class="wrap ${route === "home" ? "home" : "inner"}">${view(route, arg)}</main>` +
    (inOrg ? orgFooter() : footer());
  document.title =
    ($("h1")?.textContent.replace(/\s+/g, " ") || "Магазин") +
    " · Жизнь с диабетом";
  const au = $("audio");
  if (au) {
    au.onplay = () => {
      $(".listen").innerHTML = I("pause");
      $(".listen").ariaLabel = "Пауза";
    };
    au.onpause = () => {
      $(".listen").innerHTML = I("play");
      $(".listen").ariaLabel = "Слушать гимн";
    };
    $(".wave input").oninput = (e) => (au.currentTime = +e.target.value);
    au.ontimeupdate = () => {
      let t = au.currentTime;
      $(".wave input").value = t;
      $("#time").textContent =
        [Math.floor(t / 60), Math.floor(t % 60)]
          .map((n) => String(n).padStart(2, "0"))
          .join(":") + " / 04:00";
      document
        .querySelectorAll(".wave i")
        .forEach((el, i) => (el.style.background = i * 3 < t ? "#ffae79" : ""));
    };
  }
  if (scroll) window.scrollTo(0, 0);
}
function closeModal() {
  pendingPlan = approvedPlan = null;
  modal.querySelector("video")?.pause();
  modal.close();
  modal.innerHTML = "";
}
function pop(title, body, cls = "") {
  modal.className = cls;
  modal.innerHTML = `<div class="stack"><div class="heading"><h2>${title}</h2>${B("close", I("x"), "close", "Закрыть")}</div>${body}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function go(path) {
  closeModal();
  if (routeInfo().join("/") === path || location.hash === "#" + path)
    render(true);
  else location.hash = path;
}
window.onhashchange = () => {
  closeModal();
  filters = {};
  page = pick = 1;
  render(true);
  if (
    !state.logged &&
    ["account", "orders", "membership", "personal", "ref"].includes(
      routeInfo()[0],
    )
  )
    auth();
};
let timer;
function toast(msg) {
  const t = $(".toast");
  clearTimeout(timer);
  t.hidden = false;
  t.textContent = msg;
  timer = setTimeout(() => (t.hidden = true), 2900);
}
function auth(reg = false) {
  if (!modal.open || !modal.classList.contains("auth")) {
    pop(
      "Вход в кабинет",
      `<div class="authTabs" role="tablist" aria-label="Доступ к кабинету">
        <button type="button" id="loginTab" role="tab" data-do="login" aria-controls="authPanel">Вход</button>
        <button type="button" id="regTab" role="tab" data-do="reg" aria-controls="authPanel">Регистрация</button>
      </div>
      <div id="authPanel" class="stack" role="tabpanel">` +
        form(
          "auth",
          field("name", "Имя", "Ваше имя") +
            field("email", "E-mail", "example@mail.ru", "email") +
            field("pass", "Пароль", "Только тестовые данные", "password") +
            check("Я согласен с условиями обработки данных"),
          "Войти",
        ) +
        L("reset", "Забыли пароль?", "link") +
        B("demo", "Войти в демо-кабинет", "btn outline") +
        "<small>Для просмотра не вводите настоящий пароль.</small></div>",
      "auth",
    );
    $(".authTabs").onkeydown = (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "End" ||
        (event.key !== "Home" && event.target.id === "loginTab");
      auth(next);
      $(next ? "#regTab" : "#loginTab").focus();
    };
  }
  const panel = $("#authPanel");
  const active = reg ? "regTab" : "loginTab";
  modal.querySelector("h2").textContent = reg ? "Регистрация" : "Вход в кабинет";
  for (const tab of modal.querySelectorAll('[role="tab"]')) {
    tab.setAttribute("aria-selected", String(tab.id === active));
    tab.tabIndex = tab.id === active ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", active);
  for (const input of panel.querySelectorAll('[name="name"], [name="confirm"]')) {
    input.disabled = !reg;
    input.closest("label").hidden = !reg;
  }
  panel.querySelector(".link").hidden = reg;
  panel.querySelector("form button").textContent = reg ? "Зарегистрироваться" : "Войти";
}
function enter(member = false) {
  state.logged = true;
  state.club = member;
  save();
  let route = routeInfo()[0];
  go(
    ["orders", "membership", "personal", "ref"].includes(route)
      ? route
      : "account",
  );
}
function showQuiz() {
  const qs = [
    [
      "Где будете пользоваться прибором?",
      ["Дома", "В поездках", "Дома и в дороге"],
      ["home", "travel", "both"],
    ],
    [
      "Что для вас важнее?",
      ["Связь со смартфоном", "Голосовое сопровождение", "Простое управление"],
      ["connect", "voice", "simple"],
    ],
    [
      "Какой бюджет вам подходит?",
      ["До 1 500 ₽", "До 2 500 ₽", "Важнее функции"],
      ["cheap", "mid", "any"],
    ],
  ];
  let q = qs[quiz.length];
  if (!q) {
    go("result");
    return;
  }
  pop(
    "Подбор глюкометра",
    tag("Шаг " + (quiz.length + 1) + " из 3") +
      '<progress max="3" value="' +
      (quiz.length + 1) +
      '"></progress><h3>' +
      q[0] +
      "</h3>" +
      q[1].map((s, i) => B("answer:" + q[2][i], s, "btn outline")).join("") +
      (quiz.length ? B("back", "Назад", "link") : ""),
  );
}
function allowed() {
  if (club() && remaining() < 0) {
    pop(
      "Достигнут лимит клубной покупки",
      para(
        "Доступно упаковок ДИАКОНТ до " +
          until() +
          " — " +
          (limit() - state.spent) +
          ". В корзине уже " +
          packs() +
          ".",
      ) +
        action("cart", "В корзину") +
        action("club", "Условия клуба", true),
    );
    return false;
  }
  return true;
}
function changeCart(id, d) {
  let v = state.cart[id] || 0;
  state.cart[id] = Math.max(1, Math.min(99, v + d));
  if (d > 0 && !allowed()) {
    if (v) state.cart[id] = v;
    else delete state.cart[id];
    return false;
  }
  save();
  return true;
}
async function clipboard(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast("Ссылка скопирована");
  } catch {
    pop(
      "Ссылка для копирования",
      '<input readonly value="' + esc(value) + '">',
    );
    modal.querySelector("input").select();
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".skip")) {
    e.preventDefault();
    $("main").tabIndex = -1;
    $("main").focus();
    return;
  }
  if (e.target === modal) {
    closeModal();
    return;
  }
  if (e.target.closest('a[href^="#"]')) {
    closeModal();
    return;
  }
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const [op, v, w] = b.dataset.do.split(":"),
    id = Number(v);
  switch (op) {
    case "life":
      showPerson(id);
      break;
    case "paperView":
      showEvidence(id, w);
      break;
    case "magnify": {
      const zoomed = b.classList.toggle("zoomed");
      b.setAttribute("aria-pressed", String(zoomed));
      b.setAttribute("aria-label", zoomed ? "Уменьшить" : "Увеличить");
      if (!zoomed) modal.scrollTop = 0;
      break;
    }
    case "film": {
      if (!films[id]) break;
      $("audio")?.pause();
      const [file, title] = films[id];
      pop(title, `<video controls autoplay playsinline poster="assets/archive/${file}.webp" src="assets/archive/${file}.mp4"></video><a class="link" href="assets/archive/${file}.mp4" target="_blank" rel="noopener">Открыть видео отдельно ↗</a>`, "large");
      break;
    }
    case "photo":
    case "prevphoto":
    case "nextphoto":
      openPhoto(id);
      break;
    case "close":
      closeModal();
      break;
    case "menu":
      pop(
        "Каталог товаров",
        '<div class="grid two">' +
          cats.map((c, i) => L("cat/" + i, c, "menuItem")).join("") +
          "</div>" +
          action("catalog", "Все товары") +
          '<div class="row">' +
          links([
            ...info,
            ["picker", "Подбор тест-полосок"],
            ["brands", "Бренды"],
            ["paper", "Газета «ЖИЗНЬ С ДИАБЕТОМ»"],
            ["project", "Доступный самоконтроль"],
            ["faq", "Вопросы и ответы"],
          ]) +
          "</div>",
        "large",
      );
      break;
    case "account":
    case "membership":
      if (state.logged || op === "membership") go(op);
      else auth();
      break;
    case "login":
    case "reg":
      auth(op === "reg");
      break;
    case "retail":
      state.logged = true;
      state.club = false;
      save();
      render();
      $("#pointsInput")?.focus({ preventScroll: true });
      break;
    case "usepoints":
      updatePoints(pointsLimit());
      break;
    case "clearpoints":
      updatePoints(0);
      break;
    case "demo":
      enter(true);
      break;
    case "logout":
      requestedPoints = 0;
      delete state.demoContribution;
      state.logged = state.club = false;
      save();
      go("home");
      break;
    case "reset":
      state = structuredClone(defaults);
      save();
      location.hash = "home";
      location.reload();
      break;
    case "mode":
      requestedPoints = 0;
      state.club = v === "active";
      save();
      go(v === "expired" ? "expired" : "account");
      break;
    case "like":
      state.liked = state.liked.includes(id)
        ? state.liked.filter((n) => n !== id)
        : [...state.liked, id];
      save();
      if (routeInfo()[0] === "favorites") render();
      else {
        const liked = state.liked.includes(id);
        b.classList.toggle("liked", liked);
        b.ariaLabel = liked ? "Убрать из избранного" : "В избранное";
      }
      toast(state.liked.includes(id) ? "В избранном" : "Удалено из избранного");
      break;
    case "dismiss":
      b.parentElement.remove();
      state.notice = false;
      save();
      break;
    case "quantity":
      pick = Math.min(99, Math.max(1, pick + id));
      b.parentElement.outerHTML = step("quantity", pick);
      break;
    case "compare":
      comparison = Math.min(99, Math.max(1, comparison + id));
      $("#project").outerHTML = project();
      break;
    case "add":
      if (
        changeCart(
          id,
          routeInfo()[0] === "item" && Number(routeInfo()[1]) === id ? pick : 1,
        )
      ) {
        $("#cnt").textContent = count();
        pop(
          "Товар в корзине",
          mini(id, state.cart[id]) +
            action("cart", "Перейти в корзину") +
            B("close", "Продолжить покупки", "btn outline"),
        );
      }
      break;
    case "qty":
      if (changeCart(id, +w)) render();
      break;
    case "remove":
      delete state.cart[id];
      save();
      render();
      break;
    case "stock":
      pop(
        "Сообщить о поступлении",
        para(goods[id].title) +
          form("request", field("email", "E-mail", "", "email"), "Подписаться"),
      );
      break;
    case "clear":
      page = 1;
      filters = {};
      render();
      break;
    case "page":
      page = id;
      render();
      $(".collection").scrollIntoView();
      break;
    case "quiz":
      quiz = [];
      showQuiz();
      break;
    case "answer":
      quiz.push(v);
      showQuiz();
      break;
    case "back":
      quiz.pop();
      showQuiz();
      break;
    case "listen": {
      let a = $("audio");
      a.paused
        ? a.play().catch(() => toast("Не удалось запустить гимн"))
        : a.pause();
      break;
    }
    case "video":
      $("audio")?.pause();
      pop(
        "Глюкометр ДИАКОНТ",
        '<video controls autoplay playsinline src="assets/diacont.mp4"></video>',
        "large",
      );
      break;
    case "order": {
      let o = orders().find((o) => o.id === id);
      pop(
        "Заказ № " + id,
        para(esc(o.place || "Челябинск · СДЭК")) +
          o.items.map((x) => mini(x[0], x[1], false, x[2])).join("") +
          (o.redeemed ? para((o.status === "Отменён" ? "Возвращено баллов — " : "Списано баллов — ") + o.redeemed) : "") +
          "<b>С доставкой " +
          money(o.price) +
          "</b>" +
          (o.live && o.status === "Оплачен"
            ? B("cancel:" + id, "Отменить демозаказ", "btn outline")
            : ""),
      );
      break;
    }
    case "cancel": {
      let o = state.orders.find((o) => o.id === id);
      if (!o || o.status !== "Оплачен") break;
      o.status = "Отменён";
      state.spent = Math.max(0, state.spent - o.used);
      state.points += o.redeemed || 0;
      save();
      closeModal();
      render();
      break;
    }
    case "repeat": {
      const o = orders().find((o) => o.id === id);
      let old = state.cart;
      state.cart = Object.fromEntries(o.items.map(([i, q]) => [i, q]));
      if (!allowed()) {
        state.cart = old;
        break;
      }
      save();
      go("cart");
      break;
    }
    case "copyref":
      clipboard($("#ref").value);
      break;
    case "copyarticle":
      clipboard(location.href);
      break;
    case "jump":
      $("#" + v).scrollIntoView({ behavior: "smooth" });
      break;
    case "password":
      pop(
        "Изменить пароль",
        form(
          "request",
          field("password", "Новый пароль", "Тестовый пароль", "password"),
          "Сохранить",
        ),
      );
      break;
    case "review":
      pop(
        "Оставить отзыв",
        form(
          "request",
          field("name", "Имя") +
            "<label>Ваш отзыв<textarea required></textarea></label>",
          "Отправить",
        ),
      );
      break;
    case "approve":
      if (!inMembership() || ![3,12].includes(id) || pendingPlan !== id) break;
      approvedPlan = id;
      pendingPlan = null;
      pop("Благотворительный взнос",
        tag("Заявка одобрена · Демо") + paymentDetails() + beneficiary() +
        `<div class="line">Сумма взноса <b>${money(id === 3 ? 1000 : 3000)}</b></div>
        <small>Получатель и назначение платежа заданы организацией и не редактируются.</small>` +
        B("bank:" + id, "Перейти к оплате картой") + demo, "bankPreview");
      break;
    case "bank":
      if (!inMembership() || !approvedPlan || approvedPlan !== id) break;
      pop("Оплата картой",
        tag("Пример формы банка") + paymentDetails() +
        `<div class="demoCard"><small>Номер демонстрационной карты</small><strong>•••• •••• •••• 0000</strong></div>
        <small>При оплате данные карты вводятся на странице банка. Здесь используется тестовая карта. Деньги не списываются.</small>` +
        B("donate:"+id, "Имитировать оплату " + money(id === 3 ? 1000 : 3000)), "bankPreview");
      break;
    case "donate": {
      if (!inMembership() || !approvedPlan || id !== approvedPlan) break;
      approvedPlan = null;
      let d = new Date();
      d.setMonth(d.getMonth() + id);
      state.demoContribution = id === 3 ? 1000 : 3000;
      state.until = d.toLocaleDateString("ru-RU", { dateStyle: "long" });
      requestedPoints = 0;
      state.club = true;
      state.spent = 0;
      state.plan = id;
      save();
      go("account");
      toast("Спасибо за поддержку! Демоучастие активно.");
      break;
    }
    case "pay": {
      if (!receipt || !allowed()) break;
      state.points -= receipt.redeemed;
      requestedPoints = 0;
      state.orders.unshift(receipt);
      state.spent += receipt.used;
      state.cart = {};
      receipt = null;
      save();
      go("thanks");
      break;
    }
  }
});
document.addEventListener("input", ({ target }) => {
  if (target.id === "pointsInput") updatePoints(target.value);
  if (target.id === "otherPrice" || target.id === "otherShipping") {
    otherPrice = $("#otherPrice").value;
    otherShipping = $("#otherShipping").value;
    $("#comparisonTotal").innerHTML = compareResult();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.name === "sort") {
    filters.sort = +e.target.value;
    page = 1;
    render();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    d = Object.fromEntries(new FormData(f));
  switch (f.dataset.form) {
    case "search":
      if (d.term.trim()) go("search/" + encodeURIComponent(d.term.trim()));
      break;
    case "auth":
      profile.name = d.name || profile.name;
      profile.email = d.email;
      enter(false);
      break;
    case "filters":
      filters = { sort: filters.sort, ...d };
      page = 1;
      render();
      $(".collection").scrollIntoView();
      break;
    case "picker":
      go("picker/" + d.model);
      break;
    case "membership":
      if (!inMembership() || !["3","12"].includes(d.months)) break;
      pendingPlan = Number(d.months);
      pop(
        "Заявка на проверке",
        "<p>Оплата пока недоступна. Организация проверит заявку и сообщит о решении. Ниже можно посмотреть пример одобрения.</p>" +
          B("approve:" + d.months, "Имитировать одобрение") +
          demo,
      );
      break;
    case "checkout":
      if (allowed()) {
        receipt = {
          id: 1025 + state.orders.length,
          status: "Оплачен",
          live: true,
          price: total(),
          redeemed: redeemed(),
          used: club() ? packs() : 0,
          items: keys().map((i) => [+i, state.cart[i], unit(goods[i])]),
          place: "СДЭК · " + d.point,
          date: new Date().toLocaleDateString("ru-RU"),
        };
        pop(
          "Оплата заказа",
          para(esc(d.town) + " · " + esc(d.point)) +
            demo +
            (receipt.redeemed ? para("Оплата баллами — " + money(receipt.redeemed)) : "") +
            B("pay", "Имитировать оплату " + money(total())) +
            action("failed", "Отменить оплату", true),
        );
      }
      break;
    case "profile":
      profile = d;
      render();
      toast("Данные изменены до перезагрузки страницы");
      break;
    case "recover":
      pop(
        "Проверьте почту",
        "В прототипе письмо не отправляется." +
          B("login", "Вернуться ко входу"),
      );
      break;
    default:
      f.reset();
      pop(
        "Спасибо!",
        "Это демонстрация формы. Данные не отправлены." + B("close", "Понятно"),
      );
  }
});
modal.addEventListener("cancel", () => closeModal());
render();
