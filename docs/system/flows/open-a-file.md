---
title: Open and read a file
title_es: Abrir y leer un archivo
title_de: Eine Datei öffnen und lesen
summary: What happens between a program asking for a path and the bytes arriving from the disk.
summary_es: Lo que ocurre entre que un programa pide una ruta y los bytes llegan del disco.
summary_de: Was zwischen der Anfrage eines Programms nach einem Pfad und der Ankunft der Bytes von der Platte passiert.
order: 4
commit: 40117c5d4
---
The example is `cat notes.txt`, with a small file nobody has opened since start-up. An app does exactly the same; most use
the ready-made code in [[lib-fs]].

Two things make it shorter in practice. A file that is already known needs no path walk, so steps 2 to 6 disappear.
And the group question in steps 7 and 8 is only asked when the caller is neither root nor the owner.

1. bin-cat -> os-filesystem | FileIoOpenRequest | The path as bytes, the wish to read, and a session number that says which process and worker should get the answers.
2. os-filesystem -> os-ext4-driver | Ext4PathLookupRequest | The file is not known yet. The open is parked, and the driver is asked to walk the path. `cat` may get an interim "not yet", which it ignores.
3. os-ext4-driver -> os-io-chipset-block | BlockIoRequest | For each part of the path the driver reads a folder and looks up the next name, then that name's inode.
4. os-io-chipset-block -> host | | The partition's sector is turned into a sector of the disk, and the request goes to the host.
5. host -> os-io-chipset-block | BlockIoReadResult | The sectors arrive. Changes still waiting for the journal are applied to them, and they are handed to the driver. Steps 3 to 5 repeat until the path is done.
6. os-ext4-driver -> os-filesystem | FileNodeInfo | The file is found: size, owner, mode and where its first blocks lie. The parked open continues.
7. os-filesystem -> os-user | UserGroupMembershipQueryRequest | If the caller is not the owner, its group may decide: is this user a member?
8. os-user -> os-filesystem | UserGroupMembershipResult | The open is judged again with the answer.
9. os-filesystem ~> bin-cat | FileIoResponse | A handle and the size, or a negative status such as -2 (not found) or -13 (not allowed).
10. bin-cat -> os-filesystem | FileIoRequest | Read up to 64 KiB from offset 0. The filesystem checks that the handle belongs to the caller and was opened for reading.
11. os-filesystem -> os-io-chipset-block | BlockIoRequest | The bytes lie in the first run of blocks, so the filesystem asks for the sectors itself. For anything further on it asks the driver to find them.
12. os-io-chipset-block -> host | | The sectors are requested from the disk image.
13. host -> os-io-chipset-block | BlockIoReadResult | The data arrives and is passed to the driver, which recognises a file read by its phase number.
14. os-ext4-driver -> os-filesystem | FileIoRoutedDataResponse | The driver cuts out the bytes that were asked for and adds the session they belong to. If there are more than 512, the whole block result is passed on instead of being copied.
15. os-filesystem ~> bin-cat | FileIoDataResponse | The bytes reach `cat`, which prints them. More than 512 bytes come as `FileIoLargeDataResponse`. Steps 10 to 15 repeat until the end of the file.
16. bin-cat -> os-filesystem | FileIoRequest | Close the handle.
17. os-filesystem ~> bin-cat | FileIoResponse | Closed. `cat` waits for this before it ends, so that no handle is left behind.
