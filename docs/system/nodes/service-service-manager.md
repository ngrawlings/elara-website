---
kernel: elara.service.service_manager
title: Service manager
group: services
status: working
summary: Starts the boot services listed in /etc/services.json, each as its own user, and retries failures.
summary_es: Inicia los servicios de arranque de /etc/services.json, cada uno con su usuario, y reintenta los que fallan.
summary_de: Startet die Boot-Dienste aus /etc/services.json, jeden unter seinem Benutzer, und versucht Fehlstarts erneut.
related: bin-service, os-process, os-user, bin-eos, host
commit: 36742b3a8
---
## What it does

It brings up the background services at boot. It reads `/etc/services.json`, has [[os-process]] launch every entry marked `boot`, asks each new process to start, and tries again later when one fails. It is not a running supervisor: once a service has reported that it started, the manager does not watch it.

## How it works

The manager runs at the fixed process id 4 and begins by sending itself a start request. Then, one service at a time and in file order:

1. If the entry names a `user`, [[os-user]] looks up its uid. A user that does not exist means the service is not launched; it never falls back to root.
2. The manager walks the process table. If the same executable already runs under the right owner, it takes over that process id and launches nothing.
3. Otherwise [[os-process]] launches the file as that owner. The owner is fixed at launch.
4. The launch result triggers two things: a `ServiceStartRequest` to the new process, and the launch of the next service.

A failed lookup, launch or start arms a retry timer when the entry asks for one. When the last boot service has been launched, the manager tells the [[host]] that this boot worked. That message is what makes a new system kernel permanent after an update.

## Talk to it

You rarely talk to it. `service start`, `service stop` and [[bin-eos]] do not go through the manager: [[bin-service]] reads the same file and asks [[os-process]] itself. The shared code keeps both paths alike.

To write a service, accept `ServiceStartRequest` on worker 1, do your set-up, and answer `ServiceStartResult` to the process and worker it names. Accept `ServiceStopRequest` the same way.

An entry in the file (`elara-os/etc/services.json@indexed_records` is one) is an object under the service's name:

- `path`: the executable to launch. A boot entry without it is skipped.
- `boot`: whether the manager launches it at boot.
- `user`: optional, the account that owns the process. Without it the service runs as root.
- `pid`: optional, a fixed process id to ask for.
- `retry`: an object with `enabled` and `seconds`, the wait before a failed service is tried again.

Packages should not edit the file. Their install script says `register service` and [[bin-eos]] writes the entry.

Its one other request is `BootKernelSlotArmRequest`, used by system updates and taken only from root.

## Good to know

- The file may be 4096 bytes long and the table holds 16 boot services. What does not fit is skipped and reported.
- A missing or broken file is not an error: the manager runs with no services.
- A change to the file takes effect at the next boot, or through the `service` command.
- A disk keeps its own `/etc/services.json` when the system is updated, so new default services do not appear by themselves.

## Where to start

- `elara-os/epa/app/service/service_manager/entry.e@kernel`: the whole manager.
- `elara-os/epa/app/service/service_owner.em@service_owner_lookup_user`: user lookup and launch, shared with the `service` command.
- `elara-os/epa/app/service/service_protocol.em@ServiceStartRequest`: the messages every service speaks.
- `elara-os/etc/services.json@services`: the default list.
