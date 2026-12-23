/* =====================================================
   ДАННЫЕ МОДАЛОК WATEROSMOS
===================================================== */
const benefitsData = {
    home: {
        icon: "⌂",
        title: "Монтаж 0 грн в Днепре",
        heading: "Установка под ключ",
        image: "images/hero.png",
        desc: "Бесплатный выезд мастера в любой район Днепра (Победа, Тополь, Левый берег, Парус, Центр). Монтаж за 1.5 часа.",
        features: [
            { icon: "✓", title: "Бесплатная доставка", desc: "Привезем систему в согласованное время" },
            { icon: "✓", title: "Установка мастера", desc: "Подключение к водопроводу и отдельный кран" },
            { icon: "✓", title: "Проверка качества", desc: "Замер очистки воды при вас TDS-метром" },
            { icon: "✓", title: "Оплата по факту", desc: "Никаких рисков и предоплат" }
        ],
        actionText: "Выбрать модель",
        actionScreen: "catalog"
    },
    replace: {
        icon: "⚡",
        title: "Встроенная Помпа",
        heading: "Решение для высоток",
        image: "images/Waterbox.webp",
        desc: "В Днепре на верхних этажах напор часто падает. Наша система с помпой гарантирует стабильный напор чистой воды.",
        features: [
            { icon: "⚡", title: "Работает при слабом напоре", desc: "Даже на 16 этаже" },
            { icon: "⚡", title: "Бесшумный насос", desc: "Включается только при наборе воды" },
            { icon: "⚡", title: "Быстрый набор", desc: "Экономит воду и время" }
        ],
        actionText: "Подобрать под мой этаж",
        actionScreen: "quiz"
    },
    water: {
        icon: "◈",
        title: "Чистая вода 99%",
        heading: "Забудьте о накипи",
        image: "images/n5.png",
        desc: "Полностью удаляет соли жесткости, хлор и ржавчину из старых городских труб Днепра.",
        features: [
            { icon: "◈", title: "Чайник без накипи", desc: "Чистый нагревательный элемент" },
            { icon: "◈", title: "Безопасно для детей", desc: "Можно пить прямо из-под крана" }
        ],
        actionText: "Каталог систем",
        actionScreen: "catalog"
    },
    guarantee: {
        icon: "✓",
        title: "Оплата по факту",
        heading: "100% Доверие",
        image: "images/hero.png",
        desc: "Расчет с мастером исключительно после готовности работы и проверки воды.",
        features: [
            { icon: "✓", title: "Расчет наличными или на карту", desc: "По факту у вас дома" },
            { icon: "✓", title: "Гарантия 2 года", desc: "На весь комплект и помпу" }
        ],
        actionText: "Мой кабинет",
        actionScreen: "cabinet"
    }
};

let currentBenefit = null;
let previousScreen = "home";

const tg = (window.Telegram && window.Telegram.WebApp) || null;
const inTelegram = !!(tg && tg.initData);   // SDK есть и в обычном браузере, поэтому проверяем initData
if (tg) { tg.ready(); }

const CART_ICON = '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H6"></path><circle cx="9" cy="20" r="1.2"></circle><circle cx="18" cy="20" r="1.2"></circle></svg>';

/* =====================================================
   ПРОДУКТОВАЯ ЛИНЕЙКА (С ЗАЩИТОЙ ОТ БИТЫХ КАРТИНОК)
===================================================== */
const products = [
    { 
        id: 1, 
        name: "WaterOSMOS Smart + Помпа", 
        stages: 5, 
        price: 11990, 
        productivity: 280, 
        tank: 8, 
        image: "images/smart.webp", 
        desc: "5-ступенчатая система с помпой высокого давления под жесткую воду Днепра. Забудьте про накипь и хлор.", 
        rating: 4.9, 
        reviews: 112, 
        tag: "Выбор Днепра" 
    },
    { 
        id: 2, 
        name: "WaterOSMOS Mineral + Помпа", 
        stages: 6, 
        price: 13990, 
        productivity: 280, 
        tank: 12, 
        image: "images/mineral.webp",
        desc: "6 ступеней очистки + минерализатор. В комплект входит помпа и бак 12 литров. Обогащает воду кальцием и магнием.", 
        rating: 5.0, 
        reviews: 178, 
        tag: "Хит продаж" 
    },
    { 
        id: 3, 
        name: "WaterOSMOS Lux + Биокерамика", 
        stages: 7, 
        price: 15990, 
        productivity: 300, 
        tank: 12, 
        image: "images/lux.webp", 
        desc: "Премиальная 7-ступенчатая система с помпой, минерализатором и биокерамикой для структурирования воды.", 
        rating: 5.0, 
        reviews: 84, 
        tag: "Премиум" 
    }
];

