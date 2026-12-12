---
kernel: elara.bin.whoami
title: whoami
group: commands
status: working
summary: Prints the name of the user running it.
summary_es: Muestra el nombre del usuario que la ejecuta.
summary_de: Gibt den Namen des ausführenden Benutzers aus.
related: command-model, os-user, bin-sudo
commit: 36742b3a8
---
## What it does

Looks up the owner of its own process with [[os-user]] and prints the name. The owner is recorded by the system and cannot be changed by the program, so `sudo whoami` prints `root`.

## Usage

```text
whoami
```

## Good to know

When the lookup fails it prints the numeric user id and still exits with 0.
