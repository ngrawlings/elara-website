---
kernel: elara.service.http_server
title: HTTP server
group: services
status: partial
summary: A small HTTP/1.0 web server with virtual hosts, static files and pages made by E kernels.
summary_es: Un pequeño servidor web HTTP/1.0 con hosts virtuales, archivos estáticos y páginas generadas por núcleos E.
summary_de: Ein kleiner HTTP/1.0-Webserver mit virtuellen Hosts, statischen Dateien und Seiten aus E-Kerneln.
related: os-tcp, os-filesystem, bin-service, tunnels-service
commit: 36742b3a8
---
## What it does

It serves files from `/var/www` on port 80, and can let an E kernel produce a page. It is not started at boot: run `sudo service start http_server`.

## How it works

Two processes run the same program. The first is root, because only root may listen on port 80. It never reads a request: it launches a second copy as the locked account `www` and hands it one accepted connection at a time. Waiting connections stay with [[os-tcp]], which holds their bytes.

The `www` process reads the request and looks for the site in this order: the exact host name, then wildcard directories such as `*.example.com` from the most specific, then `default`. A URI ending in `/` means `index.html`. The file is read in 512-byte pieces from [[os-filesystem]] as user `www`, so ordinary file permissions decide what is visible.

**Dynamic pages.** When no static file matches, the server looks for `dynamic_content_app/<uri>.epa.bin` in the site's directory. It loads that kernel into its own process, remembers it and sends it an `HttpDynamicRequest`. A handler kernel that the system has already loaded is sent the request directly, without loading anything.

## Talk to it

To write a dynamic page, declare the kernel id `<host>:<uri>` (with `default` or the wildcard as the host where that applies) and accept `HttpDynamicRequest` on worker 1. It carries the method, host, URI and query. Answer with one `HttpDynamicResponse` that repeats the request id and connection id and holds the status, the content type and the body. Only the kernel that was asked may answer.

The server's state is in `elara.service.http_server.status`.

## Good to know

- It listens on loopback only. [[tunnels-service]] can publish it, with TLS.
- GET and HEAD only, and one request per connection. Four more clients can wait; the next one gets a 503.
- The request must arrive in one TCP segment: it is not put together from several.
- A dynamic body is at most 8192 bytes and travels inside the message. The fields for a memory handle are left over from an older design and are ignored.
- Dynamic handlers stay loaded, 64 at most.
- URIs are limited to 96 bytes, and query strings to 256.
- A silent client is closed after 3 seconds, and a stalled transfer after 15.
- HTTPS shows up in the status record as port 443, but it does not exist.

## Where to start

- `elara-os/epa/app/service/http_server/entry.e@http_server_ingress`: both roles, from accept to reply.
- `elara-os/epa/app/service/http_server/http_dynamic_protocol.em@HttpDynamicRequest`: the contract for dynamic pages.
