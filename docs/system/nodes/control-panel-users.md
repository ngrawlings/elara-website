---
kernel: elara.control_panel.users
title: Users tool
group: apps
status: working
summary: The process behind the Users page in Settings: looks up accounts, changes passwords and switches administrator rights.
summary_es: El proceso tras la página Users de Settings: busca cuentas, cambia contraseñas y activa o quita los permisos de administrador.
summary_de: Der Prozess hinter der Seite Users in Settings: Er sucht Konten, ändert Passwörter und schaltet Administratorrechte um.
related: app-model, app-control-panel, os-user
app: control-panel
commit: 40117c5d4
---
## What it does

Does the account work for the Users page and nothing else. It has no window: [[app-control-panel]] draws the page from the status this tool reports.

## How it works

The Control Panel launches it by path and sends `ControlPanelToolHostAttach`. The tool accepts that only from the process that launched it, and afterwards takes commands only from that host.

Every command starts with a lookup of the typed name at [[os-user]], so the action applies to the account that exists now. Then the tool asks for group membership, changes it, or sets the password. *Administrator* means membership of group 0; *Standard* means not being in it.

After each step it sends `ControlPanelToolFrame` back: a status, the selected user and the role. Replies are matched to the command they belong to, so a late one cannot change the target.

## Good to know

- One command runs at a time.
- The decision whether a change is allowed is made by the user authority, from the sender's real identity.
- A role change has no acknowledgement in the protocol. The tool reports the new role as soon as it has sent the request.
- User names are up to 16 bytes, passwords up to 128.

## Where to start

- `elara-os/epa/app/control_panel/tools/users/entry.e@kernel`: the whole tool.
- `elara-os/epa/app/control_panel/control_panel_protocol.em@ControlPanelToolHostAttach`: the messages shared with the host.
