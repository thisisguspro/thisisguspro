import { checkCsrf, jsonResponse, sha256Hex } from "./_util.js";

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
  if (!endpoint || endpoint.length > 1024) {
    return jsonResponse({ ok: false, error: "Missing endpoint." }, 400);
  }

  const endpointHash = await sha256Hex(endpoint);
  await env.ALERTS_DB.prepare("DELETE FROM push_subscribers WHERE endpoint_hash = ?")
    .bind(endpointHash)
    .run();

  return jsonResponse({ ok: true, deleted: true });
}

export async function onRequest() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}
