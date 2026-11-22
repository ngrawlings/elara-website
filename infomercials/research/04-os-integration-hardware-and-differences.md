# 04. OS integration, hardware independence, and how Elara differs

Scope: brief items 8, 9, 10. Everything below was read from the Elara source tree at `/home/nyhl/workspace/elara.cpp` (read-only), as of its latest commit (2026-11-20). Paths are relative to that tree unless marked. `LEPA` = `libElaraParallelAssembly`.

Reading rule used throughout: **verified-in-code** means I read the enforcing code (and, where noted, a test that exercises it). **documented-only** means a design or status document says so and I did not find or read the enforcing code or a passing run. **design-intent** means the text says "planned", "must", "will", or describes silicon that is not demonstrated. Several repo documents are older than the code; where they disagree, the code wins and the disagreement is listed at the end.

---

## Part A. Ordinary desktop behaviour on top of an isolating VM (item 8)

### Claim: An Elara app is not a special kind of program; it is an isolated virtual-machine kernel with its own private namespace, and it can only reach the rest of the system by sending typed messages.
- **Mechanism:** Every executable is a packed EPA image loaded by the process authority as a new process (PID) containing one or more "kernels" with workers. The same kernel name resolves to a different 64-bit identity in each PID (a hash of PID plus name: PID-scoped namespacing). The instruction set has no system calls and no raw pointers; memory is registers, per-worker locals, and handle-addressed objects. The only cross-process operations are signal opcodes (`far_signal`, `blocking_signal`, `signal_reply`) to a named kernel and worker.
- **Where in source:** `docs/ELARA_OS_PROCESS_MODEL.md` (PID table, per-PID kernel uniqueness); `LEPA/docs/EPA_INTER_PROCESS_SIGNALS.md` (PID-scoped resolution, lines on `epa_kernel_namespace_uid`); `LEPA/docs/ELARA_STACK_OVERVIEW.md` §2 ("EPA does not provide threads, mutexes, shared memory mutation, syscalls"); `elara-os/APPLICATION_TYPES.md` lines 15-35 ("There are no direct Unix-style system calls"); `LEPA/src/epa_kernel_so.c` (`epa_kernel_resolve_far_target`, ~3108-3215).
- **Property provided:** Containment by construction: an app has no instruction that names another process's memory, so it cannot read or write it by address.
- **Demonstrated:** The native Security Test Centre runs 76 expected-fault probes in 19 categories (cross-kernel access, identity, reply integrity, privilege, revocation, fault containment, resource, loader, filesystem). Host checks run 73 of them against the production worker. `docs/ELARA_VM_SECURITY_TEST_INVENTORY.md` is explicit that the three recovery/deadline probes and full live handler recovery "still require a live OS run".
- **Limits / assumptions:** Isolation is enforced by the interpreter (C code) and the trusted host, not by a hardware MMU today. A bug in the interpreter is a bug in the boundary. The inventory lists "cross-PID isolation" and create masks as remaining acceptance work, and states that the inventory is "a regression backlog, not a complete vulnerability audit or certification".
- **Status:** verified-in-code (mechanism); documented-only (completeness of test coverage).

### Claim: A normal window app never touches the screen; it sends widget descriptions, and the window manager decides placement, focus, drawing and clipping.
- **Mechanism:** The app sends widget frames through its session shell to the window manager (WM) and gets back hit-tested events. The WM owns window decoration, focus, theme and composition. An app may restyle only its own window.
- **Where in source:** `elara-os/APPLICATION_TYPES.md` §1 "GUI application" (lines 82-115); `elara-os/AUTHORITY_MAP.md` (frame_io, window_manager, hid_io routes; "Priority B Runtime UI State"); `elara-os/AGENT_UI.md` §1.
- **Property provided:** An app cannot draw over, read pixels of, or inject input into another app's window by itself; screen and input are mediated.
- **Demonstrated:** Security fuzzing plan lists "UI publish into the window manager" (CCP-8, bounds-checked payloads) and "Input delivery" (CCP-5). I did not find a passing automated run of these fuzz campaigns; the plan itself is "living" and says the harnesses are to be stood up gate by gate.
- **Limits / assumptions:** `elara-os/SECURITY_FUZZING.md` §3 item D7 (surveyed 2026-11-02) recorded an "input side door": the session shell forwarded input events from any sender. That plan says the 24/7 AI-agent gate "depends on CCP-5 being closed". I did not re-verify whether D7 has since been closed in the shell code; treat input isolation between apps as not yet independently confirmed.
- **Status:** documented-only

