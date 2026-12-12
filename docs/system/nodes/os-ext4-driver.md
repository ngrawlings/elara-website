---
kernel: elara.os.ext4_driver
title: ext4 driver
group: storage
status: working
summary: Understands the ext4 disk format: finds files, maps them to sectors and changes metadata through a journal.
summary_es: Entiende el formato de disco ext4: localiza archivos, los traduce a sectores y cambia los metadatos mediante un diario.
summary_de: Versteht das Plattenformat ext4: findet Dateien, bildet sie auf Sektoren ab und ändert Metadaten über ein Journal.
related: os-filesystem, os-io-chipset-block, os-partition-io, os-boot
commit: 36742b3a8
---
## What it does

The driver is the only part that knows what an inode, an extent or a directory block looks like. It mounts ext4 volumes,
walks paths, reads and writes file contents, and creates, removes and renames entries. The volumes are ordinary ext4:
Linux can mount them too. Who may do what is decided above, in [[os-filesystem]].

## How it works

The driver never waits. A disk read is a message to [[os-io-chipset-block]], and the answer arrives later as another one.
Each operation is therefore a small record that remembers how far it has got, and each request carries a **phase** number
saying which step it belongs to. When a block arrives, the phase selects the code that continues.

**Mounting.** A `FileSystemMount` names the drive. The driver reads the superblock and the group descriptors, checks the
feature flags and decides: writable, read-only, or refused. An unknown feature that affects reading means refusal. If
the journal holds unfinished work, it is replayed first, and interrupted deletions are completed.

**Finding a file.** `Ext4PathLookupRequest` brings the path as bytes. The driver goes through it one component at a time,
then registers the result with the filesystem authority as a `FileNodeInfo`. Only a failure gets a separate answer.

**Writing.** File contents go to the disk at once. Changes to metadata are sent as small patches of at most four bytes and
wait in the memory of the block authority. Every two seconds, when no operation is half done, the driver freezes them,
writes the affected blocks to the journal and then to their real places. After a crash the journal is either replayed as
a whole or ignored.

## Talk to it

You do not: the access list admits only the filesystem, the block authority, [[os-boot]], [[os-entry]],
[[os-partition-io]], the [[host]] and the driver itself. Use [[os-filesystem]].

## Good to know

- A folder cannot be moved into a different parent folder. Renaming it in place works, and files can move freely.
- Renaming over an existing name works between two regular files.
- Folders are limited to four runs of blocks, and the driver builds no index for large ones.
- Access times are not updated. Modification and change times are.
- Writing is refused for volumes that use features such as bigalloc, quotas or encryption.
- Memory shared between its 55 workers sits in arenas that one worker owns. That is what the `arena` files are about.
- It is by far the largest kernel in the storage group: 28 files.

## Where to start

- `elara-os/epa/io/filesystem/ext4_driver.e@01_kernel_and_acl.em`: lists the parts in order.
- `elara-os/epa/io/filesystem/ext4_driver/69_generic_path_lookup.em@ext4_generic_path_lookup_ingress`: a manageable first operation to follow.
- `elara-os/epa/io/filesystem/ext4_driver/40_kernel_results.em@filesystem_kernel_result_ingress`: where every disk answer continues.
- `docs/ELARA_EXT4_LINUX_GAPS.md` and `docs/ELARA_EXT4_JOURNAL_DESIGN.md`: limits and the journal.