let cart = [];
let lastScreen = "home";

// ДАННЫЕ КАБИНЕТА: у каждого пользователя свой промокод, суммы настоящие (пока нет сервера учёта: 0)
function load(key, def) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; } }
function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

const tgUser = inTelegram && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
let myCode = load("waterosmos_code", "");
if (tgUser) myCode = "WO-" + Number(tgUser.id).toString(36).toUpperCase();
else if (!myCode) myCode = "WO-" + Math.random().toString(36).slice(2, 8).toUpperCase();
store("waterosmos_code", myCode);

// промокод того, кто пригласил (?ref=КОД или startapp в Telegram)
let refCode = new URLSearchParams(location.search).get("ref") || (inTelegram && tg.initDataUnsafe.start_param) || load("waterosmos_ref", "");
refCode = String(refCode).slice(0, 30);
if (refCode === myCode) refCode = "";
store("waterosmos_ref", refCode);

const demo = new URLSearchParams(location.search).has("demo");
let agentData = {
    name: "Гость",
    promoCode: myCode,
    status: "basic",
    percentRate: 10,
    strikeCount: demo ? 2 : 0,
    balancePending: demo ? 1200 : 0,
    balanceAvailable: demo ? 2400 : 0
};

const stored = load("waterosmos_cart", []);
cart = (Array.isArray(stored) ? stored : []).filter(c => c && products.some(p => p.id === c.id) && c.qty > 0);

function startApp() {
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("medium");
    if (tg) tg.expand();
    const promo = document.getElementById("screen-promo");
    if (promo) {
        promo.style.transition = "opacity 0.5s, transform 0.5s";
        promo.style.opacity = "0";
        setTimeout(() => {
            promo.classList.remove("active");
            promo.style.display = "none";
            showScreen("home");
        }, 500);
    }
}

/* =====================================================
   НАВИГАЦИЯ (ЧЕТКИЙ ПЕРЕКЛЮЧАТЕЛЬ)
===================================================== */
function showScreen(name) {
    const target = document.getElementById("screen-" + name);
    if (!target) return;

    if (name !== "product" && name !== "benefit") {
        lastScreen = name;
    }

    // Жестко прячем абсолютно все экраны
    document.querySelectorAll(".screen").forEach(s => {
        s.classList.remove("active");
    });

    // Показываем только нужный
    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(item => {
        if (item.dataset.screen === name) item.classList.add("active");
        else item.classList.remove("active");
    });

    if (name === "home") renderPopular();
    if (name === "catalog") renderCatalog(document.querySelector("#catalog-tabs .active").dataset.filter);
    if (name === "cart") renderCart();
    if (name === "cabinet") renderCabinet();

    updateBadge();
    window.scrollTo({ top: 0 });
}