### Claim: File access is checked by the filesystem authority against an identity the VM stamped on the request, not against anything the app claims.
- **Mechanism:** The filesystem authority (an EPA kernel) receives file requests as messages. The sender's PID, kernel identity and owner UID are attached by the VM at delivery (VM-stamped ingress identity). The authority checks owner/group/other bits and handle ownership against that stamp. App homes and OS trees are "sealed": owned by a special kernel owner (`-2:-2`) that ranks above root, so root cannot replace them.
- **Where in source:** `LEPA/src/vm/epa_worker_state.c:474-477` (ingress source kernel/worker/PID/owner popped from VM-written metadata); `LEPA/src/epa_kernel_so.c:5818-5844` (stamp built from the sender, not payload); `elara-os/INSTALLATION_SUBSYSTEM.md` §3 (layout, sealing, kernel-owned manifests); `elara-os/SECURITY_FUZZING.md` CCP-6 and defects D23, D24 (handle-owner and session-spoofing bugs found and recorded as fixed on 2026-11-03).
- **Property provided:** File permissions follow the real caller; an app cannot read or close another process's open file by guessing a handle id.
- **Demonstrated:** Security Centre probes 69-72 (exact owner/group/other/handle predicates in the production E worker) and probe `fs_handle`; `tests/filesystem_gate_check.py` is named as the guard for D23/D24. I read the descriptions, not a run log.
- **Limits / assumptions:** The inventory says live authenticated users, path traversal, guessed sessions and ext4 fixtures remain "pending". D15 (a stored ext4 descriptor checksum of 0 is admitted) is listed as suspected. The ext4 driver is OS code, so parser bugs are an OS-level, not VM-level, risk.
- **Status:** verified-in-code (stamp); documented-only (fixes D23/D24, completeness)

### Claim: Networking is also an authority, and the firewall sits where every IP packet already passes.
- **Mechanism:** `elara.os.network` (Ethernet/ARP/IPv4), `elara.os.tcp`, `elara.os.udp`, `elara.os.dns` are separate kernels. Apps send connect/send/close messages and get result and receive events back. The iptables-style packet filter lives in the network kernel, so "nothing in user space can bypass it". Only a root-owned process may change rules; the check uses the VM-stamped owner, never a request field.
- **Where in source:** `elara-os/AUTHORITY_MAP.md` (TCP, UDP/DNS sections; route grants); `elara-os/FIREWALL.md`; `elara-os/SECURITY_FUZZING.md` CCP-7.
- **Property provided:** Policy enforcement at one choke point; unprivileged apps cannot alter it.
- **Demonstrated:** Firewall matching vectors checked against an iptables oracle (`tests/gen_firewall_match_vectors.py`, per FIREWALL.md); I did not run them.
- **Limits / assumptions:** FIREWALL.md "Not yet": rules do not survive reboot, no NAT, no conntrack timeouts. SECURITY_FUZZING.md D8-D11, D16 record suspected defects (TCP owner taken from payload, forgeable local UDP/DNS, browser HTTPS without a trust mode, cleartext remote desktop); I did not confirm each is closed.
- **Status:** documented-only

### Claim: The browser, terminal, text editor and IDE are themselves ordinary Elara apps, so even a web page's JavaScript runs inside the VM's isolation rather than beside it.
- **Mechanism:** The browser app (`elara-os/epa/app/browser/entry.e`) parses, lays out and paints in EPA. Page scripts run in the EJS engine, itself an EPA library (`epa/lib/js/`, about 62k lines per the fuzzing plan), driving a script-document DOM held in the browser process's heap library. Other desktop apps (terminal, file manager, text editor, IDE, gallery) are listed as installed apps with their own home directories.
- **Where in source:** `elara-os/BROWSER_JS.md` ("Pieces", "A page's run"); `elara-os/INSTALLATION_SUBSYSTEM.md` §3 (app table); `elara-os/epa/app/` (directory listing).
- **Property provided:** A script bug confines to the browser process's own address space and authority grants; there is no separate native browser engine with its own unsafe memory.
- **Demonstrated:** Rendering is checked against Chromium (`BROWSER_RENDER_DIFF.md`): a conformance test, not a security test. Browser/JS fuzzing is a plan (SECURITY_FUZZING.md §6).
- **Limits / assumptions:** I did not find per-tab or per-site process separation; a single browser process hosting all pages would share one isolation domain. Not claimed here. The "Chrome" entry in the app list is a separate app; I did not establish what it wraps.
- **Status:** design-intent (security of the browser); verified-in-code (it is an EPA app, per the directory and build config)

