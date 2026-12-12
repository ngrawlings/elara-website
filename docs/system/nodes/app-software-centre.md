---
kernel: elara.app.software_centre
title: Software Centre
group: apps
status: partial
summary: The store window: compares the local package repository with what is installed and runs the installer commands for you.
summary_es: La ventana de la tienda: compara el repositorio local de paquetes con lo instalado y ejecuta por ti las órdenes del instalador.
summary_de: Das Store-Fenster: Es vergleicht das lokale Paketarchiv mit dem Installierten und führt die Installationsbefehle für dich aus.
related: app-model, bin-eos, service-update, bin-sudo, lib-install, service-provisioning
app: software-centre
commit: 36742b3a8
---
## What it does

Lists packages, installs, updates and removes them, and installs system releases. It never touches installer files: everything it changes is changed by a command.

## How it works

A form app (see [[app-model]]) with six cards per page.

The list comes from two commands, run one after the other as child processes. `cat` prints the index of the local repository in `/var/lib/elara/repository`, and [[bin-eos]] `list` prints what is installed. [[lib-install]] merges both into one table and gives each package a state: available, installed, update available, or local only.

The repository is a cache on this machine. [[service-update]] fills it from the package server in the background, so the window itself never uses the network.

Actions run as `sudo` commands:

- **Install** and **Remove** call `eos`, with signatures required for installs.
- **Update** calls a script that removes the old version, installs the new one, and puts the old one back if that fails.
- **Update system** calls the system update script.

When [[bin-sudo]] asks for a password, the window shows a password row and sends what you type to the waiting command. `sudo` does the checking, and the app wipes its copy.

## Talk to it

To install something from a program or a script, use [[bin-eos]]. The launch key of this window is `softwarecentre`.

## Good to know

- One command runs at a time. A click while one runs explains that in the status line.
- The table holds 96 packages. Index lines that exceed its limits are counted as rejected, not cut.
- System components that the repository does not offer are hidden.
- The status line shows the command's own error text in two pieces of 32 bytes.
- The window is in English only.

## Where to start

- `elara-os/SOFTWARE_CENTRE.md`: the design, kept close to the code.
- `elara-os/epa/app/software_centre/software_centre.em@sw_start_install`: the commands and the password hand-over.
- `elara-os/epa/lib/install/catalogue.em@sc_cat_parse`: how the list is built.
