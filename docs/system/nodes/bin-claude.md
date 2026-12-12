---
kernel: elara.bin.claude
title: claude
group: commands
status: working
summary: Send a prompt to the Claude Messages API over HTTPS.
summary_es: Envía un prompt a la API Messages de Claude por HTTPS.
summary_de: Einen Prompt über HTTPS an die Claude Messages API senden.
related: command-model
commit: 36742b3a8
---
## What it does

Send a prompt to the Claude Messages API over HTTPS.

## Usage

```text
claude [-m MODEL] [-s SYSTEM] [-t MAX_TOKENS] PROMPT
claude auth [TOKEN | --clear]
```

## Good to know

Needs a stored token.
