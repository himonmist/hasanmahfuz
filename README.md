# MD Hasan Mahfuz — THE SERIES

Cinematic 3D portfolio for **hasanmahfuz.site**: AI Trainer · Entrepreneur · AI Consultant.
Linked with **Mahfuz Academy** — https://www.mahfuzacademy.site

See [PLAN.md](PLAN.md) for the full plan, design language and security model.

## Run locally (Node 18+)

```bash
npm install
npm run dev          # http://localhost:5173
```

## Quality gate

```bash
npm test             # unit + component tests (Vitest)
npm run build        # type-check + production build → dist/
npm run test:e2e     # browser tests against the built site, under the real CSP
npm run verify       # all of the above + npm audit
```

## Update content

Everything lives in **`src/data/portfolio.ts`** (profile, experience, projects, AI trainings,
skills, certifications, academy) and **`src/data/gallery.json`** (117 photos + captions).
Add a training: append to `trainings`. Add a photo: upload it to `public_html/images/` and add
`{ "src": "/images/<file>", "category": "training", "caption": "…" }` to `gallery.json`.

## Images

* Hero portrait cutout and SmartDoc photos: `assets-src/` → `npm run images` → `public/assets/*.webp`.
* Gallery: photos stay on the server in `/images/` (unchanged). Optional: copy that folder to
  `gallery-src/` and run `npm run images` to generate fast WebP thumbnails in `public/gallery/`.

## Deploy to Hostinger

1. `npm run verify`
2. hPanel → **File Manager** → `public_html/`
3. Back up the current `index.html` (rename to `index-old.html`), **keep the `images/` folder**.
4. Upload the **contents** of `dist/` (including the hidden `.htaccess` and `images/.htaccess`).
5. Open https://hasanmahfuz.site and hard-refresh.

`.htaccess` is generated from `security-headers.mjs` (CSP, HSTS, X-Frame-Options, HTTPS
redirect, directory listing off, dotfiles/sources blocked, only GET/HEAD/OPTIONS).
