---
library: lib/install
title: lib/install
group: libraries
status: working
summary: The rules of installing: versions, dependencies, the software catalogue and recall notices.
summary_es: Las reglas de la instalación: versiones, dependencias, el catálogo de software y los avisos de retirada.
summary_de: Die Regeln der Installation: Versionen, Abhängigkeiten, Softwarekatalog und Rückrufhinweise.
related: bin-eos, os-process, app-software-centre, service-update
commit: 40117c5d4
---
## What it does

The decisions behind installing software, without the file work. [[bin-eos]] uses it to install, [[os-process]] to find an app's libraries when it starts, [[app-software-centre]] to show what can be updated, and [[service-update]] and [[service-provisioning]] to check notices and releases.

## Talk to it

- `ver_parse`, `ver_valid`: version numbers such as `1.2.0` and ranges such as `>=1.0 <2.0`.
- `res_decide`: should a dependency come from the system or from the package?
- `man_begin`, `man_parse`: write and check an installed app's manifest.
- `sc_cat_init`, `sc_cat_parse`, `sc_cat_state`: the catalogue and what the user can do with each entry.
- `rn_verify`, `cs_verify`: signed recall notices and release statements.
- `dep_require`, `dep_optional`: for an app, find a library it depends on.

## Good to know

Nothing here touches a file or starts a process, so every rule can be tested alone. The catalogue holds up to 96 packages. An app should include only `elara-os/epa/lib/install/dep.em@dep_require`; the other files are for the installer.

## Where to start

- `elara-os/INSTALLATION_SUBSYSTEM.md`: the full design.
