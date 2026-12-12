---
library: lib/css
title: lib/css
group: libraries
status: partial
summary: Parses CSS for web pages and for the themes of the desktop.
summary_es: Analiza CSS para las páginas web y para los temas del escritorio.
summary_de: Liest CSS für Webseiten und für die Themen des Desktops ein.
related: lib-browser, os-window-manager, app-control-panel
commit: 36742b3a8
---
## What it does

Elara OS uses CSS in two places: web pages, and the themes that give windows and widgets their look. This library reads style sheets into rule records, which the style engine in [[lib-browser]] then applies.

## Talk to it

Themes use `css_parse_stylesheet`; `css_parse_stylesheet_report` also says where the text is wrong. Web pages use `css_parse_stylesheet_web`, which follows the web's own rules: a rule it cannot read is dropped and the rest goes on. The context and buffers come from `elara-os/epa/lib/browser/dom_css.em@browser_css_resolve_style` in [[lib-browser]].

## Good to know

The two parsers are deliberately separate: web pages need relative units and `@media`, themes do not. A web selector that a rule record cannot express drops its rule instead of matching something else. `elara-os/epa/lib/css/css_terms.em@css_term_resolve` lists the CSS names the system knows and how far each is supported, so look there first when a property has no effect. `elara-os/epa/lib/css/css_animate.em@css_web_keyframes` handles `@keyframes`; `elara-os/epa/lib/css/css_intermediate.em@css_ir_write_computed_element` is the form in which styles reach the renderer.

The web side keeps growing toward what Chromium does: there is room for 190 web properties, and recent additions include writing modes, 3D transforms, blend modes, `border-image`, `zoom`, `corner-shape`, text emphasis and decoration details, hyphenation, container query units and case-sensitive attribute selectors. A colour can depend on the colour scheme: `light-dark()` and the CSS system colours have a light and a dark value (`elara-os/epa/lib/css/css_parser.em@css_color_dark_alt`), and the cascade uses the dark one where an element's `color-scheme` is dark. Colours nested inside colours (`color-mix()`, relative colours) are limited in depth; deeper input is rejected.
