# MD Hasan Mahfuz — THE SERIES
### A cinematic 3D portfolio for hasanmahfuz.site

## 1. Goal
Replace the current single-file site with a cinematic, 3D, streaming-style portfolio that
keeps **all existing content and photos**, links to **Mahfuz Academy**
(https://www.mahfuzacademy.site), and is hardened for production on Hostinger.

Positioning line: **MD Hasan Mahfuz — AI Trainer · Entrepreneur · AI Consultant**

## 2. Phases (each ends with a check)
| # | Phase | Output | Gate |
|---|-------|--------|------|
| 1 | Plan | This document | You approve direction |
| 2 | Design system + layout | Tokens, type, section wireframes | Visual review |
| 3 | Build (TDD) | React app, tests written before each feature | `npm test` green |
| 4 | 3D + motion | Three.js hero, 3D gallery ring, scroll reveals | Runs at 60 fps, reduced-motion fallback |
| 5 | Security hardening | `.htaccess` headers, CSP, no 3rd-party JS | e2e security tests green |
| 6 | **Review** (you) | Screenshots + preview build | **Your OK** |
| 7 | Deploy to Hostinger | `dist/` → `public_html` (existing `/images` kept) | Live smoke test |

## 3. Information architecture (each nav item = an "Episode")
| Ep | Section | Content source |
|----|---------|----------------|
| — | Opening sequence | Black → "MD HASAN MAHFUZ" → "THE SERIES" → ▶ Enter |
| 01 | **Hero** | Portrait cutout over a live 3D neural-network globe; stats 20+ yrs · 25+ startups · 1500+ trained |
| 02 | **About** — "The Pilot" | Current About copy + 4 focus cards |
| 03 | **Experience** — "Seasons" | 7 roles (2007 → today) as a season timeline |
| 04 | **Projects** — "Originals" | 6 Robi Axiata platforms + Antler ventures, 3D tilt posters |
| 05 | **AI Training** — "Now Streaming" | All training programs (NAPD, ADB, DMC, BMU, NIOH, CEITC, BLAST, ISACA, JICA…) |
| 06 | **Gallery** — "Behind the Scenes" | All existing photos, 3D rotating ring + filterable grid + lightbox |
| 07 | **Mahfuz Academy** | Dedicated feature block + CTA to mahfuzacademy.site |
| 08 | Skills · Education · Certifications | Grouped chips (no fake percentages) |
| 09 | **Contact + Book a meeting** | Email, phone, LinkedIn, GitHub, Calendly (calendly.com/himonmist) loaded on click |

## 4. Design language
- Palette: near-black `#07070A`, cinema red `#FF3038`, warm white `#F5F2EE`, muted `#8A8A93`.
- Type: **Bebas Neue** (display, cinematic), **Inter** (body). Self-hosted, no Google Fonts.
- Motion: GSAP + ScrollTrigger reveals, Lenis smooth scroll, 3D card tilt, magnetic buttons.
- 3D: Three.js particle "neural globe" (hero) reacting to pointer; CSS-3D gallery carousel (360°).
- `prefers-reduced-motion` → static portrait, no WebGL, no smooth scroll.

## 5. Tech stack
React 18 + TypeScript + Vite · Tailwind CSS v4 · GSAP/ScrollTrigger · Three.js · Lenis ·
Vitest + Testing Library (unit) · Playwright (end-to-end) · sharp (image pipeline → WebP).

## 6. TDD approach
Tests are written first for every unit:
1. **Data integrity** — every link is https/mailto/tel only; no `javascript:`; required fields present; no duplicate ids.
2. **Security helpers** — safe external-link attributes, URL allow-list.
3. **Components** — nav renders every section, opening sequence can be skipped (keyboard), lightbox focus/escape, Calendly iframe only loads after click.
4. **End-to-end (built site)** — all sections reachable, no console errors, no inline scripts, no third-party scripts, mobile has no horizontal overflow, reduced-motion path works.

## 7. Security ("no basic-issue hacks")
Static site = no server code, no database, no forms → the main attack surface is removed.
- **Strict CSP** (`script-src 'self'`, no inline/eval, `frame-src` only Calendly, `object-src 'none'`, `frame-ancestors 'none'`).
- HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP/CORP.
- Force HTTPS + canonical host, directory listing off, dotfiles/source files blocked, no source maps shipped.
- Zero third-party JavaScript (fonts self-hosted; Calendly is a sandboxed iframe on demand).
- All external links `rel="noopener noreferrer"`. Pinned dependency versions, `npm audit` in `verify`.
- Hostinger-side checklist (you): SSL on, 2FA on hPanel, strong FTP password, keep `/images` only.

## 8. Deployment (Hostinger)
`npm run verify` → upload contents of `dist/` + `.htaccess` to `public_html/` (keep the existing
`images/` folder). Option B: Hostinger Git deploy from GitHub branch `production`.