### Claim: Apps are launched only through the process authority, which checks developer signatures and the VM refuses to let an image grant itself privilege.
- **Mechanism:** Launch (`ProcessPathLaunchRequest` / key launch) goes to `elara.os.process`, which reads the image through the filesystem authority, runs the signature gate (`pexe_gate`: recompute a tree digest from the image, verify the signature list and certificate chain, cache the verified result) and only then issues `PROCESS_SPAWN`. In the VM, `PROCESS_SPAWN` requires worker privilege 100, and a worker's effective privilege is `min(declared, loader ceiling)` and is 0 for any guest-spawned image. Three owner tiers: guest, user, root; a non-root actor can only raise a process's numeric UID (demote), never promote.
- **Where in source:** `elara-os/epa/registry/process/process_exe_sign.em` (header note, policy `elara.os.policy.exe_signatures`); `LEPA/src/opcodes/VM_FEATURE_CHANGELOG.md` entry "2026-10-18 ... Worker privilege is real only in the real kernel, capped by a loader ceiling"; `LEPA/src/epa_kernel_so.c:3930-3974` (`kernel_actor_has_privilege`), `8141-8200` (`epa_kernel_process_context_set`, "non-root actor cannot promote"); `ELARA_PRIORITY_TASKS.md` item 3 (signatures, MOCK root); `docs/ELARA_OS_PROCESS_MODEL.md` (tiers).
- **Property provided:** Code admission (only signed, unmodified images run when policy is "required") and privilege that an image cannot assert for itself.
- **Demonstrated:** Live checks named in the tasks file: `tests/exe_signature_live_check.sh`, `tests/cert_live_check.sh` (31 checks), 14 signature vectors; Security Centre probes 59, 60, 73 (monitor takeover, owner promotion denial). I read the descriptions, not logs. The VM changelog entry calls the self-declared privilege bug "confirmed live" and closed.
- **Limits / assumptions:** All of these are material and documented by the project itself. (1) Default policy is `0`: signed images are checked, **unsigned images still run** unless the policy is set to 1 (`process_exe_sign.em` header). (2) The developer CA and certificate root are a MOCK; a real CA/key ceremony is "Open" (ELARA_PRIORITY_TASKS.md item 3). (3) Preinstalled images are not yet signed, so the policy cannot default to "required". (4) `eos install` accepts unsigned bundles without `--require-signed` (D12). (5) `process_authority.e` still contains a comment that its `UserAuthResult` branch "does not check who sent it" (lines ~1031 and 1121) and its ACL admits `"*"` to that worker (line ~199). That is the SECURITY_FUZZING.md D1 login/elevation-path weakness; I confirmed the comment and the open ACL, not exploitability. Until closed, a claim that login/elevation is cryptographically or structurally airtight is not supported.
- **Status:** verified-in-code (privilege ceiling, spawn privilege, signature gate exists); documented-only (live runs); design-intent (mandatory signing, real CA)

### Claim: OS state and services are separate cooperating programs, and the VM lets us name exactly who may talk to whom.
- **Mechanism:** Each authority (entry/dynamic-ACL, registry, frame_io, filesystem, block_io, process, user, network, tcp, udp, dns, window_manager, hid_io, io_chipset, secure_devices) is an EPA kernel. A static `acl { "sender" -> worker; }` block lists which remote kernels may enter which workers. Routes can also be granted at runtime through `dynamic_acl_authority`, which hands out grants only if both endpoints are registered and on an ancestor/descendant path in the authority tree.
- **Where in source:** `elara-os/AUTHORITY_MAP.md` (tree, "Current Route Grants"); `docs/ELARA_OS_OVERVIEW.md` ("Authorities", "Authority Registration"); `LEPA/src/epa_kernel_so.c:2092-2105` (`kernel_acl_allows`), `3190-3215` (denial raises `ACL_ROUTE_DENIED` / `ACL_REMOTE_NOT_ALLOWED`).
- **Property provided:** Least-privilege message routing between services.
- **Demonstrated:** Probes 51, 63 (real delivery denied; route grant/use/revoke); IDs 26-28 pin admin mutations.
- **Limits / assumptions:** `kernel_acl_allows` returns allow for a target with no ACL entries (line 2095). `LEPA/docs/ACL_BENCHMARK.md` documents build switches that disable ACL entirely; the inventory says such builds "must never count as secure production validation". Static ACL entries also match a sender by its un-namespaced compiled kernel name (`kernel_acl_remote_matches`, `allow_local_identity`), which is why SECURITY_FUZZING.md D4 and "gate rule 4" call for reserving names per signed program; I did not find that name-issuance check implemented. Several OS authorities are listed in the docs as not fully implemented (e.g. `elara.os.security` is a placeholder; the registry path tree is "planned, not implemented").
- **Status:** verified-in-code (ACL mechanism); design-intent (name issuance, per-gate hardening)

