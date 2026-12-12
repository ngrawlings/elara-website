---
kernel: org.elara.local.hub.v0.1.x
title: Local hub
title_es: Centro de Local
title_de: Local-Hub
group: packages
app: local
status: partial
summary: The shared service behind Local: owns the machine’s chats, files and project boards.
summary_es: El servicio común de Local: gestiona los chats, archivos y tableros de proyecto del ordenador.
summary_de: Der gemeinsame Dienst hinter Local: verwaltet Chats, Dateien und Projekttafeln des Rechners.
related: local-client, lib-store, service-service-manager, os-filesystem
commit: 36742b3a8
---
## What it does

Local is a chat and planning tool for everyone who logs in to the same machine. The hub is its one shared process. It holds every channel, message, attachment and board, decides who may see what and pushes changes to the open windows, which are [[local-client]] processes.

It has been built and its engine tested, but it has not yet run on a booted system.

## How it works

The service manager starts it under its own account, `local`. It replays its journal, cuts off a torn last record, and then announces its process id in the shared record `org.elara.local.hub`.

For each request the hub takes the user from the identity of the sending process, never from the message. Its engine checks the permission, changes the state in memory and produces journal records. These are queued and appended, and the change is pushed to every connected client that may read the channel.

Attachments are separate files. They arrive in chunks, each confirmed before the next is sent. When the journal passes 4 MB, the hub writes a compact snapshot and keeps the old journal as an archive.

## Talk to it

A client reads the announcement, checks that the named process belongs to the user `local`, and sends `LocalHello` to worker 1 with the worker that should receive events. The hub answers with `LocalWelcome`, one event per channel and `LocalSyncDone`. After that, each request gets a `LocalResult` with its request id, and changes by others arrive unasked.

Only the kernel id of the Local client is admitted, so another program cannot use the hub.

## Good to know

- Limits: 64 channels, 32 members per group, 400 bytes per message, 2 MB per file and 4096 messages in all. The oldest message goes first.
- One user's messages cannot push out everyone else's: with the store full, a user who holds 1024 of them replaces only their own.
- An event that does not fit a client's queue is dropped. The client catches up at its next hello.
- A full journal queue is answered "not ready", so nothing is accepted that could not be saved.

## Where to start

- `standalone-apps/local/hub/hub_engine.em@lh_post`: channels, permissions and messages, without any input or output.
- `standalone-apps/local/hub/entry.e@local_hub_main`: start-up and requests.
- `standalone-apps/local/protocol/local_protocol.em@LocalPostRequest`: every message and limit.
- `standalone-apps/local/README.md`: use, storage and status.
