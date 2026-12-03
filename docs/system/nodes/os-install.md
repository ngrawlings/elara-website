---
kernel: elara.os.install
title: Install authority
group: core
status: working
summary: Makes file changes on behalf of eos in places that even root cannot write to.
summary_es: Hace cambios en archivos por encargo de eos en lugares donde ni siquiera root puede escribir.
summary_de: Ändert im Auftrag von eos Dateien an Stellen, an die selbst root nicht schreiben darf.
related: bin-eos, os-filesystem, os-process, lib-install
commit: 40117c5d4
---
## What it does

Installed apps, their manifests, the launch index and the system's own programs belong to a special owner, the kernel
(user number -2), which ranks above root. Root can read them, but not change them. This authority is the one way in:
it takes the file requests of the installer, [[bin-eos]], and sends them on to [[os-filesystem]] as a system kernel.

## How it works

1. `eos`, run as root, sends an ordinary file request here instead of to the filesystem: open, create, delete, rename,
   or change of owner and mode.
2. The authority asks [[os-process]] which file the sending process was started from. The request waits meanwhile.
3. If the sender is root and was started from `/usr/bin/eos`, the request is passed on. That program is itself
   kernel-owned, so root can run it but not replace it. The result of the check is remembered for a while.
4. The request keeps the reply address of `eos`. The filesystem answers `eos` directly, and an opened file belongs to
   `eos`, which then reads and writes it without going through here.

The authority does not judge packages. Checking the bundle, its signatures and its dependencies is the job of `eos`.

## Talk to it

You cannot, unless you are `eos`. To install something from your own program, launch `/usr/bin/eos` as a command, the
way [[app-software-centre]] does.

## Good to know

- A refused request gets no reply. `eos` checks for root itself first and explains the problem to the user.
- Only one request can wait for the check at a time.
- `eos` without root (`list`, `info`, `verify`) talks to the filesystem directly, with the rights of the user.
- The map may show `eos` sending only to the filesystem: the route here is switched on when `eos` is built.

## Where to start

- `elara-os/epa/registry/install/install_authority.e@install_fs_ingress`: two workers, the request and the check.
- `elara-os/INSTALLATION_SUBSYSTEM.md`, section 11: the kernel owner and why it exists.
