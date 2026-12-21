import { jsonResponse, timingSafeEqualStr } from "./_util.js";

function isAuthorized(request, env) {
  const expected = (env.BROADCAST_API_KEY || "").trim();
  const provided = (request.headers.get("X-GusPro-Broadcast-Key") || "").trim();
  if (!expected || expected.length < 24 || !provided) return false;
  return timingSafeEqualStr(expected, provided);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!isAuthorized(request, env)) return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  if (!env.ALERTS_DB) return jsonResponse({ ok: false, error: "D1 missing" }, 503);

  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "stats";

  if (action === "pending_confirm") {
    const res = await env.ALERTS_DB.prepare(
      "SELECT id, email, lang, cadence, confirm_token, unsub_token, created_at FROM subscribers WHERE status = 'pending' AND confirm_sent_at IS NULL ORDER BY id ASC LIMIT 50"
    ).all();
    return jsonResponse({ ok: true, rows: res.results || [] });
  }

  if (action === "subscribers") {
    // Strictly mutually exclusive 3-bucket routing:
    //   lang=en   -> ONLY subscribers with lang='en'
    //   lang=pt   -> ONLY subscribers with lang='pt'
    //   lang=both -> ONLY subscribers with lang='both' (1 combined bilingual email, NEVER double-sent!)
    const lang = url.searchParams.get("lang") || "en";
    if (!["en", "pt", "both"].includes(lang)) {
      return jsonResponse({ ok: false, error: "Invalid lang bucket" }, 400);
    }
    const res = await env.ALERTS_DB.prepare(
      `SELECT id, email, lang, cadence, unsub_token FROM subscribers
       WHERE status = 'confirmed' AND lang = ?
       ORDER BY id ASC`
    )
      .bind(lang)
      .all();
    return jsonResponse({ ok: true, rows: res.results || [] });
  }

  if (action === "push_subscribers") {
    const lang = url.searchParams.get("lang") || "en";
    if (!["en", "pt", "both"].includes(lang)) {
      return jsonResponse({ ok: false, error: "Invalid lang bucket" }, 400);
    }
    const res = await env.ALERTS_DB.prepare(
      `SELECT id, endpoint, endpoint_hash, p256dh, auth, lang FROM push_subscribers
       WHERE lang = ?
       ORDER BY id ASC`
    )
      .bind(lang)
      .all();
    return jsonResponse({ ok: true, rows: res.results || [] });
  }

  if (action === "broadcasts") {
    const res = await env.ALERTS_DB.prepare(
      "SELECT video_id, lang, title, sent_count, sent_at FROM broadcast_log ORDER BY id DESC LIMIT 100"
    ).all();
    return jsonResponse({ ok: true, rows: res.results || [] });
  }

  const stats = await env.ALERTS_DB.prepare(
    "SELECT status, lang, cadence, COUNT(*) as cnt FROM subscribers GROUP BY status, lang, cadence"
  ).all();
  return jsonResponse({ ok: true, stats: stats.results || [] });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!isAuthorized(request, env)) return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  if (!env.ALERTS_DB) return jsonResponse({ ok: false, error: "D1 missing" }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  const now = new Date().toISOString();
  if (body.action === "mark_confirm_sent" && Number.isInteger(body.id)) {
    await env.ALERTS_DB.prepare("UPDATE subscribers SET confirm_sent_at = ?, updated_at = ? WHERE id = ?")
      .bind(now, now, body.id)
      .run();
    return jsonResponse({ ok: true });
  }

  if (body.action === "log_broadcast" && body.video_id) {
    await env.ALERTS_DB.prepare(
      "INSERT INTO broadcast_log (video_id, lang, title, sent_count, sent_at) VALUES (?, ?, ?, ?, ?)"
    )
      .bind(String(body.video_id), String(body.lang || "en"), String(body.title || ""), Number(body.sent_count || 0), now)
      .run();
    return jsonResponse({ ok: true });
  }

  if (body.action === "prune_push_endpoint" && body.endpoint_hash) {
    await env.ALERTS_DB.prepare("DELETE FROM push_subscribers WHERE endpoint_hash = ?")
      .bind(String(body.endpoint_hash))
      .run();
    return jsonResponse({ ok: true, pruned: true });
  }

  return jsonResponse({ ok: false, error: "Unknown action" }, 400);
}
