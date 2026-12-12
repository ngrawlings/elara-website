---
kernel: elara.app.mvc_app
title: Team app runtime
title_es: Motor de aplicaciones de equipo
title_de: Laufzeit für Team-Apps
group: session
status: partial
summary: Runs a team app from one definition file: a tab per model, a list and a form per record, kept in the team's shared records. No app code runs.
summary_es: Ejecuta una aplicación de equipo a partir de un solo archivo de definición: una pestaña por modelo, una lista y un formulario por registro, guardados en los registros compartidos del equipo.
summary_de: Führt eine Team-App aus einer einzigen Definitionsdatei aus: ein Tab pro Modell, eine Liste und ein Formular pro Datensatz, gespeichert in den gemeinsamen Datensätzen des Teams.
related: service-indexed-records, os-shell, app-desktop-app, bin-logoutall, bin-vaccount, service-desktop-manager-registry
commit: 36742b3a8
---
## What it does

A team app is the app a whole team signs in to, often from phones: one full-screen window and the same records for everyone. It is written as one text file, `/etc/mvc/<name>.mvc`, that declares models (up to 4), their fields (text, number or a choice of a few values) and up to two action buttons per model that set a choice field. There is nothing to compile or sign.

This program is the one trusted runtime that shows any such definition. It is the desktop of every team app's login/desktop pair (a single-app pair with the standard login), and the app's name is the pair's name. From the definition it derives everything the user sees: a header with the title, the version and Sign out; a tab per model; a list of the model's records with New and paging; and a form for one record with Save, Delete, Back and the definition's actions.

## How it works

At the start of a session the runtime works out which pair the session runs: the slot the remote relay published for a remote session, or the console's pair. It never takes the name from a client's message. It then reads the definition file once, parses it with every limit enforced, and builds the screens. A definition with an error is not shown; the screen names the faulty line.

Records live in [[service-indexed-records]], in its team namespace, which every member shares. The service gives that namespace only to root and to a session's desktop launched from an attested system image, so a program a user starts cannot read or write team records. Each record is one entry, keyed by app, model and a number; the value is one `name=value` line per field, and a deleted record is marked rather than removed. A new record takes the first free number with a create-only write, so two members adding at once get two records.

The runtime asks every 3 seconds whether the team's records have changed and reads the list again when they have, so a record added on one phone shows on the others. Each save also records who made it: the login name and, for a [[bin-vaccount]] virtual login, the real account. Opening a record shows who saved it last.

## Good to know

- A definition is read when a session starts, and only then. An update is: write the new file, then run [[bin-logoutall]] as root. Everyone is sent back to the login with an "updating" notice and gets the new version on the next login.
- Two members saving the same record: the later save wins, whole record.
- The runtime reads at most 400 ids a model and lists 200 records.
- Not there yet: relations between models, totals, search and sorting, and rights per member (every member can change every record of the app).
- Window behaviour is that of [[app-desktop-app]]: full screen, laid out again for the screen, no close.

## Where to start

- `elara-os/epa/app/mvc/mvc_definition.em@mvc_parse`: the definition language and its limits.
- `elara-os/epa/app/mvc/entry.e@mvc_start`: finding the pair and loading its definition.
- `elara-os/epa/app/mvc/entry.e@mvc_records_event`: the records replies and the list.
- `elara-os/epa/app/mvc/entry.e@mvc_sender_ok`: who may send what.
