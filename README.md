# ORT Awareness Campaigns – Roadmap

Interactive roadmap (Gantt + list view) for the ORT awareness campaigns, with production progress,
launch windows, responsible / approval, evidence (links, photos, PDFs), and exports (PNG, PDF, PowerPoint evidence pack).

## How it works
- `public/index.html` – the whole app (works offline too, with the data embedded as a fallback).
- `netlify/functions/data.mjs` – `/api/data`: loads and saves the roadmap (Netlify Blobs). Every save keeps the previous version under `history/`.
- `netlify/functions/file.mjs` – `/api/file`: stores evidence files (max 4 MB each).
- Viewing needs the **access password** (environment variable `VIEW_PIN`); saving and uploading need the **edit PIN** (`EDIT_PIN`).
- The initial roadmap data lives in `netlify/functions/seed.mjs` (server side, not public) until the first online save.

## Setup on Netlify (one time)
1. Netlify → **Add new project → Import an existing project → GitHub** → choose this repository.
   Build settings are read from `netlify.toml` (publish `public`, functions `netlify/functions`). Click **Deploy**.
2. **Project configuration → Environment variables → Add variable**:
   - `VIEW_PIN` = access password for viewers (share it with your manager)
   - `EDIT_PIN` = PIN only the editors know
   Then **Deploys → Trigger deploy**.
3. Optional (Pro plan): Netlify site password or firewall rules by country as an extra layer.

## Daily use
- Open the site → **✎ Edit** → make changes → **☁ Save online** (asks for the edit PIN once per session).
- Everyone who opens the link sees the latest saved version.
- **⬇ Copy** in the editor downloads an offline copy (single HTML file) if needed.
