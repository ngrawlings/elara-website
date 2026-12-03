---
kernel: elara.os.system_logger
title: System logger
group: core
status: partial
summary: Collects log lines from every kernel, passes them to the host log and controls how much is logged.
summary_es: Recoge las líneas de registro de todos los núcleos, las pasa al registro del host y controla cuánto se registra.
summary_de: Sammelt Protokollzeilen aller Kernel, reicht sie an das Host-Protokoll weiter und steuert, wie viel protokolliert wird.
related: std-common, bin-loglevel, host, os-filesystem
commit: 40117c5d4
---
## What it does

When E code calls `exlog(...)`, the line ends up here and from here in the log of the [[host]]. The logger also holds
the switches: logging on or off, and a level for each type of message.

## How it works

The `exlog` functions are part of [[std-common]]. They first look at the shared record `elara.os.exlog.config`, so a
switched-off log costs no message. If logging is on, they send the text as a `SystemLogAppendRequest`, and the logger
hands the same message to the host.

Typed messages (`exlogt`) also look at `elara.os.exlog.levels`. Everyone can read both records; only the logger writes
them.

## Talk to it

Do not send the message yourself. Include the `exlog` part of [[std-common]] and call `exlog("text {}", value)`.

To change a level, use [[bin-loglevel]] as root. The message behind it is `SystemLogLevelSetRequest`; it and
`SystemLogControlRequest` are accepted only from the host or a process owned by root. None of these requests is answered.

## Good to know

- **The log is not kept on disk.** `/var/log/dmesg` receives one fixed line per start, as proof that writing works.
  Everything else exists only in the host log.
- A line is at most 512 bytes.
- Ordinary processes have a budget: 16 lines and 1 MiB per second for each user. Lines over it, and lines that contain
  a line break or control character, vanish without a report, because reporting would log again.
- The level table has room for 16 types. Another one is refused.

## Where to start

- `elara-os/epa/diagnostics/system_logger.e@system_log_append_ingress`: three workers, one each for lines, switches and levels.
- `libElaraParallelAssembly/e/stdlib/common/exlog.em@exlog`: the side your program uses.
