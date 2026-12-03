---
kernel: elara.app.gsudo
title: Run as root (gsudo)
group: session
status: working
app: run-as-root
summary: Shows a password window and asks the process authority to start one program as root.
summary_es: Muestra una ventana de contraseña y pide a la autoridad de procesos que inicie un programa como root.
summary_de: Zeigt ein Passwortfenster und bittet die Prozess-Befugnis, ein Programm als root zu starten.
related: bin-sudo, os-process, os-user, app-firewall
commit: 40117c5d4
---
## What it does

gsudo is the graphical counterpart of [[bin-sudo]]. Another program starts it with a target, and the user sees exactly which program is going to run as root before typing a password. [[app-firewall]] uses it for its "Unlock" button.

## How it works

gsudo is started like a command, so it receives a `CommandStartRequest` with its arguments, but it shows a window like an app. Then it goes through fixed steps:

1. Look up the calling user at [[os-user]].
2. Read `/etc/sudoers` and check that the user is listed.
3. Show the window with the full target path and wait for the password.
4. Send a `UserAuthRequest` to [[os-user]].
5. On success, send the target to the sudo launch worker of [[os-process]], which starts it as root.

Replies count only in the step that expects them.

## Talk to it

Launch `/elara/system/gsudo.epa.bin` through [[os-process]], then send the new process a `CommandStartRequest`. The target is an absolute path or an app key. Errors are written to the stderr route you give, and the result arrives as the command's exit. The command model is described in [[command-model]].

## Good to know

- A path over 120 bytes, or one with control characters, is refused, because the window must show the exact program.
- A wrong password does not end gsudo; the user can try again until the window is closed.
- Only the first 512 bytes of `/etc/sudoers` are read.

## Where to start

- `elara-os/epa/app/gsudo/entry.e@kernel`: the whole program.
- `elara-os/epa/app/firewall/entry.e@firewall_launch_gsudo`: a caller, from the "Unlock" click to the result.
