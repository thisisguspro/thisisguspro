import {
  checkCsrf,
  jsonResponse,
  normalizeEmail,
  randomToken,
  sendConfirmViaResend,
  sha256Hex,
} from "./_util.js";

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!checkCsrf(request)) {
    return jsonResponse({ ok: false, error: "Invalid request origin." }, 403);
  }
  if (!env.ALERTS_DB) {
    return jsonResponse({ ok: false, error: "Alerts database binding missing." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  // Silent anti-bot honeypot
  if (body && typeof body.website === "string" && body.website.trim().length > 0) {
    return jsonResponse({ ok: true, status: "pending" }, 200);
  }

  const email = normalizeEmail(body?.email);
  const lang = ["en", "pt", "both"].includes(body?.lang) ? body.lang : null;
  const cadence = ["instant", "weekly"].includes(body?.cadence) ? body.cadence : null;
  const consent = body?.consent === true;
  const uiLang = body?.ui_lang === "pt" ? "pt" : "en";

  if (!email) {
    return jsonResponse(
      {
        ok: false,
        error: uiLang === "pt" ? "Informe um endereço de e-mail válido." : "Please enter a valid email address.",
      },
      400
    );
  }
  if (!lang || !cadence) {
    return jsonResponse(
      {
        ok: false,
        error: uiLang === "pt" ? "Escolha o idioma e a frequência dos avisos." : "Please select both language and frequency.",
      },
      400
    );
  }
  if (!consent) {
    return jsonResponse(
      {
        ok: false,
        error:
          uiLang === "pt"
            ? "Confirme que concorda em receber os avisos por e-mail."
            : "Please confirm you agree to receive email notifications.",
      },
      400
    );
  }

  const now = new Date().toISOString();
  const emailHash = await sha256Hex(email);
  const ipRaw = request.headers.get("CF-Connecting-IP") || "";
  const ipHash = ipRaw ? await sha256Hex(ipRaw) : "";
  const confirmToken = randomToken(24);
  const unsubToken = randomToken(24);
  const consentText =
    cadence === "instant"
      ? "Accepted 3+ new-lesson email alerts per week (Mon/Wed/Fri + bonus), double opt-in, 1-click unsubscribe."
      : "Accepted 1 weekly Sunday recap email, double opt-in, 1-click unsubscribe.";

  await env.ALERTS_DB.prepare(
    `INSERT INTO subscribers (
      email, email_hash, lang, cadence, status, confirm_token, unsub_token,
      consent_ip_hash, consent_text, confirm_sent_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, NULL, ?, ?)
    ON CONFLICT(email_hash) DO UPDATE SET
      email = excluded.email,
      lang = excluded.lang,
      cadence = excluded.cadence,
      status = 'pending',
      confirm_token = excluded.confirm_token,
      consent_ip_hash = excluded.consent_ip_hash,
      consent_text = excluded.consent_text,
      confirm_sent_at = NULL,
      unsubscribed_at = NULL,
      updated_at = excluded.updated_at`
  )
    .bind(email, emailHash, lang, cadence, confirmToken, unsubToken, ipHash, consentText, now, now)
    .run();

  // Fetch active unsub_token (preserved on conflict)
  const row = await env.ALERTS_DB.prepare("SELECT id, unsub_token FROM subscribers WHERE email_hash = ?")
    .bind(emailHash)
    .first();

  const origin = new URL(request.url).origin;
  const confirmUrl = `${origin}/api/confirm?token=${encodeURIComponent(confirmToken)}`;
  const unsubUrl = `${origin}/api/unsubscribe?token=${encodeURIComponent(row?.unsub_token || unsubToken)}`;

  const sendRes = await sendConfirmViaResend(env, { email, lang, cadence, confirmUrl, unsubUrl });
  if (sendRes.sent && row?.id) {
    await env.ALERTS_DB.prepare("UPDATE subscribers SET confirm_sent_at = ? WHERE id = ?")
      .bind(now, row.id)
      .run();
  }

  return jsonResponse({
    ok: true,
    status: "pending",
    lang,
    cadence,
    message:
      uiLang === "pt"
        ? "Quase lá! Enviamos um link de confirmação para o seu e-mail. Clique nele para ativar os avisos."
        : "Almost done! Check your inbox for your confirmation link to activate lesson alerts.",
  });
}

export async function onRequest() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}
