---
kernel: elara.os.entry
title: Entry
group: core
status: working
summary: The first OS kernel. Takes the boot device list, starts the other authorities and relays process and fault events.
summary_es: El primer núcleo del sistema. Recibe la lista de dispositivos, pone en marcha las demás autoridades y retransmite eventos de procesos y fallos.
summary_de: Der erste Kernel des Systems. Übernimmt die Geräteliste beim Start, startet die übrigen Befugnisse und leitet Prozess- und Fehlerereignisse weiter.
related: std-common, os-boot, os-process, os-registry, os-filesystem, service-desktop-manager-registry, host
commit: 36742b3a8
---
## What it does

Entry is the root of the system. It runs in process 0 and does four jobs that need the trust of the first
kernel:

- It drives start-up: which drives exist, which partition is the root, which programs start first.
- It decides a small, fixed set of message routes between authorities (dynamic access lists).
- It passes on "a process started / ended" to the authorities that keep something per process.
- It lets an ordinary process register a handler for its own faults and answer them.

## How it works

Entry runs twice per power-on. On start it sends itself an `ElaraBootQuery` and looks for the shared record
`elara.os.boot.block`.

**No record: this is the firmware stage.** Entry asks the [[host]] for the device list. The answer, `BootDeviceList`,
carries the boot mode, the CPU clock, the drives and their partitions. Entry writes the boot record, starts the boot
picture on [[os-frame-io]], registers every drive with [[os-io-chipset-block]] and every partition with
[[os-partition-io]] and [[os-registry]], and mounts the root partition as mount 1 on [[os-ext4-driver]]. [[os-boot]] then
loads the real kernel and switches to it.

The device list may also carry boot flags. Entry publishes the headless flag in the shared record
`elara.os.display.native_view`: on a machine without a display, [[os-window-manager]] then still prepares the picture for
remote clients but paints nothing locally.

**Record found: this is the running system.** Entry tells [[os-user]] to load the accounts, [[os-entropy]] to load its
seed, [[service-desktop-manager-registry]] to scan for login/desktop pairs and [[os-hypervisor]] to register itself. It then asks [[os-process]] to launch the input process ([[os-hid]], PID 2),
the session router ([[os-shell]], PID 3) and [[service-service-manager]] (PID 4).

The flow "Power on" shows both stages message by message.

## Talk to it

- **Fault handling.** A process that wants to survive a recoverable fault registers a handler worker with
  `FaultHandlerRegistration`. The fault arrives there as `EpaFaultEvent`, and the handler answers with
  `FaultHandlerDecision`. Most programs use the ready-made `default_fault_handler`. A process can only register for itself: entry uses the sender the VM stamped on the message, not
  a field.
- **Process lifecycle.** Only [[os-tcp]], [[os-filesystem]], [[os-io-chipset-stream]] and the session router can
  subscribe. An ordinary program that wants to know when its child ends uses the exit event of the [[command-model]].
- **Dynamic access lists** are for system kernels only. An application declares its own routes in its `acl` block.

## Good to know

- The stream subscription is accepted, but nothing is sent to that subscriber yet.
- Entry is replaced during start-up and forgets its subscribers. They wait for `ElaraEntryReady` from the permanent one.
- Entry also holds the key store of [[os-secure-devices]], because it is the kernel that owns the TPM records.

## Where to start

- `elara-os/epa/entry.e@entry_boot_block_ingress`: start at `entry_boot_block_ingress` (running system) and `entry_boot_descriptor_ingress`
  (firmware stage).
- `elara-os/epa/boot_protocol.em@ElaraBootBlock`: the boot record, the device list and the kernel slots.
- `elara-os/epa/common/fault_protocol.em@EpaFaultEvent`: the fault event and its policies.
