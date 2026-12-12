---
kernel: elara.os.process
title: Process authority
group: core
status: working
summary: Starts, lists and ends every process, and decides which user each one runs as.
summary_es: Inicia, enumera y termina todos los procesos, y decide con qué usuario se ejecuta cada uno.
summary_de: Startet, listet und beendet alle Prozesse und entscheidet, unter welchem Benutzer jeder läuft.
related: os-filesystem, os-user, os-shell, service-desktop-manager-registry, command-model, bin-ps, bin-kill, lib-install
commit: 36742b3a8
---
## What it does

Every program in Elara OS is started here. The process authority reads the executable from disk, checks it, asks the
[[vm]] to create the process, gives it an owner, a parent and a session, and remembers where it came from. It also
answers [[bin-ps]] and [[bin-kill]].

## How it works

One launch goes like this:

1. A small front worker receives the request and adds what only the VM can vouch for: the sender's process and owner.
   The caller cannot choose these.
2. **Installation check.** A program in `/elara/system`, `/elara/apps`, `/usr/bin`, `/usr/services` or
   `/usr/control-panel/tools` must have a valid installation manifest. The authority finds the app through the launch
   index, reads the manifest, and loads the libraries it depends on: shared ones once into PID 1, private ones into the
   new process. A library enters PID 1 only if it is signed by the Elara system-update authority; any other must be
   declared private. See [[lib-install]].
3. It opens the image through [[os-filesystem]] with the rights of the requester, and reads it in pieces.
4. **Signature check.** An image that carries developer signatures must verify completely. System policy decides
   whether an image without any may start.
5. The VM creates the process. The authority sets owner, parent and session and only then activates it, so the program
   has its identity from its first instruction. At activation the VM checks once more that the program's shared
   records do not clash with those of another kernel. If they do, the process is killed before it ever runs.
6. The requester gets `ProcessPathLaunchResult`.

### A session's login and desktop

The session router asks for "this session's login" or "this session's desktop" by role, not by path. The launch flags
carry the slot of the session's login/desktop pair in the table of [[service-desktop-manager-registry]]. Slot 0 is the
built-in pair; for any other the image path comes from that slot, and a pair that is not installed is refused. The
authority records the role on the new process, so [[os-shell]] can recognise its login and desktop whatever image the
pair names.

The authority also forwards the session's logins to [[os-user]]. Its answer, `ProcessAuthResult`, now carries the
session's pair and, for a login through a virtual account, the name the person typed. The user number and name are
always those of the real account.

## Talk to it

- **Start a program by path:** `ProcessPathLaunchRequest` to worker 1. **Start an installed app by key:**
  `ProcessKeyLaunchRequest` to worker 5. Leave `requested_pid` at 0. The reply goes to the worker that sent the request,
  so that worker must accept `ProcessPathLaunchResult`. Match it by `request_id`; `status` 0 is success and
  `spawned_pid` is the new process.
- **A launched command waits** until it gets its arguments: see [[command-model]].
- **List:** `ProcessQueryRequest` to worker 2, first for the count, then for each record.
- **End:** `ProcessKillRequest` to worker 4 for another process (root or the same owner). To end yourself, send
  `ProcessTerminateRequest`; there is no reply.
- **Run as someone else:** `ProcessPathLaunchAsRequest`. Anyone but root needs a token, which is issued after
  [[os-user]] has checked the target user's password, works once and expires after 60 seconds.

## Good to know

- The child inherits your owner and session.
- A user other than root may have 48 processes alive and 8 launches in flight. Beyond that the status is -10.
- Statuses -20 to -24 mean the installation is damaged; -30 and -31 are signature refusals.
- Only one image is read at a time. Other launches wait their turn.
- Paths are at most 120 bytes, keys 64. An image may be up to 1 GiB.
- PIDs are not reused during a boot. Ordinary ones start at 4000; 2000 to 3999 belong to [[os-hypervisor]].

## Where to start

- `elara-os/epa/registry/process/process_protocol.em@ProcessPathLaunchRequest`: requests, statuses, fixed PIDs.
- `elara-os/epa/registry/process/process_authority.e@process_authority_ingress`: `process_authority_ingress` is the whole life of a launch.
- `elara-os/epa/registry/process/process_dependencies.em@pdep_begin`: manifest check and library loading.
- `elara-os/epa/registry/process/process_dependencies.em@pdep_import_pid1`: the signature rule for shared libraries.
- `elara-os/PROCESS_MANAGEMENT.md`: the same from the user's side.
