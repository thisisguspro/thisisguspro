import { escapeHtml, htmlPage } from "./_util.js";

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const token = (url.searchParams.get("token") || "").trim();

  if (!token || token.length < 20 || !env.ALERTS_DB) {
    return htmlPage(
      "Invalid Link",
      "Invalid or expired confirmation link",
      `<p>This confirmation link is invalid or already used.</p><p><a class="btn" href="/">Back to ThisIsGusPro</a></p>`,
      400
    );
  }

  const row = await env.ALERTS_DB.prepare(
    "SELECT id, lang, cadence, unsub_token FROM subscribers WHERE confirm_token = ?"
  )
    .bind(token)
    .first();

  if (!row) {
    return htmlPage(
      "Link Not Found",
      "Confirmation link not found",
      `<p>Your email may already be confirmed or unsubscribed.</p><p><a class="btn" href="/">Back to ThisIsGusPro</a></p>`,
      404
    );
  }

  const now = new Date().toISOString();
  await env.ALERTS_DB.prepare(
    "UPDATE subscribers SET status = 'confirmed', confirmed_at = ?, updated_at = ? WHERE id = ?"
  )
    .bind(now, now, row.id)
    .run();

  const isPt = row.lang === "pt";
  const langLabel =
    row.lang === "both"
      ? isPt
        ? "Português + Inglês"
        : "English + Portuguese"
      : row.lang === "pt"
      ? "Português (BR)"
      : "English";
  const cadenceLabel =
    row.cadence === "weekly"
      ? isPt
        ? "Resumo semanal (1 e-mail aos domingos)"
        : "Weekly recap (1 email on Sundays)"
      : isPt
      ? "A cada nova aula (3+ e-mails por semana)"
      : "Every new lesson (3+ emails per week)";

  const unsubUrl = `/api/unsubscribe?token=${encodeURIComponent(row.unsub_token)}`;

  if (isPt) {
    return htmlPage(
      "Inscrição Confirmada",
      "Avisos ativados!",
      `<p>Seu e-mail foi confirmado com sucesso.</p>
       <p><strong>Idioma:</strong> ${escapeHtml(langLabel)}<br><strong>Frequência:</strong> ${escapeHtml(cadenceLabel)}</p>
       <p><a class="btn" href="/?lang=pt#videos">Ver Aulas Agora</a> <a class="btn btn-ghost" href="${escapeHtml(unsubUrl)}">Cancelar Avisos</a></p>`
    );
  }

  return htmlPage(
    "Alerts Confirmed",
    "You're confirmed!",
    `<p>Your new-lesson email alerts are now active.</p>
     <p><strong>Language:</strong> ${escapeHtml(langLabel)}<br><strong>Frequency:</strong> ${escapeHtml(cadenceLabel)}</p>
     <p><a class="btn" href="/#videos">Watch Lessons</a> <a class="btn btn-ghost" href="${escapeHtml(unsubUrl)}">Unsubscribe Anytime</a></p>`
  );
}