### Claim: AI agents get access to an app only after the user presses Allow, for a limited time, and only for that app.
- **Mechanism:** One window-manager entry point; only allowlisted kernel-owned clients; each operation needs a live grant (agent identity, owner, target app); grants need a real HID press at least 600 ms after the prompt and expire in 1-24 hours.
- **Where in source:** `elara-os/AGENT_UI.md` §1-3; `elara-os/SECURITY_FUZZING.md` CCP-1, defects D22/D25.
- **Property provided:** Consent-gated automation of apps.
- **Demonstrated:** AGENT_UI.md: "built ... live test pending". No fuzz result found.
- **Limits / assumptions:** Depends on input delivery (CCP-5) being closed. Not evaluated in code by me.
- **Status:** documented-only

### Claim: The attack surface is deliberately kept to a small, fixed set of gates that are meant to be probed continuously.
- **Mechanism:** A budget of fewer than 12 "crossover points" (agent gate, identity/elevation, message routing, code admission, input, file I/O, network, UI publish, shared state, lifecycle), a planned build check failing any `"*"` ACL outside a gate registry, and a planned 24/7 fuzzing programme.
- **Where in source:** `elara-os/SECURITY_FUZZING.md` §2, §5, §7.
- **Property provided:** A reviewable attack surface; statistical (not proof) confidence.
- **Demonstrated:** The document says "Continuous fuzzing gives statistical confidence, not proof". Existing evidence is fixed-vector probes (Security Test Centre), not coverage-guided campaigns; I found no gate registry file or published counters.
- **Limits / assumptions:** Describe this as a design discipline in progress, not a completed assurance result.
- **Status:** design-intent

---

## Part B. What is in the software VM, what is in hardware-parity evidence, what is only intended (item 9)

### Claim: The same instruction set and the same OS-visible rules are defined once in the software VM and mirrored in a hardware (VHDL) model, with the VM as the reference.
- **Mechanism:** The canonical opcode table (`epa_opcodes.x`) and the VM define behaviour. The VHDL tree (`vhdl/`) implements components for scanner, execution slices, GHS/GSM backends, signal routing, TPM/NVRAM and so on. Tools compare silicon against the VM: a state trace (`--state-trace`, one JSONL record per VM instruction) compared per worker (`vhdl/tools/elara_parity_compare.py`), rule/constant/enum parity scripts, image pairs, and `elara_regression.sh dkc` (84 sections).
- **Where in source:** `vhdl/CURRENT_SILICON_STATUS.md` (2026-11-02 and 2026-11-17 syncs; frame-0011 notes, 2026-11-20); `vhdl/components/elara_core/OPCODE_IMPLEMENTATION_STATUS.md` (144 of 146 runtime opcodes with an execution unit; 143 of 146 verified through integrated `elara_core`, recounted 2026-09-28, generation-21 tables); `docs/PARITY_COMPLETION_PLAN.md`; `vhdl/EPA_VHDL_INTENTIONAL_DIFFERENCES.md`.
- **Property provided:** Intended: the isolation rules proved in software also hold in silicon, so security does not depend on the host CPU's MMU.
- **Demonstrated:** The handoff records that "all 18 [image] pairs match the VM in full" and the dkc regression runs every pair strict, with one known exception (`spawnkill` matches 2/3; yield-related, recorded in `unresolved_bugs.md`). These are GHDL simulation results of a hardware model, not a fabricated chip.
- **Limits / assumptions:** `docs/PARITY_COMPLETION_PLAN.md` states only **66 of 305 modules** carry a parity grade; 239 read `n/a`. Its grading rule ("a grade requires a comparison that could have failed") is a good one but the work remains incomplete. The three boot harnesses compare VHDL against a checked-in VHDL trace (obs-0016), not an EPA-emitted trace. The silicon target described is a first FPGA topology (8 scheduler-visible slim slots, full engines on two). The opcode status tables are labelled generation 21 and "have not been re-audited". No document I read reports a taped-out chip.
- **Status:** documented-only (parity evidence); design-intent (hardware independence as a deployed fact)

