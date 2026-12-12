---
kernel: elara.control_panel.sound
title: Sound page tool
title_es: Herramienta de la página Sound
title_de: Werkzeug der Seite Sound
group: apps
status: working
app: control-panel
summary: The process behind the Control Panel's Sound page: the remote client's output, volume and mute, speaker tests and a microphone test.
summary_es: El proceso tras la página Sound del Panel de control: la salida del cliente remoto, volumen y silencio, pruebas de altavoces y una prueba de micrófono.
summary_de: Der Prozess hinter der Seite Sound der Systemsteuerung: Ausgabe des Remote-Clients, Lautstärke und Stummschaltung, Lautsprechertests und ein Mikrofontest.
related: app-control-panel, service-remote-desktop, bin-mediaplay, bin-mediacap
commit: 36742b3a8
---
## What it does

A session's sound is played and captured at its remote client, so this page is about the client. It shows the client's output (none, mono, stereo or 5.1, and its rate) and whether it offers a microphone and a camera. It sets the session's volume in steps of 10 and toggles mute. It plays a test tone on the left speaker, the right one, or each speaker of the layout in turn, and it tests the microphone by taking a short feed and showing its loudest sample.

## How it works

Like [[control-panel-policy]], it is a built-in plugin of [[app-control-panel]]: launched by path when the page is first selected, attached with `ControlPanelPluginAttach`, and describing its page as rows and a commit. Everything else goes to the session's [[service-remote-desktop]] relay as `RemoteMediaRequest` and `RemoteMediaData`, the same protocol [[bin-mediaplay]] and [[bin-mediacap]] use. The speaker test sends its signal only within the limit the client grants; the microphone test stops the feed after a few messages and stores nothing of it.

## Good to know

- On the console session there is no remote client: the page says so and its buttons are disabled.
- While a test runs the other buttons are disabled and the status row has a Stop button. The tool has no timer, so a test the client never answers waits until Stop is pressed.
- The volume belongs to the session and is not stored: a new session starts at 100 percent.
- Media messages are taken only from the session's relay and only for the running test.

## Where to start

- `elara-os/epa/app/control_panel/tools/sound/entry.e@sound_tool_ingress`: attach, buttons and the relay's answers.
- `elara-os/epa/app/service/remote_desktop/remote_media_protocol.em@RemoteMediaVolume`: the session's volume.
