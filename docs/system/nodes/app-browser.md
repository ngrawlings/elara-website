---
kernel: elara.app.browser
title: Browser
group: apps
status: partial
summary: The web browser: fetches pages over its own TCP and TLS, runs their scripts, and gives the window manager a finished rich-text page.
summary_es: El navegador web: descarga páginas con su propio TCP y TLS, ejecuta sus scripts y entrega al gestor de ventanas una página de texto enriquecido.
summary_de: Der Webbrowser: Er lädt Seiten über eigenes TCP und TLS, führt ihre Skripte aus und übergibt dem Fenstermanager eine fertige Rich-Text-Seite.
related: app-model, lib-browser, lib-css, lib-js, lib-curl, tor-service, os-tcp, os-dns
app: browser
commit: 40117c5d4
---
## What it does

Loads, renders and runs web pages. The app itself is the glue: fetching, tabs and the window. Parsing, styling, layout, scripts and images are libraries.

## How it works

One state worker drives everything; its memory blocks are allocated once at fixed sizes.

A page load:

1. The address is parsed. [[os-dns]] resolves the host, then [[os-tcp]] connects. For `https` the TLS client runs inside the app, with random bytes from [[os-entropy]].
2. The response is collected until the connection closes, then [[lib-browser]] builds the tree.
3. Style sheets, scripts, pictures and fonts are fetched the same way. [[lib-css]] resolves the styles.
4. [[lib-js]] runs the page's scripts in slices. Each slice is a message the worker sends itself, so input and network events get their turn in between. When scripts change the document, it is laid out again.
5. The page is published to [[os-window-manager]] as one rich-text surface, with pictures and web fonts uploaded separately. Only the toolbar, tabs and scrollbar are widgets (see [[app-model]]).

Progress and error screens are small documents that go through the same styling and layout as a real page.

With the route button on Tor, the app speaks SOCKS5 to [[tor-service]] and sends the host name rather than an address, so nothing is resolved locally. Everything an `.onion` page loads also takes the Tor route.

## Talk to it

No other program drives the browser. Its one shared setting, the route, is a record in the session settings kept by [[os-shell]], so it lasts until logout. For fetching from a program, use [[lib-curl]] or [[bin-curl]].

## Good to know

- Eight tabs, but only the selected one is live. The others keep address, title and scroll position and load again when selected.
- A response is cut at 2 MiB. A document holds up to 16,384 nodes and 64 pictures.
- Page console output is dropped; the host-side reference tools show it.
- Some constants and helpers from before DNS support are still in the source and unused.

## Where to start

- `elara-os/epa/app/browser/entry.e@browser_state_ingress`: the fetch and render state machine.
- `elara-os/epa/app/browser/browser_protocol.em@browser_fetch_state_connecting`: states and size limits.
- `elara-os/BROWSER_JS.md` and `elara-os/BROWSER_DOM_CSS.md`: how scripts and styles work.