### Claim: Memory objects have a single owner worker, and a worker cannot read or write another worker's object just by holding its handle; this is now enforced in the VM.
- **Mechanism:** Global Handle Space (GHS) objects are named by (index, generation) handles, per kernel. The raw load/store opcodes (`GR_MOV4`, `GW_MOV4`, `GB_MOV1`, `GHS_LW`, block read/write) now check that the caller worker owns the object before touching it. Stale handles (wrong generation after free) fault. `G_KEEP` / `G_HANDOVER` implement hand-over of ownership rather than sharing. GHS allocation uses zeroed memory.
- **Where in source:** `LEPA/src/epa_instruct_common.c:1005-1034` (`vm_ghs_require_raw_owner`, "a valid (idx,gen) handle is not a capability to another worker's object", with `NOT_OWNER` result); `LEPA/src/memory/epa_ghs.c:57` (`calloc`), 454/469 (grow-zeroing); `LEPA/unittests/sanity/fault/gm_gr_mov4_not_owner.epaasm`, `gm_ghs_write_block_l_not_owner.epaasm` and siblings; `LEPA/src/opcodes/VM_FEATURE_CHANGELOG.md` (2026-10-29 v58 entries; 2026-10-30 "local-byte arena starts zeroed").
- **Property provided:** Memory isolation between workers and zero-on-allocate (no leftover data from a previous owner).
- **Demonstrated:** Fault sanity cases exist for non-owner access across the raw GHS opcodes. Silicon: `vhdl/components/elara_ghs_owner_check_bridge`, and parity fixtures `parity_gown`, `parity_ghslw` (per `CURRENT_SILICON_STATUS.md`, closed against the VM, 2026-11-02).
- **Limits / assumptions:** The older documents `docs/ELARA_MEMORY_INTEGRITY.md` (2026-10-07) and the inventory "Known Gaps" still say GHS loads/stores have no owner check and allocations are not zeroed; those documents are stale on these two points (see disagreements). Other gaps from that survey were not re-verified: local byte accesses bounded by the arena high-water mark rather than the object's own size; wrap-around in a local four-byte move; integer divide-by-zero returns 0 and arithmetic wraps silently; no runaway-worker watchdog (`EPA_FAULT_TIMEOUT` unused); GSM stale handles refresh silently. The owner is a worker ID within one kernel, so worker 0 and trusted OS workers are exceptions the docs call out for dynamic pools.
- **Status:** verified-in-code

### Claim: Sender identity on every message is written by the VM, so a sender cannot claim to be someone else.
- **Mechanism:** When a message is delivered, the VM pushes the sender's kernel UID, worker ID, PID and owner UID into side metadata that the receiving worker reads with `ingress_source_*` built-ins. Payload fields play no part. Replies must match the (kernel, worker) that is waiting, or fault.
- **Where in source:** `LEPA/src/vm/epa_worker_state.c:462-477`; `LEPA/src/epa_kernel_so.c:5355, 5498, 6852` (metadata push), `5818-5844`; `LEPA/docs/EPA_INTER_PROCESS_SIGNALS.md` ("Ingress Source Identity", "blocking_signal / signal_reply Protocol").
- **Property provided:** Unforgeable (in the VM) caller identity at the interpreter level; basis for all authority checks.
- **Demonstrated:** Probes 54-55 (authenticated PID/worker/owner stamp despite contradictory payload claims), 56-58, 74-75 (reply integrity).
- **Limits / assumptions:** This makes identity VM-asserted, not authority-correct: an authority that decides on a message *type* instead of its stamped sender is still exposed. The fuzzing plan's own diagnosis: "reply-type messages are trusted because of their type, not their sender" (D1, D5, D6 and others). The inventory lists forged requests to each real service as remaining work.
- **Status:** verified-in-code

### Claim: Secure boot trust is anchored in a TPM-held hash, and the VM mirrors the same model that the silicon is meant to implement.
- **Mechanism:** A single external SPI-NVRAM artifact holds a fixed TPM blob, the firmware kernel and a certificate blob. Pre-firmware checks hash the whole firmware payload and the whole certificate blob and compare to values held in TPM0; nothing is parsed or signature-checked at that stage. All later trust (signatures, manifests, upgrade policy) belongs to firmware and OS software. The OS entry kernel then latches the TPM bank to its own kernel identity (`TPM_BANK_LOCKDOWN`, write-once). Two independent chip secrets protect system and user slots.
- **Where in source:** `LEPA/docs/TPM_NVRAM_BOOT_TRUST.md`; `vhdl/CURRENT_SILICON_STATUS.md` (secure-boot paragraph; "hash-only", TPM VHDL blocks list); `vhdl/reports/ACCOUNT2_VM_TRUST_BOUNDARY_REVIEW.md` (2026-09-09: the VM executable signature gate removed from the boundary; boot is a hash comparison); `docs/ELARA_SECURE_DEVICES.md` (key table in TPM user slot 1; AES-128-GCM sealed streams).
- **Property provided:** A measured boot to a firmware image the TPM vouches for; secrets kept outside the normal OS trust domain.
- **Demonstrated:** VHDL transcriptions of the blob reader, seal writer, policy parser, restore import and TPM/GSM XOR router are described as proved by component testbenches. The review document records a strict comparison over eight boot milestones but states it is "fixture-only evidence". The VM tests TPM bank ACL in `epa_require_tpm_bank_acl`; the inventory lists wrong-kernel and cryptographic-state tamper probes as pending.
- **Limits / assumptions:** TPM_NVRAM_BOOT_TRUST.md: "The VM stores these secrets in host files only to test the security model. This is not real host security." In silicon the production chip secrets, manufacturing process and "no public chip code" claims are design intent. Silicon RTL does not verify signatures (hash-only). Page-B TPM/GSM opcode *service bodies* (crypto, local-byte, SPI) are described as "open". SECURITY_FUZZING.md D18 notes the TPM bank ACL allows every kernel before the boot latch.
- **Status:** verified-in-code (VM side); documented-only (VHDL component tests); design-intent (silicon secrets and manufacturing)

