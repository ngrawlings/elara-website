---
kernel: elara.os.registry
title: Registry
group: core
status: partial
summary: Keeps the list of partitions and mounts, and publishes the mounts so the filesystem can route a path.
summary_es: Guarda la lista de particiones y montajes, y publica los montajes para que el sistema de archivos sepa a dónde va cada ruta.
summary_de: Führt die Liste der Partitionen und Einhängepunkte und veröffentlicht sie, damit das Dateisystem einen Pfad zuordnen kann.
related: os-entry, os-filesystem, os-partition-io
commit: 40117c5d4
---
## What it does

The registry is the catalogue of what is mounted where. Its one working product is the mount list that
[[os-filesystem]] reads to decide which file system an absolute path belongs to.

It also receives a note each time an authority registers with [[os-entry]]. That only raises a generation number today.

## How it works

[[os-entry]] sends `RegistryPartitionRegistration` and `RegistryMountRegistration` while it brings up the drives. The
[[host]] may send the same messages when a drive is attached later.

Each mount is written to one of eight shared records, `elara.registry.mount.0` to `.7`. The registry creates all eight
empty at start, so no other program can claim one of the names first, and only the filesystem may read them. When an app
opens `/data/file`, the filesystem compares the start of the path with the mounts, takes the longest match and cuts it off.

A second registration of the same mount id updates its own record. Only entry may register the root mount.

## Talk to it

You do not need to. To find out where a file lives, open it through [[os-filesystem]]. The registry sends no replies
at all: none of its request types has a return address, and the status request answers nothing.

## Good to know

- The `/proc` tree that the protocol and older documents describe (`/proc/mounts`, `/proc/meminfo` and so on) is a
  design. No request can read a path from it, and the functions that should store authority records store nothing.
- Limits: 8 mounts, 64 partitions. Registering more is refused and reported.
- Do not confuse it with the VM's own table of running kernels. This is a list kept in E code for the OS.

## Where to start

- `elara-os/epa/registry/registry_authority.e@register_mount`: `register_mount` is the part that matters.
- `elara-os/epa/registry/registry_protocol.em@RegistryMountRegistration`: the registrations.
- `docs/ELARA_OS_OVERVIEW.md`: says which parts of the tree are planned.
