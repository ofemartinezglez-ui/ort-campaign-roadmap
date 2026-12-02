// ORT Campaign Roadmap – evidence files (photos, PDFs, documents) stored in Netlify Blobs
// GET  /api/file?id=...   -> returns the file
// POST /api/file          -> uploads a file (needs x-edit-pin; max 4 MB) and returns { id }
import { getStore } from "@netlify/blobs";

const MAX = 4 * 1024 * 1024;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  const store = getStore({ name: "evidence", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const viewPin = Netlify.env.get("VIEW_PIN");
    if (viewPin && url.searchParams.get("k") !== viewPin) return json({ error: "Access password required" }, 401);
    const id = url.searchParams.get("id");
    if (!id) return json({ error: "Missing id" }, 400);
    const r = await store.getWithMetadata(id, { type: "arrayBuffer" });
    if (!r) return json({ error: "Not found" }, 404);
    const name = (r.metadata && r.metadata.name) || "evidence";
    return new Response(r.data, {
      headers: {
        "content-type": (r.metadata && r.metadata.mime) || "application/octet-stream",
        "content-disposition": `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
        "cache-control": "private, max-age=86400",
      },
    });
  }

  if (req.method === "POST") {
    const pin = Netlify.env.get("EDIT_PIN");
    if (pin && req.headers.get("x-edit-pin") !== pin) return json({ error: "Wrong PIN" }, 403); // no EDIT_PIN set = open uploads
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return json({ error: "Empty file" }, 400);
    if (buf.byteLength > MAX) return json({ error: "File larger than 4 MB" }, 413);
    const id = crypto.randomUUID();
    const name = decodeURIComponent(req.headers.get("x-file-name") || "evidence");
    const mime = req.headers.get("content-type") || "application/octet-stream";
    await store.set(id, buf, { metadata: { name, mime, uploadedAt: new Date().toISOString() } });
    return json({ id });
  }

  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/file" };
