---
kernel: elara.os.io_chipset.block
title: Block IO
group: storage
status: working
summary: The border to the disk: passes sector reads and writes to the host and holds metadata changes until the journal is safe.
summary_es: La frontera con el disco: pasa lecturas y escrituras de sectores al host y retiene los cambios de metadatos hasta que el diario es seguro.
summary_de: Die Grenze zur Platte: reicht Sektorzugriffe an den Host weiter und hält Metadatenänderungen zurück, bis das Journal gesichert ist.
related: os-ext4-driver, os-partition-io, os-filesystem, os-boot, host
commit: 36742b3a8
---
## What it does

Below this kernel there are no files, only numbered sectors of 512 bytes. It takes requests for sectors from the storage
kernels, hands them to the [[host]], which owns the disk images, and routes the answers back.

## How it works

**Reading.** A `BlockIoRequest` names a drive, a sector and a count. If the drive number means a partition, the record of
[[os-partition-io]] turns it into a real disk and sector, and a request that would leave the partition is stopped. The
request then goes to the host as a frame, not as a message to another kernel.

The host answers with `BlockIoReadResult`. The result carries back the fields of the request, among them the **phase**, and
the phase alone decides who gets it: [[os-ext4-driver]], or [[os-boot]] while the OS kernel is being loaded. The data is
passed along without being copied.

**Writing.** There are two ways. File contents travel as `BlockIoPayloadPatchRequest` and reach the disk at once. Changes to
metadata are `BlockIoPatchRequest`, at most four bytes each, and are first collected in memory: this is the overlay.

**The overlay** is what makes the journal work. Held changes are applied to every read that touches them, so the driver
sees its own changes before they are on disk. On a commit the driver asks for the list of changed blocks, writes them
to the journal, and then tells this kernel to write the held changes in order.

## Talk to it

Only system kernels can. Programs use [[os-filesystem]]. If you write a storage kernel, study the phases first: a phase
that is not in the routing list ends at the wrong worker.

## Good to know

- The host always answers to worker 1, so `block_io_read_result_ingress` must stay the first worker in the file.
- The overlay holds 4096 changes. When it fills up, it asks the driver for an early commit; a completely full one is
  written out first, so order is never lost.
- A read can be sent through the patch worker on purpose. It then queues behind earlier changes instead of overtaking them.
- Registering a device is only counted and confirmed. Sizes are not stored here.
- Some older documents call this kernel `elara.os.block_io`.

## Where to start

- `elara-os/epa/io/block/block_io_authority.e@block_io_ingress`: the routing functions at the top, then `block_io_ingress`.
- `elara-os/epa/io/block/storage_protocol.em@BlockIoRequest`: requests, results and markers.
- `docs/ELARA_EXT4_JOURNAL_DESIGN.md`: why the overlay exists.
