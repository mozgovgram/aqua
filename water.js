/* Анимация очистки: вода проходит все ступени по очереди */
window.waterFilm = function (box, count) {
    const STEP = 5200;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // грязь: цвет, размер, на какой ступени застревает
    const DIRT = {
        sand:  { n: "песок",      c: "#d9a866", r: 6,   at: 0, q: 6 },
        rust:  { n: "ржавчина",   c: "#e2672f", r: 5,   at: 0, q: 6 },
        chlor: { n: "хлор",       c: "#d8f25a", r: 4,   at: 1, q: 7 },
        org:   { n: "органика",   c: "#9aa84f", r: 4.5, at: 1, q: 4 },
        fine:  { n: "мелкая взвесь", c: "#b9a58c", r: 2.5, at: 2, q: 8 },
        salt:  { n: "соли жёсткости", c: "#ffffff", r: 3.5, at: 3, q: 9 },
        metal: { n: "тяжёлые металлы", c: "#9aa3b5", r: 4, at: 3, q: 4 },
        germ:  { n: "бактерии",   c: "#ff5fc8", r: 4.5, at: 3, q: 4 },
        smell: { n: "привкус и запах", c: "#b48cff", r: 3, at: 4, q: 6 }
    };
    const STAGES = [
        ["Механический фильтр", "Пористый полипропилен, как плотная губка. Крупная грязь из труб застревает снаружи."],
        ["Гранулированный уголь", "Вода просачивается между гранулами, а уголь впитывает хлор и органику."],
        ["Прессованный углеблок", "Плотный уголь ловит мелкую взвесь и бережёт мембрану."],
        ["Мембрана обратного осмоса", "Помпа продавливает воду сквозь тончайшие поры. Соли, металлы и бактерии уходят в дренаж."],
        ["Постфильтр", "После бака уголь убирает остаточный привкус и запах."],
        ["Минерализатор", "Чистой воде возвращают немного кальция и магния."],
        ["Биокерамика", "Керамические шарики на выходе. Влияют в основном на вкус."]
    ].slice(0, count);

    box.innerHTML = '<div class="wf-dots">' + STAGES.map((s, i) => '<button type="button" aria-label="Ступень ' + (i + 1) + ": " + s[0] + '"><span>' + (i + 1) + "</span><i></i></button>").join("") +
        '<button type="button" aria-label="Итог"><span>✓</span><i></i></button></div>' +
        '<canvas class="wf-canvas" role="img" aria-label="Вода проходит через фильтр"></canvas>' +
        '<div class="wf-text"></div>' +
        '<div class="wf-ctrl"><button type="button" data-a="prev">‹ Назад</button><button type="button" data-a="play"></button><button type="button" data-a="next">Дальше ›</button></div>';
    const cv = box.querySelector("canvas"), x = cv.getContext("2d"), dots = [...box.querySelectorAll(".wf-dots button")];
    const playBtn = box.querySelector("[data-a=play]");
    let W = 0, H = 0, step = 0, t = 0, last = 0, playing = !still, visible = false, parts = [];

    function resize() {
        const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
        if (!w) return;
        if (w !== W || h !== H) { W = w; H = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    function make() {
        parts = [];
        for (const k in DIRT) {
            const d = DIRT[k];
            if (d.at < step) continue;                 // уже отфильтровано раньше
            for (let i = 0; i < d.q; i++) parts.push({ k, x: rnd(-.55, .42), y: rnd(.2, .8), v: rnd(.14, .22), p: rnd(0, 7), hit: false });
        }
        if (step === 5) for (let i = 0; i < 16; i++) parts.push({ k: i % 2 ? "Ca" : "Mg", x: rnd(.5, 1.3), y: rnd(.2, .8), v: rnd(.14, .2), p: rnd(0, 7), add: true });
    }
    function go(i) {
        step = (i + STAGES.length + 1) % (STAGES.length + 1); t = 0; make();
        dots.forEach((d, n) => { d.classList.toggle("on", n === step); d.classList.toggle("done", n < step); d.querySelector("i").style.width = n < step ? "100%" : "0"; });
        const txt = box.querySelector(".wf-text");
        if (step === STAGES.length) {
            txt.innerHTML = "<b>Готово: вода в вашем стакане</b><p>Что осталось по дороге:</p><ul>" + Object.values(DIRT).map(d => '<li class="out">' + d.n + "</li>").join("") + "</ul>";
        } else {
            const here = Object.values(DIRT).filter(d => d.at === step), left = Object.values(DIRT).filter(d => d.at > step);
            const add = step === 5 ? '<li class="add">+ кальций</li><li class="add">+ магний</li>' : "";
            txt.innerHTML = "<b>Ступень " + (step + 1) + " из " + STAGES.length + ". " + STAGES[step][0] + "</b><p>" + STAGES[step][1] + "</p><ul>" +
                here.map(d => '<li class="out">✕ ' + d.n + "</li>").join("") + add + "</ul>" +
                "<small>" + (left.length ? "Дальше ещё: " + left.map(d => d.n).join(", ") : "Основная очистка уже пройдена") + "</small>";
        }
    }
    function water(x0, x1, color) { x.fillStyle = color; x.fillRect(x0, H * .14, x1 - x0, H * .72); }
    const tint = s => ["rgba(150,100,55,.55)", "rgba(120,125,80,.45)", "rgba(70,125,135,.4)", "rgba(35,140,180,.35)", "rgba(40,170,220,.28)", "rgba(70,200,240,.25)", "rgba(100,215,255,.25)", "rgba(120,225,255,.25)"][s];
    function label(text, px, py, align) { x.font = "600 12px Onest, sans-serif"; x.textAlign = align; x.fillStyle = "#fff"; x.fillText(text, px, py); }
    function dot(p, px, py) {
        if (p.add) { x.fillStyle = "#4dffb0"; x.font = "800 11px Onest, sans-serif"; x.textAlign = "center"; x.fillText(p.k, px, py); return; }
        const d = DIRT[p.k]; x.fillStyle = d.c; x.beginPath();
        if (p.k === "germ") x.ellipse(px, py, d.r * 1.6, d.r * .8, p.p, 0, 7);
        else if (p.k === "salt") x.rect(px - d.r, py - d.r, d.r * 2, d.r * 2);
        else x.arc(px, py, d.r, 0, 7);
        x.fill();
    }
    function media(cx, w) {
        const top = H * .14, h = H * .72;
        x.save(); x.beginPath(); x.roundRect(cx - w / 2, top - 6, w, h + 12, 14); x.clip();
        x.fillStyle = ["#e9eef2", "#1d2024", "#101317", "#173a63", "#22262c", "#1d5a52", "#cdb9a0"][step]; x.fillRect(cx - w / 2, top - 6, w, h + 12);
        for (let i = 0; i < 70; i++) {
            const px = cx - w / 2 + (i * 37 % 97) / 97 * w, py = top + (i * 53 % 89) / 89 * h;
            x.beginPath();
            if (step === 0) { x.strokeStyle = "#aab8c4"; x.moveTo(px - 7, py); x.lineTo(px + 7, py + (i % 2 ? 5 : -5)); x.stroke(); }
            else if (step === 3) { if (i < 6) { x.strokeStyle = "#72c8ff"; x.lineWidth = 2; const lx = cx - w / 2 + 6 + i * (w - 12) / 5; x.moveTo(lx, top - 6); x.lineTo(lx, top + h + 6); x.stroke(); x.lineWidth = 1; } }
            else { x.fillStyle = step === 6 ? "#f4e6d2" : step === 5 ? "#8fe0c8" : "#4a5059"; x.arc(px, py, step === 2 ? 3 : step === 6 ? 8 : 6, 0, 7); x.fill(); }
        }
        x.restore();
        x.strokeStyle = "#48d8ff"; x.lineWidth = 2; x.shadowColor = "#00d9ff"; x.shadowBlur = 16;
        x.beginPath(); x.roundRect(cx - w / 2, top - 6, w, h + 12, 14); x.stroke(); x.shadowBlur = 0; x.lineWidth = 1;
    }
    function glass() {
        const k = Math.min(1, t / 2600), gw = 120, gx = W / 2 - gw / 2, gy = H * .1, gh = H * .8, lvl = gy + gh - gh * .82 * k;
        x.fillStyle = "rgba(110,220,255,.55)";
        x.beginPath(); x.moveTo(gx + 8, gy + gh); x.lineTo(gx + 2, lvl);
        for (let i = 0; i <= gw - 4; i += 8) x.lineTo(gx + 2 + i, lvl + Math.sin(i / 14 + t / 220) * 3);
        x.lineTo(gx + gw - 8, gy + gh); x.fill();
        if (k < 1) { x.fillStyle = "#8fe6ff"; x.fillRect(W / 2 - 3, 0, 6, lvl); }
        x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(gx - 3, gy); x.lineTo(gx + 8, gy + gh); x.lineTo(gx + gw - 8, gy + gh); x.lineTo(gx + gw + 3, gy); x.stroke(); x.lineWidth = 1;
    }
    function draw(dt) {
        resize(); if (!W) return;
        x.clearRect(0, 0, W, H);
        if (step === STAGES.length) return glass();
        const cx = W / 2, mw = Math.min(84, W * .25), left = cx - mw / 2, right = cx + mw / 2;
        water(0, left, tint(step)); water(right, W, tint(step + 1));
        media(cx, mw);
        // струи воды
        x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 2;
        for (let i = 0; i < 7; i++) {
            const py = H * (.2 + i * .1), off = (t / 9 + i * 47) % (W + 60) - 30;
            x.beginPath(); x.moveTo(off, py); x.lineTo(off + 22, py); x.stroke();
        }
        x.lineWidth = 1;
        parts.forEach(p => {
            const d = DIRT[p.k], caught = d && d.at === step;
            if (!p.hit) p.x += p.v * dt / 1000;
            let px = p.x * W, py = p.y * H + Math.sin(t / 300 + p.p) * 3;
            if (caught && px >= left - d.r) {
                p.hit = true; p.x = (left - d.r - (p.p % 3) * 3) / W;
                if (step === 3) p.y += .22 * dt / 1000;                    // мембрана: смывается в дренаж
                px = p.x * W; py = p.y * H;
                if (p.y > 1) { p.y = rnd(.2, .5); p.x = rnd(-.4, -.05); p.hit = false; }
            }
            if (p.add && p.x < right / W) return;
            if (!p.add && p.x > 1.05) p.x = rnd(-.3, -.02);
            if (p.add && p.x > 1.05) p.x = right / W;
            dot(p, px, py);
        });
        if (step === 3) { x.fillStyle = "rgba(255,95,200,.25)"; x.fillRect(0, H * .9, left, H * .1); label("↓ в дренаж", 8, H - 6, "left"); }
        label("на входе", 8, H * .09, "left"); label("на выходе", W - 8, H * .09, "right");
    }
    dots.forEach((d, i) => d.onclick = () => { go(i); draw(0); });
    box.querySelector("[data-a=prev]").onclick = () => { go(step - 1); draw(0); };
    box.querySelector("[data-a=next]").onclick = () => { go(step + 1); draw(0); };
    const paint = () => playBtn.textContent = playing ? "❚❚ Пауза" : "▶ Смотреть";
    playBtn.onclick = () => { playing = !playing; paint(); };
    new IntersectionObserver(e => visible = e[0].isIntersecting, { threshold: .35 }).observe(cv);

    function frame(now) {
        if (!box.isConnected) return;                  // блок удалён — останавливаемся
        const dt = Math.min(50, now - (last || now)); last = now;
        if (visible && playing) {
            t += dt;
            dots[step].querySelector("i").style.width = Math.min(100, t / STEP * 100) + "%";
            if (t > (step === STAGES.length ? STEP * 1.3 : STEP)) go(step + 1);
            draw(dt);
        } else if (visible) draw(0);
        requestAnimationFrame(frame);
    }
    paint(); go(0); requestAnimationFrame(frame);
};
