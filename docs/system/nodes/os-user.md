---
kernel: elara.os.user
title: User authority
group: core
status: working
summary: Owns the accounts. Looks up names, checks passwords, answers group questions and creates users.
summary_es: Gestiona las cuentas: busca nombres, comprueba contraseñas, responde sobre grupos y crea usuarios.
summary_de: Verwaltet die Konten: schlägt Namen nach, prüft Passwörter, beantwortet Gruppenfragen und legt Benutzer an.
related: os-process, os-filesystem, os-entropy, lib-user, bin-passwd, bin-adduser, bin-whoami
commit: 40117c5d4
---
## What it does

The user authority is the only kernel that knows who the users are. It holds names, user and group numbers, group
membership and password hashes, read from `/etc/passwd`, `/etc/group` and `/etc/shadow`. Login, [[bin-sudo]],
[[service-sshd]], file permissions and the account tools all ask here.

## How it works

[[os-entry]] sends `UserDatabaseLoadRequest` once the root file system is up. The three files are read one after another:
users first, because group members are matched against them, and passwords last.

All accounts live in the memory of one worker. The other workers are thin doors, one per kind of request, so each can
have its own access list. They add the sender's real user number and pass the request on. Every change is therefore made
in one place and in order.

A new account is usable at once from memory, and its lines are then appended to the files. A changed password is also
an appended line: the newest line for a user wins at the next start.

Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes. The salts come from [[os-entropy]].

## Talk to it

- **Look up a user** by number or name: `UserLookupRequest` to worker 6, open to everyone. Put your own worker in
  `reply_worker`; the answer, `UserLookupResult`, always goes back to the process that asked. `kind` and the four `arg`
  fields come back unchanged, so you can note in them what the lookup was for. [[lib-user]] wraps this.
- **Check a password:** `UserAuthRequest` to worker 7. Only the login path, sudo, gsudo, sshd and bash may send it. An
  unknown user and a wrong password get the same answer.
- **Create an account or set a password:** only [[bin-adduser]], [[bin-useradd]], [[bin-passwd]] and the Control
  Panel's user tool reach these workers, and root must be behind them.
- **Group membership:** [[os-filesystem]] asks this while it decides about a file. Root is a member of every group.

## Good to know

- Names are at most 16 bytes and travel packed in four numbers. Passwords are at most 128 bytes.
- People get user numbers from 1000, service accounts 200 to 999. A service account is locked: no password opens it.
- Repeated wrong passwords lock the account for a growing time, up to five minutes, counted separately for local,
  console and remote logins.
- Lookups from applications share a budget of 256 per second; more are dropped without an answer.
- An authentication that arrives before the password file is read waits. Only one can wait: a newer one makes the older fail.

## Where to start

- `elara-os/epa/registry/user/user_protocol.em@UserLookupRequest`: messages, statuses, worker numbers.
- `elara-os/epa/registry/user/user_authority.e@user_file_data_response_ingress`: `user_file_data_response_ingress` is the worker with the data.
- `elara-os/epa/registry/user/user_db_file.em@user_db_copy_chunk`: reading an account file in pieces.
