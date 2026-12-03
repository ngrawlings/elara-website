---
library: lib/claude
title: lib/claude
group: libraries
status: working
summary: Talks to the Claude API: builds requests, reads answers and handles sign-in.
summary_es: Habla con la API de Claude: construye peticiones, lee respuestas y gestiona el inicio de sesión.
summary_de: Spricht mit der Claude-API: baut Anfragen, liest Antworten und regelt die Anmeldung.
related: bin-claude, app-assistant, app-control-panel, lib-http, os-entropy
commit: 40117c5d4
---
## What it does

Shared by [[bin-claude]], [[app-assistant]] and the assistant page of [[app-control-panel]]. It has three parts: the format of the Messages API, the OAuth sign-in to the Claude Console, and one HTTPS exchange driven from a worker's events.

## Talk to it

- `claude_build_request` makes a single question, `claude_build_chat_request` a conversation built with `claude_chat_append_user` and `claude_chat_append_assistant`.
- `claude_response_text` and `claude_response_error` read the answer.
- `cl_init`, `cl_begin` and `cl_on_event` send a request; hand every DNS and TCP event to `cl_on_event`.
- `co_start` and `co_build_authorize_url` begin a sign-in, `co_build_code_request` finishes it.

## Good to know

One exchange at a time per state block, and an answer may be at most 256 KiB. Nothing is streamed: the text arrives when it is complete. The answer reader looks for the fields of this one API and is no general JSON parser. Storing the token is the caller's business. The request and the root certificates must stay in memory until the exchange ends.
