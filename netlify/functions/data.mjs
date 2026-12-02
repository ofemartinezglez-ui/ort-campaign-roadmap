// ORT Campaign Roadmap – shared data (Netlify Functions v2 + Netlify Blobs)
// GET  /api/data            -> latest roadmap JSON (initial data from seed.mjs until the first save); needs x-view-pin if VIEW_PIN is set
// POST /api/data            -> checks the edit PIN (header x-edit-pin)
// PUT  /api/data            -> saves the roadmap (needs x-edit-pin; x-base-rev guards against overwriting a newer save)
import { getStore } from "@netlify/blobs";
import seed from "./seed.mjs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const store = getStore({ name: "roadmap", consistency: "strong" });
  const pin = Netlify.env.get("EDIT_PIN");
  const okPin = () => !pin || req.headers.get("x-edit-pin") === pin; // no EDIT_PIN set = anyone can save
  const viewPin = Netlify.env.get("VIEW_PIN"); // optional access password for viewers
  const okView = () => !viewPin || req.headers.get("x-view-pin") === viewPin || okPin();

  if (req.method === "GET") {
    if (!okView()) return json({ error: "Access password required" }, 401);
    const data = await store.get("data", { type: "text" });
    return new Response(data || JSON.stringify(seed), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  if (req.method === "POST") return okPin() ? json({ ok: true }) : json({ error: "Wrong PIN" }, 403);

  if (req.method === "PUT") {
    if (!okPin()) return json({ error: "Wrong PIN" }, 403);
    let incoming;
    try { incoming = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (!incoming || !Array.isArray(incoming.campaigns)) return json({ error: "Invalid roadmap data" }, 400);

    const prevText = await store.get("data", { type: "text" });
    if (prevText) {
      const prev = JSON.parse(prevText);
      const base = req.headers.get("x-base-rev") || "";
      if (prev.savedAt && base !== prev.savedAt) return json({ error: "Conflict", savedAt: prev.savedAt }, 409);
      await store.set(`history/${prev.savedAt || new Date().toISOString()}`, prevText); // keep every previous version
    }
    incoming.savedAt = new Date().toISOString();
    await store.set("data", JSON.stringify(incoming));
    return json({ ok: true, savedAt: incoming.savedAt });
  }

  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/data" };
