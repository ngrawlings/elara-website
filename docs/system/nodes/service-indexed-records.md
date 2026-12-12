---
kernel: elara.service.indexed_records
title: Indexed records
group: services
status: working
summary: A durable key-value store for small records, kept per user, with shared team and account namespaces.
summary_es: Un almacén clave-valor duradero para registros pequeños, separado por usuario, con espacios compartidos para equipos y cuentas.
summary_de: Ein dauerhafter Schlüssel-Wert-Speicher für kleine Datensätze, getrennt nach Benutzern, mit gemeinsamen Bereichen für Teams und Konten.
related: os-filesystem, service-service-manager, os-user, app-mvc-app, bin-vaccount, bin-policy
commit: 36742b3a8
---
## What it does

Programs can keep small values under a key without managing a file. The service writes every change to one journal, `/var/lib/elara/indexed-records.db`, and finds records again through an index on disk, `/var/lib/elara/indexed-records.idx`. Both survive a restart or a crash. It is built for up to two million records.

## How it works

The journal is the durable truth. The index is a B-tree of 4096-byte pages that leads from a key to its newest entry in the journal; each page has a checksum. Memory holds only caches (a page cache and a value cache), whatever the size of the store.

At start the service reads the last checkpoint and replays only the journal entries written after it. A checkpoint is written every 64 changes and at a clean stop. An incomplete last journal entry, left by a crash, is cut off; damage anywhere else stops the start. An index that is missing, damaged or does not match the journal is thrown away and rebuilt from the journal.

A **put** writes the whole entry to the journal in one request; that write is the commit. Only then is the index updated and the caller answered, so a reader never sees a half-written record. A failed journal write is cut back. If the index write fails after the journal write, the service stops and the next start indexes the record, so the caller's error means "outcome unknown", never "half stored". A **get** looks the key up in the index and reads the value, from the caches when it can.

Each key lives in the namespace of the user who owns the sending process. The service takes that from the sender's identity, not from the message, so two users can use the same key without meeting. Two shared namespaces are chosen with a flag:

- **Team:** one namespace for every member of a team app ([[app-mvc-app]]). Only root and a session's desktop running from the system image may use it.
- **Accounts:** the rows of virtual accounts and account locks ([[bin-vaccount]]) and the machine's policy ([[bin-policy]]). They hold password hashes, so only root and the user authority, [[os-user]], may use it.

## Talk to it

The service has the fixed process id 8; send to worker 1.

- `IndexedRecordsPutRequest`: a key of up to 32 bytes and a value of up to 512. With the create flag the put succeeds only if the key does not exist yet (`exists`, -17, otherwise); two callers can never both create the same key.
- `IndexedRecordsGetRequest`: a key, an offset and a byte count of up to 512.
- `IndexedRecordsStatusRequest`: record count and journal size, your own unless you are root.

Each is answered at the sending process, on the worker you name. The status is 0 or a negative code such as not found (-2), too large (-27), no space (-28) or not ready (-115).

## Good to know

- Nothing can be deleted, and the journal is never compacted. Overwriting a key adds another entry.
- Limits: 2,000,000 records and 2 GB of journal in all; 250,000 records and 256 MiB per ordinary user. The last 50,000 records and 64 MiB are kept for root. The team namespace shares the overall limits, not one user's quota.
- Requests that arrive while another is in progress wait in a queue of 32. Only when the queue is full, or the service is not ready, is the answer `not_ready`: try again.
- It has been run in the VM with some 17,000 records, not near two million. An operation takes tens of milliseconds there.
- `elara-os/tools/indexed_records_fsck.py` checks the two files against each other.

## Where to start

- `elara-os/epa/app/service/indexed_records/indexed_records_protocol.em@IndexedRecordsPutRequest`: messages, flags and codes.
- `elara-os/epa/app/service/indexed_records/entry.e@indexed_records_service_ingress`: who may use which namespace, the queue, start and stop.
- `elara-os/epa/app/service/indexed_records/indexed_records_engine.em@irx_put_status`: the put, the limits and quotas.
- `elara-os/epa/app/system/tests/indexed_records/entry.e@indexed_records_tests_ingress`: a working client.
- `elara-os/INDEXED_RECORDS.md`: the file formats.
