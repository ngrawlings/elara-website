---
library: lib/http
title: lib/http
group: libraries
status: working
summary: HTTP in both directions: requests, responses, an HTTPS client and a server engine.
summary_es: HTTP en ambos sentidos: peticiones, respuestas, un cliente HTTPS y un motor de servidor.
summary_de: HTTP in beide Richtungen: Anfragen, Antworten, ein HTTPS-Client und eine Server-Engine.
related: lib-curl, os-tcp, bin-curl, service-provisioning, app-browser
commit: 36742b3a8
---
## What it does

Handles HTTP/1.1 without doing any networking. You feed it the bytes that arrived and send the bytes it produced.

## Talk to it

- Requests: `http_req_line`, `http_put_header`, `http_req_end`.
- Responses: `http_resp_create`, then `http_resp_feed` for each piece received. It gives back ranges of body data, already unchunked.
- HTTPS: `https_alloc`, `https_start`, `https_use_store`, `https_hello`, then `https_feed` for everything TCP delivers. [[bin-curl]], [[bin-git]] and [[bin-claude]] work this way.
- Server: `hsc_init`, `hsc_route_add`, then `hsc_step` in a loop, which says what to send, close or answer. [[service-provisioning]] is built on it.
- Addresses: `url_parse`.

## Good to know

An HTTPS handle starts with one request; once its response is complete, `https_next` sends another on the same kept-alive connection, which is how [[app-browser]] streams media in byte ranges. Over TLS, a body that runs until the connection closes counts as complete only when the server ends the TLS session properly; a bare close marks the response as cut short. Call `https_use_store` so that the server's certificate is checked. Redirects, cookies and compressed bodies are left to the caller. Response headers are limited to 16 KiB, and the server engine to 16 connections and 32 routes. Many small commands list this library only for the argument splitter in `elara-os/epa/lib/http/url.em@cmd_next_token`.
