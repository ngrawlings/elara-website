---
kernel: elara.app.security_centre
title: Security Test Centre
group: apps
status: partial
summary: Runs probes against the running system, each in a disposable process, and reports pass or fail with the evidence.
summary_es: Ejecuta pruebas contra el sistema en marcha, cada una en un proceso desechable, e informa de si pasa o falla con las pruebas.
summary_de: Führt Tests gegen das laufende System aus, jeden in einem Wegwerfprozess, und meldet bestanden oder nicht, mit Belegen.
related: app-model, os-process, os-hypervisor, service-update, bin-eos, app-firewall
app: security-test-centre
commit: 40117c5d4
---
## What it does

Checks that the protections of the VM and the OS do what they promise on this machine. The window is a catalogue of tests with a report for each.

## How it works

A form app (see [[app-model]]) with an extra worker that only ticks once a second while a test runs.

**Probes.** The app launches `/usr/system/tests/security_integrity` through [[os-process]] and tells the new process which test to run. The child performs the forbidden action, its fault handler records what the VM did, and it then handles one more normal message. A pass needs all of it: exactly one fault, with the expected code, handled the expected way, and a process that still works afterwards. The app takes results only from the child it launched.

**Validation gaps.** One entry runs [[bin-eos]] with `gaps`. It reads every installed executable and compares the checks on each message field with the recorded limits. The app parses the output and passes findings to [[service-update]].

**Message fuzzing.** Another scan starts installed programs as isolated guests through [[os-hypervisor]], sends them boundary values from their own message descriptions, and watches how they react.

The catalogue is generated from `elara-os/epa/app/security_centre/security_tests.json@write_overflow` at build time. The window and the probe process use the same generated file.

## Talk to it

Nothing sends this app work. To add a test, append it to `elara-os/epa/app/security_centre/security_tests.json@write_overflow` with a new id, write its action in `elara-os/epa/app/security_centre/security_probe_actions.em@security_probe` and rebuild. Ids are never reused; an old test is marked archived with a reason.

## Good to know

- One child runs at a time. It is given up after 120 seconds; the gap scan gets longer.
- Reports stay in memory until you close the window.
- Install the window and the probe process together. They share a result format.
- A pass describes that probe only. It is not a certificate for the system, and the notes in the source list a full run on a live desktop as still to do.

## Where to start

- `elara-os/epa/app/security_centre/README.md`: coverage and rules for new tests.
- `elara-os/epa/app/security_centre/entry.e@security_centre_state_ingress`: the runner and reports.
- `elara-os/epa/app/security_centre/security_gap_scan.em@sg_start_command`: the scan that runs a command.
