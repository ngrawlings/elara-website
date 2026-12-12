---
kernel: elara.service.privileged
title: Privileged operations service
title_es: Servicio de operaciones privilegiadas
title_de: Dienst für privilegierte Vorgänge
group: services
status: working
summary: A root service that does a short fixed list of privileged jobs (power, provisioning server, logging others out, services) for the users its policy allows.
summary_es: Un servicio de root que realiza una breve lista fija de tareas privilegiadas (apagado, servidor de aprovisionamiento, cerrar otras sesiones, servicios) para los usuarios que su política permite.
summary_de: Ein root-Dienst, der eine kurze feste Liste privilegierter Aufgaben (Ein/Aus, Provisioning-Server, andere abmelden, Dienste) für die Benutzer erledigt, die seine Richtlinie zulässt.
related: os-user, os-shell, os-process, bin-shutdown, bin-reboot, bin-logoutall, bin-service, app-control-panel, service-service-manager
commit: 36742b3a8
---
## What it does

This is the one way a user who is not root shuts the machine down or restarts it, changes the provisioning server, logs out other sessions, or starts and stops a service. It runs as root, started at boot, and performs only these operations:

| Operation | Done as |
| --- | --- |
| shutdown, reboot | a power request to the system shell |
| package server: set an address, or back to the default | the package script, run as root |
| log out other sessions | [[bin-logoutall]] |
| service start, service stop | [[bin-service]] |

## How it works

A program finds the service through its published status record and sends a `PrivilegedOpRequest`: the operation and up to 64 bytes of argument. Who may ask for what is a policy file, read once at start, with one level per operation: *anyone*, *admin* (root or a member of group 0, the Users page's administrators; the service asks [[os-user]]) or *root*. Missing lines keep the defaults: shutdown and reboot for anyone, the rest for administrators. No password is asked; an administrator's session is trusted. The levels in force are published with the status.

The requester's owner always comes from the sender the VM stamped, never from the message. Every operation other than power is a command with a fixed program and arguments, launched through [[os-process]] as a child of this root service. The one piece of user text, a server address or a service name, is checked first (no spaces, no shell characters, a set length) and refused, never cut, when it does not fit. The answer, `PrivilegedOpResult`, says ok, denied, invalid, busy, failed (with the command's exit code), saved but the server did not answer, or not running.

## Good to know

- One operation at a time; a second request is answered busy.
- A reply goes only to the process that asked.
- A changed policy file takes effect when the service is next started.
- The command-line [[bin-shutdown]] and [[bin-reboot]] use it for users other than root. The desktop's own power buttons keep their direct path to the shell. The Control Panel's Updates page uses it to set the provisioning server.
- Its ingress is open to every process, so its fault handler recovers a malformed request without ending the service.

## Where to start

- `elara-os/epa/app/service/privileged/privileged_protocol.em@PrivilegedOpRequest`: the request, the operations and the levels.
- `elara-os/epa/app/service/privileged/entry.e@privileged_ingress`: deciding and performing.
- `elara-os/epa/app/service/privileged/privileged_ops.em@privileged_policy_parse`: the policy file.