/* =====================================================
   ЕДИНЫЙ КАБИНЕТ (СКРИПТ)
===================================================== */
function renderCabinet() {
    const userName = tgUser ? tgUser.first_name : agentData.name;

    document.getElementById("profile-name").textContent = userName;
    document.getElementById("demo-note").hidden = !demo;
    var orders = load("waterosmos_orders", []);
    document.getElementById("my-orders").innerHTML = orders.length ? orders.map(function (o) {
        return '<div class="service-item"><div class="service-info"><strong>' + esc(o.title) + '</strong><small>Заявка от ' + esc(o.date) + '</small></div><span class="service-badge success">Отправлена</span></div>';
    }).join("") : '<div class="service-item"><div class="service-info"><strong>Заказов пока нет</strong><small>Здесь появятся ваши заявки</small></div></div>';
    document.getElementById("agent-promo-code").textContent = agentData.promoCode;
    document.getElementById("balance-pending").textContent = agentData.balancePending + " грн";
    document.getElementById("balance-available").textContent = agentData.balanceAvailable + " грн";

    const badgeEl = document.getElementById("agent-badge-title");
    const percentEl = document.getElementById("agent-percent-rate");
    
    if (agentData.status === "leader") {
        badgeEl.textContent = "★ ТОП-Лидер";
        badgeEl.classList.add("leader");
        percentEl.textContent = "15%";
    } else {
        badgeEl.textContent = "Базовый Агент";
        badgeEl.classList.remove("leader");
        percentEl.textContent = agentData.percentRate + "%";
    }

    document.getElementById("streak-text").textContent = agentData.strikeCount + " / 3 мес";
    const fireSpans = document.querySelectorAll("#streak-icons .streak-fire");
    fireSpans.forEach((span, index) => {
        if (index < agentData.strikeCount) span.classList.add("active");
        else span.classList.remove("active");
    });
}

function copyText(text, done) {
    function fallback() {
        var a = document.createElement("textarea"); a.value = text; document.body.appendChild(a); a.select();
        var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
        a.remove(); alert(ok ? done : "Скопируйте вручную: " + text);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { alert(done); }, fallback); else fallback();
}
function copyPromo() { copyText(agentData.promoCode, "Промокод скопирован: " + agentData.promoCode); }

function refLink() {
    return location.protocol.indexOf("http") === 0 ? location.origin + location.pathname + "?ref=" + encodeURIComponent(myCode) : "";
}
function shareText() {
    return "Привет! Делюсь контактом по фильтрам воды в Днепре. Назови промокод " + myCode + " при заказе!";
}
function shareViber() {
    window.location.href = "viber://forward?text=" + encodeURIComponent(shareText() + " " + refLink());
}
function shareTelegram() {
    window.open("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(shareText()), "_blank");
}

/* Отправка заявки. true только если сервер подтвердил приём */
async function sendRequest(order) {
    if (!SHOP.orderEndpoint) return false;
    try {
        const ctl = new AbortController(); setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(SHOP.orderEndpoint, { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order: order, initData: inTelegram ? tg.initData : "" }), signal: ctl.signal });
        return r.ok;
    } catch (e) { return false; }
}
/* Если отправить нечем, честно показываем текст и даём переслать самому */
function manualSend(text) {
    if (confirm("Заявка ещё НЕ отправлена. Переслать её менеджеру в Telegram?\n\n" + text)) {
        const url = SHOP.managerTelegram ? "https://t.me/" + SHOP.managerTelegram + "?text=" + encodeURIComponent(text)
            : "https://t.me/share/url?url=&text=" + encodeURIComponent(text);
        window.open(url, "_blank");
    }
}
function normPhone(v) {
    var d = String(v).replace(/[\s()\-]/g, "");
    if (/^0\d{9}$/.test(d)) d = "+38" + d;
    if (/^380\d{9}$/.test(d)) d = "+" + d;
    return /^\+380\d{9}$/.test(d) ? d : null;
}

async function submitManualLead(e) {
    e.preventDefault();
    const name = document.getElementById("lead-name").value.trim();
    const phone = normPhone(document.getElementById("lead-phone").value);
    const address = document.getElementById("lead-address").value.trim();
    if (!phone) return alert("Проверьте телефон: +380XXXXXXXXX или 0XXXXXXXXX");
    if (await sendRequest({ type: "lead", name: name, phone: phone, address: address, promo: myCode })) {
        alert("Заявка отправлена менеджеру.");
        document.getElementById("manual-lead-form").reset();
    } else manualSend("Рекомендация от " + myCode + "\nИмя: " + name + "\nТелефон: " + phone + "\nАдрес: " + address);
}

async function requestPayout() {
    if (agentData.balanceAvailable <= 0) return alert("Нет доступных средств к выплате.");
    if (demo) return alert("Это демо: выплата не отправляется.");
    if (!(await sendRequest({ type: "payout", promo: myCode }))) manualSend("Запрос выплаты. Промокод " + myCode);
    else alert("Запрос отправлен менеджеру.");
}

