---
kernel: elara.bin.curl
title: curl
group: commands
status: working
summary: An HTTP and HTTPS client with a bundled root store, key pinning and -k to skip validation.
summary_es: Un cliente HTTP y HTTPS con un almacén de raíces incluido, fijación de claves y -k para omitir la validación.
summary_de: Ein HTTP- und HTTPS-Client mit mitgeliefertem Root-Zertifikatsspeicher, Key-Pinning und -k zum Überspringen der Prüfung.
related: command-model
commit: 40117c5d4
---
## What it does

An HTTP and HTTPS client with a bundled root store, key pinning and -k to skip validation.

## Usage

```text
curl [-X METHOD] [-H 'Name: value'] [-d DATA] [-i] [-I] [-k] [--pin HEX] URL
```

## Good to know

IPv4 only, with no -o file output shown.
