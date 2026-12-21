import { escapeHtml, htmlPage, jsonResponse } from "./_util.js";

async function findByToken(env, token) {
  if (!token || token.length < 20 || !env.ALERTS_DB) return false;
  return await env.ALERTS_DB.prepare("SELECT id, lang FROM subscribers WHERE unsub_token = ?")
    .bind(token)
    .first();
}

async function deleteByToken(env, token) {
  const row = await findByToken(env, token);
  if (row === false) return false;
  if (!row) return null;
  // Immediate permanent erasure from D1 upon unsubscribe (zero residual PII under CCPA & LGPD)
  await env.ALERTS_DB.prepare("DELETE FROM subscribers WHERE id = ?").bind(row.id).run();
  return row.lang || "en";
}

// GET renders a 1-click button (prevents email antivirus link-scanners from auto-unsubscribing real subscribers!)
export async function onRequestGet(context) {
  const { request, env } = context;
  const token = (new URL(request.url).searchParams.get("token") || "").trim();
  const row = await findByToken(env, token);
  if (row === false) {
    return htmlPage(
      "Unsubscribe",
      "Invalid unsubscribe link",
      `<p>This unsubscribe link is incomplete.</p><p><a class="btn" href="/">Back to ThisIsGusPro</a></p>`,
      400
    );
  }
  if (!row) {
    return htmlPage(
      "Unsubscribed",
      "Already unsubscribed",
      `<p>This email address is no longer on the ThisIsGusPro alert list.</p><p><a class="btn" href="/">Return to ThisIsGusPro</a></p>`
    );
  }
  const isPt = row.lang === "pt";
  const actionUrl = `/api/unsubscribe?token=${encodeURIComponent(token)}&ui=1`;
  return htmlPage(
    isPt ? "Cancelar Avisos" : "Unsubscribe",
    isPt ? "Confirmar cancelamento" : "Confirm unsubscribe",
    isPt
      ? `<p>Clique abaixo para remover seu e-mail permanentemente dos avisos de novas aulas do ThisIsGusPro.</p>
         <form method="POST" action="${escapeHtml(actionUrl)}"><button type="submit" class="btn" style="border:0;cursor:pointer;">Cancelar Inscrição Agora</button></form>`
      : `<p>Click below to permanently delete your email from ThisIsGusPro new-lesson alerts.</p>
         <form method="POST" action="${escapeHtml(actionUrl)}"><button type="submit" class="btn" style="border:0;cursor:pointer;">Unsubscribe Now</button></form>`
  );
}

// RFC 8058 One-Click List-Unsubscribe-Post + HTML Form POST (immediate permanent deletion)
export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const token = (url.searchParams.get("token") || "").trim();
  const isUi = url.searchParams.get("ui") === "1";
  const res = await deleteByToken(env, token);
  if (res === false) {
    return isUi
      ? htmlPage("Unsubscribe", "Invalid unsubscribe link", `<p>This link is invalid.</p>`, 400)
      : jsonResponse({ ok: false, error: "Invalid token" }, 400);
  }
  if (isUi) {
    const isPt = res === "pt";
    return htmlPage(
      isPt ? "Inscrição Cancelada" : "Unsubscribed",
      isPt ? "Você saiu da lista" : "You have been unsubscribed",
      isPt
        ? `<p>Seu e-mail foi removido permanentemente dos avisos do ThisIsGusPro. Você não receberá novas mensagens.</p><p><a class="btn" href="/?lang=pt">Voltar para ThisIsGusPro</a></p>`
        : `<p>Your email has been permanently deleted from ThisIsGusPro lesson alerts. You will not receive further emails.</p><p><a class="btn" href="/">Return to ThisIsGusPro</a></p>`
    );
  }
  return jsonResponse({ ok: true, deleted: true }, 200);
}
