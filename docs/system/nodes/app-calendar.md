---
kernel: elara.app.calendar
title: Calendar
group: apps
status: working
summary: The calendar window. It stores nothing itself: the session shell keeps the entries and this app shows and edits them by message.
summary_es: La ventana del calendario. No guarda nada: el shell de la sesión conserva las entradas y esta aplicación las muestra y edita por mensajes.
summary_de: Das Kalenderfenster. Es speichert selbst nichts: Die Session-Shell hält die Einträge, diese App zeigt und bearbeitet sie per Nachricht.
related: app-model, os-shell, app-taskbar, lib-ui, lib-i18n
app: calendar
commit: 36742b3a8
---
## What it does

Shows a month, the entries of a day and an editor for them. It is also the clearest example of a form app with shared data.

## How it works

The data belongs to the session shell ([[os-shell]]). It reads `~/.config/calendar.json` at login and serves an index: dates, times, short titles, tags and colour marks. This app and the taskbar's clock popup read that index, so they always agree.

The app holds a process-local copy, kept current by the session settings worker described in [[app-model]]. It changes nothing locally. Every action is a `CalendarEditRequest` to the shell, and the window redraws when the index's generation number moves.

Full entry text is not in the index. Selecting an entry sends `CalendarTextRequest`, and the text comes back in pieces. Saving goes the other way: text chunks of up to 480 bytes, then a save message. The shell keeps one draft per sender, so the pieces have to come from one worker in order.

"Open Calendar" in the clock popup leaves a date in the session settings before the app is launched or raised. The app shows that day at start, and again whenever the record changes.

## Talk to it

To read or change calendar data from another app, talk to the shell's calendar worker, not to this app. The messages are in `elara-os/epa/app/shell/calendar_protocol.em@CalendarEditRequest`. `CalendarTextReply` acknowledges each edit. Check who sent it as well as the request id.

## Good to know

- Limits: 256 entries, 16 tags, 256 colour marks, 960 bytes of text per entry.
- The store allows 16 tags, but this window offers eight tag slots.
- The shell addresses its replies to this app's first worker by number, so that worker must stay first.
- "Today" is worked out in the same time zone the taskbar clock shows; the system clock itself is UTC.

## Where to start

- `elara-os/epa/app/calendar/entry.e@kernel`: the whole app.
- `elara-os/epa/app/calendar/calendar.form.json@root`: its window.
- `elara-os/epa/app/shell/calendar_store.em@shell_calendar_ingress`: where the data really lives.