### Claim: Whether message routing denies unauthorised senders in silicon is not yet shown.
- **Mechanism:** In the VM, route and GSM ACL checks are in `kernel_acl_allows` and `epa_kernel_gsm_acl_check`. In silicon, the signal routing backend issues "request ACL approval" through `acl_*` handshakes that "complete externally"; the GSM ACL query ownership has a bounded component (`elara_system_gsm_acl_query_owner`, `elara_system_gsm_acl_path`).
- **Where in source:** `vhdl/components/elara_signal_routing_backend/INTENT.md` (lines on ACL approval, "acl_* complete externally owned target-resolution policy"); `vhdl/components/elara_kernel_lookup_router/rtl/elara_kernel_lookup_router.vhd` header ("the proposed ACL-disabled data path for making a far-call target available without arbitration"); `vhdl/NOTES.md`.
- **Property provided:** Intended: identical authorisation in hardware.
- **Demonstrated:** The handshake exists and the GSM ACL path has an integration harness. I found no test showing a hardware-model ACL table denying a cross-kernel route as the VM does.
- **Limits / assumptions:** The kernel lookup router is described as proposing an ACL-disabled fast path. It is unclear from what I read whether silicon intends to keep full ACL enforcement on that path. This must be answered before any claim that silicon enforces route ACLs.
- **Status:** design-intent

---

## Table: Implemented in the VM today vs intended for silicon

| Mechanism | VM (software) | Hardware-parity evidence | Silicon intent |
|---|---|---|---|
| No system calls, no raw addresses; handle + offset memory | Implemented (opcode set; `docs/EPA_MEMORY_MODEL.md`) | Opcodes executed by VHDL units (144/146 per generation-21 table) | Same ISA in silicon |
| PID-scoped kernel namespaces | Implemented (`epa_kernel_namespace_uid`) | Per-kernel GHS tables matched in parity pairs (2026-11-20) | Same |
| GHS owner check, stale-handle fault, zeroed alloc | Implemented (`epa_instruct_common.c:1005`, `epa_ghs.c:57`) | `parity_gown`, `parity_ghslw`; `elara_ghs_owner_check_bridge` component | Same |
| VM-stamped sender identity | Implemented (`epa_worker_state.c:474`) | Pairs compare control flow and, strictly, registers; I did not find an identity-forgery test in silicon | Same |
| Kernel route ACL (`acl {}`) | Implemented; open when a target has no ACL | Signal routing backend handshake only; ACL decision "external" | Not shown; lookup router header hints at an ACL-disabled fast path |
| GSM ACL (owner/read/write, scope) | Implemented | `elara_system_gsm_acl_path` harness; session scope listed as carried over | Same |
| Worker privilege (>=100 for spawn/kill/ACL admin/video) | Implemented, with loader ceiling | `PROCESS_SPAWN/KILL` privilege mirrored; "privilege clamp" carried to frame-0011 | Same; ceiling mirror pending |
| Fault handling and per-process observers | Implemented (resettable faults, ring, deadlines) | Partly; VM_STATE 9-13 carried over | Same |
| Secure boot hash compare against TPM0 | VM model (host-file secrets) | VHDL blob reader, policy parser, restore import: component tests; boot gate is VHDL-vs-VHDL | Production chip secrets, manufacturing flow |
| Signature verification of apps | In E, in the process authority (software policy) | Not in silicon; explicitly "above the VM boundary" | Firmware / OS software, not RTL |
| Executable signing policy "required" | Switchable; default off (unsigned runs) | n/a | Planned default once images are signed and CA is real |
| Resource quotas / watchdog | Not defined | n/a | Not stated |
| Hardware memory protection (MMU/rings) | Not used; isolation is semantic in the interpreter | n/a | Not part of the design |
| Secure USB devices (AES-GCM, TPM-held key) | OS authority + host reference device | Device side meant for FPGA | Design intent for FPGA peripherals |
| Hypervised nested machines for unsigned/debug code | Implemented (hvgroup/hvpriv, hv isolation fault) | Hypervisor exits carried to frame-0011 | Same |

