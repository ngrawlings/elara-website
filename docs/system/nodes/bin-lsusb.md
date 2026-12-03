---
kernel: elara.bin.lsusb
title: lsusb
group: commands
status: working
summary: Lists USB devices, describes one, or watches them come and go.
summary_es: Lista los dispositivos USB, describe uno o vigila cuándo se conectan y desconectan.
summary_de: Listet USB-Geräte auf, beschreibt eines oder beobachtet, wie sie kommen und gehen.
related: command-model, bin-securedev, os-io-chipset-usb
commit: 40117c5d4
---
## What it does

Prints the device table published by [[os-io-chipset-usb]]. `-d` shows the descriptors of one device, `-e` sends text to a loopback device and compares what comes back, and `-w` prints the next few plug and unplug notices.

## Usage

```text
lsusb [-d SESSION] [-e SESSION TEXT] [-w COUNT]
```

## Good to know

Use the Session number from the list. `-d` and `-e` claim the device and need root. Only devices that the [[host]] passes through appear.
