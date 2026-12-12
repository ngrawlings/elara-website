---
kernel: elara.bin.mediacap
title: mediacap
group: commands
status: working
summary: Asks the remote client for a microphone or camera feed, counts what arrives and prints a byte sum to compare with the client.
summary_es: Pide al cliente remoto una señal de micrófono o de cámara, cuenta lo que llega e imprime una suma de bytes para compararla con el cliente.
summary_de: Fordert vom Remote-Client einen Mikrofon- oder Kamera-Feed an, zählt, was ankommt, und gibt eine Bytesumme zum Vergleich mit dem Client aus.
related: command-model, service-remote-desktop, bin-mediaplay, control-panel-sound
commit: 36742b3a8
---
## What it does

A remote session has no microphone or camera on the machine: the person sits at the client. A program of the session can ask its [[service-remote-desktop]] relay to have the client start a feed, and receives it as messages. This command is the smallest user of that protocol and the check that a feed arrives whole.

## Usage

```text
mediacap audio [MESSAGES] [adpcm]    default 50 data messages
mediacap camera [FRAMES]             default 3 JPEG frames
```

It prints what the client actually supplies (rate and channels, or size and frame rate), how much came and a byte sum. With `adpcm` the audio feed comes compressed and the command decodes it itself.

## Good to know

- The client's user decides: a client not started with permission for audio or the camera answers denied. The installation's [[bin-policy]] can deny a feature too.
- On the console session there is no relay, and the command says there is no remote client.
- Status and data are taken only from the session's relay.

## Where to start

- `elara-os/epa/app/cli/mediacap/entry.e@mediacap_work_ingress`
- `elara-os/epa/app/service/remote_desktop/remote_media_protocol.em@RemoteMediaRequest`: the request a program sends.
