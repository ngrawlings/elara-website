---
kernel: elara.os.security
title: Security authority
group: core
status: planned
summary: Placeholder for rights on individual objects. It serves no request yet, and nothing sends it one.
summary_es: Marcador de posición para los permisos sobre objetos concretos. Aún no atiende ninguna petición y nadie se las envía.
summary_de: Platzhalter für Rechte an einzelnen Objekten. Bearbeitet noch keine Anfrage, und niemand schickt ihm eine.
related: os-entry, os-user, os-process, os-filesystem
commit: 40117c5d4
---
## What it does

Nothing yet. The kernel runs and has a place for records of the form "this subject may do this to that object", but
every `SecurityRequest` is dropped and reported as unsupported. The message has no return address either.

Decisions about who may do what are made elsewhere today:

- which kernel may send to which worker: the `acl` block of the receiving kernel, enforced by the [[vm]]
- who a user is and whether a password is right: [[os-user]]
- which user a process runs as: [[os-process]]
- who may open or change a file: [[os-filesystem]]

## Good to know

The name suggests more than is there. If you are looking for the app that shows security advisories, that is
[[app-security-centre]].

## Where to start

- `elara-os/epa/registry/security/security_authority.e@kernel`: the whole kernel, about a hundred lines.
