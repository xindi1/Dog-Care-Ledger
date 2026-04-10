# Dog Care Ledger PWA

Offline-first, air-gapped dog care tracker built with plain HTML, CSS, and JavaScript.

## What is included
- Today dashboard
- Quick log buttons
- Daily timeline with search/filter
- Patterns view (exercise, meals, sleep, behavior, appetite)
- Thoughts journal
- One-dog profile
- JSON backup import/export
- CSV export for entries
- Local-only storage via `localStorage`
- Installable PWA manifest + service worker

## Files
- `index.html`
- `styles.css`
- `app.js`
- `manifest.json`
- `service-worker.js`
- `icons/`

## Run locally
For the best PWA/install experience, serve the folder locally instead of opening the file directly.

### Python
```bash
cd dog-care-pwa
python3 -m http.server 8080
```

Then open:
`http://localhost:8080`

## Notes
- No external dependencies or network calls.
- Data stays on the device unless you export it yourself.
- Import expects a JSON backup exported from this app.
