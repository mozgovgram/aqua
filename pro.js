/* Эффекты и новые блоки поверх вашей логики из script.js */
(function () {
    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) $$("video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); });

    /* пузырьки на фоне */
    const weak = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
    if (!still && !weak) {
        const cv = document.createElement("canvas"); cv.id = "fx"; document.body.appendChild(cv);
        const x = cv.getContext("2d");
        const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
        size(); addEventListener("resize", size);
        const dots = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 4, v: .0004 + Math.random() * .001 }));
        (function draw() {
            x.clearRect(0, 0, cv.width, cv.height);
            x.strokeStyle = "rgba(120,200,255,.55)";
            dots.forEach(d => {
                d.y -= d.v; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); }
                x.beginPath(); x.arc(d.x * cv.width + Math.sin(d.y * 20) * 8, d.y * cv.height, d.r, 0, 7); x.stroke();
            });
            requestAnimationFrame(draw);
        })();
    }

    /* значки преимуществ */
    const paths = ["M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6", "M13 2L4 14h7l-1 8 9-12h-7z", "M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12zM9 15l2 2 4-4", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.5 2.5 4.5-4.5"];
    $$(".benefit-icon").forEach((el, i) => { el.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + paths[i] + '"/></svg>'; });

    /* тексты четырёх карточек */
    (window.BENEFITS || []).forEach((b, i) => {
        const el = $$(".benefit")[i];
        if (el) { $("strong", el).textContent = b.title; $("small", el).textContent = b.text; }
    });

    /* путь воды */
    waterFilm($("#water-path"), 7);

    /* калькуляторы */
    function calc() {
        const n = +$("#calc-n").value, p = +$("#calc-p").value;
        $("#calc-nv").textContent = n; $("#calc-pv").textContent = money(p);
        $("#calc-year").textContent = money(n * p * 12);
        $("#calc-back").textContent = "Mineral окупается примерно за " + Math.ceil(products[1].price / (n * p)) + " мес. (без учёта картриджей)";
    }
    function earn() {
        const n = +$("#earn-n").value, rate = n >= 11 && agentData.status === "leader" ? 15 : agentData.percentRate;
        $("#earn-nv").textContent = n;
        $("#earn-sum").textContent = money(Math.round(n * products[1].price * rate / 100));
    }
    ["#calc-n", "#calc-p"].forEach(s => $(s).addEventListener("input", calc));
    $("#earn-n").addEventListener("input", earn);
    calc(); earn();

    /* пошаговый квиз */
    const card = $(".quiz-card"), steps = $$(".quiz-step", card), bars = $$(".quiz-progress i"), back = $("#quiz-back");
    let step = 0, timer;
    function show(i) {
        step = i;
        steps.forEach((s, n) => s.classList.toggle("on", n === i));
        bars.forEach((b, n) => b.classList.toggle("on", n <= i));
        card.classList.toggle("last", i === steps.length - 1);
        back.style.visibility = i ? "visible" : "hidden";
    }
    const icons = { floor: { high: "🏢", low: "🏡" }, people: { "1-2": "👫", "3-4": "👨‍👩‍👧", "5+": "👨‍👩‍👧‍👦" }, mineral: { yes: "💎", no: "💧" } };
    $$(".option", card).forEach(o => {
        const html = o.innerHTML.trim(), g = o.dataset.group, v = o.dataset.value;
        o.innerHTML = '<span class="oi" aria-hidden="true">' + icons[g][v] + "</span><span>" + (g === "people" ? "<b>" + html + " человека</b>".replace("человека", v === "5+" ? "человек" : "человека") : html) + "</span>";
        o.addEventListener("click", () => {
            clearTimeout(timer);
            const i = steps.indexOf(o.closest(".quiz-step"));
            if (i < steps.length - 1) timer = setTimeout(() => show(i + 1), 260);
        });
    });
    back.onclick = () => { clearTimeout(timer); show(step - 1); };
    const finish = window.finishQuiz;
    window.finishQuiz = function () {
        if (still) return finish();
        const o = document.createElement("div"); o.className = "scan"; o.innerHTML = "<i></i><b>Подбираем вашу систему…</b>";
        document.body.appendChild(o);
        setTimeout(() => { o.remove(); finish(); }, 1100);
    };

    /* экран товара: путь воды этой модели */
    const open = window.openProduct;
    window.openProduct = function (id) {
        open(id);
        const box = document.createElement("div"); box.className = "glass"; box.style.marginTop = "18px";
        $("#product-detail").appendChild(box);
        waterFilm(box, productById(id).stages);
    };

    /* товар «летит» в корзину */
    let from = null;
    document.addEventListener("click", e => { from = e.target.closest(".product-card, .detail-card"); }, true);
    const add = window.addToCart;
    window.addToCart = function (id) {
        add(id);
        const img = from && $("img", from), to = $(".cart-trigger");
        if (!img || still) return;
        const a = img.getBoundingClientRect(), b = to.getBoundingClientRect(), f = img.cloneNode();
        f.className = "fly"; f.style.left = a.left + a.width / 2 - 37 + "px"; f.style.top = a.top + a.height / 2 - 37 + "px";
        document.body.appendChild(f);
        f.getBoundingClientRect();
        f.style.transform = "translate(" + (b.left - a.left - a.width / 2 + 16) + "px," + (b.top - a.top - a.height / 2 + 16) + "px) scale(.2)";
        f.style.opacity = ".3";
        setTimeout(() => f.remove(), 750);
    };

    const screen = window.showScreen;
    window.showScreen = function (name) {
        screen(name);
        if (name === "quiz") { clearTimeout(timer); show(0); }
        if (name === "cabinet") earn();
    };
    show(0);

    /* скрытая кнопка админки: 5 нажатий на аватар в кабинете. Защита от чужих — ключ GitHub внутри админки */
    function adminButton() {
        if ($("#admin-btn")) return;
        const b = document.createElement("button");
        b.id = "admin-btn"; b.type = "button"; b.className = "primary-btn wide"; b.textContent = "⚙️ Админка: товары и цены";
        b.style.margin = "0 0 16px";
        b.onclick = () => { location.href = "admin.html"; };
        $("#screen-cabinet .profile-avatar").parentElement.after(b);
    }
    let taps = 0, tapTimer;
    $("#screen-cabinet .profile-avatar").addEventListener("click", () => {
        clearTimeout(tapTimer); tapTimer = setTimeout(() => taps = 0, 1500);
        if (++taps >= 5) { store("wo_admin_button", true); adminButton(); }
    });
    if (load("wo_admin_button", false)) adminButton();
})();

/* ставим на паузу вращение рамок, которых сейчас не видно */
(function () {
    if (!window.IntersectionObserver) return;
    const io = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle("offscreen", !e.isIntersecting)));
    const watch = () => document.querySelectorAll(".cyber").forEach(el => io.observe(el));
    watch();
    new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
})();