/* =====================================================
   BENEFIT MODAL
===================================================== */
function openBenefit(key) {
    const data = benefitsData[key];
    if (!data) return;

    currentBenefit = data;
    previousScreen = lastScreen;

    document.getElementById("benefit-title").textContent = data.title;
    document.getElementById("benefit-icon").textContent = data.icon;
    document.getElementById("benefit-heading").textContent = data.heading;
    document.getElementById("benefit-desc").textContent = data.desc;

    const imageEl = document.getElementById("benefit-image");
    if (data.image) {
        imageEl.style.backgroundImage = 'url("' + data.image + '")';
        imageEl.style.display = "block";
    } else {
        imageEl.style.display = "none";
    }

    const featuresEl = document.getElementById("benefit-features");
    let featuresHTML = "";
    for (var i = 0; i < data.features.length; i++) {
        var f = data.features[i];
        featuresHTML += '<div class="benefit-feature">' +
            '<span class="feature-icon">' + f.icon + '</span>' +
            '<div><strong>' + f.title + '</strong><small>' + f.desc + '</small></div>' +
            '</div>';
    }
    featuresEl.innerHTML = featuresHTML;

    document.getElementById("benefit-action-btn").innerHTML = data.actionText + '<span>→</span>';
    document.getElementById("benefit-action-btn").onclick = function() { showScreen(data.actionScreen); };

    showScreen("benefit");
}

function goBackFromBenefit() { showScreen(previousScreen || "home"); }
function benefitAction() { if (currentBenefit && currentBenefit.actionScreen) showScreen(currentBenefit.actionScreen); }

/* =====================================================
   HELPERS & RENDER
===================================================== */
function money(num) { return Number(num).toLocaleString("ru-RU") + " грн"; }
function productById(id) { return products.find(p => p.id === Number(id)) || null; }

function renderPopular() {
    var container = document.getElementById("popular-products");
    if (!container) return;
    var html = "";
    for (var i = 0; i < products.length; i++) {
        var p = products[i];
        html += '<article class="product-card cyber" onclick="openProduct(' + p.id + ')">' +
            '<div class="product-media"><img src="' + p.image + '" onerror="this.onerror=null;this.src=\'images/hero.webp\';" alt="' + p.name + '"></div>' +
            '<div class="product-body"><span class="tag">' + p.tag + '</span>' +
            '<h3>' + p.name + '</h3>' +
            '<div class="spec-line">' + p.stages + ' ступеней · Помпа включена</div>' +
            '<div class="product-foot"><strong class="price">' + money(p.price) + '</strong>' +
            '<button class="mini-add" onclick="event.stopPropagation(); addToCart(' + p.id + ')">+</button></div></div></article>';
    }
    container.innerHTML = html;
}

function renderCatalog(filter) {
    var list = document.getElementById("catalog-list");
    if (!list) return;
    var filtered = products;
    if (filter !== "all") {
        filtered = products.filter(p => String(p.stages) === String(filter));
    }
    var html = "";
    for (var i = 0; i < filtered.length; i++) {
        var p = filtered[i];
        html += '<article class="catalog-row cyber" onclick="openProduct(' + p.id + ')">' +
            '<div class="product-media"><img src="' + p.image + '" onerror="this.onerror=null;this.src=\'images/hero.webp\';" alt="' + p.name + '"></div>' +
            '<div><span class="tag">' + p.tag + '</span><h3>' + p.name + '</h3>' +
            '<p>' + p.stages + ' ступеней · Встроенная Помпа<br>Монтаж под ключ: 0 грн</p>' +
            '<div class="price">' + money(p.price) + '</div></div></article>';
    }
    list.innerHTML = html;
}

