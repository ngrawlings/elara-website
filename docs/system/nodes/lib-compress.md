---
library: lib/compress
title: lib/compress
group: libraries
status: working
summary: Unpacks Brotli-compressed data, as many web servers send it.
summary_es: Descomprime datos Brotli, como los que envían muchos servidores web.
summary_de: Entpackt Brotli-komprimierte Daten, wie viele Webserver sie senden.
related: lib-archive, app-browser
commit: 40117c5d4
---
## What it does

A Brotli decoder. [[app-browser]] is the only user. Other formats live elsewhere: gzip, ZIP and all compressing are in [[lib-archive]].

## Talk to it

`brotli_decode` takes the whole compressed input in one shared buffer and writes the whole output into another, up to the capacity you give it. It is a single call: there is no way to feed it piece by piece.

## Good to know

Leave at least 4 readable bytes after the input, because it is read a whole word at a time. Every length, distance and table access is checked, so damaged data gives an error instead of a fault. It only unpacks; the system has no Brotli compressor. `elara-os/epa/lib/compress/brotli_tables.em@brt_tables_fill` is generated and holds the constant tables of the format, not code to read.
