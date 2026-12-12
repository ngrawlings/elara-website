---
kernel: elara.os.secure_devices
title: Secure devices
title_es: Dispositivos seguros
title_de: Sichere Geräte
group: devices
status: working
summary: Talks to remembered USB devices over an encrypted connection and offers it to programs.
summary_es: Habla con los dispositivos USB recordados por una conexión cifrada y la ofrece a los programas.
summary_de: Spricht mit gemerkten USB-Geräten über eine verschlüsselte Verbindung und stellt sie Programmen bereit.
related: os-io-chipset-usb, app-control-panel, bin-securedev, os-entropy, os-entry
commit: 36742b3a8
---
## What it does

A secure device is a USB device that the user has remembered in [[app-control-panel]] together with a key that the device also has. When it is plugged in, both sides prove that they know the key, and from then on all data between them is encrypted and checked. The layer below that carries the USB traffic sees only sealed frames.

## How it works

The service is an ordinary driver of [[os-io-chipset-usb]]. It watches for devices and compares vendor, product and serial number with its list. On a match it claims the device and runs a short handshake with fresh random numbers from [[os-entropy]].

After that each direction has its own session key and frame counter. A frame that was changed, repeated or left out fails the check, and the session is started again. AES-128-GCM does the sealing, from [[lib-crypto]].

The list of keys is kept by [[os-entry]] in a slot of the TPM. The Control Panel is told that a device has been remembered or forgotten only after the new list is stored there.

## Talk to it

Send `SecureDeviceRequest` to `secure_device_request_ingress` with your reply worker:

- **open** an entry to receive its data and state changes;
- **send** up to 4064 bytes; the reply comes when the sealed frame has gone out;
- **close** it.

Answers, data and state changes arrive as `SecureDeviceEvent`, delivered only to your kernel in the process that sent the request. The shared record `elara.os.secure_devices.status` lists the entries and their state, without keys. [[bin-securedev]] is a small client.

## Good to know

- One program at a time can open a device, and one send per device can be under way.
- At most 16 devices can be remembered.
- The states "wrong key", "error" and "in use" stay until the device is plugged in again.
- The encryption runs in E, so a full 4 KB frame takes noticeably longer than a small one.
- The device must speak this protocol. An ordinary USB device cannot be made secure by remembering it.

## Where to start

- `docs/ELARA_SECURE_DEVICES.md`: the protocol, for someone building a device.
- `elara-os/epa/io/usb/secure/secure_device_service.e@kernel`: the service.
- `elara-os/epa/io/usb/secure/secure_device_protocol.em@SecureDeviceRequest`: messages, states and limits.
