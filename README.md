# ORT Awareness Campaigns – Roadmap

Interactive roadmap (Gantt + list view) for the ORT awareness campaigns, with production progress,
launch windows, responsible / approval, evidence (links, photos, PDFs), and exports (PNG, PDF, PowerPoint evidence pack).

## How it works
- `public/index.html` – the whole app (works offline too, with the data embedded as a fallback).
- `netlify/functions/data.mjs` – `/api/data`: loads and saves the roadmap (Netlify Blobs). Every save keeps the previous version under `history/`.
- `netlify/functions/file.mjs` – `/api/file`: stores evidence files (max 4 MB each).
- Saving and uploading need the **edit PIN** (environment variable `EDIT_PIN`). Viewing does not.

## Setup on Netlify (one time)
1. Netlify → **Add new project → Import an existing project → GitHub** → choose this repository.
   Build settings are read from `netlify.toml` (publish `public`, functions `netlify/functions`). Click **Deploy**.
2. **Project configuration → Environment variables → Add variable**: `EDIT_PIN` = a PIN only the editors know. Redeploy.
3. **Project configuration → General → Visitor access → Project visibility → Password** (Pro plan): set the viewing password
   and share it with the people who should see the roadmap.
4. Optional: **Firewall traffic rules** to limit access by country.

## Daily use
- Open the site → **✎ Edit** → make changes → **☁ Save online** (asks for the edit PIN once per session).
- Everyone who opens the link sees the latest saved version.
- **⬇ Copy** in the editor downloads an offline copy (single HTML file) if needed.
