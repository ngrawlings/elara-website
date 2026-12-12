---
kernel: elara.bin.mediaplay
title: mediaplay
group: commands
status: working
summary: Plays a test tone per channel on the remote client's sound output, in mono, stereo or 5.1, and prints what it sent.
summary_es: Reproduce un tono de prueba por canal en la salida de sonido del cliente remoto, en mono, estéreo o 5.1, e imprime lo que ha enviado.
summary_de: Spielt auf der Tonausgabe des Remote-Clients einen Testton pro Kanal ab, in Mono, Stereo oder 5.1, und gibt aus, was gesendet wurde.
related: command-model, service-remote-desktop, bin-mediacap, control-panel-sound
commit: 36742b3a8
---
## What it does

Sound played by a program of a remote session is heard at the client. This command opens a playback stream on its session's [[service-remote-desktop]] relay, sends a generated tone and stops the stream. Each channel gets a tone of its own pitch, so every speaker of a layout can be told apart.

## Usage

```text
mediaplay [CHANNELS] [SECONDS] [RATE] [adpcm]
```

Defaults: 2 channels, 2 seconds, 16000 Hz, raw 16-bit PCM. Channels are 1, 2 or 6 (5.1). `adpcm` sends the stream compressed. At the end it prints the bytes sent and their sum; the client prints the same for what it received.

## How it works

The client grants a limit of how far a stream may send, and raises it as it plays. The command sends only up to that limit and renews the stream's lease as it goes. Several `mediaplay` commands can run at once: the client mixes them.

## Good to know

- On the console session there is no relay and the command says so.
- Answers it may print: no sound output at the client, no stream free, codec not taken, denied by the mainframe policy ([[bin-policy]]).

## Where to start

- `elara-os/epa/app/cli/mediaplay/entry.e@mediaplay_work_ingress`
- `elara-os/epa/app/cli/mediaplay/entry.e@mediaplay_sample`: the test signal.