function openProduct(id) {
    var product = productById(id);
    if (!product) return;

    var detail = document.getElementById("product-detail");
    detail.innerHTML = '<article class="detail-card cyber">' +
        '<div class="detail-image"><img src="' + product.image + '" onerror="this.onerror=null;this.src=\'images/hero.webp\';" alt="' + product.name + '"></div>' +
        '<div class="detail-content"><span class="tag">' + product.tag + '</span>' +
        '<h1>' + product.name + '</h1>' +
        '<div class="rating">★ ' + product.rating + ' · ' + product.reviews + ' отзывов по Днепру</div>' +
        '<div class="specs-grid">' +
        '<div class="spec-box"><b>С помпой</b><small>давление</small></div>' +
        '<div class="spec-box"><b>' + product.tank + ' л</b><small>бак</small></div>' +
        '<div class="spec-box"><b>' + product.stages + '</b><small>ступеней</small></div></div>' +
        '<p class="detail-desc">' + product.desc + '</p>' +
        '<div class="detail-bottom"><strong class="detail-price">' + money(product.price) + '</strong>' +
        '<button class="primary-btn" onclick="addToCart(' + product.id + '); showScreen(\'cart\');">Заказать монтаж <span>→</span></button></div></div></article>';

    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById("screen-product").classList.add("active");
    document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
    window.scrollTo({ top: 0 });
}

function goBackFromProduct() { showScreen(lastScreen || "catalog"); }

/* =====================================================
   CART & CHECKOUT
===================================================== */
function addToCart(id) {
    id = Number(id);
    var item = cart.find(c => c.id === id);
    if (item) item.qty++;
    else cart.push({ id: id, qty: 1 });
    saveCart();
    updateBadge();
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
}

function changeQty(id, delta) {
    id = Number(id);
    var item = cart.find(c => c.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    }
    saveCart();
    renderCart();
    updateBadge();
}

function clearCart() { cart = []; saveCart(); renderCart(); updateBadge(); }
function saveCart() { try { localStorage.setItem("waterosmos_cart", JSON.stringify(cart)); } catch(e) {} }

function updateBadge() {
    var badge = document.getElementById("cart-count");
    if (!badge) return;
    var count = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = count;
}

function renderCart() {
    var container = document.getElementById("cart-content");
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<div class="cart-empty"><div class="empty-icon">💧</div>' +
            '<h3>Корзина пуста</h3><p>Выберите систему с помпой для установки</p>' +
            '<button class="primary-btn" onclick="showScreen(\'catalog\')">Перейти в каталог <span>→</span></button></div>';
        return;
    }

    var total = 0;
    var qty = 0;
    var rows = "";

    for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        var product = productById(item.id);
        if (!product) continue;

        total += product.price * item.qty;
        qty += item.qty;

        rows += '<article class="cart-row cyber"><div class="cart-thumb"><img src="' + product.image + '" onerror="this.onerror=null;this.src=\'images/hero.webp\';"></div>' +
            '<div><h3>' + product.name + '</h3><div class="item-price">' + money(product.price) + '</div>' +
            '<div class="qty"><button onclick="changeQty(' + product.id + ', -1)">−</button>' +
            '<span>' + item.qty + '</span><button onclick="changeQty(' + product.id + ', 1)">+</button></div></div>' +
            '<strong class="price">' + money(product.price * item.qty) + '</strong></article>';
    }

    container.innerHTML = '<div class="cart-list">' + rows + '</div>' +
        '<div class="cart-total cyber"><div class="total-row"><span>Системы: ' + qty + ' шт</span><span>' + money(total) + '</span></div>' +
        '<div class="total-row"><span>Доставка и монтаж по Днепру</span><span style="color:var(--success)">Бесплатно</span></div>' +
        '<div class="total-row final"><span>Итого к оплате при принятии работы</span><strong>' + money(total) + '</strong></div>' +
        '<form class="order-form" onsubmit="checkout(event)" oninput="saveContacts(this); this.querySelector(&quot;.form-error&quot;).textContent=&quot;&quot;" novalidate>' +
        field("name", "text", "Ваше имя") + field("phone", "tel", "Телефон (+380...)") + field("address", "text", "Улица, дом, квартира") + field("promo", "text", "Промокод соседа (если есть)") +
        '<div class="form-error" id="order-error"></div>' +
        '<button class="primary-btn wide" type="submit">Вызвать мастера на адрес <span>→</span></button></form></div>';
}

