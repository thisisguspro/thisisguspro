import { checkCsrf, jsonResponse, sha256Hex } from "./_util.js";

function isValidPushEndpoint(raw) {
  if (typeof raw !== "string") return false;
  const s = raw.trim();
  if (!s || s.length > 1024) return false;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:") return false;
    // Allow standard browser push endpoints (FCM, Apple Web Push, Mozilla Autopush, Windows WNS, Edge)
    const h = u.hostname.toLowerCase();
    return (
      h.endsWith(".googleapis.com") ||
      h.endsWith(".push.apple.com") ||
      h.endsWith(".push.services.mozilla.com") ||
      h.endsWith(".notify.windows.com") ||
      h.endsWith(".push.samsungosp.com") ||
      h.endsWith(".push.opera.com")
    );
  } catch {
    return false;
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!checkCsrf(request)) {
    return jsonResponse({ ok: false, error: "Invalid request origin." }, 403);
  }
  if (!env.ALERTS_DB) {
    return jsonResponse({ ok: false, error: "Database binding missing." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : "";
  const p256dh = typeof body?.keys?.p256dh === "string" ? body.keys.p256dh.trim() : "";
  const auth = typeof body?.keys?.auth === "string" ? body.keys.auth.trim() : "";
  const lang = ["en", "pt", "both"].includes(body?.lang) ? body.lang : null;
  const uiLang = body?.ui_lang === "pt" ? "pt" : "en";

  if (!isValidPushEndpoint(endpoint) || p256dh.length < 32 || p256dh.length > 256 || auth.length < 12 || auth.length > 128) {
    return jsonResponse(
      {
        ok: false,
        error: uiLang === "pt" ? "Token de notificação inválido." : "Invalid browser push subscription.",
      },
      400
    );
  }
  if (!lang) {
    return jsonResponse(
      {
        ok: false,
        error: uiLang === "pt" ? "Escolha o idioma dos avisos." : "Please choose your language.",
      },
      400
    );
  }

  const now = new Date().toISOString();
  const endpointHash = await sha256Hex(endpoint);
  const ua = (request.headers.get("User-Agent") || "").slice(0, 180);

  await env.ALERTS_DB.prepare(
    `INSERT INTO push_subscribers (endpoint, endpoint_hash, p256dh, auth, lang, user_agent, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(endpoint_hash) DO UPDATE SET
       endpoint = excluded.endpoint,
       p256dh = excluded.p256dh,
       auth = excluded.auth,
       lang = excluded.lang,
       user_agent = excluded.user_agent,
       updated_at = excluded.updated_at`
  )
    .bind(endpoint, endpointHash, p256dh, auth, lang, ua, now, now)
    .run();

  return jsonResponse({
    ok: true,
    lang,
    message:
      uiLang === "pt"
        ? "Pronto! Este aparelho vai receber um aviso automático a cada nova aula."
        : "All set! This device will automatically get notified when each new lesson drops.",
  });
}

export async function onRequest() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}