---

## Part C. How Elara differs from conventional isolation (item 10)

### Claim: There is no ambient shared address space; the only way two programs interact is a message the receiver can inspect, plus ownership hand-over of a memory object.
- **Mechanism:** Each worker has registers, locals and a local byte arena that other workers cannot name. Cross-process data moves as an ingress payload (a GHS object sized to the message). A `far_next` or `G_XFER` transfers ownership of the object; the receiver gets a handle in its own kernel's table. There is no instruction that dereferences a foreign pointer.
- **Where in source:** `LEPA/docs/EPA_MEMORY_MODEL.md` (storage classes, "Locals are not visible to other workers"); `LEPA/docs/EPA_INTER_PROCESS_SIGNALS.md`; `LEPA/src/epa_instruct_common.c:6593-6760` (transfer with owner check and rollback).
- **Property provided:** A bug in one app cannot become an out-of-bounds read of another app's memory unless a guard in the interpreter fails.
- **Demonstrated:** See Part A claim 1 and the GHS owner claim above.
- **Limits / assumptions:** Not literally "message-only". Global shared memory (GSM) is a named shared store with owner and per-reader/writer grants (`gsm_acl`), used for status records, clocks, boot data and video frames. Zero-copy GHS hand-over means large objects move without copying. Ownerless GSM names are "open to everyone; the first publisher becomes the owner" (ELARA_MEMORY_INTEGRITY.md gap 10).
- **Status:** verified-in-code

### Claim: A privileged operation is a request to a named authority, which sees who is really asking.
- **Mechanism:** Instead of a trap into one kernel, a program sends a typed message to `elara.os.filesystem`, `elara.os.process`, `elara.os.user` and others. Each authority is a separate EPA kernel with its own state, its own ACL, and the VM-stamped identity of the caller.
- **Where in source:** `docs/ELARA_OS_OVERVIEW.md` ("microkernel operating system ... no traditional kernel/user-space divide"); `elara-os/AUTHORITY_MAP.md`; `elara-os/SECURITY_FUZZING.md` §4 "Gate rules".
- **Property provided:** A narrow, auditable set of services in place of one large privileged kernel image.
- **Demonstrated:** The architectural split is visible in the source tree (`elara-os/epa/registry`, `io`, `app`). Cross-authority bugs found by survey (D1-D25) show the authorities are real attack surface, and that the project is tracking them in public.
- **Limits / assumptions:** The authorities are trusted code. The root-equivalent authorities (process, user, filesystem, install, window manager) are the TCB, much as in a microkernel's servers. A flaw in one is a flaw in the system.
- **Status:** verified-in-code

---

## Table: Elara vs conventional approaches (fair comparison)

| Aspect | Conventional | Elara (what it does differently) | What Elara does not claim / honest caveat |
|---|---|---|---|
| Process separation | MMU page tables give each process a virtual address space; the kernel is trusted to set them up; the CPU enforces. Mature, hardware-fast, decades of hardening. | No address space is shared in the first place; isolation is semantic (owned handles, per-worker locals, no foreign pointers). | The enforcing code is the interpreter and host (C/C++ today), not silicon-proven. Not a claim of being harder to break than an MMU. No Meltdown/Spectre-class analysis was found in the docs. |
| Privilege rings | CPU mode bit separates kernel from user; syscalls cross it. | Privilege is a per-worker number clamped by the loader; privileged opcodes check it. Authorities are ordinary kernels. | There is no hardware mode switch. Privilege 100 workers run in the same VM as apps. Root-equivalent authorities remain trusted. |
| System calls | Hundreds of syscalls, a large kernel interface, ioctl-style extension points. | No syscalls. Each OS service is a typed message interface; the plan budgets under 12 crossover points. | Message interfaces still have parsing and logic bugs (the survey lists D1-D25). Fewer gates reduce review effort; they do not prove absence of bugs. |
| Shared kernel and drivers | Drivers run in kernel space; a driver bug can compromise the machine. | Drivers/authorities are separate EPA kernels (filesystem, network, block IO, USB channel); a fault resets a worker or terminates a process. | Real device I/O still goes through a trusted C++ host and a Python IO chipset in the VM build; those are not guest-isolated ("virtual hardware/RPC libraries are trusted host code"). |
| Capability systems | Unforgeable tokens designate authority; no ambient naming (e.g. seL4, Capsicum). | Handles are (index, generation) per kernel with owner checks, and sends are authorised by an ACL on sender identity, plus Dynamic ACL grants. It is capability-flavoured but identity-based. | Not a pure capability system. Kernel identities are hashes of compiled names; names are not yet shown to be reserved per signed program (D4). A target with no ACL is open. |
| Microkernels | Small trusted kernel; services in user space; IPC. | Closest relative: EPA runtime plays the kernel; authorities are the servers; messages are the IPC. | Elara's "kernel" (interpreter, scheduler, GHS/GSM, ACL, signals) is not a small formally verified core: `epa_kernel_so.c` is about 9,100 lines and `epa_instruct_common.c` about 7,500. No formal verification is claimed. |
| Message-passing and identity | Sender identity from the channel in good microkernels; in monolithic OSes often from the credential on the thread. | Sender PID, kernel, worker and owner are stamped by the VM and cannot be set by a payload. | Authorities must still use the stamp; several documented defects came from trusting message types. |
| Code admission | OS-specific (signing, package managers, SIP); often optional. | Signed executables checked by the process authority; unsigned code is meant to run only in a nested debugging VM. | Today unsigned images run by default; the CA is a mock; "required" is not yet default. |
| Hardware dependence | Security assumes the host CPU's isolation features. | The rules are defined in an ISA independent of the host CPU, and a hardware (VHDL) model mirrors them. | Hardware independence is only as real as the parity evidence: 66 of 305 modules graded, ACL not shown in silicon, no taped-out chip documented. |
| Verification | Industry fuzzers, audits, CVE process. | Probe suite (76 probes), continuous-fuzzing plan, public self-audit lists. | Internal. No external audit or certification is documented. |

