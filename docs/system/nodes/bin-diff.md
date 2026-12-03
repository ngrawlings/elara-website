---
kernel: elara.bin.diff
title: diff
group: commands
status: working
summary: Compares two files line by line.
summary_es: Compara dos archivos línea a línea.
summary_de: Vergleicht zwei Dateien zeilenweise.
related: command-model, bin-git, lib-git
commit: 40117c5d4
---
## What it does

Prints the differences between two files, as classic change commands or, with `-u`, as a unified diff. It uses the same line comparison as [[bin-git]], from [[lib-git]].

## Usage

```text
diff [-u] [-U N] [-q] [-s] FILE1 FILE2
```

## Good to know

`-U N` and `-s` are accepted but change nothing: a unified diff always has three lines of context. `-q` only says whether the files differ. When two files differ too much, one large replacement is shown.
