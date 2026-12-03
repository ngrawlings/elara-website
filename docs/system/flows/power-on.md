---
title: Power on
title_es: Encendido
title_de: Einschalten
summary: From the host starting the firmware to the login program opening its window.
summary_es: Desde que el host arranca el firmware hasta que el programa de inicio de sesión abre su ventana.
summary_de: Vom Start der Firmware durch den Host bis zum Fenster des Anmeldeprogramms.
order: 1
commit: 40117c5d4
---
The system starts twice. The **firmware stage** is a small image that the virtual TPM has checked. It knows how to read an
ext4 partition, and its only goal is to load the real kernel from there. The **running system** starts when that kernel
takes over. Both stages begin with the same question, asked by [[os-entry]]: is there already a boot record?

Network, time and display kernels start with the images and are left out here.

1. host -> vm | | The host checks the firmware with the virtual TPM, loads it into the VM and starts its kernels.
2. os-entry -> os-entry | ElaraBootQuery | Entry looks for the shared record `elara.os.boot.block`. On a cold start there is none.
3. os-entry -> host | | It asks the host for the device list. The host has already read the partition tables of the virtual disks.
4. host -> os-entry | BootDeviceList | Boot mode, CPU clock, drives and partitions. Entry writes the boot record.
5. os-entry -> os-frame-io | FrameBoot | The boot picture appears.
6. os-entry -> os-io-chipset-block | BlockDeviceRegistration | One message for each drive.
7. os-entry -> os-ext4-driver | FileSystemMount | The root partition is announced as mount 1, at `/`.
8. os-entry -> os-partition-io | PartitionRegistration | One message for each partition, so its sectors can be found on the disk.
9. os-partition-io -> os-ext4-driver | FileSystemBootAssetRequest | The root partition is now known to the block layer, so the driver may start reading it.
10. os-ext4-driver -> os-io-chipset-block | BlockIoRequest | Superblock, group descriptors and root folder. The driver checks them and mounts the volume.
11. os-ext4-driver -> host | | A frame tells the host that the root file system is mounted.
12. host -> os-boot | BootAssets | The host says which kernel slot to start, A or B.
13. os-boot -> os-filesystem | FirmwareBootFileRequest | Boot asks for that kernel file, normally `/boot/elara/kernel.bin`.
14. os-filesystem -> os-ext4-driver | Ext4PathLookupRequest | The driver walks the path one folder at a time.
15. os-ext4-driver -> os-filesystem | FileNodeInfo | The file is found: its size and where it lies.
16. os-filesystem -> os-boot | FileNodeInfo | Boot reserves a buffer of exactly that size.
17. os-boot -> os-ext4-driver | FileIoRequest | Boot asks for the next 64 KiB of the file.
18. host -> os-io-chipset-block | BlockIoReadResult | The host delivers the sectors, and the block authority passes them straight to boot. This and the step before repeat until the file is complete.
19. os-boot -> os-boot | BootKernelVerifyRequest | Boot checks the signature of the image. A refused image is never started, and the host falls back to the other slot.
20. os-boot -> vm | | The image is staged, and the VM resets into it. The running system begins.
21. os-entry -> os-entry | ElaraBootQuery | The new entry kernel asks the same question, and this time the boot record is there.
22. os-entry -> os-user | UserDatabaseLoadRequest | Accounts are read from `/etc`.
23. os-entry -> os-entropy | EntropyStartRequest | The random source loads its seed and stores the next one.
24. os-entry -> os-process | ProcessLaunchRequest | Two programs from `/elara/system` are started: the input process (PID 2) and the session router (PID 3).
25. os-entry -> os-process | ProcessPathLaunchInternalRequest | The service manager (PID 4) is started. It launches the services marked for start-up.
26. os-process -> os-shell | ShellBootLoginRequest | The session router is running and is told to open the local session. It asks for a window manager of its own.
27. os-process ~> os-shell | ProcessPathLaunchResult | The window manager is running. The router gives it the physical display through the display dispatcher and has a session shell started in the same way.
28. os-shell -> os-shell | ShellBootLoginRequest | The router tells the new session shell which window manager it belongs to. The session shell asks the process authority for the login program.
29. os-process -> vm | | The login program is created as a process and activated.
30. app-login-standard -> os-shell | ShellOsRouteRegistration | It tells the session shell where to send keyboard and mouse input.
31. app-login-standard -> os-window-manager | WindowManagerCreateWindow | It opens its window. The login screen is there.
