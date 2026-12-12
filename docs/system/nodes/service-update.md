---
kernel: elara.service.update
title: Update service
group: services
status: partial
summary: Keeps the local package cache fresh, checks for security recalls and asks the server for update plans.
summary_es: Mantiene al día la caché local de paquetes, busca retiradas de seguridad y pide planes de actualización al servidor.
summary_de: Hält den lokalen Paket-Cache aktuell, prüft auf Sicherheitsrückrufe und fragt den Server nach Update-Plänen.
related: app-software-centre, bin-eos, service-provisioning, os-shell, lib-install
commit: 36742b3a8
---
## What it does

This root service is the machine's regular contact with its package server, [[service-provisioning]]. It does three jobs, and none of them installs anything directly: downloads and installation are done by scripts that end in [[bin-eos]], which checks the signatures.

## How it works

**Cache refresh.** Two minutes after start and then every fifteen minutes it launches `/usr/bin/sh` as a root child to run `elara-get.sh sync`. The script mirrors the packages of the configured server into `/var/lib/elara/repository` and notes which system release is on offer. [[app-software-centre]] lists that directory.

**Security recalls.** Two minutes after start, every six hours, and when a session starts, it fetches signed notices from the server. Each one is verified against the system-update authority and the local revocation list. A notice counts only if exactly the recalled version is installed. It is then saved in `/var/lib/elara/recalls` and published in `elara.service.update.recalls`, and the session shell shows a dialog. "Update now" makes the service run the fixed recall script for that package.

**Update plans.** A client can send a list of components and gets back how many items an update would have, what is missing or in conflict, and whether a restart is needed.

Network exchanges run one at a time over [[os-dns]] and [[os-tcp]].

## Talk to it

Send to `elara.service.update`, worker 1:

- `UpdateServiceAdvisoryCheckRequest` starts a recall check. With the subscribe flag, a session shell also hears about later timed checks.
- `UpdateServiceRecallApplyRequest` applies a listed recall. Only a session shell or root may ask.
- `UpdateServiceFindingReport` sends a validation finding from the Security Test Centre to the server.
- `UpdateServiceOnlineCheckRequest` asks for a plan, for at most eight components.

Every request gets a matching result at the sender's own process. While another exchange runs, a plan or finding is answered `busy`; a recall check waits for its turn.

## Good to know

- Plans are counted, not carried out. No program in the system source sends a plan request today; app updates use the same server interface from a script.
- Its own connections use plain HTTP, by default to [[service-provisioning]] on the same machine at port 880. Only root, the system image or the provisioning server may listen on that port, so the service can trust the answer. A TLS endpoint is refused. The scripts use [[bin-curl]], which can do HTTPS, with the server in `/etc/elara/package-server`.
- A request must fit one 1460-byte segment; a response may be 64 KiB.
- Installing a new system release is not started here. See the flow "Update the system".

## Where to start

- `elara-os/epa/app/service/update_service/entry.e@update_service_ingress`: the worker, its timers and the child command.
- `elara-os/epa/app/service/update_service/update_service_recall.em@ur_take_advisories`: notices, the kept list and what applies.
- `elara-os/etc/packages/elara-get.sh@sync` and `elara-os/etc/system-update/elara-update.sh@apply_release`: what is actually run.
- `elara-os/UPDATE_SERVICE.md`: result codes and limits.
