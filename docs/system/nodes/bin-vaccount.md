---
kernel: elara.bin.vaccount
title: vaccount
group: commands
status: working
summary: Manages virtual accounts (many login names on one real account) and locks an account to one login/desktop pair. Root only.
summary_es: Gestiona cuentas virtuales (muchos nombres de acceso sobre una sola cuenta real) y limita una cuenta a un par de acceso y escritorio. Solo root.
summary_de: Verwaltet virtuelle Konten (viele Anmeldenamen auf einem echten Konto) und bindet ein Konto an ein Anmelde-/Desktop-Paar. Nur für root.
related: command-model, os-user, service-indexed-records, app-mvc-app, bin-adduser, service-desktop-manager-registry
commit: 36742b3a8
---
## What it does

A team app with many members does not need a system account per member. It needs one real account that the app runs as, and a row per member. A member types their own name and password, and [[os-user]] signs the mapped real account in. The same row can lock a name, virtual or real, to one login/desktop pair, so an account can be kept inside a single app whose desktop has no file manager, terminal or Start menu.

The rows live in [[service-indexed-records]], in its account namespace, which only root's processes and the user authority can read or write. This command edits them.

## Usage

```text
vaccount add NAME ACCOUNT PASSWORD [PAIR]   a virtual account that signs ACCOUNT in
vaccount passwd NAME PASSWORD
vaccount lock NAME PAIR | unlock NAME
vaccount disable NAME | enable NAME
vaccount set NAME FIELD [VALUE]             a field of the deployment's own
vaccount show NAME                          the row, without the password hash
vaccount config [TABLE ACCOUNT PASSWORD PAIR DISABLED]
```

`config` shows or sets which table and which field names the login uses, for a deployment that already has a naming of its own. The Users page of the Control Panel has the same setting.

## How it works

Every command reads the mapping first, then the row, changes the one field and writes the row back, so its other fields stay. A password is stored as a salted PBKDF2 hash, the same form as `/etc/shadow`, with the salt from [[os-entropy]]. `add` asks the user authority for the real account and refuses a name that is a real account (the row would shadow it), an account that does not exist, root, and a pair that is not installed. One request is outstanding at a time, and each reply is taken only from the kernel it was asked of.

## Good to know

- Root only.
- The password is an argument, so it appears on the command line.
- The store has no delete: `disable` makes a row refuse every login.
- A change to the mapping does not move rows: rows written under the old names are no longer found.

## Where to start

- `elara-os/epa/app/cli/vaccount/entry.e@vaccount_work_ingress`: the commands, step by step.
- `elara-os/epa/app/cli/vaccount/entry.e@vaccount_row_set`: changing one field of a row.
