---
kernel: elara.bin.policy
title: policy
group: commands
status: working
summary: Shows the mainframe policy and allows or denies one remote media feature (sound, microphone, camera, video, compression) or all of them. Root only.
summary_es: Muestra la política del mainframe y permite o deniega una función multimedia remota (sonido, micrófono, cámara, vídeo, compresión) o todas. Solo root.
summary_de: Zeigt die Mainframe-Richtlinie und erlaubt oder verbietet eine Remote-Medienfunktion (Ton, Mikrofon, Kamera, Video, Kompression) oder alle. Nur für root.
related: command-model, control-panel-policy, service-remote-desktop, service-indexed-records
commit: 36742b3a8
---
## What it does

An installation can switch off session features its operator judges a risk. Today these are the remote media features: sound out, the microphone, the camera, video streams and audio compression. The policy is one row in the account namespace of [[service-indexed-records]], which only root's processes read or write, and it holds for the whole installation. Each session's [[service-remote-desktop]] relay enforces it. [[control-panel-policy]] is the same setting as a Control Panel page.

## Usage

```text
policy                                   one line per feature, allowed or denied
policy allow|deny sound|microphone|camera|video|compression|all
```

## How it works

A change reads the row, flips the one feature's bit and writes the row back, so the other features stay as they were. A row that cannot be read counts as everything denied, which is also what the relays do. Replies are taken only from the attested records service owned by root, and only for the request the command is waiting for.

## Good to know

- Root only; anyone else gets "root required" before anything is asked.
- The command tells no relay. Each session's relay takes the change with its next media message or start.
- A new installation has no row, and no row means nothing is denied.

## Where to start

- `elara-os/epa/app/cli/policy/entry.e@policy_work_ingress`: read, change, write.
- `elara-os/epa/common/mainframe_policy.em@mainframe_policy_parse`: the row and its features.
