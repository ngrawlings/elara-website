---
kernel: elara.bin.securedev
title: securedev
group: commands
status: working
summary: Lists remembered secure devices, or tests the encrypted link to one.
summary_es: Lista los dispositivos seguros recordados o prueba la conexión cifrada con uno.
summary_de: Listet gemerkte sichere Geräte auf oder testet die verschlüsselte Verbindung zu einem davon.
related: command-model, os-secure-devices, bin-lsusb
commit: 36742b3a8
---
## What it does

Prints each device remembered by [[os-secure-devices]] with its name, USB id and state. `-e` opens one, sends text through its sealed stream and prints what the device returns.

## Usage

```text
securedev
securedev -e ID TEXT
```

## Good to know

The text is at most 256 bytes. The test succeeds only when exactly the same bytes come back, and gives up after a timeout. The device is closed again in every case.
