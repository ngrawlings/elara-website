---
kernel: elara.bin.useradd
title: useradd
group: commands
status: working
summary: Creates a user account; the same program as adduser under its other usual name.
summary_es: Crea una cuenta de usuario; el mismo programa que adduser con su otro nombre habitual.
summary_de: Legt ein Benutzerkonto an; dasselbe Programm wie adduser unter dem anderen üblichen Namen.
related: command-model, bin-adduser, bin-passwd, os-user
commit: 40117c5d4
---
## What it does

Creates an account through [[os-user]]. It is built from the same source as [[bin-adduser]], `elara-os/epa/app/cli/account_common.em@account_command_ingress`, with a different kernel id, and does the same work, home directory included.

## Usage

```text
useradd USER [PASSWORD]
useradd --system USER
```

## Good to know

Needs root. The password may be left out. The options of `useradd` on other systems, such as `-m`, do not exist.
