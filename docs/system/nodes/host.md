---
title: Host process
title_es: Proceso anfitrión
title_de: Host-Prozess
group: foundation
status: working
summary: The C++ program on the Linux machine that runs the VM and stands in for the hardware: screen, disk, network, keyboard, USB and clock.
summary_es: El programa en C++ que ejecuta la máquina virtual en el ordenador Linux y hace de hardware: pantalla, disco, red, teclado, USB y reloj.
summary_de: Das C++-Programm auf dem Linux-Rechner, das die VM ausführt und die Hardware ersetzt: Bildschirm, Festplatte, Netzwerk, Tastatur, USB und Uhr.
related: vm, os-io-chipset-block, os-io-chipset-stream, os-io-chipset-hid, os-io-chipset-timer, os-io-chipset-usb, os-frame-io, os-boot
commit: 40117c5d4
source: elara-os/cpp/src
---
## What it does

Elara OS runs today as a program on a Linux computer. The host process is that program. It contains the [[vm]], starts the operating system in it, and plays the part of the hardware. It also shows the front panel: a window with the power, reset, configuration and display controls of a computer.

Its rule is to stay narrow. Files, users, windows and network addresses are decided by kernels written in E. The host only moves bytes.

## How it works

Each device has one kernel inside the VM as its counterpart, and no other program talks to the host about that device.

- **Disk**: [[os-io-chipset-block]] asks for sectors. The host reads or writes a disk image, or a real drive that was attached from the front panel.
- **Network**: [[os-io-chipset-stream]] exchanges whole Ethernet frames. The host passes them to a virtual network device of Linux. Addresses and DHCP are handled inside, by [[os-network]].
- **Keyboard and mouse**: the host pushes events to [[os-io-chipset-hid]]. Keys can travel as physical key codes, so that Elara applies its own keyboard layout.
- **Time**: [[os-io-chipset-timer]] sets timers and the host delivers each one to the worker that asked.
- **USB**: [[os-io-chipset-usb]] receives the devices that the host was told to pass through.
- **Screen**: pictures do not travel as messages. [[os-frame-io]] publishes finished pictures in shared memory. The host copies the newest one to the display window.

Disk, network and timers each have a host thread of their own, so a slow disk does not hold up the network.

At power-on the host checks the boot firmware against hashes kept in a simulated TPM, loads it into the VM and describes the drives it found to [[os-boot]].

## Talk to it

Programs cannot. They ask the service that owns the device, such as [[os-filesystem]] or [[os-tcp]].

Every chipset kernel takes host messages at its first worker and recognises the host by the sender that the VM stamps on the message.

## Good to know

- The power button behaves like the one on a computer. A press asks the [[os-shell]] to shut down; holding it for four seconds cuts the power without saving anything.
- Reset and changing the disk set start a new host process.
- A USB device is passed through only when it is named in the host's settings, because Linux loses it in the meantime.

## Where to start

- `elara-os/cpp/src/ElaraOsApp.cpp@run`: start-up, device service, front panel and picture output. It is long, so follow the note titles.
- `elara-os/cpp/src/ElaraOsEpaVmHost.cpp@create`: the boundary to the VM library.
- `elara-os/cpp/src/ElaraOsStreamTap.cpp@start` and `elara-os/cpp/src/ElaraOsUsbProxy.cpp@handleRequest`: network and USB, each readable alone.
- `elara-os/BOOT_SEQUENCE.md`: the start, step by step.