Things Elara **does not** claim (and a commercial must not claim): absolute security or "unhackable"; that conventional MMUs are inadequate; that all apps are isolated from the first boot (signed-code enforcement is opt-in today); that silicon exists with these guarantees; that host-level attacks on the emulation (debug bridges, C++ host, Python chipset) are out of scope as threat vectors.

---

## Open questions and doc/code disagreements

1. **GHS owner check and zeroing.** `docs/ELARA_MEMORY_INTEGRITY.md` gaps 2 and 6 and the inventory's "Known Gaps" say no owner check on GHS loads/stores and no zeroing. The code today has the check (`epa_instruct_common.c:1005-1034`) and `calloc` (`epa_ghs.c:57`), and `unittests/sanity/fault/gm_*_not_owner.epaasm` cases. The docs have not been updated (inventory dated 2026-10-07; fix landed by 2026-10-29/30). Also L_ALLOC overflow now faults (changelog 2026-10-29) although the survey listed it as silent. Request: update both docs.
2. **`lbytes`/wrap gaps** (MEMORY_INTEGRITY gaps 3-5): I did not re-check whether these remain; treat as unverified.
3. **Login/elevation path (D1).** The code comment in `registry/process/process_authority.e` (~1031) says the `UserAuthResult` branch does not check who sent it, and the worker accepts `"*"`. SECURITY_FUZZING.md schedules it first ("Order of work"). State of the fix is unknown to me; do not assert airtight login.
4. **Input isolation (D7).** Plan says the agent gate depends on CCP-5; unknown whether closed.
5. **Name reservation (D4 / gate rule 4).** The loader check that a kernel name belongs to exactly one signed program was not found.
6. **Silicon ACL.** Does silicon enforce route ACLs on the fast far-call path, or is "ACL-disabled data path" the intended production path? (`elara_kernel_lookup_router.vhd` header vs VM semantics.)
7. **Silicon privilege ceiling** is carried to frame-0011; until mirrored, the silicon model does not match the VM's privilege rule.
8. **Parity coverage.** 66 of 305 modules graded; boot gate is VHDL-vs-VHDL; opcode tables are generation 21 and "have not been re-audited"; header counts (146) disagree with per-page sums (148).
9. **Executable-signature gate in the VM boundary** was removed (review 2026-09-09) and moved to software policy: older documents that mention a VM signature gate are stale. The ELXPE001 doc and `docs/ELARA_OS_OVERVIEW.md` call ELXPE001 "signed"; the policy default accepts unsigned images.
10. **Stale overview text.** `docs/ELARA_OS_OVERVIEW.md` says PID 2 is the shell; `docs/ELARA_OS_PROCESS_MODEL.md` says PID 2 is HID and PID 3 the shell router. `LEPA/docs/ELARA_STACK_OVERVIEW.md` says "Workers never mutate shared state" while GSM and GHS exist as owned, ACL-gated shared stores.
11. **Browser process separation**, the "chrome" app, and published fuzzing counters/gate registry were not found.
12. **ELARA_ROADMAP.md** (LEPA/docs) is about the AI weight-loading and step-runner pipeline; it contains no OS-isolation or silicon-security roadmap. The silicon security roadmap is in `vhdl/CURRENT_SILICON_STATUS.md` and `ELARA_PROJECT_CHECKLIST.md` instead.
