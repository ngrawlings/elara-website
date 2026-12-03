---
title: Update the system
title_es: Actualizar el sistema
title_de: Das System aktualisieren
summary: A release is noticed in the background, installed when you ask, and its new kernel gets one trial boot.
summary_es: Una versión se detecta en segundo plano, se instala cuando lo pides y su nuevo núcleo tiene un arranque de prueba.
summary_de: Ein Release wird im Hintergrund erkannt, auf deinen Wunsch installiert, und sein Kernel bekommt einen Probestart.
order: 10
commit: 40117c5d4
---
The update service only finds out that a release exists. You decide when to install it, and the work is done by two shell scripts and `eos`. The example starts with the timed check and ends after the restart.

This part of the system is not finished: the signing root is still a mock one, so these steps describe how the code works, not a public update channel. [[service-provisioning]] is the other end of every download.

1. host ~> service-update | IoChipsetTimerEvent | Two minutes after start, and then every fifteen, a timer calls for a refresh of the package cache.
2. service-update -> os-process | ProcessPathLaunchRequest | The service launches `/usr/bin/sh` as its child. Both run as root.
3. os-process ~> service-update | ProcessPathLaunchResult | The child exists.
4. service-update ~> bin-sh | CommandStartRequest | It is told to run `elara-get.sh sync`, which mirrors the package server and asks for the next system release.
5. bin-sh -> os-process | ProcessPathLaunchRequest | The script launches `curl` and `eos` as commands of their own.
6. bin-curl -> os-tcp | TcpConnectRequest | Each `curl` fetches one answer from the server named in `/etc/elara/package-server`.
7. bin-sh ~> service-update | CommandExitEvent | The offer is now in a small file in `/var/lib/elara/repository`. The service's part ends here.
8. app-software-centre -> os-process | ProcessPathLaunchRequest | The Software Centre shows the offer. When you press the update button, it launches `sudo`.
9. os-process ~> app-software-centre | ProcessPathLaunchResult | The command is ready.
10. app-software-centre ~> bin-sudo | CommandStartRequest | It is to run `elara-os/etc/system-update/elara-update.sh@apply_release`. You type your password in the window.
11. bin-sudo -> os-user | UserAuthRequest | `sudo` has the password checked.
12. os-user ~> bin-sudo | UserAuthResult | It is right.
13. bin-sudo -> os-process | ProcessPathLaunchRequest | `sudo` launches the shell as root.
14. bin-sudo ~> bin-sh | CommandStartRequest | The script fetches the channel's signed statement and has `eos` verify it. An expired statement, or one older than the machine has already seen, ends the update.
15. bin-sh -> os-process | ProcessPathLaunchRequest | It downloads the release by its SHA-256, and has apps and services closed whose files will change. An app with unsaved work is waited for.
16. bin-sh ~> bin-eos | CommandStartRequest | `eos system-update` checks the release's signatures, and that it is newer than the installed one.
17. bin-eos -> os-filesystem | FileIoCreateRequest | Each changed file is written beside the old one and read back. Files that already match are skipped, and existing settings are kept.
18. bin-eos -> os-filesystem | FileIoRenameRequest | A rename puts the new file in place in one step. A new system kernel goes into the slot that is not in use.
19. bin-eos -> os-process | ProcessPathLaunchRequest | For a new kernel, `eos` runs `service kernel-slot-arm`.
20. bin-service ~> service-service-manager | BootKernelSlotArmRequest | The command asks the service manager, the only program whose word the host takes for this.
21. service-service-manager -> host | | The host notes that the other slot gets one trial at the next boot.
22. service-service-manager ~> bin-service | BootKernelSlotArmResult | The trial is armed. If not, the old kernel simply keeps booting.
23. bin-eos -> os-filesystem | FileIoRenameRequest | Last of all, the release is recorded as installed. After an interruption, the same release can be run again.
24. bin-sh ~> bin-sudo | CommandExitEvent | The script repeats this for further releases, up to eight, and ends. Closed services are running again.
25. host -> os-boot | | You restart. The host tells the firmware to try the new slot, and the firmware checks the kernel's signature before starting it.
26. service-service-manager -> host | | Once all boot services are launched, this message makes the new kernel permanent. Without it, the host restarts the machine with the old one.
