---
kernel: elara.app.ide
title: Elara IDE
group: apps
status: working
summary: The development window: editor, project tree, git, tasks and builds. The heavy work is done by command-line tools it runs.
summary_es: La ventana de desarrollo: editor, árbol del proyecto, git, tareas y compilación. El trabajo pesado lo hacen las órdenes que ejecuta.
summary_de: Das Entwicklungsfenster: Editor, Projektbaum, Git, Aufgaben und Builds. Die schwere Arbeit erledigen Befehle, die es startet.
related: app-model, bin-epa-builder, bin-git, bin-elara-cert, bin-claude, lib-autoproject, app-text-editor
app: elara-ide
commit: 36742b3a8
---
## What it does

Edits, builds and tracks Elara projects. It is the largest app in the tree, but most of it is views. Compiling, version control and certificates belong to the same commands you can type in a terminal.

## How it works

The window is drawn by hand (see [[app-model]]), because its panes resize and a form cannot. Text panes are grids of character cells sent to [[os-window-manager]]; buttons and the tree are widgets.

**Running tools.** Every tool view follows one recipe. Launch the program through [[os-process]], send it its arguments and working folder, collect its output, and act on its exit code.

| View | Command |
| --- | --- |
| Build | [[bin-epa-builder]] with the project folder |
| Source Control | [[bin-git]]; the lists are parsed from `git status` |
| Certificates | [[bin-elara-cert]]; the IDE never opens a key file |
| Auto Project | [[bin-claude]], one exchange at a time |

Each view runs one command at a time and refuses a second click instead of queueing it. Views do not block each other.

**Files.** Opening, saving and folder listings go to [[os-filesystem]]. A lookup that gets no answer is sent again every two seconds under a new number, so a late first answer is ignored.

**Project Manager** is a view of the text file `project-tracking.json`. Each change replaces only the bytes of that field and saves, so git shows one changed line and anything else in the file survives. Outside changes are picked up unless you have unsaved ones.

**Auto Project** picks the next open task for an agent, locks it in that file and sends the task text. The first line of the answer (done, question, chosen) decides the task's new state. A budget of exchanges stops it.

## Good to know

- Six tabs, 16 KiB each. A longer file is loaded cut off, and saving it would write the cut version, so do not save large files here.
- Closing a tab does not ask about unsaved changes.
- A folder is a project when it contains `epa_config.json`.
- The tree holds 256 entries, the task table 40 tasks, and undo keeps 4 KiB per tab.
- Messages typed to an agent in the Agents panel are only recorded. Real work goes through Auto Project.
- The build pane keeps the last 16 KiB of output, where the result is.
- There is no run or debug command.
- It has one layout, for a wide display. On a display smaller than 800 by 440 (a phone session, for example) it does not open: the window manager shows that the IDE has no layout for this display.
- The New Project wizard's service template registers the program with the service manager when its package is installed, set to start by hand, and removes it again on uninstall.

## Where to start

- `elara-os/epa/app/ide/entry.e@ide_state_ingress`: the window and the state worker.
- `elara-os/epa/app/ide/ide_build.em@ide_bd_launch`: the shortest example of running a command from an app.
- `elara-os/epa/app/ide/ide_tracker.em@ide_tk_splice`: editing JSON without rewriting it.
- `elara-os/ELARA_IDE_CHECKLIST.md`: what is done and what is open.
