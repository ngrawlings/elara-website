---
kernel: elara.control_panel.users
title: Users tool
group: apps
status: working
summary: The process behind the Users page in Settings: looks up accounts, changes passwords, switches administrator rights and edits the virtual login mapping.
summary_es: El proceso tras la página Users de Settings: busca cuentas, cambia contraseñas, activa o quita los permisos de administrador y edita la asignación de inicios de sesión virtuales.
summary_de: Der Prozess hinter der Seite Users in Settings: Er sucht Konten, ändert Passwörter, schaltet Administratorrechte um und bearbeitet die Zuordnung virtueller Anmeldungen.
related: app-model, app-control-panel, os-user, bin-vaccount, service-indexed-records
app: control-panel
commit: 36742b3a8
---
## What it does

Does the account work for the Users page and nothing else. It has no window: [[app-control-panel]] draws the page from the status this tool reports.

## How it works

The Control Panel launches it by path and sends `ControlPanelToolHostAttach`. The tool accepts that only from the process that launched it, and afterwards takes commands only from that host.

Every command starts with a lookup of the typed name at [[os-user]], so the action applies to the account that exists now. Then the tool asks for group membership, changes it, or sets the password. *Administrator* means membership of group 0; *Standard* means not being in it.

After each step it sends `ControlPanelToolFrame` back: a status, the selected user and the role. Replies are matched to the command they belong to, so a late one cannot change the target.

**Virtual login mapping.** The page also has a section for the virtual accounts of [[bin-vaccount]]: which table of the records store holds the login rows, and what the account, password, pair and disabled fields of a row are called. The host sends `ControlPanelVirtualLoginConfig` to load or save; the tool reads or writes the mapping row through [[service-indexed-records]] and answers with a status and the names as stored. It validates the names itself, whatever the page sent. Only a root-owned process may use that part of the records store, so a tool not running as root answers "denied" without asking.

## Good to know

- One command runs at a time.
- The decision whether a change is allowed is made by the user authority, from the sender's real identity.
- A role change has no acknowledgement in the protocol. The tool reports the new role as soon as it has sent the request.
- User names are up to 16 bytes, passwords up to 128.

## Where to start

- `elara-os/epa/app/control_panel/tools/users/entry.e@kernel`: the whole tool.
- `elara-os/epa/app/control_panel/control_panel_protocol.em@ControlPanelToolHostAttach`: the messages shared with the host.
- `elara-os/epa/app/control_panel/tools/users/entry.e@control_panel_users_vl_put`: saving the mapping row.
- `elara-os/VIRTUAL_ACCOUNTS.md`: what virtual accounts and pair locks are.
