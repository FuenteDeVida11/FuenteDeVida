# Fuente de Vida — Church Website

Static, bilingual (Spanish / English) website for **Iglesia Apostólica Fuente de Vida**, a church in Madison, WI. Built with plain HTML, CSS and JavaScript. There is no framework, no bundler and no backend.

**Live site:** [https://fuentedevidawi.com](https://fuentedevidawi.com)

---

## Features

| Feature | Where | Notes |
| --- | --- | --- |
| **Spanish / English toggle** | [js/i18n.js](js/i18n.js), `js/translations*.js` | Language priority: `?lang=en` link → saved choice (`localStorage`) → browser language → Spanish. Also updates `<html lang>` and `og:locale`. |
| **Bible verse lookup** | [js/bible-search.js](js/bible-search.js) | Spanish RVR1960 via `biblia-api.qhar.in`; English KJV via the `wldeh/bible-api` dataset on jsDelivr. Responses are validated and rendered with DOM nodes, never `innerHTML`. |
| **Cell group (células) maps** | `html/celulas-*.html`, `js/cell-map-*.js` | Leaflet + OpenStreetMap, one page per network (azul, roja, rosa, verde, morada, jóvenes, FDV), with map and list views. |
| **Latest sermon and transcripts** | [html/ultimo-sermon.html](html/ultimo-sermon.html), [html/transcripciones/](html/transcripciones/) | YouTube embed, sermon search, and a transcript reader with ES/EN versions of each sermon (`<slug>.html` / `<slug>-en.html`). |
| **Visit / registration form** | [js/visit-form.js](js/visit-form.js), [google-apps-script/](google-apps-script/) | Saves to a Google Sheet through Apps Script, with EmailJS kept in parallel during the transition. Optional Cloudflare Turnstile bot check. Honeypot, `sessionStorage` cooldown, and server-side validation and rate limits. Setup: [docs/FORMULARIO-GOOGLE-SHEETS.md](docs/FORMULARIO-GOOGLE-SHEETS.md). |
| **Privacy-first analytics** | [js/analytics.js](js/analytics.js) | GA4 loads **only after the visitor accepts** the consent banner. `?noanalytics=1` / `?noanalytics=0` set the preference, and `disableAnalyticsTracking()` turns it off from the console. |
| **Monthly summary** | [google-apps-script/resumen-mensual.gs](google-apps-script/resumen-mensual.gs) | Apps Script that writes GA4, Search Console and form totals (no personal data) to a separate sheet each month. Setup: [docs/RESUMEN-MENSUAL.md](docs/RESUMEN-MENSUAL.md). |
| **SEO** | `sitemap.xml`, `robots.txt`, page `<head>`s | Canonical URLs, Open Graph / Twitter tags, custom [404.html](404.html). |

## Tech stack

- **HTML5 / CSS3** with custom properties, no preprocessor
- **Vanilla JavaScript** loaded as external files from `js/`, with no inline scripts
- **[Leaflet](https://leafletjs.com/)** 1.9.4 (unpkg), **[EmailJS](https://www.emailjs.com/)** 4.4.1 (jsDelivr), **Font Awesome** (cdnjs), **Google Fonts**
- **GitHub Pages** hosting, custom domain via [CNAME](CNAME), DNS on Squarespace (optionally proxied through Cloudflare, see [docs/CLOUDFLARE-SECURITY.md](docs/CLOUDFLARE-SECURITY.md))
- **Node.js** (development only) for the validation scripts

## Project structure

```
├── index.html                # Home page
├── 404.html                  # Custom error page
├── CNAME                     # GitHub Pages custom domain
├── robots.txt, sitemap.xml   # SEO
├── html/                     # Secondary pages
│   ├── celulas-*.html        #   Cell group pages (one per network)
│   ├── eventos.html, nuestra-historia.html, nuestras-creencias.html,
│   │   nuestro-liderazgo.html, planifica-tu-visita.html, privacidad.html,
│   │   redes.html, ultimo-sermon.html
│   └── transcripciones/      #   Sermon transcripts (ES + "-en" EN versions)
├── css/                      # styles.css (global), cell-groups-*.css, 404.css
├── js/                       # Shared scripts, i18n engine and translation dictionaries
├── jpg/                      # Images (originals + .webp versions) and favicons
├── mp4/                      # Hero / background video
├── docs/                     # Operations docs (Cloudflare headers, domain recovery, form → Google Sheets)
├── google-apps-script/       # Apps Scripts pasted into Google (visit form, monthly analytics summary)
├── .github/
│   ├── workflows/html-validate.yml   # CI: audit, asset check, W3C validation
│   ├── scripts/security-audit.js     # Secret / link / a11y / Actions-pinning checks
│   ├── scripts/check-assets.js       # Case-sensitive local file reference check
│   └── dependabot.yml
└── REVISION-TRADUCCIONES.md  # Proposed translation changes awaiting review
```

`python/`, `prompts/`, `.venv/` and `node_modules/` are local tooling and are git-ignored.

## Running locally

No build step is needed. Serve the folder with any static file server:

```bash
# Python (built in)
python -m http.server 8000

# or Node
npx serve .

# or VS Code: right-click index.html → "Open with Live Server"
```

Open <http://localhost:8000>. Use a server instead of opening files with `file://`, because `fetch()`, EmailJS and `localStorage` won't all work under `file://`.

## Checks before pushing

```bash
npm run audit         # security-audit.js: likely secrets, missing alt / lang,
                      # javascript: URLs, target=_blank without rel=noopener,
                      # broken local references, unpinned GitHub Actions
npm run check:assets  # every local href/src/url() exists with the exact same casing
npm run validate      # both of the above
```

GitHub Pages runs on Linux, so `Photo.JPG` and `photo.jpg` are different files there. `check:assets` catches casing mismatches that work on Windows but break in production.

CI ([html-validate.yml](.github/workflows/html-validate.yml)) runs these checks plus the W3C HTML5 validator (vnu) on every push and PR to `master`/`main`.

## Common tasks

### Add or change translated text

1. Mark up the element with a key, for example `<p data-i18n="home.welcome">Bienvenidos</p>`. Other attributes: `data-i18n-html`, `-placeholder`, `-aria`, `-alt`, `-title`.
2. Add the key to both the `es` and `en` blocks of the matching dictionary: [js/translations.js](js/translations.js) for shared strings, or `js/translations-<page>.js` for one page.
3. From JavaScript, use `window.t("key", "fallback")` and listen for the `fdv:languagechange` event on `document`.

### Add a sermon transcript

1. Copy an existing pair in [html/transcripciones/](html/transcripciones/) to `<slug>.html` and `<slug>-en.html`.
2. Link it from the sermon list in [html/ultimo-sermon.html](html/ultimo-sermon.html) and add both URLs to [sitemap.xml](sitemap.xml).
3. Run `npm run validate`.

### Add a new page

1. Copy the `<head>` from an existing page in `html/`. It has the CSP, favicons, canonical and OG tags, and the `translations.js` → `i18n.js` load order.
2. Update the canonical / OG URLs and add the page to [sitemap.xml](sitemap.xml).
3. If the page calls a new external domain, add that domain to the CSP `<meta>` **and** to the header rule in [docs/CLOUDFLARE-SECURITY.md](docs/CLOUDFLARE-SECURITY.md).

### Images

Provide a `.webp` version next to the original and reference the `.webp`. Provide a separate `-telefono` variant when a mobile crop is needed.

## Security notes

- **CSP in a `<meta>` tag.** GitHub Pages can't send custom headers, so every page declares a Content-Security-Policy that lists each external domain it uses. `script-src` does **not** allow `'unsafe-inline'`, which is why every script lives in `js/`. Don't add inline `<script>` blocks or `onclick=` handlers. `style-src` still allows inline styles.
- **Subresource Integrity.** Every CDN script and stylesheet is pinned to a version and has an `integrity` hash taken from the bytes the CDN actually serves. When you upgrade a library, recompute the hash:
  ```bash
  curl -s <url> | openssl dgst -sha384 -binary | openssl base64 -A
  ```
- **Untrusted API data** is validated and inserted with `textContent` / DOM APIs.
- **GitHub Actions** are pinned to full commit SHAs. Dependabot keeps them updated.
- **Domain and account control:** see [docs/DOMAIN-RECOVERY.md](docs/DOMAIN-RECOVERY.md).

## Deployment

Pushing to the default branch of the production repository publishes the site through GitHub Pages. No build is needed: the repository root is the site root.

## License / Author

Developed and maintained by **Jorge** for Iglesia Apostólica Fuente de Vida. All rights reserved.
