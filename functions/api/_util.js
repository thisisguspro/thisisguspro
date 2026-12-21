export const ALLOWED_ORIGINS = new Set([
  "https://thisisguspro.com",
  "https://www.thisisguspro.com",
  "https://thisisguspro.pages.dev",
]);

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function htmlPage(title, heading, bodyHtml, status = 200) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} | ThisIsGusPro</title>
<style>
  body { margin:0; font-family:Inter,Segoe UI,system-ui,sans-serif; background:#040812; color:#eef7f9; min-height:100vh; display:grid; place-items:center; padding:24px; }
  .card { max-width:560px; width:100%; background:#0b1324; border:1px solid rgba(0,240,212,.35); border-radius:20px; padding:32px; box-shadow:0 24px 64px rgba(0,0,0,.55); }
  h1 { margin:0 0 12px; font-size:24px; color:#00f0d4; }
  p { margin:0 0 16px; line-height:1.6; color:#cbd5e1; }
  .pill { display:inline-block; padding:4px 12px; border-radius:999px; background:rgba(0,240,212,.14); color:#00f0d4; font-weight:700; font-size:12px; margin-bottom:14px; }
  .btn { display:inline-block; margin-top:6px; margin-right:10px; padding:12px 20px; border-radius:12px; background:#00f0d4; color:#041118; font-weight:800; text-decoration:none; }
  .btn-ghost { background:transparent; color:#94a3b8; border:1px solid rgba(148,163,184,.35); }
</style>
</head>
<body>
  <main class="card">
    <div class="pill">ThisIsGusPro</div>
    <h1>${escapeHtml(heading)}</h1>
    ${bodyHtml}
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
  });
}

export function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normalizeEmail(raw) {
  const s = String(raw || "")
    .normalize("NFKC")
    .replace(/[\s\u00A0\u200B-\u200F\u202A-\u202E\u2060\uFEFF]+/g, "")
    .toLowerCase();
  if (!s || s.length > 128) return null;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(s)) return null;
  return s;
}

export function checkCsrf(request) {
  const sfs = (request.headers.get("Sec-Fetch-Site") || "").toLowerCase();
  if (sfs && sfs !== "same-origin" && sfs !== "same-site" && sfs !== "none") {
    return false;
  }
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      const u = new URL(origin);
      const reqHost = new URL(request.url).origin;
      if (origin !== reqHost && !ALLOWED_ORIGINS.has(origin) && !u.hostname.endsWith(".thisisguspro.pages.dev")) {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function randomToken(bytes = 24) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function timingSafeEqualStr(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

export async function sendConfirmViaResend(env, { email, lang, confirmUrl, unsubUrl }) {
  const apiKey = (env.RESEND_API_KEY || "").trim();
  if (!apiKey) return { sent: false, provider: "queued_local_smtp" };

  const isPt = lang === "pt";
  const isBoth = lang === "both";
  const subject = isBoth
    ? "Confirm your ThisIsGusPro alerts / Confirme seus avisos"
    : isPt
    ? "Confirme seus avisos de novas aulas — ThisIsGusPro"
    : "Confirm your new-lesson alerts — ThisIsGusPro";

  const html = isBoth
    ? `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;background:#081020;color:#eef7f9;padding:28px;border-radius:16px;border:1px solid #00f0d4;">
        <h2 style="color:#00f0d4;margin-top:0;">Confirm your ThisIsGusPro alerts</h2>
        <p>You selected <strong>English + Português</strong>. Whenever a new lesson goes live, you will receive <strong>one combined bilingual email</strong> (English on top, Portuguese underneath — never two separate emails).</p>
        <p><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 22px;background:#00f0d4;color:#041118;font-weight:700;text-decoration:none;border-radius:10px;">Confirm Alerts / Confirmar Avisos</a></p>
        <hr style="border:none;border-top:1px solid rgba(148,163,184,.25);margin:20px 0;">
        <h3 style="color:#00f0d4;margin:0 0 8px;">Confirme seus avisos no ThisIsGusPro</h3>
        <p>Você escolheu <strong>Inglês + Português</strong>. Sempre que sair uma nova aula, enviaremos <strong>um único e-mail combinado nos dois idiomas</strong> (nunca dois e-mails separados).</p>
        <p style="font-size:12px;color:#94a3b8;margin-top:18px;">Didn't sign up? Ignore or <a href="${escapeHtml(unsubUrl)}" style="color:#00f0d4;">unsubscribe in 1 click</a> · <a href="${escapeHtml(unsubUrl)}" style="color:#00f0d4;">cancelar com 1 clique</a>.<br>ThisIsGusPro · Orange County, CA · thisisguspro@gmail.com</p>
      </div>`
    : isPt
    ? `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;background:#081020;color:#eef7f9;padding:28px;border-radius:16px;border:1px solid #00f0d4;">
        <h2 style="color:#00f0d4;margin-top:0;">Confirme seu e-mail no ThisIsGusPro</h2>
        <p>Você pediu para receber avisos de novas aulas em <strong>Português (BR)</strong> (3+ aulas por semana).</p>
        <p><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 22px;background:#00f0d4;color:#041118;font-weight:700;text-decoration:none;border-radius:10px;">Confirmar Inscrição</a></p>
        <p style="font-size:12px;color:#94a3b8;">Não pediu isso? Basta ignorar ou <a href="${escapeHtml(unsubUrl)}" style="color:#00f0d4;">cancelar com 1 clique</a>.<br>ThisIsGusPro · Orange County, CA · thisisguspro@gmail.com</p>
      </div>`
    : `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;background:#081020;color:#eef7f9;padding:28px;border-radius:16px;border:1px solid #00f0d4;">
        <h2 style="color:#00f0d4;margin-top:0;">Confirm your ThisIsGusPro lesson alerts</h2>
        <p>You signed up for new-lesson notifications in <strong>English</strong> (3+ lessons per week).</p>
        <p><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 22px;background:#00f0d4;color:#041118;font-weight:700;text-decoration:none;border-radius:10px;">Confirm Email Alerts</a></p>
        <p style="font-size:12px;color:#94a3b8;">Didn't sign up? Simply ignore it or <a href="${escapeHtml(unsubUrl)}" style="color:#00f0d4;">unsubscribe in 1 click</a>.<br>ThisIsGusPro · Orange County, CA · thisisguspro@gmail.com</p>
      </div>`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.ALERTS_FROM_EMAIL || "ThisIsGusPro <alerts@thisisguspro.com>",
      reply_to: "contact@thisisguspro.com",
      to: [email],
      subject,
      html,
      headers: {
        "List-Unsubscribe": `<${unsubUrl}>, <mailto:unsubscribe@thisisguspro.com?subject=unsubscribe>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
  });
  return { sent: r.ok, provider: r.ok ? "resend" : `resend_http_${r.status}` };
}
