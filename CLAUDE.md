# CLAUDE.md

Sitio estático bilingüe (ES/EN) de Iglesia Apostólica Fuente de Vida → fuentedevidawi.com (GitHub Pages).
HTML + CSS + JS puro, generado con Eleventy (11ty) → `_site/`. Sin framework ni backend. Detalles completos en README.md (no leerlo salvo que haga falta).

## Reglas para ahorrar tokens
- Responde en español, corto y directo. Sin resúmenes largos al final.
- No explores el repo completo. Ve directo al archivo que corresponde (ver mapa abajo).
- Usa Grep / `head` / rangos de líneas antes que leer archivos enteros. `css/styles.css` (58 KB) e `index.html` (33 KB) son grandes: busca la sección, no los leas completos.
- Nunca leas: `jpg/`, `mp4/`, `node_modules/`, `.venv/`, `python/`, `prompts/`, `package-lock.json`, `_site/` (es generado; edita siempre el original).
- No uses subagentes salvo que te lo pida.
- No corras validaciones ni builds si no te lo pido. No hay tests.
- Haz el cambio mínimo; no refactorices ni "mejores" código que no se pidió.

## Mapa del proyecto
- `index.html` — inicio. Resto de páginas en `html/*.html`.
- `_includes/menu.html` y `_includes/footer.html` — menú y pie compartidos (Liquid). Se usan con `{% include "menu.html", current: "...", mute: true %}`. Aún no los usan: `index.html`, `404.html`, `planifica-tu-visita.html` (tienen menú propio).
- `_data/sermones.json` — lista de sermones (uno por línea, el más nuevo arriba): `titulo`, `idioma` (Español/Bilingüe), `url` de YouTube y opcional `transcripcion` (slug). `ultimo-sermon.html` la arma con un `{% for %}`.
- `html/transcripciones/<slug>.html` (ES) y `<slug>-en.html` (EN) — siempre en pares.
- `css/styles.css` — estilos globales. `css/cell-groups-*.css` — páginas de células.
- `js/i18n.js` — motor de idioma. Textos en `js/translations.js` (global) y `js/translations-<pagina>.js`.
- `js/cell-map-<red>.js` — mapas Leaflet de cada red de células.
- `js/visit-form.js` + `google-apps-script/formulario-visitas.gs` — formulario de visita → Google Sheets.
- `js/analytics.js` — GA4 solo con consentimiento.
- `sitemap.xml` — actualizar si se agrega una página nueva.

## Convenciones
- Textos visibles van con `data-i18n="clave"` (o `-html`, `-placeholder`, `-aria`, `-alt`, `-title`). Al agregar texto, añade la clave en ES **y** EN en el archivo de traducciones de esa página.
- Nada de scripts inline: todo JS en `js/` como archivo externo.
- No usar `innerHTML` con datos externos; crear nodos DOM.
- Validar (solo si lo pido): `npm run validate`. Generar: `npm run build`. Ver local: `npm start` (http://localhost:8080).
- Config de Eleventy: `eleventy.config.js`. Publica `.github/workflows/deploy.yml` al hacer push a `main`.

## Git
- Rama principal en GitHub: `main` (no `master`). No hagas commit ni push sin que lo pida.
