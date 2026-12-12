---
kernel: elara.bin.logoutall
title: logoutall
group: commands
status: working
summary: Sends every signed-in session back to its login with an "updating" notice, so the next login runs what was just installed. Root only.
summary_es: Devuelve todas las sesiones abiertas a su pantalla de acceso con un aviso de actualización, para que el siguiente acceso use lo recién instalado. Solo root.
summary_de: Schickt jede angemeldete Sitzung mit einem Update-Hinweis zurück zur Anmeldung, damit die nächste Anmeldung das gerade Installierte nutzt. Nur für root.
related: command-model, os-shell, os-process, app-mvc-app, service-privileged
commit: 36742b3a8
---
## What it does

Nothing is replaced inside a running session. An update is installed first (a new team app definition, a new image, a package), and then this command ends everyone's desktop. Each login screen shows "Updating - please log in again" in place of its prompt until a name is typed, and the next login runs the new version. Work typed into a form and not yet saved is lost, as with any sign-out.

## Usage

```text
logoutall
```

## How it works

The command walks the process table through [[os-process]], one query at a time, and picks out the session shells: processes from an attested system image running the `elara.os.shell` kernel. A name alone proves nothing, since any program can name a kernel. Each shell gets a `ShellSessionEndRequest`. The shell checks again that the sender is root, and ignores the request when nobody is signed in there. At the end the command says how many sessions it asked.

## Good to know

- Root only; anyone else gets "root required". A user the policy allows can have it run through [[service-privileged]] ("log out other sessions").
- It is the update step of [[app-mvc-app]] team apps.

## Where to start

- `elara-os/epa/app/cli/logoutall/entry.e@logoutall_query_ingress`: the process walk and the requests.
