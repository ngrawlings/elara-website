---
kernel: elara.bin.node
title: node
group: commands
status: partial
summary: Node-compatible JavaScript on Elara’s own engine. Modules include fs, path, events, stream, crypto, zlib and more; child_process is deliberately refused.
summary_es: JavaScript compatible con Node sobre el motor propio de Elara. Los módulos incluyen fs, path, events, stream, crypto, zlib y más; child_process se rechaza deliberadamente.
summary_de: Node-kompatibles JavaScript auf Elaras eigener Engine. Zu den Modulen gehören fs, path, events, stream, crypto, zlib und weitere; child_process wird bewusst verweigert.
related: command-model
commit: 36742b3a8
---
## What it does

Node-compatible JavaScript on Elara’s own engine. Modules include fs, path, events, stream, crypto, zlib and more; child_process is deliberately refused.

## Usage

```text
node -e 'script'
node -p "1+2"
node app.js
```

## Good to know

No REPL, no npm yet.
