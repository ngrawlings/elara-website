---
library: lib/browser
title: lib/browser
group: libraries
status: partial
summary: The web page engine: HTML to a document tree, CSS layout, painting and page scripts.
summary_es: El motor de páginas web: de HTML a árbol de documento, composición CSS, dibujo y scripts de la página.
summary_de: Die Webseiten-Engine: von HTML zum Dokumentbaum, CSS-Layout, Zeichnen und Seitenskripte.
related: app-browser, lib-css, lib-js, lib-xml, lib-ui
commit: 40117c5d4
---
## What it does

What [[app-browser]] uses to turn a downloaded page into a picture. A page passes through it in stages, each with its own file:

1. `elara-os/epa/lib/browser/html_tree.em@browser_html_build_tree` builds the document tree from the markup parsed by [[lib-xml]].
2. `elara-os/epa/lib/browser/dom_css.em@browser_css_resolve_style` works out every element's style with [[lib-css]].
3. `elara-os/epa/lib/browser/css_layout.em@browser_layout_document` places boxes and text.
4. `elara-os/epa/lib/browser/web_paint.em@web_paint_build` writes the result as a rich text surface for [[os-window-manager]].

## Talk to it

`browser_html_build_tree`, `browser_css_compute_styles`, `browser_layout_document` and `web_paint_build`, in that order. `browser_image_decode` handles pictures and `web_hit_link` finds the link under the pointer. Page scripts run through `bjs_open` and `bjs_step` on [[lib-js]], in slices.

## Good to know

The caller owns every buffer and does all networking. Scripts change a second document of their own, which is written back to markup and laid out again. WebP images, file uploads and most of `getComputedStyle` are missing. The desktop shares only the document and style model in `elara-os/epa/lib/browser/dom_css.em@browser_css_resolve_style`.

## Where to start

- `elara-os/BROWSER_JS.md`: how a page's scripts run.
- `elara-os/BROWSER_DOM_CSS.md`: the document and style model.
