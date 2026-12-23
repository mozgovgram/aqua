/*
 Приймач замовлень для Cloudflare Workers (є безкоштовний тариф).
 1. Створіть бота в @BotFather, напишіть йому будь-що, дізнайтеся свій chat_id.
 2. Створіть Worker, вставте цей файл.
 3. Settings → Variables: BOT_TOKEN (Secret), CHAT_ID, ALLOWED_ORIGIN (https://ваш-сайт, без / у кінці).
 4. Адресу воркера впишіть у config.js → orderEndpoint.
 Токен бота НІКОЛИ не кладіть у файли сайту.
 Від спаму варто додати Rate limiting rule у панелі Cloudflare.
*/
const PRICES = { smart: ["Smart", 11990], mineral: ["Mineral", 13990], lux: ["Lux", 15990] }; // тримайте в парі з config.js
const enc = new TextEncoder();

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}

// Перевірка, що дані справді прийшли з Telegram
export async function telegramUser(initData, token) {
  const q = new URLSearchParams(initData);
  const hash = q.get("hash");
  q.delete("hash");
  const check = [...q].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = await hmac(enc.encode("WebAppData"), token);
  const hex = [...(await hmac(secret, check))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const age = Date.now() / 1000 - Number(q.get("auth_date"));
  if (hex !== hash || !(age < 86400)) return null;
  try { return JSON.parse(q.get("user")); } catch { return null; }
}

const clip = (s, n) => String(s ?? "").replace(/[\r\n]+/g, " ").slice(0, n);

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const reply = (status) => new Response(null, { status, headers: cors });
    if (req.method === "OPTIONS") return reply(204);
    if (req.method !== "POST" || req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return reply(403);

    let body;
    try {
      const raw = await req.text();
      if (raw.length > 8000) return reply(413);
      body = JSON.parse(raw);
    } catch { return reply(400); }

    const o = body?.order;

    // рекомендация соседа и запрос выплаты из кабинета
    if (o?.type === "lead" || o?.type === "payout") {
      if (o.type === "lead" && !(o.name && /^\+380\d{9}$/.test(o.phone))) return reply(400);
      const msg = o.type === "lead"
        ? `Рекомендация от ${clip(o.promo, 30)}\nИмя: ${clip(o.name, 60)}\nТелефон: ${o.phone}\nАдрес: ${clip(o.address, 150)}`
        : `Запрос выплаты (проверьте по своему учёту!)\nПромокод: ${clip(o.promo, 30)}`;
      const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.CHAT_ID, text: msg }),
      });
      return reply(res.ok ? 200 : 502);
    }
    if (!o || !Array.isArray(o.items) || !/^\+380\d{9}$/.test(o.phone) || !o.name || !o.address) return reply(400);

    // Ціни рахує сервер: клієнту не довіряємо
    let total = 0;
    const lines = [];
    for (const i of o.items.slice(0, 10)) {
      const p = Object.hasOwn(PRICES, i?.id) ? PRICES[i.id] : null;
      const qty = Number(i?.qty);
      if (!p || !Number.isInteger(qty) || qty < 1 || qty > 20) return reply(400);
      total += p[1] * qty;
      lines.push(`• ${p[0]} × ${qty}`);
    }
    if (!lines.length) return reply(400);

    const user = body.initData ? await telegramUser(body.initData, env.BOT_TOKEN) : null;
    const text = [
      "Нове замовлення", ...lines, `Разом: ${total} грн`,
      `Ім’я: ${clip(o.name, 60)}`, `Телефон: ${o.phone}`, `Адреса: ${clip(o.address, 150)}`,
      `Поверх: ${clip(o.floor, 3)}`, `Час: ${clip(o.when, 10)}`, `Промокод: ${clip(o.promo, 30)}`,
      `Коментар: ${clip(o.comment, 300)}`,
      user ? `Telegram: ${user.username ? "@" + user.username : "id " + user.id}` : "Джерело: сайт (Telegram не підтверджено)",
    ].join("\n");

    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text }),
    });
    return reply(r.ok ? 200 : 502);
  },
};
