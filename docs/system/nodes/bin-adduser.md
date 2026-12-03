---
kernel: elara.bin.adduser
title: adduser
group: commands
status: working
summary: Creates a user account with its home directory, or a locked system account for a service.
summary_es: Crea una cuenta de usuario con su directorio personal, o una cuenta de sistema bloqueada para un servicio.
summary_de: Legt ein Benutzerkonto mit Home-Verzeichnis an oder ein gesperrtes Systemkonto für einen Dienst.
related: command-model, bin-useradd, bin-passwd, os-user, bin-eos
commit: 40117c5d4
---
## What it does

Asks [[os-user]] to create an account, then makes `/home/NAME` and its `Documents` folder and gives both to the new user. With `--system` it creates a locked account without a password, which is how [[bin-eos]] gives a service its own user.

## Usage

```text
adduser USER [PASSWORD]
adduser --system USER
```

## Good to know

Needs root: the user authority decides, not the command. Names are at most 16 bytes and passwords at most 128. `--system` prints `NAME:UID:GID` for scripts.
