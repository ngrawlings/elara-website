---
kernel: elara.os.io_chipset.hid
title: Input chipset (HID)
title_es: Chipset de entrada (HID)
title_de: Eingabe-Chipsatz (HID)
group: devices
status: working
summary: Receives every key press and pointer event from the host and passes it into the system.
summary_es: Recibe del host cada pulsación y cada evento del puntero y lo introduce en el sistema.
summary_de: Nimmt jeden Tastendruck und jedes Zeigerereignis vom Host entgegen und reicht es ins System weiter.
related: host, os-display-dispatcher, os-window-manager, os-io-chipset-timer
commit: 36742b3a8
---
## What it does

This kernel is the single entry for physical input. It is separate from the other device kernels, so that disk or network work cannot delay a key or the pointer.

## How it works

The [[host]] puts a `HidInputEvent` straight into worker 1. The worker accepts only the host as sender and confirms each event to it at once, before any routing.

Nearly everything then goes to [[os-display-dispatcher]], which knows which session has the screen. The message is handed on without copying it, and the scheduler is asked to run the receiver next. This keeps the pointer quick.

There is one shortcut. A primary-button press within the taskbar's height goes directly to the shell router ([[os-shell]]) as a `ShellInputEvent`, with coordinates relative to the bar. A console session that runs a single-app login/desktop pair has no taskbar (see [[service-desktop-manager-registry]]), so there the press goes to the display dispatcher like any other.

One message type serves all devices. `kind` says how to read the other fields: a raw key, a key symbol, a pointer position, a button or the wheel.

## Good to know

- Raw keys are USB key codes. The keyboard layout is applied later, in [[os-window-manager]], so the host's layout plays no part.
- Wheel movement is counted in sixteenths of a notch, with both axes packed into one field.
- The queue holds 4096 events.
- Programs cannot inject input here. Apps receive input as described in [[app-model]].

## Where to start

- `elara-os/epa/io/hid/hid_io_authority.e@hid_ingress`: the single worker.
- `elara-os/epa/io/hid/hid_protocol.em@hid_input_kind_keyboard`: event kinds and the packing helpers.
