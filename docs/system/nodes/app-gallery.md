---
kernel: elara.app.gallery
title: Widget Gallery
group: apps
status: working
summary: A widget demo for choices and values: checkboxes, switches, sliders, steppers, colour picker, progress bar, and a video sample for remote sessions.
summary_es: Una demostración de widgets de elección y valor: casillas, interruptores, deslizadores, contadores, selector de color, barra de progreso y un vídeo de ejemplo para sesiones remotas.
summary_de: Eine Widget-Demo für Auswahl und Werte: Kontrollkästchen, Schalter, Schieberegler, Zähler, Farbwähler, Fortschrittsbalken und ein Beispielvideo für entfernte Sitzungen.
related: app-model, app-lists, app-chrome, app-uitest, lib-ui, service-remote-desktop
app: widget-gallery
commit: 36742b3a8
---
## What it does

Shows the widgets for picking and setting things, and reports every change in a status line. The switches control nothing real.

## How it works

A form app in its smallest useful size (see [[app-model]]). `elara-os/epa/app/gallery/gallery.form.json@children` describes the window, [[lib-ui]] handles the widgets, and `entry.e` reacts to event ids: it counts the active switches, writes the volume text and moves the progress bar with the slider.

**Video sample.** The form also has a video widget, which is a stream rectangle rather than a picture: the window manager tells a remote client which stream belongs there. A Play button makes a separate worker load a short sample clip from the system's media folder, ask the session's [[service-remote-desktop]] relay for a video stream, and send the file's bytes as they are, never more than the client has said it can take. The client decodes and plays it. After the last byte the app says it has finished, so the client plays the clip out and then reports it stopped. A second Play stops a running clip. The status line says when there is no remote client, the client cannot show video, the clip is missing, a stream is already in use, or the installation's policy denies video.

The video worker accepts messages from anyone, because the relay and the file service answer there, so it checks every sender: play orders only from its own process, stream status only from its session's relay, file replies only from the file service.

It is also a good first example of translated text. The form is built with English labels, and the app overwrites each one when [[lib-i18n]] delivers a language.

## Good to know

- When none of the user's languages is available, the app paints a language picker instead of the form until you choose. Every translated form app does this.

## Where to start

- `elara-os/epa/app/gallery/gallery.form.json@children`: copy widget definitions from here.
- `elara-os/epa/app/gallery/entry.e@gallery_state_ingress`: a short state worker to start from.
- `elara-os/epa/app/gallery/entry.e@gallery_video_ingress`: sending a video stream to a remote client.
- `elara-os/REMOTE_MEDIA.md`: how media streams between a session and its remote client work.
