---
library: lib/script
title: lib/script
group: libraries
status: working
summary: Elara Script: reads and runs the install scripts inside .eos packages.
summary_es: Elara Script: lee y ejecuta los scripts de instalación de los paquetes .eos.
summary_de: Elara Script: liest die Installationsskripte in .eos-Paketen und führt sie aus.
related: bin-eos, lib-install, service-provisioning
commit: 40117c5d4
---
## What it does

The small language of `run.es`, the script that installs and removes a package. The library parses a script and then runs it, but never touches a file itself: each step comes back as an effect, such as copy this file or register this command, which the host program carries out or refuses.

## Talk to it

`es_load` parses the text into one state block and reports errors with a line number. `es_header_bundle`, `es_header_version` and the others of that family read the header without running anything. To run, call `es_var_set` for variables such as `APP_HOME` and `es_begin` with the name of a block such as `install`. Then call `es_step` for the next effect and `es_resume` with its outcome, until it is done.

## Good to know

Paths are expanded and checked against what a script may touch before the host sees them. There are no loops, functions or access to other programs. Limits: 512 statements, 64 variables, 1024 bytes per line. [[bin-eos]] is the host on a computer; [[service-provisioning]] only reads the headers of uploaded packages.

## Where to start

- `elara-os/ELARA_SCRIPT.md`: the language.
