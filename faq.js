/* Помощник с готовыми ответами. Вопросы и ответы можно менять ниже. */
(function () {
    const money = n => Number(n).toLocaleString("ru-RU") + " грн";
    const items = window.PRODUCTS || [];
    const manager = ((window.SHOP || {}).managerTelegram || "").replace("@", "");

    const FAQ = [
        ["Какую систему выбрать?", "Ответьте на 3 вопроса в подборе, и приложение предложит модель под вашу квартиру.", "quiz"],
        ["Сколько стоят системы?", items.map(p => p.name + ": " + money(p.price)).join("\n"), "catalog"],
        ["Чем отличаются модели?", items.map(p => p.name + " (ступеней: " + p.stages + ", бак " + p.tank + " л)").join("\n"), "catalog"],
        ["У меня слабый напор", "Помпа идёт в комплекте. Она помогает, когда напор слабый, в том числе на верхних этажах."],
        ["Сколько стоит монтаж?", "Монтаж в Днепре бесплатный, занимает около 1,5 часа. Доставку согласуем на удобное время."],
        ["Нужна ли предоплата?", "Нет. Вы платите после установки и проверки воды, наличными или на карту."],
        ["Какая гарантия?", "2 года на весь комплект и помпу."]
    ];

    const make = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text) el.textContent = text;
        return el;
    };

    const style = make("style", "", `
.faq-fab{position:fixed;z-index:60;right:max(14px,calc(50% - 221px));bottom:calc(88px + env(safe-area-inset-bottom));display:none;width:54px;height:54px;padding:0;border:0;border-top:1px solid rgba(255,255,255,.6);border-radius:50%;background:linear-gradient(135deg,#1d5fb8,#5539b8);color:#fff;font-size:24px;box-shadow:0 8px 18px -6px rgba(70,110,255,.8),inset 0 1px 0 rgba(255,255,255,.25)}
.faq-fab.show{display:block}
.faq-back{position:fixed;inset:0;z-index:70;display:none;background:rgba(2,8,18,.75);align-items:flex-end;justify-content:center}
.faq-back.open{display:flex}
.faq-box{width:100%;max-width:470px;height:78vh;display:flex;flex-direction:column;background:#0a1526;color:#eaf4ff;border-radius:22px 22px 0 0;border-top:1px solid #48d8ff}
.faq-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;font-weight:700}
.faq-head button{border:0;background:#16263f;color:#fff;border-radius:10px;width:34px;height:34px;font-size:18px}
.faq-log{flex:1;overflow-y:auto;padding:4px 14px;display:flex;flex-direction:column;gap:8px}
.faq-msg{max-width:86%;padding:10px 13px;border-radius:14px;background:#14233b;font-size:14px;line-height:1.45;white-space:pre-line;flex-shrink:0}
.faq-msg.me{align-self:flex-end;background:#1670cc}
.faq-go{align-self:flex-start;flex-shrink:0;border:1px solid #48d8ff;background:none;color:#7ae6ff;border-radius:20px;padding:8px 14px;font-size:13px}
.faq-qs{display:flex;flex-wrap:wrap;gap:8px;max-height:40%;overflow-y:auto;padding:12px 14px calc(16px + env(safe-area-inset-bottom));border-top:1px solid #1d3252}
.faq-qs button{border:0;border-radius:18px;background:#1b2d4b;color:#eaf4ff;padding:9px 13px;font-size:13px;box-shadow:0 3px 0 #050b17}`);
    document.head.appendChild(style);

    const fab = make("button", "faq-fab", "💬");
    const back = make("div", "faq-back");
    const box = make("div", "faq-box");
    const head = make("div", "faq-head", "Помощник WaterOSMOS");
    const close = make("button", "", "×");
    const log = make("div", "faq-log");
    const qs = make("div", "faq-qs");
    head.appendChild(close);
    box.append(head, log, qs);
    back.appendChild(box);
    fab.setAttribute("aria-label", "Помощник");
    document.body.append(fab, back);

    const add = el => { log.appendChild(el); log.scrollTop = log.scrollHeight; };
    add(make("div", "faq-msg", "Здравствуйте! Выберите вопрос ниже."));

    FAQ.forEach(([question, answer, screen]) => {
        const b = make("button", "", question);
        b.onclick = () => {
            add(make("div", "faq-msg me", question));
            add(make("div", "faq-msg", answer));
            if (screen) {
                const go = make("button", "faq-go", screen === "quiz" ? "Пройти подбор →" : "Открыть каталог →");
                go.onclick = () => { back.classList.remove("open"); showScreen(screen); };
                add(go);
            }
        };
        qs.appendChild(b);
    });

    if (manager) {
        const b = make("button", "", "✍️ Написать менеджеру");
        b.onclick = () => {
            const url = "https://t.me/" + manager;
            const tg = window.Telegram && window.Telegram.WebApp;
            if (tg && tg.openTelegramLink && tg.platform !== "unknown") tg.openTelegramLink(url);
            else window.open(url, "_blank");
        };
        qs.appendChild(b);
    }

    fab.onclick = () => back.classList.add("open");
    close.onclick = () => back.classList.remove("open");
    back.onclick = e => { if (e.target === back) back.classList.remove("open"); };

    /* кнопка видна только на главной, в каталоге и кабинете */
    const on = id => document.getElementById("screen-" + id).classList.contains("active");
    const update = () => fab.classList.toggle("show", !on("promo") && (on("home") || on("catalog") || on("cabinet")));
    const watch = new MutationObserver(update);
    document.querySelectorAll(".screen").forEach(s => watch.observe(s, { attributes: true, attributeFilter: ["class"] }));
    update();
})();
