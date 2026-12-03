---
title: Install a package
title_es: Instalar un paquete
title_de: Ein Paket installieren
summary: What eos does with a .eos file, and why even root needs help to write into an app's folder.
summary_es: Lo que hace eos con un archivo .eos y por qué incluso root necesita ayuda para escribir en la carpeta de una app.
summary_de: Was eos mit einer .eos-Datei macht und warum selbst root Hilfe braucht, um in den Ordner einer App zu schreiben.
order: 8
commit: 40117c5d4
---
`sudo eos install notes.eos`. A package is one compressed archive with the files of the app and a script, `run.es`, that
says what to install. [[bin-eos]] unpacks it into a private folder, runs the script and records the result. The finished app
belongs to the kernel, not to root, so nothing can change it afterwards without going through `eos`.

That is why the file requests take a detour. When `eos` runs as root, it sends every open, create, delete, rename and
change of owner to [[os-install]], which passes them on to the filesystem as a system kernel. The answers come directly
back to `eos`. If any step fails, `eos` removes what it had created, newest first.

1. bin-sudo -> os-user | UserAuthRequest | `sudo` finds the calling user in `/etc/sudoers` and has the password checked.
2. bin-sudo -> os-process | ProcessPathLaunchRequest | It then asks for `/usr/bin/eos` through the launch worker that starts programs as root.
3. os-process ~> bin-sudo | ProcessPathLaunchResult | `eos` is running.
4. bin-sudo ~> bin-eos | CommandStartRequest | The arguments: install, and the file.
5. os-install -> os-process | ProcessQueryRequest | `eos` has sent its first file request to the install authority. The authority asks which program the sender was started from.
6. os-process ~> os-install | ProcessQueryResult | Root, and `/usr/bin/eos`: accepted. The result is remembered, so the next requests pass at once.
7. os-install -> os-filesystem | FileIoOpenRequest | The package file is opened.
8. os-filesystem ~> bin-eos | FileIoResponse | The handle goes straight to `eos`.
9. bin-eos -> os-filesystem | FileIoRequest | `eos` reads the file itself, without the detour.
10. os-filesystem ~> bin-eos | FileIoLargeDataResponse | Once everything is there, `eos` unpacks it in memory and checks it before writing anything: the archive, its paths, `run.es`, and the signatures if there are any.
11. os-install -> os-filesystem | FileIoCreateRequest | `eos` creates a private folder for this installation and unpacks the files into it.
12. bin-eos -> lib-install | | For each dependency it decides: use the version in the system, or install the one from the package, for everyone or only for this app.
13. bin-eos -> lib-script | | It runs the `on install` part of `run.es`. Each copy or registration the script asks for is carried out by `eos`, with the same file requests as before.
14. bin-eos -> os-shell | ShellConfigLoadEvent | If the script registered a start-menu entry, open sessions are told to load their menu again.
15. os-install -> os-filesystem | FileIoMetadataChangeRequest | The app's folder is sealed: everything in it now belongs to the kernel and is read-only.
16. os-install -> os-filesystem | FileIoCreateRequest | The manifest is written: version, dependencies and registrations. The process authority reads it at every launch of the app.
17. os-install -> os-filesystem | FileIoUnlinkRequest | The private folder is emptied and removed.
18. bin-eos -> os-process | ProcessPathLaunchRequest | If the package brought a service that runs from start-up, `eos` starts it now with the `service` command.
