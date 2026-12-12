---
kernel: elara.os.filesystem
title: Filesystem authority
group: storage
status: working
summary: The one place programs open, read, write and manage files. Checks permissions, keeps the handles, uses ext4 below.
summary_es: El único lugar donde los programas abren, leen, escriben y gestionan archivos. Comprueba permisos, guarda los descriptores y usa ext4 por debajo.
summary_de: Die eine Stelle, an der Programme Dateien öffnen, lesen, schreiben und verwalten. Prüft Rechte, führt die Handles und nutzt darunter ext4.
related: os-ext4-driver, os-io-chipset-block, os-user, os-registry, os-install, lib-fs, bin-cat, bin-ls
commit: 36742b3a8
---
## What it does

Every file operation of every program goes through this kernel. It turns a path into a file, decides whether the caller
may touch it, hands out a handle and sends the data back. The layout of the disk belongs to [[os-ext4-driver]].

## How it works

It has 50 workers, but one of them matters most. `file_io_open_ingress` owns the open handles and the list of known
files. Almost every other worker is a door: it notes which process is calling, as stamped by the [[vm]], and passes the
request on.

**Open.** The path is matched against the mounts published by [[os-registry]]. If the file is already known, the check
happens at once. If not, the open is parked and the ext4 driver walks the path; the answer registers the file and releases
every open waiting for it. The mode bits are checked against the owner of the calling process. If the group decides,
[[os-user]] is asked first.

**Read.** If the bytes lie in the first run of blocks of the file, the authority asks [[os-io-chipset-block]] for the
sectors itself. Otherwise the ext4 driver finds them.

**Write.** The bytes go to the ext4 driver together with everything known about the file. The reply comes when the driver
has finished.

**Process ends.** [[os-entry]] reports it, and its open handles are freed.

## Talk to it

For "load this file" or "save these bytes", use the state machine in [[lib-fs]] instead of writing your own. The
sequence underneath:

1. `FileIoOpenRequest` to worker 6, with the path as bytes, its hash, and flags: 1 read, 2 write, 4 only information.
   Set `session_id` with `file_io_session_app_pid_worker(your pid, your worker)`. This is your return address.
2. `FileIoResponse` brings `handle_id`, the size in `arg0`, owner, mode, type and time. **Status -115 means "not yet"**:
   keep waiting, a second reply follows.
3. `FileIoRequest` to worker 7 reads. Up to 512 bytes come back as `FileIoDataResponse`, more as
   `FileIoLargeDataResponse` with up to 64 KiB. Your worker must accept both. A reply may hold less than you asked
   for: continue from the new offset.
4. `FileIoWriteRequest` to worker 9 writes up to 4096 bytes.
5. `FileIoRequest` to worker 8 closes.

To create a file or folder, first open its parent folder for information, then send `FileIoCreateRequest` with the name
and both path hashes. You become the owner; you cannot name another one.

Errors are negative and follow the usual numbers: -2 not found, -13 not allowed, -17 exists, -5 input/output error,
-81 bad handle.

## Good to know

- A path has at most 120 bytes, a name at most 64.
- Offsets and sizes are 32-bit: no file can be larger than 2 GiB.
- One process may hold 256 handles and wait for 64 opens.
- There is no request that forces one file to disk (fsync).
- Files owned by the kernel (user -2) cannot be changed by root. See [[os-install]].
- Hard links, extended attributes and access lists have workers here, but their answers do not go to an ordinary
  caller yet.

## Where to start

- `elara-os/epa/io/filesystem/file_io_protocol.em@FileIoOpenRequest`: all messages, flags, statuses and session numbers.
- `elara-os/epa/io/filesystem/filesystem_authority.e@file_io_open_ingress`: read `file_io_open_ingress`, then `file_io_read_owned`.
- `elara-os/epa/lib/fs/app_file.em@af_load_begin`: a complete client.
