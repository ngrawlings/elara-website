---
kernel: elara.service.indexed_records
title: Indexed records
group: services
status: working
summary: A durable key-value store for small records, kept separately for each user.
summary_es: Un almacén clave-valor duradero para registros pequeños, separado para cada usuario.
summary_de: Ein dauerhafter Schlüssel-Wert-Speicher für kleine Datensätze, getrennt nach Benutzern.
related: os-filesystem, service-service-manager
commit: 40117c5d4
---
## What it does

Programs can keep small values under a key without managing a file. The service writes every change to one journal, `/var/lib/elara/indexed-records.db`, and has it back after a restart or a crash.

## How it works

At start the service replays the journal into memory. An incomplete last entry, left by a crash, is cut off; damage anywhere else stops the start.

A **put** is a chain of writes to [[os-filesystem]]: header, key, value, and a trailer that completes the entry. Only then is the value visible and the caller answered, so a reader never sees a half-written record. If a write fails, the file is cut back. A **get** never touches the disk: it is answered from memory.

Each key lives in the namespace of the user who owns the sending process. The service takes that from the sender's identity, not from the message, so two users can use the same key without meeting.

## Talk to it

The service has the fixed process id 8; send to worker 1.

- `IndexedRecordsPutRequest`: a key of up to 32 bytes and a value of up to 512.
- `IndexedRecordsGetRequest`: a key, an offset and a byte count of up to 512.
- `IndexedRecordsStatusRequest`: record count and journal size, your own unless you are root.

Each is answered at the sending process, on the worker you name. The status is 0 or a negative code such as not found (-2), too large (-27) or no space (-28).

## Good to know

- Nothing can be deleted, and the journal is never compacted. Overwriting a key adds another entry.
- Limits: 8 MiB of journal and 1024 records in all; 1 MiB and 128 records per ordinary user.
- Writes are handled one at a time. A put that arrives during another is refused, so wait for your answer.
- The only client in the system source today is its own test program.

## Where to start

- `elara-os/epa/app/service/indexed_records/indexed_records_protocol.em@IndexedRecordsPutRequest`: messages, codes and limits.
- `elara-os/epa/app/service/indexed_records/entry.e@indexed_records_service_ingress`: replay, the write chain and quotas.
- `elara-os/epa/app/system/tests/indexed_records/entry.e@indexed_records_tests_ingress`: a working client.
- `elara-os/INDEXED_RECORDS.md`: the file format.
