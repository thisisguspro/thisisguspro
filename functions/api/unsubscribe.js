import { htmlPage, jsonResponse } from "./_util.js";

async function deleteByToken(env, token) {
  if (!token || token.length < 20 || !env.ALERTS_DB) return false;
  const row = await env.ALERTS_DB.prepare("SELECT id, lang FROM subscribers WHERE unsub_token = ?")
    .bind(token)
    .first();
  if (!row) return null;
  // Immediate permanent erasure from D1 upon unsubscribe (zero residual PII under CCPA & LGPD)
  await env.ALERTS_DB.prepare("DELETE FROM subscribers WHERE id = ?").bind(row.id).run();
  return row.lang || "en";
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const token = (new URL(request.url).searchParams.get("token") || "").trim();
  const res = await deleteByToken(env, token);
  if (res === false) {
    return htmlPage(
      "Unsubscribe",
      "Invalid unsubscribe link",
      `<p>This unsubscribe link is incomplete.</p><p><a class="btn" href="/">Back to ThisIsGusPro</a></p>`,
      400
    );
  }
  const isPt = res === "pt";
  return htmlPage(
    isPt ? "Inscrição Cancelada" : "Unsubscribed",
    isPt ? "Você saiu da lista" : "You have been unsubscribed",
    isPt
      ? `<p>Seu e-mail foi removido permanentemente dos avisos do ThisIsGusPro. Você não receberá novas mensagens.</p><p><a class="btn" href="/?lang=pt">Voltar para ThisIsGusPro</a></p>`
      : `<p>Your email has been permanently deleted from ThisIsGusPro lesson alerts. You will not receive further emails.</p><p><a class="btn" href="/">Return to ThisIsGusPro</a></p>`
  );
}

// RFC 8058 One-Click List-Unsubscribe-Post support (Gmail / Apple Mail / Yahoo 2026 requirement!)
export async function onRequestPost(context) {
  const { request, env } = context;
  const token = (new URL(request.url).searchParams.get("token") || "").trim();
  const res = await deleteByToken(env, token);
  if (res === false) return jsonResponse({ ok: false, error: "Invalid token" }, 400);
  return jsonResponse({ ok: true, deleted: true }, 200);
}
