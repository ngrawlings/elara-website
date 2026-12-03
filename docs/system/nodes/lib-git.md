---
library: lib/git
title: lib/git
group: libraries
status: working
summary: Git’s file formats and algorithms: objects, packs, diffs and merges.
summary_es: Los formatos y algoritmos de Git: objetos, paquetes, diferencias y fusiones.
summary_de: Gits Formate und Algorithmen: Objekte, Packdateien, Diffs und Merges.
related: bin-git, bin-diff, lib-archive, lib-png
commit: 40117c5d4
---
## What it does

Everything in [[bin-git]] that is not talking to files or the network. It reads and writes Git objects, unpacks what a server sends, walks the history, compares and merges files, and builds the requests for fetching and pushing over HTTPS.

## Talk to it

- Objects: `git_hash_object`, `git_loose_encode`, `git_tree_next`.
- Packs: `git_pack_scan`, `git_pack_resolve`, `git_pack_build_idx`.
- History: `git_merge_base`, `git_is_ancestor`.
- Text: `git_diff_file` makes a unified diff, `git_merge3` merges three versions.
- Unpacking: `zlib_inflate` and `zlib_inflate_raw`.

## Good to know

Two pieces are used far outside Git. `elara-os/epa/lib/git/zlib.em@zlib_inflate` is the system's only deflate decompressor, so [[lib-archive]] and [[lib-png]] depend on it, and `elara-os/epa/lib/git/git_util.em@git_crc32_update` provides the CRC-32 of gzip and PNG. That is why programs that have nothing to do with Git list this library. Only the `.gitignore` at the root of a repository is read, without character classes. A diff that would take too long shows the whole middle as replaced.
