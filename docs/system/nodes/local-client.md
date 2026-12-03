---
kernel: org.elara.local.client.v0.1.x
title: Local
group: packages
app: local
status: partial
summary: The window of Local: chat, attachments and project boards for users of the same machine.
summary_es: La ventana de Local: chat, adjuntos y tableros de proyecto para usuarios del mismo ordenador.
summary_de: Das Fenster von Local: Chat, Anhänge und Projekttafeln für Benutzer desselben Rechners.
related: local-hub, lib-ui, os-window-manager, os-user
commit: 40117c5d4
---
## What it does

This is the window each user opens to talk to others on the same machine. It shows the channels, the open conversation or the group's project board. All data belongs to [[local-hub]]; the window keeps only what the hub has sent it.

Like the hub, it has been compiled and partly tested, but not yet run on a booted system.

## How it works

The window is a form with two drawn areas, the channel list and the conversation. Work is divided between workers:

- **Dispatch** receives clicks, keys and paint requests from the shell and checks where they come from.
- **State** holds the model. Events from the hub go straight to it and are accepted only from the hub's process.
- **Rich text** and **image** pipelines hand finished drawings and thumbnails to [[os-window-manager]].

At start it finds the hub through the shared record `org.elara.local.hub` and checks that the process belongs to the account `local`. If the hub is not there, it tries again every five seconds. User names come from [[os-user]] and are cached.

When you attach a picture, this program makes the thumbnail. The hub never decodes an image that someone sent.

## Talk to it

There is no interface for other programs. Open it with the launch key `local`. No Start menu entry is registered.

## Good to know

- There is no file dialog: you type the path of an attachment. Downloads go to `~/Downloads`.
- It holds up to 400 messages of the open conversation and asks the hub for older ones as you scroll up.
- In a board, the name field doubles as the place for assignees and due dates, and `-` clears them.

## Where to start

- `standalone-apps/local/client/entry.e@kernel`: the workers, finding the hub and input.
- `standalone-apps/local/client/local_model.em@lm_init`: what the window knows.
- `standalone-apps/local/client/local_view.em@lv_build_chat` and `standalone-apps/local/client/local_board.em@cb_build`: drawing and hit tests.
