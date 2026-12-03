---
title: How commands work
title_es: Cómo funcionan las órdenes
title_de: Wie Befehle funktionieren
group: commands
status: working
summary: What every command-line program shares: how it is started, how text flows in and out as messages, and how it ends.
summary_es: Lo que comparten todos los programas de línea de órdenes: cómo se inician, cómo entra y sale el texto en mensajes y cómo terminan.
summary_de: Was alle Befehle gemeinsam haben: wie sie gestartet werden, wie Text als Nachrichten hinein- und hinausfließt und wie sie enden.
related: bin-bash, bin-sh, os-process, app-terminal, service-sshd, std-common
commit: 40117c5d4
---
## What it does

A command is a small kernel of its own that is started for one job and then ends. There are no system calls, file descriptors or pipes: the command line, the input, the output and the exit code are all messages. Any program that speaks them can run commands. [[bin-bash]], [[bin-sh]], [[bin-xargs]], [[bin-sudo]] and [[service-sshd]] do.

## How it works

1. The caller asks [[os-process]] to launch a path with `ProcessPathLaunchRequest`. The reply, `ProcessPathLaunchResult`, holds the new process number.
2. The caller sends that process a `CommandStartRequest`: the command line, the working directory, and the process and worker to use for output, errors and input.
3. The command sends its text as `CommandStdoutEvent`, at most 512 bytes each. Errors use the same message with another stream number. Input arrives as `CommandStdinEvent`; a flag marks the end.
4. It finishes with one `CommandExitEvent`, then asks [[os-process]] to end it. 0 means success, 1 an error, 126 that the program could not be run, 127 that it was not found.

Every message repeats the `request_id` of the start, so the caller knows which command it belongs to.

## Talk to it

Send the start to worker 0. That means "the worker your access list opens to me", and it is safer than assuming a number. A command accepts one start, and only from the process that launched it.

To write a command, answer these messages. [[bin-echo]] is a complete small example, and the developer guide explains a similar one line by line.

## Good to know

- The command line is raw text of at most 256 bytes. Each program splits it into words itself. The working directory is at most 120 bytes.
- There are no environment variables. [[bin-bash]] fills in `$HOME`, `$USER` and `$PWD` before it starts a program.
- About thirty file and text tools, from [[bin-ls]] to [[bin-sed]], share one framework. The engine does all messaging: files, timers, output, child programs. The tool is a function that returns its next step. The engine buffers 256 KiB of output and 1 MiB of input, and tools usually load whole files, so very large data is cut off or refused.
- Every command has a fault handler. It recovers from a bad message and ends the program when a fault keeps repeating. A command that dies without its exit event leaves the caller waiting.

## Where to start

- `elara-os/epa/app/cli/command_protocol.em@CommandStartRequest`: the four messages and the exit codes.
- `elara-os/epa/app/cli/util/util_engine.em@util_command_ingress` and `elara-os/epa/app/cli/util/util_base.em@util_args_parse`: the shared framework.
- `elara-os/epa/app/cli/util/tools/head.em@util_prepare`: a typical tool.
- `elara-os/epa/app/cli/echo/entry.e@echo_command_ingress`: a command without the framework.