function contacts() { var c = load("waterosmos_contacts", {}); if (!c.promo) c.promo = refCode; return c; }
function field(name, type, hint) {
    return '<div class="form-group"><input type="' + type + '" name="' + name + '" placeholder="' + hint + '" aria-label="' + hint + '" value="' + esc(contacts()[name] || "") + '" maxlength="120"></div>';
}
function saveContacts(f) {
    store("waterosmos_contacts", { name: f.elements.name.value, phone: f.elements.phone.value, address: f.elements.address.value, promo: f.elements.promo.value });
}

async function checkout(e) {
    e.preventDefault();
    if (cart.length === 0) return;
    const f = e.target, err = document.getElementById("order-error"), btn = f.querySelector("[type=submit]");
    const name = f.elements.name.value.trim(), phone = normPhone(f.elements.phone.value), address = f.elements.address.value.trim();
    let promo = f.elements.promo.value.trim();
    if (promo === myCode) promo = "";
    if (name.length < 2) return err.textContent = "Укажите имя";
    if (!phone) return err.textContent = "Телефон в формате +380XXXXXXXXX или 0XXXXXXXXX";
    if (address.length < 5) return err.textContent = "Укажите адрес";
    err.textContent = "";

    const order = { name, phone, address, promo, floor: quizDone ? (quiz.floor === "high" ? "4+" : "1-3") : "",
        items: cart.map(c => ({ id: ({ 1: "smart", 2: "mineral", 3: "lux" })[c.id], qty: c.qty })) };
    const title = cart.map(c => productById(c.id).name + " × " + c.qty).join(", ");

    // Открыто кнопкой клавиатуры бота: initData пустой, но платформа известна. Тогда заказ уходит боту, как раньше
    const viaKeyboard = !!(tg && tg.platform && tg.platform !== "unknown" && !tg.initData);
    if (!SHOP.orderEndpoint && tg && (viaKeyboard || SHOP.useSendData)) {
        tg.sendData(JSON.stringify({ action: "order", cart: cart, agentPromo: promo, name, phone, address }));
        return;
    }
    btn.disabled = true;
    const ok = await sendRequest(order);
    btn.disabled = false;
    if (!ok) return manualSend("Заказ: " + title + "\nИмя: " + name + "\nТелефон: " + phone + "\nАдрес: " + address + (promo ? "\nПромокод: " + promo : ""));
    store("waterosmos_orders", [{ title: title, date: new Date().toLocaleDateString("ru-RU") }].concat(load("waterosmos_orders", [])).slice(0, 10));
    clearCart();
    alert("Заказ отправлен! Менеджер перезвонит, чтобы согласовать время.");
}

/* =====================================================
   QUIZ LOGIC
===================================================== */
var quiz = { floor: "high", people: "3-4", mineral: "yes" };
var quizDone = false;

document.querySelectorAll(".option").forEach(function(btn) {
    btn.addEventListener("click", function() {
        var group = this.dataset.group;
        var value = this.dataset.value;
        quiz[group] = value;
        document.querySelectorAll('.option[data-group="' + group + '"]').forEach(b => b.classList.remove("active"));
        this.classList.add("active");
    });
});

function finishQuiz() {
    var product = quiz.mineral === "no" ? products[0] : (quiz.people === "5+" ? products[2] : products[1]);
    quizDone = true;
    openProduct(product.id);
    var why = quiz.floor === "high" ? "Для высокого этажа: помпа уже в комплекте." : "Помпа в комплекте, мастер проверит напор на месте.";
    if (quiz.mineral === "no" && quiz.people === "5+") why += " Бак 8 л: если семье мало, посмотрите модели с баком 12 л.";
    document.querySelector("#product-detail .detail-desc").insertAdjacentHTML("afterend", '<p class="detail-desc">✓ ' + why + '</p>');
}

/* =====================================================
   FILTERS & NAV INIT
===================================================== */
document.querySelectorAll("#catalog-tabs button").forEach(function(btn) {
    btn.addEventListener("click", function() {
        document.querySelectorAll("#catalog-tabs button").forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        renderCatalog(this.dataset.filter);
    });
});

document.querySelectorAll(".nav-item").forEach(function(btn) {
    btn.addEventListener("click", function() {
        showScreen(this.dataset.screen);
    });
});

["cart-icon", "catalog-cart-icon", "nav-cart-icon"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = CART_ICON;
});

renderPopular();
updateBadge();