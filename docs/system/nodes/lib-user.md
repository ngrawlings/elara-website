---
library: lib/user
title: lib/user
group: libraries
status: working
summary: Finds the home directory of the user a program runs as.
summary_es: Encuentra el directorio personal del usuario con el que se ejecuta un programa.
summary_de: Findet das Home-Verzeichnis des Benutzers, unter dem ein Programm läuft.
related: os-user, lib-fs, bin-git
commit: 40117c5d4
---
## What it does

Programs do not receive a `HOME` variable. This small library asks [[os-user]] for the name that belongs to the process owner and makes `/root` or `/home/NAME` from it. The text editor, Word, Sheets, [[bin-git]] and [[bin-ssh]] use it.

## Talk to it

Call `owner_home_request` with the worker that should get the answer. When the `UserLookupResult` arrives, match its request id and pass its fields to `owner_home_store`, which writes the path into your buffer. `owner_home_join` puts the directory and a file name together.

## Good to know

Root needs no lookup: call `owner_home_store` with the root user id at once. The buffer needs `owner_home_cap` bytes, which is 32. The answer is a message, so the path is not known while the first event is being handled; start loading the user's files from the reply. The library does not check that the directory exists.
