// ORT Campaign Roadmap – short links for WhatsApp messages (so they can be sent from a phone via QR)
// POST /api/msg  { text, phone }  -> { id }          (needs x-edit-pin if EDIT_PIN is set)
// GET  /w/:id                      -> 302 to https://wa.me/<phone>?text=<text>
import { getStore } from "@netlify/blobs";

const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });

export default async (req, context) => {
  const store = getStore({ name: "wa-msgs", consistency: "strong" });
  if (req.method === "GET") {
    const id = context.params && context.params.id;
    const raw = id && (await store.get(id, { type: "text" }));
    let m = null; try { m = raw ? JSON.parse(raw) : null; } catch {}
    if (!m) return new Response("This message link has expired or does not exist.", { status: 404 });
    const phone = String(m.phone || "").replace(/\D/g, "");
    return Response.redirect(`https://wa.me/${phone}?text=${encodeURIComponent(m.text || "")}`, 302);
  }
  if (req.method === "POST") {
    const pin = Netlify.env.get("EDIT_PIN");
    if (pin && req.headers.get("x-edit-pin") !== pin) return json({ error: "Wrong PIN" }, 403);
    let b; try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (!b || !b.text || String(b.text).length > 20000) return json({ error: "Invalid message" }, 400);
    const id = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
    await store.set(id, JSON.stringify({ text: String(b.text), phone: String(b.phone || ""), createdAt: new Date().toISOString() }));
    return json({ id });
  }
  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: ["/api/msg", "/w/:id"] };
