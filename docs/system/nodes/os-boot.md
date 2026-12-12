---
kernel: elara.os.boot
title: Boot
group: core
status: working
summary: Firmware-stage kernel that reads the real OS kernel from disk, checks its signature and switches to it.
summary_es: Núcleo de la fase de firmware: lee del disco el núcleo real del sistema, comprueba su firma y cambia a él.
summary_de: Kernel der Firmware-Phase: liest den eigentlichen Systemkernel vom Datenträger, prüft dessen Signatur und wechselt zu ihm.
related: os-entry, os-filesystem, os-ext4-driver, os-io-chipset-block, host
commit: 36742b3a8
---
## What it does

Boot is the loader. The firmware image holds just enough of the system to read an ext4 partition; boot uses that to
find the OS kernel image, load it into memory, verify it and restart into it. After the switch it has nothing left to do.

## How it works

1. When [[os-ext4-driver]] reports the root partition mounted, the [[host]] sends `BootAssets`. Its flags name the
   mount and the kernel slot: A is `/boot/elara/kernel.bin`, B is `/boot/elara/kernel.b.bin`.
2. Boot tells [[os-entry]] which slot it is using and asks [[os-filesystem]] to resolve the path
   (`FirmwareBootFileRequest`). The answer is a `FileNodeInfo` with the size and location of the file.
3. It allocates one buffer of the size of the file and reads it in 64 KiB pieces with `FileIoRequest`, sent straight to
   the ext4 driver. The block results come directly back to boot from [[os-io-chipset-block]], without passing through
   the filesystem authority.
4. When the last byte is in, boot verifies the signature in the image. The certificate must come from the
   system-update authority.
5. A verified image is staged, and boot asks the [[vm]] to reset into it.

A refused image is freed and never started. The host is told, and falls back to the other slot or ends a trial of a new
kernel. If both slots are refused, the machine stays in the firmware.

## Talk to it

Applications do not. Every worker accepts messages only from the host, the filesystem, the ext4 driver, the block
authority or boot itself. To change the kernel of a running machine, use a system release: see [[bin-eos]] and
[[service-update]].

## Good to know

- Boot has several workers for "a piece has arrived": one per message shape. A normal start uses the block result path.
- Workers retire once the image is staged, so a second load in the same run is not possible.
- `BootKernelImage` lets a host hand over a whole image instead of having it read from disk.
- Trust starts one step earlier: the virtual TPM checks the hash of the firmware before any of this runs.

## Where to start

- `elara-os/epa/boot.e@boot_assets_ingress`: `boot_assets_ingress` starts the load, `boot_kernel_verify_ingress` ends it.
- `elara-os/epa/boot_protocol.em@BootKernelSlot`: slots, flags and the messages of the load.
- `elara-os/BOOT_SEQUENCE.md`: the long checklist, useful for the debug frame numbers.
