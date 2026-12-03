---
kernel: elara.bin.sudo
title: sudo
group: commands
status: working
summary: Run a command as root after checking /etc/sudoers and the user’s password.
summary_es: Ejecuta un comando como root tras comprobar /etc/sudoers y la contraseña del usuario.
summary_de: Einen Befehl als root ausführen, nachdem /etc/sudoers und das Passwort des Benutzers geprüft wurden.
related: command-model
commit: 40117c5d4
---
## What it does

Run a command as root after checking /etc/sudoers and the user’s password.

## Usage

```text
sudo <command> [arguments]
```

## Good to know

There are no -u, -i or -s flags.
