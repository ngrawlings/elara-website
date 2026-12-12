---
kernel: elara.service.provisioning
title: Provisioning server
title_es: Servidor de aprovisionamiento
title_de: Provisionierungsserver
group: packages
app: provisioning-server
status: partial
summary: The Elara package repository: stores every published version and serves updates over HTTP.
summary_es: El repositorio de paquetes de Elara: guarda todas las versiones publicadas y sirve actualizaciones por HTTP.
summary_de: Das Elara-Paket-Repository: speichert jede veröffentlichte Version und liefert Updates über HTTP aus.
related: lib-store, lib-http, lib-install, service-update, tunnels-service
commit: 36742b3a8
---
## What it does

One Elara machine runs this service, and the others install and update from it. It keeps every version of every `.eos` bundle, a register of package and kernel ids, the system release channels, security findings and recalls, and crash reports. It is a separate package, not part of the system image, and you install the first server by hand.

## How it works

The service is an engine with a thin shell. The engine does no input or output: it is fed TCP events and finished file operations, and it answers with the next thing to do. The worker in `entry.e` carries those out through [[os-tcp]] and [[os-filesystem]]. That is why the whole server can be tested with scripted input.

**Publishing.** A bundle is received, hashed and opened with the installer's own libraries. Its signatures are verified, its install script is parsed and its kernel ids are read. The first signer of a package id owns it, and a version can never be replaced. The file is stored under its SHA-256, then the index records are appended. The package record comes before the log entry, and it is what makes the version visible.

**Storage.** Index files only grow. Each record has its own checksum, and a half-written last record is skipped and overwritten, so a crash costs at most the record being written. All of it lives in `/var/lib/provisioning`, owned by a locked account.

## Talk to it

It is an HTTP/1.1 interface with JSON, on port 880. That port is privileged: [[os-tcp]] lets only root, the system image or this server listen on it, so [[service-update]] can trust whatever answers there.

| Request | Purpose |
| --- | --- |
| `GET /healthz` | Is it running? |
| `GET /v1/packages/<id>` | All versions of a package |
| `GET /v1/artifacts/<id>@<version>` | Download a bundle |
| `GET /v1/blobs/<sha256>` | Download by hash |
| `POST /v1/packages` | Publish a signed bundle |
| `GET /v1/uploads/<n>` | The outcome of an asynchronous upload |
| `POST /v1/updates/plan` | Plan an update with its dependencies |
| `GET /v1/system/<channel>/next?installed=<n>` | The next system release for a machine |
| `GET /v1/advisories?since=<n>` | Signed recall notices |

Withdrawing a version and reserving an id need a signed request.

Checking a large upload can take longer than a firewall or tunnel keeps a silent connection open. An upload that sends `Prefer: respond-async` is therefore answered 202 with an upload number as soon as its check starts; `GET /v1/uploads/<n>` answers 202 while it runs and then gives the real answer. Only the latest outcome is kept. Without the header the upload is answered when it is done, as before. On a client machine, `elara-os/etc/packages/elara-get.sh@sync` and `elara-os/etc/system-update/elara-update.sh@apply_release` use this interface with [[bin-curl]].

Counters are published in `elara.service.provisioning.status`.

## Good to know

- It speaks plain HTTP and listens on loopback. The network reaches it through a TLS tunnel of [[tunnels-service]].
- Requests are served one at a time, and up to 16 connections can be open. A client that stops reading no longer holds up the others, and a slow download is given up when another request is waiting.
- Only one upload may run at a time. The bundle, at most 256 MiB by default, is held in memory while it is inspected. The upload must average at least 8 KB/s.
- A complete upload is never thrown away because its connection closed: its check goes on, and the result shows in the index.
- The stores of crash reports and security findings are rolling windows: when full, the oldest reports and decided findings make room for new ones.
- `/v1/packages/resolve` and `/v1/developers/…` answer "not implemented".
- The signing root in use is still a mock one.
- Some source notes still call every publisher "anonymous". The code requires signed bundles.

## Where to start

- `elara-os/PROVISIONING_SERVER.md`: the interface and the storage format.
- `standalone-apps/provisioning/service/entry.e@provisioning_service_ingress`: the worker around the engine.
- `standalone-apps/provisioning/service/prov_core.em@pv_routes`: routes and the engine's main loop.
- `standalone-apps/provisioning/README.md`: building it and making the first server.
