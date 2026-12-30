/**
 * Optional proxy for Talking cartoon friends (Cloudflare Workers).
 * It keeps your Anthropic API key on the server, so the web page never sees it.
 *
 * Settings to add in Cloudflare (Workers > your worker > Settings > Variables):
 *   ANTHROPIC_API_KEY  (secret)  your key from platform.claude.com
 *   ALLOWED_ORIGIN               your page's address, e.g. https://yourname.github.io
 *   ACCESS_CODE        (secret, optional) a code people must type in the page's key box
 *
 * Only the two API routes the page uses are forwarded.
 */
const ROUTES = [/^\/v1\/messages$/, /^\/v1\/models\/[\w.-]+$/];

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": okOrigin ? origin : allowed[0] || "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") || "*",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (!okOrigin) return json({ error: { type: "forbidden", message: "This page is not allowed to use this proxy." } }, 403, cors);

    if (env.ACCESS_CODE && request.headers.get("x-api-key") !== env.ACCESS_CODE)
      return json({ error: { type: "authentication_error", message: "Wrong access code." } }, 401, cors);

    const url = new URL(request.url);
    if (!ROUTES.some((r) => r.test(url.pathname)) || !["GET", "POST"].includes(request.method))
      return json({ error: { type: "not_found", message: "Not found." } }, 404, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ error: { type: "config", message: "ANTHROPIC_API_KEY is not set." } }, 500, cors);

    const headers = new Headers();
    for (const [k, v] of request.headers) {
      const key = k.toLowerCase();
      if (key === "content-type" || key === "accept" || key.startsWith("anthropic-")) headers.set(k, v);
    }
    headers.delete("anthropic-dangerous-direct-browser-access");
    headers.set("x-api-key", env.ANTHROPIC_API_KEY);

    const upstream = await fetch("https://api.anthropic.com" + url.pathname, {
      method: request.method,
      headers,
      body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    });
    const out = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(cors)) out.set(k, v);
    return new Response(upstream.body, { status: upstream.status, headers: out });
  },
};

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
