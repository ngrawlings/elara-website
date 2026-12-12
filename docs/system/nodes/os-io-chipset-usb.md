---
kernel: elara.os.io_chipset.usb
title: USB chipset
title_es: Chipset USB
title_de: USB-Chipsatz
group: devices
status: working
summary: Lists USB devices and carries transfers between a driver and the device it has claimed.
summary_es: Enumera los dispositivos USB y lleva las transferencias entre un controlador y el dispositivo que ha reclamado.
summary_de: Listet USB-Geräte auf und überträgt Daten zwischen einem Treiber und dem Gerät, das er beansprucht hat.
related: os-secure-devices, bin-lsusb, host
commit: 36742b3a8
---
## What it does

This kernel is the base for USB drivers written in E. It keeps the list of attached devices, lets one driver at a time claim a device and moves data for that driver. It contains no drivers itself.

## How it works

The [[host]] side owns the real USB connection. When this kernel starts, it asks the host to announce every device, so devices that were plugged in earlier also appear. Each attached device gets a session id, which is never used again in the same run.

A request takes two steps. The open worker `usb_io_request_ingress` copies it together with the sender's identity as recorded by the [[vm]]. The state worker, the only one that touches the tables, then decides and answers or forwards it to the host. The completion comes back to the state worker, which passes it to the driver that owns the session.

## Talk to it

To list devices, read the shared record `elara.os.io_chipset.usb.devices`, as [[bin-lsusb]] does.

A driver sends `UsbIoRequest` and names its reply worker. Everything comes back there as `UsbIoEvent`:

1. **watch**, to be told when devices come and go.
2. **claim** the device's session id. Only one driver can have it.
3. **transfer**, as often as needed: control, bulk or interrupt. A control transfer's payload starts with the 8-byte setup packet.
4. **release** when done.

A watch, claim or release is answered with a reply event, and a transfer with a completion that carries your transfer id. Answers and events go only to the kernel that asked, in the process it asked from.

## Good to know

- Claim, transfer and reset are for system kernels and programs owned by root. Anyone may read the list.
- One transfer carries at most 4096 bytes, so split larger ones.
- Isochronous transfers, used by cameras and audio, are refused as unsupported.
- The table has 16 devices and 8 watcher places.
- The default timeout is 5 seconds and the maximum 60.
- A host device appears only if it has been named for passing through when the system was started.

## Where to start

- `docs/ELARA_USB_CHANNEL.md`: the protocol in prose.
- `elara-os/epa/io/usb/usb_io_protocol.em@UsbIoRequest`: the messages and the device table.
- `elara-os/epa/io/usb/usb_io_authority.e@kernel`: the kernel.
- `elara-os/epa/io/usb/secure/secure_device_service.e@kernel`: a complete driver that uses it.
