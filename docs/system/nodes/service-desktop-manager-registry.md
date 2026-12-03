---
kernel: elara.service.desktop_manager_registry
title: Desktop manager registry
title_es: Registro de gestores de escritorio
title_de: Desktop-Manager-Verzeichnis
group: session
status: partial
summary: Finds at boot which login screen and desktop are installed and publishes the pair for the shell.
summary_es: Busca al arrancar qué pantalla de acceso y qué escritorio hay instalados y publica la pareja para el shell.
summary_de: Ermittelt beim Start, welcher Anmeldebildschirm und Desktop installiert sind, und veröffentlicht das Paar für die Shell.
related: os-shell, app-login-standard, app-desktop-standard, os-filesystem
commit: 40117c5d4
---
## What it does

A login screen and a desktop belong together as a pair. This service lists the installed files, reads the configured names and publishes the result, so that the shell does not need to know file names. The standard pair is the only one today.

## How it works

It runs once at boot, as a chain of file requests to [[os-filesystem]]:

1. List `/elara/system` and look for the two files of the standard pair.
2. Read `/etc/desktop_manager.conf`, which holds up to two names, one per line.
3. Publish two shared records: `elara.os.desktop_manager_registry.active_pair` and `elara.os.desktop_manager_registry.routes`.

## Talk to it

There is no request to send. Read the two records. A `ready` value of 0 means that the scan has not finished; [[os-shell]] then uses the standard pair.

## Good to know

- The configured choice has no effect yet. The active pair is always the standard one, and the shell also accepts only that.
- A missing configuration file does not stop the boot.
- The configuration is read to 64 bytes and a name is cut at 16 bytes.
- The records are made at boot and not refreshed later.

## Where to start

- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_registry.e@desktop_manager_registry_ingress`: the scan.
- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_registry_protocol.em@DesktopManagerRegistryState`: the two records.
