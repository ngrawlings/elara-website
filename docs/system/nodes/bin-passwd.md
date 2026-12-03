---
kernel: elara.bin.passwd
title: passwd
group: commands
status: working
summary: Sets the password of an account.
summary_es: Establece la contraseña de una cuenta.
summary_de: Setzt das Passwort eines Kontos.
related: command-model, bin-adduser, os-user
commit: 40117c5d4
---
## What it does

Sends the user name and the new password to [[os-user]], which checks who is asking and stores it.

## Usage

```text
passwd USER PASSWORD
```

## Good to know

The password is an argument, not a prompt, so it appears on the command line. Root is required. The limit is 16 bytes for the name and 128 for the password.
