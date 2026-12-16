const site = "https://arpra-abajoo.github.io";
const headers = {
  "Access-Control-Allow-Origin": site,
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
const reply = (obj, status = 200) => Response.json(obj, { status, headers });
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/" && request.method === "GET")
      return new Response(
        "Pulau Uwais 3D · Sinkronisasi keluarga aktif. Buka menu awan di dalam permainan untuk menghubungkan perangkat.",
        { headers: { "Content-Type": "text/plain; charset=utf-8" } },
      );
    if (path !== "/v1") return reply({}, 404);
    if (request.headers.get("Origin") !== site) return reply({}, 403);
    if (request.method === "OPTIONS")
      return new Response(null, {
        headers: {
          ...headers,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    if (
      request.method !== "POST" ||
      !request.headers.get("content-type")?.startsWith("text/plain")
    )
      return reply({}, 405);
    if (Number(request.headers.get("content-length")) > 6000)
      return reply({}, 413);
    let input;
    try {
      const raw = await request.text();
      if (raw.length > 6000) return reply({}, 413);
      input = JSON.parse(raw);
    } catch {
      return reply({}, 400);
    }
    if (
      typeof input?.access !== "string" ||
      !/^[a-f0-9]{64}$/.test(input.access)
    )
      return reply({}, 400);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input.access),
    );
    const id = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const { payload, rev } = input;
    const db = env.DB;
    if (payload === undefined) {
      const row = await db
        .prepare("SELECT rev,payload FROM saves WHERE id=?")
        .bind(id)
        .first();
      return reply(row || { rev: 0 });
    }
    if (
      typeof payload !== "string" ||
      !/^[a-zA-Z0-9+/=]{64,4800}$/.test(payload) ||
      !Number.isSafeInteger(rev) ||
      rev < 0
    )
      return reply({}, 400);
    const result =
      rev === 0
        ? await db
            .prepare(
              "INSERT OR IGNORE INTO saves(id,rev,payload) VALUES (?,1,?)",
            )
            .bind(id, payload)
            .run()
        : await db
            .prepare(
              "UPDATE saves SET rev=rev+1,payload=? WHERE id=? AND rev=?",
            )
            .bind(payload, id, rev)
            .run();
    return result.meta.changes === 1
      ? reply({ rev: rev + 1 })
      : reply({ conflict: true }, 409);
  },
};
