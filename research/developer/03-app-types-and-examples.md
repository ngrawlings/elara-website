# 03 — Elara OS program types, Hello Worlds and practical examples

Research notes for the public developer guide. Researched 2026-11-28 against `/home/nyhl/workspace/elara.cpp`
as it stood (HEAD at the time). All paths below are relative to that tree unless absolute. **The code wins where the
docs disagree**, and several docs are stale; section 0.3 lists the differences.

Scratch builds live in
`/tmp/claude-1000/-home-nyhl-workspace-elara-silicon/0f28b6aa-339a-40bd-8482-3b05f7decea0/scratchpad/devguide-apps/`
(abbreviated `$S` below). The scratchpad may be cleared, so anything worth keeping is copied into this file.

---

## 0. Summary

### 0.1 Program types the OS treats as distinct

The real taxonomy is `executable.kind` in `epa_config.json`. In elara-os/epa_config.json it breaks down as 86
command-line-executable, 25 user-space-app, 7 service-executable, 4 dynamic-library, 1 control-panel-tool,
1 system-executable and 1 system-service. Out-of-tree projects add `control-panel-plugin`
(standalone-apps/elara-tunnels/epa_config.json).

| Type | `executable.kind` | Launched by | Installed at (eos package) | Public dev path? |
|---|---|---|---|---|
| GUI app (hand-rolled widgets) | `user-space-app` | shell, by launch key (`ProcessKeyLaunchRequest`) | `/elara/apps/<id>/<name>.epa.bin`, plus `register app <key>` | yes (`--kind gui`) |
| GUI app (forms) | `user-space-app` | same | same | yes (no template; hand-made project, built) |
| CLI command | `command-line-executable` | bash / terminal / SSH, as `/usr/bin/<name>` | home, plus `register command <name>` → `/usr/bin/<name>` | yes (`--kind command`) |
| System service | `service-executable` | service manager, from `/etc/services.json` | home, plus `register service <name> <exe> [boot\|manual] [user u]` | yes (`--kind service`); the template has a gap, see 3.5 |
| Control Panel **plugin** | `control-panel-plugin` | Control Panel, from `/etc/control-panel/plugins.json` | home, plus `register panel <id> "<title>" <exe>` | yes (no template; hand-made project, built) |
| Control Panel **built-in tool** | `control-panel-tool` | Control Panel host code, hard-wired | `/usr/control-panel/tools/<name>` (image build only) | **no**: OS-internal, needs host source edits |
| Dynamic library | `dynamic-library` | process authority, as a dependency (PID 1 or the app's PID) | `/elara/packages/<id>/<ver>/lib.epa.bin` or app-local `deps/` | partly: builds, but no in-tree consumer of the dep API |
| `.eos` data-only package | (none, no binary) | `eos install` | `/elara/apps/<id>/...` | yes (examples/eos/hello) |
| ElaraScript (`.es`) | n/a | `eos` only | `/elara/apps/<id>/.eos/run.es` | **only as an installer script**, not a way to write programs |
| `.em` header library | n/a (compile-time include) | — | in-guest: `/usr/local/e/include/...` | yes, but it is source sharing, not an OS type |
| System executable / service | `system-executable`, `system-service` | boot | kernel/firmware image | no (OS internals) |

The "headless worker/daemon" is not a separate type: it is a service (`service-executable`) or a dynamic library.
Templates also exist for `llm` (a GUI that runs a child command), `game2d` and `game3d`, all `user-space-app` (see
`tools/app_scaffold.py:36-38`).

### 0.2 Verification results

Toolchain: `libElaraParallelAssembly/build/e/e2epabin` and `e2epa` (built 2026-11-17), driven by
`libElaraParallelAssembly/e/epa_builder.py`. Host: Raspberry Pi (Linux 6.18, aarch64).

| Hello World | Compiled | `.eos` packed and checked | `run.es` validated | Ran on Elara OS |
|---|---|---|---|---|
| CLI command (template) | **yes**, 115 092 B | **yes** | **yes** | UNVERIFIED |
| System service (template) | **yes**, 142 827 B | **yes** | **yes**; fixed script also checked | UNVERIFIED |
| GUI app, hand-rolled (template) | **yes**, 228 790 B; GUI lint passed | **yes** | **yes** | UNVERIFIED |
| GUI app, forms | **yes**, 487 212 B; form validated and generated; GUI lint passed | **yes** | **yes** | UNVERIFIED |
| Control Panel plugin | **yes**, 72 886 B | **yes** | **yes** | UNVERIFIED |
| Dynamic library | **yes**, 7 375 B | n/a | n/a | UNVERIFIED |
| `.eos` data package (examples/eos/hello) | n/a | **yes** | **yes** | UNVERIFIED |
| Control Panel built-in tool (APPLICATION_TYPES.md §4 code) | not built: IDs collide and it fails runtime validation (0.3) | — | — | — |

For every binary, `gen_bundle_inspect_vectors.py_epabin` (the parser `elara_dev.py pack` uses) found exactly one
kernel whose uid is FNV-1a-64 of the declared `kernalId`. That is the same check `pack` applies against
`package.kernels`.

**Why nothing was run.** The host VM binary `elara-os/cpp/build/elara-os` is not built on this machine. Only
`cpp/build/elara-os-control-plane` and object files exist, and `tools/launch_elara_os.sh:146` refuses to start
without the binary. Building it (`cpp/build.sh`) and booting a disk image were out of scope: both are long and
touch build artefacts in the tree. All "how to run" steps below come from code and docs, not from a live run.

**Signing.** `e2epabin` signs every non-flat executable. Without a `signing` block it uses a default key from the
repository (`libElaraParallelAssembly/e/e2epabin.c:2622-2661`). To avoid using any development key, I generated a
throwaway ed25519 pair in `$S/throwaway-signing/` with openssl and set `executable.signing` in each scratch
`epa_config.json`. The `.eos` bundles were packed **unsigned** with `tools/eos_pack.py`. `elara_dev.py pack` was not
used, because it signs with the local developer identity. A real guest install with `--require-signed` would
therefore refuse these scratch bundles. That is expected.

### 0.3 Stale docs (the code disagrees)

1. **APPLICATION_TYPES.md §1 GUI hello** (lines 115-358) uses a fixed `hello_app_id 100` and says to add an
   `app_id == process_app_hello` branch to the shell (lines 320-333). The shell now forbids that.
   `epa/app/shell/entry.e:431-445`: "Apps are routed only by the worker from their ShellAppRouteRegistration; no
   app-name or app-id branches." The current pattern is the template: app id = `abs(hash_u32("<key>"))`, plus an
   `AppWindowAction` worker, plus an initial `frame_begin`/`frame_commit`/`host_signal`
   (`tools/app_templates/gui/entry.e.tmpl:24-28, 135-167, 218-227`).
2. **APPLICATION_TYPES.md §2**, line 477: "Current Bash command resolution is explicit rather than a generic
   `$PATH` lookup … follow the existing `echo` integration". Bash now launches **any** `/usr/bin/<word>`
   (`epa/app/cli/bash/entry.e:3499-3510`: letters, digits, `-`, `.`, `_`, at most 40 bytes; otherwise "command not
   found", exit 127). No bash edit is needed. `register command` puts the binary there.
3. **APPLICATION_TYPES.md §4 Control Panel hello**, lines 707-833. It reserves `control_panel_tool_hello 2`, but 2
   is already `control_panel_tool_display` (`epa/app/control_panel/control_panel_protocol.em:103-108`). Its status
   `100` would fault: `ControlPanelToolFrame` validation caps `tool_id` at 6 and `status` at 18 (same file, type
   `ControlPanelToolFrame`). It also says the metadata is not dynamically enumerated. That is true for built-in
   tools, but packaged **plugins** *are* discovered from `/etc/control-panel/plugins.json`
   (`control_panel_plugin_protocol.em:13-17`). The guide should teach plugins.
4. **APPLICATION_TYPES.md §1/§2/§3 install steps** describe editing `tools/install_kernel_to_virtual_root.sh` and
   `process_authority.e`. Those steps are for adding an app to the **OS image**. A third-party developer ships an
   `.eos` with `register ...` lines instead (ELARA_SCRIPT.md §5, `tools/elara_dev.py`).
5. **APPLICATION_TYPES.md** samples omit the default fault handler and `@attributes signal_mail_box_size`. All
   current templates include both (e.g. `tools/app_templates/command/entry.e.tmpl:25-26, 33-38, 72-74`).
6. **GUI_FORMS.md:257-259** says to keep the app key at most 10 characters so `/elara/apps/<key>.epa.bin` fits. Apps
   now live in `/elara/apps/<id>/<file>` (INSTALLATION_SUBSYSTEM.md §3). The `register app` key limit is 1..16 bytes
   of `[0-9A-Za-z_-]` (template run.es comment, ELARA_SCRIPT.md:125).
7. **The service template's run.es** (`tools/app_templates/service/run.es.tmpl`) copies the binary but has no
   `register service` line. An installed template service is therefore never known to the service manager. See 3.5.

---

## 1. The common model (applies to every type)

From APPLICATION_TYPES.md:15-66, confirmed against the templates:

* Every program is a packed **EPA executable** (`*.epa.bin`, ELXPE format) with one or more **kernels**. The
  process authority `elara.os.process` loads it. There are no Unix syscalls. Everything is a typed message sent
  with `far_signal` to an OS authority (`"elara.os.filesystem"`, `"elara.os.user"`,
  `"elara.os.io_chipset.timer"`, …), and replies come back as typed messages.
* `kernel()` calls `kernalId("<unique id>")`, starts its workers with `start_worker`, then loops
  `while (source_wid = kernel_wait_signal()) { system_dispatch(); }`.
* `acl { "<sender kernel>" -> <worker>; }` says who may enter which worker. Replies are deliveries too, so the
  worker that issued a request needs an ACL entry for the replying authority (GUI_PROGRAMMING_GUARDRAILS.md:66-90),
  unless it is already open to `"*"`.
* Worker state that must outlive one message is `static`. E has no globals
  (libElaraParallelAssembly/e/E_BEST_PRACTICES.md:30-56).
* **Worker ids are positional** (declaration order). Anything registered by ordinal must not move, so templates
  declare late-added workers last (`gui/entry.e.tmpl:218-221`; checked by `elara_gui_lint` "worker-order",
  GUI_PROGRAMMING_GUARDRAILS.md:184-196).
* The boilerplate every template ends with is the default fault handler:
  ```e
  start_worker(default_fault_handler);                    // in kernel()
  fault_handler_register(worker_id(default_fault_handler));
  acl { "elara.os.entry" -> default_fault_handler; ... }
  #include "elara-os/epa/common/fault_protocol.em"         // end of file
  #define ELARA_DEFAULT_FAULT_HANDLER
  #include "common/fault_handler.em"
  ```
* Kernel ids in templates are `<package id>.v<major>.<minor>.x` (`tools/app_scaffold.py:83`). `elara_dev.py pack`
  refuses a bundle whose `package.kernels` names an id no binary defines (`tools/elara_dev.py:150-155`).

### 1.1 The developer workflow (current, code-backed)

`tools/elara_dev.py` (docstring lines 2-17):

```sh
# host, from elara.cpp/elara-os
python3 tools/elara_dev.py new ~/hello --id org.example.hello --kind command   # gui|llm|command|service|game2d|game3d
python3 tools/elara_dev.py build ~/hello      # runs epa_builder.py --project; also elara_ui generate / i18n / gui lint
python3 tools/elara_dev.py pack  ~/hello      # build/<id>-<version>.eos, signed with the local developer identity (MOCK root)
python3 tools/elara_dev.py publish ~/hello --server URL   # or: all
```

* `new` writes `src/entry.e`, `package/run.es`, `epa_config.json`, `README.md` and `.gitignore`
  (`tools/app_scaffold.py:39-41, 114-119`). On the host the include root is a relative path to `elara-os`, and the
  ref is `elara-os/build/lib/common_kernels.bin` (`host_subst`, lines 89-95).
* `build` first runs `epa_builder.py --project elara-os --target common_kernels_lib`
  (`tools/elara_dev.py:107`). That rebuilds the in-tree `elara-os/build/lib/common_kernels.bin`, which is slow and
  writes into the tree. I did not run it (see §2).
* **In the guest** (Elara OS itself): the IDE's File > New Project wizard writes the same files to
  `~/Projects/<name>`, and the developer layer installs a sample `~/Projects/hello`. Build with
  `epa-builder --project ~/Projects/hello --e2epabin /usr/bin/e2epabin` (INSTALLATION_SUBSYSTEM.md:116-127;
  `tools/app_scaffold.py:98-102`). Guest includes are `elara-os/epa/...` under `/usr/local/e/include`. The guest
  ref is `/usr/share/elara/dev/lib/common_kernels.bin`.
* Install on a machine: `sudo eos install <bundle>.eos` (INSTALLATION_SUBSYSTEM.md:338-352). Into a running dev VM
  from the host: `python3 tools/ai_control/bridge.py eos-install [--replace] <bundle.eos>` (DEV_ITERATION.md:94-101).
* Fast iteration on an **in-tree** app: `tools/dev_iterate.sh <target> [app]` = build one target, hot-replace into
  the running VM, then `relaunch <app>` (DEV_ITERATION.md:10-31). Hot-replace cannot overwrite an installed `.eos`
  app's sealed files; reinstall with `eos-install --replace` (DEV_ITERATION.md:94-101).

### 1.2 Seeing output

* CLI: stdout/stderr in the terminal or SSH session (`CommandStdoutEvent`, at most 512 bytes per event,
  APPLICATION_TYPES.md:368-376). From the host: `python3 tools/ai_control/bridge.py cli "<command>"`.
* Logs: `exlog("fmt {} {}", a, b)` from `common/exlog.em` sends to `"elara.os.system_logger"`. The host prints
  lines prefixed `epa: `. Under the bridge they land in `/tmp/elara_ai_control_<uid>/elara-os.log`
  (tools/ai_control/README.md:262-269). Faults show as `EPA-FAULT` / `[FAULT] [ACTIVE` lines
  (GUI_PROGRAMMING_GUARDRAILS.md:165-182).
* Service status: `service status <name>` in the guest, or `bridge.py gsm <key>` for the service's GSM status
  record. Live kernel and worker state: `bridge.py diag`.
* GUI: `bridge.py screenshot`, `click`, `type` (bridge.py:2463-2524).

---

## 2. The build setup used for verification (exact commands)

```sh
S=/tmp/claude-1000/-home-nyhl-workspace-elara-silicon/0f28b6aa-339a-40bd-8482-3b05f7decea0/scratchpad/devguide-apps
cd /home/nyhl/workspace/elara.cpp
export PYTHONDONTWRITEBYTECODE=1        # keep __pycache__ out of elara-os/tools

# 1. scaffold (writes only into $S)
for k in gui command service; do
  python3 elara-os/tools/elara_dev.py new $S/hello-$k --id org.example.hello$k --name "Hello $k" --kind $k
done
```

**Problem 1: the in-tree common kernels image is stale.** Building against
`elara-os/build/lib/common_kernels.bin` (dated 2026-10-14) failed immediately:

```
compile: .../elara-os/build/lib/common_kernels.bin: program_loader: unknown opcode 0x0020
epa-builder: Command '[... e2epabin ... --ref .../common_kernels.bin .../src/entry.e]' returned non-zero exit status 1.
```

The reference image must come from the same toolchain as the compiler. Normally `elara_dev.py build` (or a full
`build_epa.sh`) rebuilds it first. To keep the tree untouched I rebuilt it in scratch, with a project whose `epa`
is a symlink to `elara-os/epa` and whose config holds only the `common_kernels_lib` target copied from
`elara-os/epa_config.json`:

```sh
mkdir -p $S/ck && cd $S/ck && ln -sfn /home/nyhl/workspace/elara.cpp/elara-os/epa epa
python3 -c "import json;c=json.load(open('/home/nyhl/workspace/elara.cpp/elara-os/epa_config.json'));\
t=[t for t in c['targets'] if t['name']=='common_kernels_lib'][0];\
json.dump({'generation':1,'targets':[t]},open('epa_config.json','w'),indent=1)"
cd /home/nyhl/workspace/elara.cpp
python3 libElaraParallelAssembly/e/epa_builder.py --project $S/ck \
        --e2epabin libElaraParallelAssembly/build/e/e2epabin
# -> $S/ck/build/lib/common_kernels.bin, 7 487 515 bytes, 12 m 59 s user time (one e2epabin process) on the Pi
```

Passing `--e2epabin` explicitly matters. Without it, `epa_builder.py` runs `make -C libElaraParallelAssembly/e`
in the tree (`epa_builder.py:79-82`).

**Problem 2: the default signing key** (see 0.2). Each scratch `epa_config.json` was patched (`$S/patch_cfg.py`) to
ref the scratch common kernels and to sign with the throwaway key:

```json
"refs": ["$S/ck/build/lib/common_kernels.bin"],
"executable": { ..., "signing": {"private_key": "$S/throwaway-signing/scratch_ed25519_private.pem",
                                 "public_key":  "$S/throwaway-signing/scratch_ed25519_public.pem"} }
```

Build each project. Each took 0-3 s once the common kernels existed:

```sh
for k in command service gui form panel lib; do
  python3 libElaraParallelAssembly/e/epa_builder.py --project $S/hello-$k \
          --e2epabin libElaraParallelAssembly/build/e/e2epabin
done
# all rc=0: hellocommand.epa.bin 115092, helloservice.epa.bin 142827, hellogui.epa.bin 228790,
#           helloform.epa.bin 487212, hellopanel.epa.bin 72886, lib.epa.bin 7375
```

Form and lint steps (what `elara_dev.py build` runs, `tools/elara_dev.py:108-114`):

```sh
cd elara-os/tools
python3 -m elara_ui validate $S/hello-form/src/helloform.form.json   # 0 error(s), 0 warning(s)
python3 -m elara_ui format   $S/hello-form/src/helloform.form.json
python3 -m elara_ui generate $S/hello-form/src/helloform.form.json   # wrote helloform.form.em (3 widgets, 1 events)
python3 -m elara_gui_lint check --project $S/hello-form              # passed: 5 check(s) over 1 app(s)
python3 -m elara_gui_lint check --project $S/hello-gui               # passed
```

Packing (unsigned; same staging as `elara_dev.py pack_target`, `tools/elara_dev.py:131-165`: `run.es`, the files of
`package.files`, `META/kernels`):

```sh
python3 elara-os/tools/eos_pack.py $S/stage/org.example.hellocommand $S/eos/org.example.hellocommand-0.1.0.eos
python3 elara-os/tools/eos_pack.py --check $S/eos/org.example.hellocommand-0.1.0.eos      # ok (4 entries)
# same for hellogui, helloform, helloservice, hellopanel: all "ok (4 entries)"
python3 elara-os/tools/eos_pack.py elara-os/examples/eos/hello $S/hello.eos              # 3 entries, --check ok
```

**Validating run.es without a VM.** `tools/gen_elara_script_vectors.py` contains the Python reference interpreter
of ElaraScript (`load`, `Run`), which mirrors `epa/lib/script/elara_script.em`. I used a **copy** in `$S/esref/`.
Warning: importing the original runs the generator at module level and **writes to `sys.argv[1]`**
(gen_elara_script_vectors.py, last 6 lines). That is how I accidentally overwrote a tree file; see the open
questions. With the copy, every `run.es` loaded, and a simulated `install` produced the expected effects, e.g. for
the panel:

```
('copy', ['/var/lib/elara/install/staging/42-0/hellopanel.epa.bin', '/elara/apps/org.example.hellopanel/hellopanel.epa.bin'])
('register', 5 /*panel*/, ['hello', 'Hello', '/elara/apps/org.example.hellopanel/hellopanel.epa.bin'])
('done',)
```

---

## 3. Per type

Includes below use the **guest** include root (`elara-os/epa/...`). On the host, `elara_dev.py new` writes a
relative path to the `elara-os` checkout instead. `common/*.em` is the E stdlib
(`libElaraParallelAssembly/e/stdlib/common/`).

### 3.1 CLI command

**What and who.** A short-lived process. Bash, the terminal or SSH launches `/usr/bin/<name>` and sends it a
`CommandStartRequest` carrying callback pid/worker, argv bytes (≤ 256), cwd and flags
(`epa/app/cli/command_protocol.em:4-36`). The command streams `CommandStdoutEvent` (stderr = the same type with
`command_stream_stderr`), sends one `CommandExitEvent`, then asks the process authority to terminate it.

**Hello World.** This is `tools/app_templates/command/entry.e.tmpl` (74 lines) as rendered by
`elara_dev.py new --kind command --id org.example.hellocommand`. **Built: yes.** In-tree, the smallest real
command with argument parsing is `epa/app/cli/echo/entry.e` (196 lines).

```e
#include "elara-os/epa/app/cli/command_protocol.em"
#include "elara-os/epa/registry/process/process_protocol.em"
#include "common/bytes.em"
#include "common/system.em"

// Copies text into a stdout event's payload (the payload starts at byte 16) and returns the byte count.
function hellocommand_put_text(local_ref out, local_ref text, int n) => int {
  int i = 0;
  if (n > 512) { n = 512; }
  while (i < n) {
    local_store_u8(out, 16 + i, local_load_u8(text, i));
    i = i + 1;
  }
  return n;
}

kernel() {
  kernalId("org.example.hellocommand.v0.1.x");
  start_worker(hellocommand_command_ingress);

  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hellocommand_command_ingress;
}

@attributes signal_mail_box_size:2048
worker hellocommand_command_ingress(CommandStartRequest request) {
  local CommandStdoutEvent out;
  local CommandExitEvent done;
  local ProcessTerminateRequest terminate_request;
  int count = hellocommand_put_text(out, "Hello from Hello command 0.1.0\n");

  out.request_id = request.request_id;
  out.stream_id = command_stream_stdout;
  out.byte_count = count;
  out.flags = 0;
  if (request.stdout_pid > 0) {
    if (request.stdout_worker > 0) {
      far_signal(request.stdout_pid, 0, request.stdout_worker, out);
    }
  }

  done.request_id = request.request_id;
  done.exit_code = command_exit_ok;
  done.flags = 0;
  done.reserved = 0;
  if (request.stdout_pid > 0) {
    if (request.stdout_worker > 0) {
      far_signal(request.stdout_pid, 0, request.stdout_worker, done);
    }
  }

  terminate_request.request_id = request.request_id;
  terminate_request.pid = current_process_id();
  terminate_request.flags = 0;
  far_signal("elara.os.process", process_authority_default_worker, terminate_request);
  retire_worker();
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"
```

The string literal passed to a `(local_ref text, int n)` pair expands to `(ref, len)`. That is how
`"Hello …\n"` fills two parameters (INSTALLATION_SUBSYSTEM.md:241-242, and the echo fixture note
`tests/fixtures/control_panel_plugin_echo.e:80-82`).

**Registration.** The `epa_config.json` target (template `command/epa_config.json.tmpl`) has
`"kind": "command-line-executable"`, attributes `command_line_executable: true` and
`install_path: "/usr/bin/<cmd>"`, plus a `package` block `{id, version, name, script, kernels, files}` and
`refs: [common_kernels.bin]`. Its `package/run.es`:

```
bundle  org.example.hellocommand
name    "Hello command"
version 0.1.0
kind    command
elara   ">=0.1.0 <1.0.0"

on install
  copy "hellocommand.epa.bin" "$APP_HOME/hellocommand.epa.bin"
  register command hellocommand "$APP_HOME/hellocommand.epa.bin"
  echo "$APP_NAME $APP_VERSION installed in $APP_HOME"
end

on uninstall
  unregister command hellocommand
end
```

`register command <name> <exe>` installs `/usr/bin/<name>` and the launch-index entry `command.<name>`
(ELARA_SCRIPT.md:124; INSTALLATION_SUBSYSTEM.md:87-90). The process authority refuses a launch without a manifest
and index entry (APPLICATION_TYPES.md:61-63).

**Build and run.** `python3 tools/elara_dev.py all DIR`, then in the guest `sudo eos install
build/org.example.hellocommand-0.1.0.eos`, then `hellocommand` prints `Hello from Hello command 0.1.0`. In-guest:
`epa-builder --project ~/Projects/<name> --e2epabin /usr/bin/e2epabin`. Run: UNVERIFIED (no VM binary).

**Common mistakes.**
* Not echoing `request.request_id` on every stdout and exit event (APPLICATION_TYPES.md:375-376).
* Writing more than 512 bytes in one event; split long output.
* Forgetting `CommandExitEvent`, `ProcessTerminateRequest` or `retire_worker()`. The shell then waits forever.
* argv is raw bytes packed four per word. Each command tokenises it itself, and `echo` even strips quotes
  (`command_protocol.em:13-16`, `echo/entry.e:54-56`).
* Command names are limited to `[A-Za-z0-9._-]`, ≤ 40 bytes, or bash reports "command not found"
  (`bash/entry.e:3504-3510`).

### 3.2 GUI application (hand-rolled widgets)

**What and who.** A windowed process. The shell launches it by key (`app.<key>` → manifest → `<home>/<main>`,
INSTALLATION_SUBSYSTEM.md:45-50). It registers a route with its session shell (`ShellAppRouteRegistration`). On
every `ShellAppPaintRequest` it sends one frame (`WidgetFrameBegin`, `WidgetNode`×n, `WidgetFrameCommit`) through
the shell. Clicks arrive as `AppWidgetActivated` after window-manager hit testing. Window-close requests arrive as
`AppWindowAction` (APPLICATION_TYPES.md:84-113; `gui/entry.e.tmpl:7-11`).

**Hello World.** `tools/app_templates/gui/entry.e.tmpl` (227 lines; a label, a "Click me" button and a click
counter). **Built: yes; GUI lint passed.** It is too long to inline usefully. Generate it with
`elara_dev.py new DIR --id org.example.hello --kind gui`. The essential pieces:

* App id = `abs(hash_u32("<key>"))` (tmpl:24-28). This must equal the `register app <key>` key.
* The kernel starts the dispatch, window-action and state workers, sends `ShellAppRouteRegistration` with
  `worker_ordinal = worker_id(<dispatch>)`, then `frame_begin(shell_app_frame_magic, pid, app_id,
  worker_id(dispatch), surface); frame_commit(); host_signal();` (tmpl:135-167).
* The dispatch worker routes by type with a `router` (tmpl:174-183). The state worker keeps `static frame_counter,
  clicks` and repaints on paint or activation (tmpl:185-212).
* Each widget is a `WidgetNode` whose text is packed into `value_ic0..7` (32 bytes, tmpl:30-70) and sent with
  `far_signal(shell_route_target_pid(), "elara.os.shell", shell_os_message_dispatch_worker_id, node)`.
* The window-action worker is declared **last**: `app_window_default_action(...)` (tmpl:218-227).

The forms-based Hello World (3.3) is shorter and is the better first example for the guide.

**Registration.** `"kind": "user-space-app"`, attributes `user_space_app: true, default_process: "<ident>"`
(gui/epa_config.json.tmpl). In `run.es`: `register app <key> "$APP_HOME/<key>.epa.bin"`. Optionally add
`register menu <Category> "<Label>" <key>` for the Start menu (ELARA_SCRIPT.md:123-125; real use in
`standalone-apps/elara-office/word/package/run.es:13-15`). Optional `executable.graphics` (a 64 px PNG icon,
`png-rgb-stored`) and `executable.i18n {domain, locales}` (see `text_editor_process` in elara-os/epa_config.json;
§3.8).

**Run.** After `eos install`, it appears in the Start menu if `register menu` was used, or launch it by key. For an
in-tree app, `tools/dev_iterate.sh <target>`. UNVERIFIED (no VM).

**Common mistakes** (GUI_PROGRAMMING_GUARDRAILS.md):
* Hand-computing packed ASCII words. Use `python3 -m elara_gui_lint pack "Text"` and a trailing `// PACKED:`
  comment (§1, lines 29-64). The templates avoid the problem by copying a string literal into a byte buffer.
* Filesystem replies go to the worker that *sent* the request, which needs its own ACL entry
  `"elara.os.filesystem" -> <state worker>` (§2, lines 66-90).
* Always set `session_id` / `reply_worker` on file requests (§3, lines 92-115).
* Reordering workers after the dispatch ordinal has been registered (§8, and tmpl:218-220).
* Changing `widget_protocol.em` and hot-replacing only the app gives a live ABI mismatch with the boot-fixed window
  manager. That needs a full rebuild (DEV_ITERATION.md:33-55).
* "Compile clean is not works" (§7, lines 165-182).

### 3.3 GUI application with a form (`*.form.json`)

**What.** The same `user-space-app`, but the window is described as data (`elara.ui.form` v3). A generator writes
`<name>.form.em` ("never hand-edited"), and the code-behind branches on event ids returned by
`ui_handle_event` (GUI_FORMS.md:200-243). Real example: `epa/app/uitest/` (entry.e 195 lines plus
uitest.form.json); packaged apps `standalone-apps/elara-office/word/word.form.json` and
`standalone-apps/local/client/local.form.json`.

**Hello World. Built: yes** (`$S/hello-form`). The code-behind is reduced from `epa/app/uitest/entry.e:54-195`.

`src/helloform.form.json` (canonicalised by `elara_ui format`):

```json
{
  "format": "elara.ui.form",
  "version": 3,
  "form": {
    "id": "helloform",
    "title": "Hello Form",
    "size": {"width": 320, "height": 140},
    "flags": ["activate"],
    "app": {"kernel_id": "org.example.helloform.v0.1.x", "app_key": "helloform", "surface_id": 1},
    "next_wid": 4,
    "root": {
      "id": "root", "wid": 1, "type": "grid",
      "size": {"width": 320, "height": 140},
      "style": "surface",
      "container": {
        "type": "grid",
        "columns": [{"mode": "fill", "weight": 1}],
        "rows": [{"mode": "fixed", "size": 24}, {"mode": "fixed", "size": 36}],
        "gap": 12, "padding": 16
      },
      "children": [
        {"id": "status", "wid": 2, "type": "label", "layout": {"row": 0, "column": 0},
         "size": {"width": 200, "height": 24}, "props": {"text": "Hello, Elara!"}},
        {"id": "greet_button", "wid": 3, "type": "button",
         "layout": {"row": 1, "column": 0, "align_h": "start"},
         "size": {"width": 120, "height": 36}, "style": "primary_button",
         "props": {"text": "Click me", "default": true}, "events": {"click": "on_greet"}}
      ]
    }
  }
}
```

(The formatter writes short objects on one line; it was compressed slightly here for reading.)

`src/entry.e`:

```e
#include "elara-os/epa/app/shell/shell_input_protocol.em"
#include "helloform.form.em"          // generated: python3 -m elara_ui generate src/helloform.form.json

#include "common/system.em"

kernel() {
  kernalId("org.example.helloform.v0.1.x");
  int pid = current_process_id();

  start_worker(helloform_dispatch_ingress);
  start_worker(helloform_window_action_ingress);
  start_worker(helloform_state_ingress);

  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  helloform_register(worker_id(helloform_dispatch_ingress));

  frame_begin(shell_app_frame_magic, pid, helloform_app_id(), worker_id(helloform_dispatch_ingress), 1);
  frame_commit();
  host_signal();

  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> helloform_dispatch_ingress;
}

@attributes signal_mail_box_size:2048
worker helloform_dispatch_ingress(ShellAppPaintRequest|AppWidgetActivated|ShellInputEvent|AppWindowAction event) {
  dispatch(helloform_router, event);
}

router helloform_router {
  ShellAppPaintRequest => helloform_state_ingress,
  AppWidgetActivated => helloform_state_ingress,
  ShellInputEvent => helloform_state_ingress,
  AppWindowAction => helloform_window_action_ingress
}

@attributes signal_mail_box_size:4096
worker helloform_state_ingress(ShellAppPaintRequest|AppWidgetActivated|ShellInputEvent event) {
  static int ui_idx;
  static int ui_gen;
  static int ui_ready;
  static int clicks;
  int ui_event = 0;

  if (ui_ready == 0) {
    ui_ready = 1;
    ghs_alloc_bytes(helloform_ui_bytes, ui_idx, ui_gen);
    helloform_ui_init(ui_idx, ui_gen);
  }

  ui_event = ui_handle_event(ui_idx, ui_gen, typeof(event));
  if (ui_event == helloform_ev_on_greet) {
    clicks = clicks + 1;
    ui_set_text_i32(ui_idx, ui_gen, helloform_w_status, clicks);
  }
  ui_paint_if_dirty(ui_idx, ui_gen);
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"

// Declared last on purpose: worker ids are positional, the registered dispatch ordinal must not move.
worker helloform_window_action_ingress(AppWindowAction event) {
  int wa_app_id = current_payload_load_i32(4);
  int wa_window_id = current_payload_load_i32(8);
  int wa_action = current_payload_load_i32(12);
  int wa_is_main = current_payload_load_i32(16);
  app_window_default_action(wa_app_id, wa_window_id, wa_action, wa_is_main);
}
```

`epa_config.json` and `run.es` are those of the gui template with the names changed (`register app helloform`).
The generated symbols are `<id>_ui_bytes`, `<id>_w_<widget>`, `<id>_ev_<handler>`, `<id>_ui_init`,
`<id>_register` and `<id>_app_id` (GUI_FORMS.md:213-220). The runtime API (`ui_set_text`, `ui_text_len`,
`ui_set_enabled`, `ui_set_focus`, `ui_value`, …) is listed at GUI_FORMS.md:258-276.

**Build.** `elara_dev.py build` runs `python3 -m elara_ui generate` on every `*.form.json` outside `build/`, then
`elara_gui_lint check --project` (`tools/elara_dev.py:108-114`). A visual designer exists: host
`tools/elara_gui_designer.py`, and in-guest the IDE form designer (GUI_FORMS.md:17-26).

**Common mistakes.**
* Editing `*.form.em` by hand. It is regenerated.
* Reusing a `wid` after deleting a widget. `next_wid` only grows (GUI_FORMS.md:90-93).
* Raw colours. Use semantic `style` roles (GUI_FORMS.md:110).
* Expecting callbacks. Handlers are event ids that the worker branches on, because worker statics cannot be reached
  from functions (GUI_FORMS.md:222-226).
* Layout is fixed at generation time. Hidden widgets don't reflow and windows can't resize yet
  (GUI_FORMS.md:278-284).

### 3.4 System service

**What and who.** A long-lived process. The service manager starts it (from `/etc/services.json` at boot when
`"boot": true`, or on `sudo service start <name>`) and then sends `ServiceStartRequest`. The service answers
`ServiceStartResult` only once its resource is ready. `ServiceStopRequest` releases the resource, replies, and
terminates the process (APPLICATION_TYPES.md:500-520). Status is published in GSM under a key the service owns.

**Hello World.** `tools/app_templates/service/entry.e.tmpl` (117 lines), rendered. **Built: yes.**

```e
#include "elara-os/epa/app/service/service_protocol.em"
#include "elara-os/epa/registry/process/process_protocol.em"
#include "common/bytes.em"
#include "common/system.em"

#define helloservice_status_key "org.example.helloservice.status"
#define helloservice_status_magic 7444001

type ServiceStatusRecord(int magic, int running, int pid, int state) {
  validation {
      return magic;
  }
}

function helloservice_publish_status(int running, int state) => int {
  local ServiceStatusRecord status;
  status.magic = helloservice_status_magic;
  status.running = running;
  status.pid = current_process_id();
  status.state = state;
  gsm_update(helloservice_status_key, status);
  return state;
}

kernel() {
  kernalId("org.example.helloservice.v0.1.x");
  start_worker(helloservice_service_ingress);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  // The manager and the user-facing service command may both own lifecycle requests.
  "*" -> helloservice_service_ingress;
}

gsm_acl {
  global "org.example.helloservice.status" -> *.* r;
}

@attributes signal_mail_box_size:2048
worker helloservice_service_ingress(ServiceStartRequest|ServiceStopRequest event) {
  static int running;
  static int state;
  local ServiceStartResult started;
  local ServiceStopResult stopped;
  local ProcessTerminateRequest terminate;
  int event_type = typeof(event);
  int reply_pid = current_payload_load_i32(4);
  int reply_worker = current_payload_load_i32(8);

  if (event_type == typeid(ServiceStartRequest)) {
    if (running == 1) {
      started.status = service_status_already_running;
    } else {
      running = 1;
      state = service_state_running;
      helloservice_publish_status(running, state);
      started.status = service_status_ok;
    }
    started.request_id = current_payload_load_i32(0);
    started.service_pid = current_process_id();
    started.state = state;
    started.detail = 0;
    if (reply_pid > 0) {
      if (reply_worker > 0) {
        far_signal(reply_pid, 0, reply_worker, started);
      }
    }
  }

  if (event_type == typeid(ServiceStopRequest)) {
    stopped.request_id = current_payload_load_i32(0);
    stopped.service_pid = current_process_id();
    stopped.detail = 0;
    if (running != 1) {
      stopped.status = service_status_not_running;
    } else {
      stopped.status = service_status_ok;
    }
    stopped.state = service_state_stopped;
    running = 0;
    state = service_state_stopped;
    helloservice_publish_status(running, state);
    if (reply_pid > 0) {
      if (reply_worker > 0) {
        far_signal(reply_pid, 0, reply_worker, stopped);
      }
    }
    terminate.request_id = stopped.request_id;
    terminate.pid = current_process_id();
    terminate.flags = 0;
    far_signal("elara.os.process", process_authority_default_worker, terminate);
    retire_worker();
  }
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"
```

### 3.5 Service registration: use this run.es, not the template's

`"kind": "service-executable"`, attributes `service_executable: true`. The template's `run.es` has no
`register service` line, so the service manager never learns about the service. A corrected script, **validated
with the reference interpreter**:

```
bundle  org.example.helloservice
name    "Hello service"
version 0.1.0
kind    service
elara   ">=0.1.0 <1.0.0"

on install
  copy "helloservice.epa.bin" "$APP_HOME/helloservice.epa.bin"
  register user hellosvc
  register service helloservice "$APP_HOME/helloservice.epa.bin" manual user hellosvc
  echo "$APP_NAME $APP_VERSION installed; start it with: sudo service start helloservice"
end

on uninstall
  unregister service helloservice
end
```

Simulated effects: copy; register user `hellosvc`; register service `helloservice` (manual, user hellosvc); echo.
Notes from ELARA_SCRIPT.md:126-164:
* Without `user`, the service runs as **root**.
* `register user` creates a locked account whose state directory is `/var/lib/<name>` (0700). It is never deleted
  on uninstall.
* `boot` is the default: eos starts the service right after install and at every boot.
* `eos uninstall` stops the service (waiting at most 15 s) before running `on uninstall`.
* Limits: at most 16 services and a 4096-byte `services.json`.

Real packaged examples:
* `standalone-apps/elara-tunnels/package/run.es` (service plus panel, boot, own user)
* `standalone-apps/elara-tor/package/run.es` (manual)
* `standalone-apps/provisioning/package/run.es`

**Run and observe.** `sudo service start helloservice`, `service status helloservice`, `sudo service stop
helloservice`. Or read GSM `org.example.helloservice.status` (`bridge.py gsm`). UNVERIFIED (no VM).

**Common mistakes.**
* Reporting `service_state_running` before the resource is ready. A TCP service must wait for `TcpListenResult`
  (APPLICATION_TYPES.md:510-513).
* Terminating before replying `ServiceStopResult`.
* Writing GSM from a key the service doesn't own, or forgetting `gsm_acl`. Then nobody else can read it.
* The GSM name must be a compile-time literal (CURRENT_E_LANGUAGE.md:1644-1715).
* Leaving the service as root.
* Service names are `[A-Za-z0-9_-]`, 1..32 bytes (ELARA_SCRIPT.md:108-112).

Larger references: `epa/app/service/network_manager/entry.e` (retries and status) and
`standalone-apps/elara-tunnels/service/` (listener, persisted config, status, repeating timer).

### 3.6 Control Panel plugin (the packageable extension)

**What and who.** A headless process. The Control Panel finds it in `/etc/control-panel/plugins.json` (written by
`register panel`) and path-launches it the first time its nav entry is selected. The plugin describes its page as
data: up to 14 rows, each with a 32-byte label, a 32-byte value and up to two buttons (16-byte captions) carrying
plugin-chosen action ids. The Control Panel draws the rows and turns a button press into
`ControlPanelPluginAction`. The exchange (`epa/app/control_panel/control_panel_plugin_protocol.em:7-27`):

```
shell  -> plugin worker 1   ControlPanelPluginAttach   (on launch and on every re-selection)
plugin -> shell worker 1    ControlPanelPluginRow * n, then ControlPanelPluginCommit (one revision)
shell  -> plugin worker 1   ControlPanelPluginAction   (button press)
```

**Hello World. Built: yes** (`$S/hello-panel`). Reduced from the test fixture
`tests/fixtures/control_panel_plugin_echo.e` (169 lines); the shipped example is
`standalone-apps/elara-tunnels/panel/entry.e`.

```e
#include "elara-os/epa/app/control_panel/control_panel_plugin_protocol.em"   // brings in common/system.em itself
#include "common/string.em"
#include "elara-os/epa/common/drop_report.em"

function hello_row(int parent_pid, int slot, int revision, int row, int kind,
                   local_ref label, int label_len, local_ref value, int value_len,
                   local_ref b1, int b1_len, int b1_action) => int {
  local ControlPanelPluginRow r;
  r.protocol_magic = control_panel_plugin_magic;
  r.plugin_slot = slot;
  r.revision = revision;
  r.row_index = row;
  r.kind = kind;
  r.flags = 0;
  r.label_len = label_len;
  r.label_w0 = control_panel_plugin_pack_word(label, label_len, 0);
  // ... label_w1..w7 at offsets 4..28, value_len / value_w0..w7 the same way ...
  r.button1_len = b1_len;
  r.button1_w0 = control_panel_plugin_pack_word(b1, b1_len, 0);
  // ... button1_w1..w3 at 4, 8, 12 ...
  r.button1_action = b1_action;
  r.button2_len = 0;  r.button2_w0 = 0;  r.button2_w1 = 0;  r.button2_w2 = 0;  r.button2_w3 = 0;
  r.button2_action = 0;
  far_signal(parent_pid, 0, control_panel_plugin_shell_worker_ordinal, r);
  return row + 1;
}

function hello_page(int parent_pid, int slot, int revision, int clicks) => int {
  local byte[4] empty;
  local ControlPanelPluginCommit c;
  hello_row(parent_pid, slot, revision, 0, control_panel_plugin_row_heading, "Hello", empty, 0, empty, 0, 0);
  if (clicks > 0) {
    hello_row(parent_pid, slot, revision, 1, control_panel_plugin_row_text, "Greeting", "Hello, Elara!", "Say hello", 1);
  } else {
    hello_row(parent_pid, slot, revision, 1, control_panel_plugin_row_text, "Greeting", "(press the button)", "Say hello", 1);
  }
  c.protocol_magic = control_panel_plugin_magic;
  c.plugin_slot = slot;
  c.revision = revision;
  c.row_count = 2;
  c.flags = 0;
  far_signal(parent_pid, 0, control_panel_plugin_shell_worker_ordinal, c);
  return 2;
}

kernel() {
  kernalId("org.example.hellopanel.v0.1.x");
  start_worker(hello_panel_ingress);   // must be worker 1 (control_panel_plugin_ingress_worker_id)
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hello_panel_ingress;
}

worker hello_panel_ingress(ControlPanelPluginAttach|ControlPanelPluginAction event) {
  static int parent_pid;
  static int slot;
  static int revision;
  static int clicks;
  int event_type = typeof(event);
  if (event_type == typeid(ControlPanelPluginAttach)) {
    // The attach must come from the process it names.
    if (current_payload_load_i32(0) == control_panel_plugin_magic && current_payload_load_i32(4) == ingress_source_process_id()) {
      parent_pid = current_payload_load_i32(4);
      slot = current_payload_load_i32(12);
      revision = revision + 1;
      hello_page(parent_pid, slot, revision, clicks);
    } else {
      os_drop(os_drop_denied, "hello panel: bad attach");
    }
  }
  if (event_type == typeid(ControlPanelPluginAction)) {
    if (parent_pid > 0 && ingress_source_process_id() == parent_pid && current_payload_load_i32(4) == slot) {
      if (current_payload_load_i32(8) == 1) { clicks = clicks + 1; }
      revision = revision + 1;
      hello_page(parent_pid, slot, revision, clicks);
    } else {
      os_drop(os_drop_denied, "hello panel: action from a process that did not attach");
    }
  }
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"
```

The `// ...` lines are elided here only. The built file writes all eight label and value words and all four
button words, exactly as `control_panel_plugin_echo.e:28-56` does. The full file is `$S/hello-panel/src/entry.e`.

**Registration.** Target `"kind": "control-panel-plugin"` with attributes `control_panel_plugin: true,
control_panel_plugin_id, control_panel_title, control_panel_protocol: "elara-control-panel-plugin-v1"` (copied from
standalone-apps/elara-tunnels/epa_config.json, target `tunnels_panel_process`). In `run.es`:

```
on install
  copy "hellopanel.epa.bin" "$APP_HOME/hellopanel.epa.bin"
  register panel hello "Hello" "$APP_HOME/hellopanel.epa.bin"
end
on uninstall
  unregister panel hello
end
```

Limits: at most 4 plugins; id `[A-Za-z0-9_-]` 1..32 bytes; title 1..16 bytes; the exe must be inside `$APP_HOME`
(ELARA_SCRIPT.md:107-113, 128; protocol `control_panel_plugin_max_slots 4`).

**Common mistakes.**
* Not putting the ingress worker first. The host sends to ordinal 1.
* Not checking that the attach comes from the pid it names, and actions only from that pid
  (`control_panel_plugin_echo.e:126-135`; tunnels `panel/entry.e:700-708`).
* Sending rows without a commit carrying the same revision. Nothing is shown until the commit arrives.
* Text longer than 32 bytes (16 for buttons) is cut off.
* Including `common/system.em` a second time. The protocol header includes it, and it is not include-guarded
  (`control_panel_plugin_echo.e:80-82`).

### 3.7 Control Panel built-in tool (OS-internal; for completeness)

`kind: control-panel-tool`. Only `epa/app/control_panel/tools/users/entry.e` (341 lines) exists, installed at
`/usr/control-panel/tools/users`. It speaks `ControlPanelToolHostAttach`, `ControlPanelToolCommand` and
`ControlPanelToolFrame` (control_panel_protocol.em), and the host code in `epa/app/control_panel/entry.e` is
hard-wired to it. Tool ids 1..6 are taken and validation caps them at 6. **Not for third-party developers.** The
guide should present plugins (3.6) instead. Not built (0.3 item 3).

### 3.8 Locale files (any app type)

Add `"i18n": {"domain": "org.example.app", "locales": "src/locales"}` to the target's `executable` (see
`text_editor_process` in elara-os/epa_config.json). Put `en.json` plus `<lang>.json` files in the locales
directory, as nested key objects (e.g. `epa/app/text_editor/locales/*.json`). `tools/i18n_build.py` (run by
`elara_dev.py build` when a `locales` dir exists) does three things (i18n_build.py:2-17):
* validates the bundle;
* generates `locales/i18n_source.em`, the compiled-in English fallback;
* fails the build when a `TR("key")` in the sources is missing from `en.json`.

The EPA builder embeds the bundle as section `0x82000000` (epa_builder.py:33-34, 405-433). Apps include
`locales/i18n_source.em` and `epa/lib/i18n/i18n_app.em` (text_editor/entry.e:15-17). Design doc:
`docs/ELARA_I18N_APP_LAYER.md`. Not exercised in my hello builds.

### 3.9 Dynamic library

**What and who.** A kernel image other kernels message (`executable.kind` `dynamic-library`). A system-wide library
loads once into PID 1. A private copy loads into the app's own PID, next to the app's kernel. The process
authority loads dependencies before the app starts; apps never load them (INSTALLATION_SUBSYSTEM.md:200-216,
291-320). Today's in-tree libraries are the image decoders (`modules.png`, `modules.jpeg`, `modules.bmp`,
`modules.font`). They are reached by kernel name with `far_signal`.

**Hello World. Built: yes** (`$S/hello-lib`, `lib.epa.bin`, 7 375 B). Modelled on `epa/lib/bmp/bmp_lib.e:20-33,
91-…` (166 lines):

```e
// hello_lib_protocol.em -- the wire contract shared by the library and its clients
#define hello_lib_magic 7450001
type HelloLibRequest(int magic, int request_id, int reply_pid, int reply_worker, int a, int b) { validation { return magic; } }
type HelloLibResult(int magic, int request_id, int sum) { validation { return magic; } }
```

```e
// entry.e
#include "hello_lib_protocol.em"
#include "elara-os/epa/common/drop_report.em"
#include "common/system.em"

kernel() {
  kernalId("org.example.hellolib");
  start_worker(hello_lib_ingress);
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "*" -> hello_lib_ingress;
}

@attributes signal_mail_box_size:256
worker hello_lib_ingress(HelloLibRequest request) {
  local HelloLibResult result;
  if (request.magic != hello_lib_magic) {
    os_drop(os_drop_unknown_message, "hello lib: bad magic");
  } else {
    result.magic = hello_lib_magic;
    result.request_id = request.request_id;
    result.sum = request.a + request.b;
    if (request.reply_pid > 0) {
      if (request.reply_worker > 0) {
        far_signal(request.reply_pid, 0, request.reply_worker, result);
      }
    }
  }
}
```

The target: `"env": {"ELARA_OS_IMAGE": "dynamic-library"}` and `"executable": {"kind": "dynamic-library",
"attributes": {"dynamic_library": true, "user_space_app": false, "library_name": "<kernel id>"}}`. The in-tree
decoders also set `"preferred_pid": 1` (target `bmp_decoder_lib`).

**UNVERIFIED parts.**
* Packaging a library as an `.eos` (`kind library`) with `lib.epa.bin` in its package directory
  (INSTALLATION_SUBSYSTEM.md:286-290).
* A client declaring `requires <id> "<range>" [load shared|private]` (ELARA_SCRIPT.md:61).
* Calling it with the stdlib `dep_*` helpers (`epa/lib/install/dep.em`; INSTALLATION_SUBSYSTEM.md:218-285).

**No `.es` file and no `.e` file in the tree uses `kind library`, `dep_call` or `dep_require`**, apart from the
installer's own tests. I could not base an end-to-end example on real code. The id-as-kernel-literal rule
(INSTALLATION_SUBSYSTEM.md:266-275) suggests the library's `kernalId` should equal its package id. My hello does
that, but it is untested.

### 3.10 `.eos` package and ElaraScript

* `.eos` = gzip-compressed ustar holding `run.es` at the root, the payload files and an optional `deps/`.
  Regular files and directories only, no `..`, paths ≤ 255 bytes (INSTALLATION_SUBSYSTEM.md:19-37).
  `elara_dev.py pack` adds `META/kernels` (`tools/elara_dev.py:156-158`).
* Smallest bundle: `examples/eos/hello/` (`run.es` plus `share/hello.txt`; README `examples/eos/README.md`).
  **Packed and checked: yes.**
  ```sh
  python3 tools/eos_pack.py examples/eos/hello hello.eos && python3 tools/eos_pack.py --check hello.eos
  # guest:
  sudo eos install hello.eos; eos list; eos info org.elara.hello; eos verify org.elara.hello
  cat /elara/apps/org.elara.hello/share/hello.txt; sudo eos uninstall org.elara.hello
  ```
  While writing a script, `sudo eos run hello/run.es install` runs it in place with
  `$APP_HOME=/var/lib/elara/install/dev/<id>`; `register` lines are only reported (examples/eos/README.md).
  Exit codes: 0 ok, 1 error, 2 usage, 3 not root, 4 bundle invalid, 5 dependency missing, 6 script failed.
* **ElaraScript is not a way to write programs.** It is version 1, installer-only: header (`bundle`, `version`,
  `name`, `kind app|command|service|library`, `requires`, `elara`), `on install` / `on uninstall` blocks, and the
  statements `set`, `echo`, `fail`, `mkdir`, `copy`, `remove`, `chmod`, `register ...` and `unregister ...`. Its
  conditions are `exists`, `file`, `dir`, `equals`, `version` and `not`. There are no loops, functions or
  arithmetic, and those words are reserved (ELARA_SCRIPT.md:1-6, 51-129, 222-226). Writes are confined to
  `$APP_HOME`, and the installer seals the home afterwards (owner `-2:-2`, `0555`/`0444`). **An app must not save
  runtime data in its home** (ELARA_SCRIPT.md:33-35; INSTALLATION_SUBSYSTEM.md §12).
* Common mistakes:
  * A `bundle` / `version` that disagrees with `epa_config.json`'s `package`. `pack` refuses it
    (`tools/elara_dev.py:140-143`).
  * An undefined `$VAR`. It is an error, not an empty string.
  * Writing outside `$APP_HOME`. Refused with error 41.
  * A `register service` / `register panel` exe that lies in the bundle rather than in `$APP_HOME`.

### 3.11 `.em` header libraries

Plain include files shared at compile time (`#include "common/string.em"`, `elara-os/epa/lib/...`). They are not an
OS type and need no registration. In the guest they live under `/usr/local/e/include/{stdlib,elara-os}`
(INSTALLATION_SUBSYSTEM.md:118-123). Pitfalls:
* Some headers are not include-guarded (the plugin protocol note above).
* Some declare their own **workers**, which shifts your worker ordinals. `common/hashmap.em:139-144` declares
  `hashmap_dynamic_pool_owner`, which becomes worker 1 (`libElaraParallelAssembly/unittests/tests/hashmap_primitives.e:24-25`).

### 3.12 Not Elara OS program types (host tooling)

* `ElaraProjectBuilder/` is a C++ generator for **Linux host** apps on libElaraUI (`--app-kind console|ui`,
  `src/main.cpp:161`).
* `epa-ide/` is a host Python IDE generated by it (`README.md:1-20`). It drives `e2epa` and `e2epabin`
  (`app.py:877-883`).
* `vscode-e-highlighter/` is VS Code syntax highlighting for `.e`/`.em`, installed with `./install.sh`.

These are worth one line each in the guide as editor and tooling options, not as program types.

---

## 4. Practical examples (all from real code; not separately compiled unless noted)

Each was located in the tree. Excerpts are trimmed; follow the citations for the full code. The compile
verification of §2 covers only the Hello Worlds above.

### 4.1 Reading command-line arguments (CLI)

`epa/app/cli/echo/entry.e:59-192`. `CommandStartRequest` layout: `argv_len` at offset 28, argv bytes from 40, and
`cwd_len` / cwd at 296 / 300 (`command_protocol.em:4-36`, note 13-16).

```e
int argv_len = request.argv_len;                         // clamp to 0..256 (echo:76-81)
word = current_payload_load_i32(40 + (scan / 4) * 4);    // argv is packed 4 bytes per word
ch = echo_command_byte_from_word(word, scan - word_offset);
```

Pitfall: the first word of argv is the command name, and you do your own tokenising.

### 4.2 Reading a file

The recommended helper is `epa/lib/fs/app_file.em`, a whole-file load/save/append state machine (note at 7-28).
The smallest real user is `epa/app/shell/desktop_prefs.em:265-373`:

```e
if (af_gen == 0) {
  ghs_alloc_bytes(af_bytes, af_idx, af_gen);
  af_init(af_idx, af_gen, file_io_session_app_pid_worker(current_process_id(), worker_id(my_ingress)), my_rq_base);
}
af_set_path(af_idx, af_gen, path, path_len);
af_load_begin(af_idx, af_gen, read_max);
// in the worker, for each reply:
if (event_type == typeid(FileIoResponse))     { result = af_on_response(af_idx, af_gen); }
if (event_type == typeid(FileIoDataResponse)) { result = af_on_data(af_idx, af_gen); }
if (result == af_r_done) {
  use(af_result_i(af_idx, af_gen), af_result_g(af_idx, af_gen), af_result_len(af_idx, af_gen));
  ghs_free_raw(af_result_i(af_idx, af_gen), af_result_g(af_idx, af_gen));   // the caller frees a successful load
}
```

The raw protocol is in `epa/app/cli/cat/entry.e`: open at 309-375, read/close at 155-183, replies at 443-480.
`FileIoOpenRequest` goes to `far_signal("elara.os.filesystem", file_io_open_ingress, ...)` with
`credential_uid = current_process_owner_uid()`.

Pitfalls:
* `file_io_status_not_ready` is interim; wait for the next reply.
* Reads over 512 bytes return `FileIoLargeDataResponse`, so the worker union must accept it.
* Paths must be absolute and ≤ 120 bytes.
* Only one `af_*` operation runs at a time (`af_busy`).
* The requesting worker needs an ACL entry for `"elara.os.filesystem"` if it is not open to `"*"`
  (shell/entry.e:1408; GUI_PROGRAMMING_GUARDRAILS.md §2).
* Set `session_id` / `reply_worker` explicitly (§3 of the same file).

### 4.3 Writing a file

`af_save_begin(af_idx, af_gen, data_idx, data_gen, len)` (app_file.em:467-480) or `af_append_begin` (:484). Real
use: desktop_prefs.em:333-338 and 359-365.

```e
if (af_busy(af_idx, af_gen) == 1) { save_pending = 1; }
else if (set_path(af_idx, af_gen) == 1) {
  af_save_begin(af_idx, af_gen, save_idx, save_gen, build_file(save_idx, save_gen, bits));
}
```

The save sequence is: open parent, create with mode 0644, open rw, write 512-byte chunks, truncate, close
(app_file.em:17-19). Pitfalls:
* The buffer must stay unchanged until the operation finishes (app_file.em:444-447).
* The parent directory must exist.
* Save user data under the user's home or `/var/lib/<account>`, never in the sealed app home.

### 4.4 A timer / periodic task

Protocol: `epa/io/chipset/io_chipset_protocol.em` (`IoChipsetTimerRequest` :400, `IoChipsetTimerEvent` :522,
opcodes :38-40, `io_chipset_timer_flag_repeat` :52). Repeating version, `epa/lib/game3d/eg_clock.em:78-95`:

```e
local IoChipsetTimerRequest timer;
timer.magic = io_chipset_timer_request_magic;
timer.opcode = io_chipset_timer_opcode_start;
timer.request_id = my_timer_rq;
timer.target_pid = current_process_id();
timer.target_kernel_uid_lo = current_kernel_uid_low();
timer.target_kernel_uid_hi = current_kernel_uid_high();
timer.target_worker = worker_id(my_ingress);
timer.delay_ms = 1000;
timer.interval_ms = 1000;                  // 0 = one-shot (tcpc/entry.e:284-296)
timer.flags = io_chipset_timer_flag_repeat;
timer.arg0 = 0;
timer.arg1 = 0;
far_signal("elara.os.io_chipset.timer", io_chipset_timer_request_worker_id, timer);
// handle: if (typeof(event) == typeid(IoChipsetTimerEvent)) { if (current_payload_load_i32(4) == my_timer_rq) { ... } }
```

The ACL needs `"elara.os.io_chipset.timer" -> <worker>;` unless the worker is open to `"*"`
(`epa/app/persona/entry.e:126`, `epa/app/service/service_manager/entry.e:553`). Cancel with
`io_chipset_timer_opcode_cancel`. Service example: `standalone-apps/elara-tunnels/service/tn_service.em:428-445`
(every 5 s).

### 4.5 A GUI form with a button handler

See the Hello World in 3.3. The fuller real one is `epa/app/uitest/entry.e:95-177` (validation and error state:
`ui_set_error`, `ui_set_focus`, enable/disable, `ui_copy_text`, list pick via `ui_event_widget`, close via
`ui_close_window`).

### 4.6 Parsing JSON

Use `epa/lib/json/json_parser.em` (OS config JSON): `json_parse` :873, `json_object_get_literal8/16/24`
:937/954/979, `json_array_get` :1012, node accessors :210-248. Smallest consumer,
`epa/app/shell/desktop_prefs.em:89-130`:

```e
local JsonParseResult parsed;
if (json_parse(input_idx, input_gen, input_len, parsed) != 1) { return defaults; }
if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, parsed.root_node) == json_kind_object) {
  node = json_object_get_literal8(parsed.nodes_idx, parsed.nodes_gen, parsed.strings_idx, parsed.strings_gen,
                                  parsed.root_node, 109, 97, 115, 99, 111, 116, 0, 0, 6);   // "mascot"
  if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, node) == json_kind_true) { ... }
}
ghs_free_raw(parsed.nodes_idx, parsed.nodes_gen);
ghs_free_raw(parsed.strings_idx, parsed.strings_gen);
```

Pitfalls (json_parser.em:18-40):
* Numbers keep only their integer part.
* `ok = 0` on error, with no fault.
* Bounds: depth 32, 256 nodes, 4096 string bytes.
* Duplicate keys resolve to the first match.
* Free both buffers.

**pjson** (`libElaraParallelAssembly/e/stdlib/pjson/`) is a Python-exact reader for native ports of Python tools,
not app config (pjson/README.md:1-7, comparison table). `ljson` is for very large or JSONL documents. The guide
should point app developers at `json_parser.em`.

### 4.7 A hashmap

API: `libElaraParallelAssembly/e/stdlib/common/hashmap.em`. `hashmap_u64_init()` :583, `hashmap_u64_put/find/
contains/remove` :675/626/649/1047, u32-keyed forms :763-827, value helpers `hashmap_bytes_alloc/store_i32/
load_i32/free` :230-262, empty = `hashmap_empty_id()`. **No OS or app code uses it.** The only non-test user is
`stdlib/common/template.em:376-388`:

```e
hashmap_u32_put(root_id, hash_u32_local_bytes(key, 0, key_len), value_id);
found = hashmap_u32_find(root_id, hash_u32_local_bytes(key, 0, key_len));
```

The clearest demo is `libElaraParallelAssembly/unittests/tests/hashmap_primitives.e:26-75`. Pitfalls:
* The header adds a worker that becomes worker 1 (:139-144).
* serialize/restore are not usable yet (hashmap_primitives.e:66-67).
* E_BEST_PRACTICES.md:648-760 recommends keeping maps service-oriented: one owner worker, accessed by messages.

### 4.8 A request/reply between two kernels

`epa/app/cli/whoami/entry.e:103-188` (192 lines) asks the user authority for a name:

```e
worker whoami_command_ingress(CommandStartRequest|UserLookupResult event) {
  static int request_id;  static int stdout_pid;  static int stdout_worker;    // keep the caller's routes
  if (event_type == typeid(CommandStartRequest)) {
    lookup.request_id = whoami_lookup_request;
    lookup.opcode = user_lookup_opcode_uid;
    lookup.uid = current_process_owner_uid();
    lookup.reply_pid = current_process_id();
    lookup.reply_worker = worker_id(whoami_command_ingress);
    far_signal("elara.os.user", user_lookup_ingress_worker_id, lookup);
  }
  if (event_type == typeid(UserLookupResult)) {
    if (current_payload_load_i32(4) == user_status_ok) { name_len = current_payload_load_i32(16); ... }
  }
}
```

The replying side is `far_signal(reply_pid, 0, reply_worker, result)`, as in the hello library (3.9). Pattern:
carry `request_id`, `reply_pid` and `reply_worker` in the request, correlate the reply by request id, and keep
pending state in `static`s. Synchronous alternatives are `blocking_signal` / `signal_reply` (E_BEST_PRACTICES.md:179-211).

### 4.9 Spawning a process

`epa/registry/process/process_protocol.em`: `ProcessPathLaunchRequest` :103 (path at offset 20, ≤ 120 bytes),
`ProcessKeyLaunchRequest` :176, reply `ProcessPathLaunchResult` :339 (spawned_pid @8, status @12, ok = 0).

* By key (a GUI app): `epa/app/cli/relaunch/entry.e:45-63`,
  `far_signal("elara.os.process", process_key_launch_worker_id, key_launch)`.
* By path, then drive it as a command: `tools/app_templates/llm/entry.e.tmpl:259-316, 451-468`. Launch
  `/usr/bin/claude` with `far_signal("elara.os.process", process_path_launch_default_worker, launch)`. On an ok
  `ProcessPathLaunchResult`, send the child a `CommandStartRequest` with `stdout_pid/worker = self`, to
  `far_signal(spawned_pid, 0, command_route_worker, start)`, then collect `CommandStdoutEvent` /
  `CommandExitEvent`.
* ACL: `"elara.os.process" -> <requesting worker>` (tmpl:356-357).
* Minor template bug, not security related: in `_start` the cwd-zeroing loop runs after the argv loop has left
  `i = 256`, so it never executes. It is harmless because `cwd_len = 1`, but don't copy it.

### 4.10 A network request (TCP)

`epa/app/cli/tcpc/entry.e` (365 lines) on the client library `epa/lib/net/net_socket.em` (note at tcpc:6-23):

```e
worker tcpc_command_ingress(CommandStartRequest|TcpConnectResult|TcpSendResult|TcpRecvEvent|TcpClosedEvent|IoChipsetTimerEvent event)
ns_alloc(16384, worker_id(tcpc_command_ingress), ns_rq_base(0), h);
si = local_load_i32(h, 0);  sg = local_load_i32(h, 4);
rc = ns_connect_route(si, sg, name, name_len, ip, port);       // or ns_connect(si, sg, ip, port)
ns_send(si, sg, chunk, want);                                  // queued until connected
// TcpConnectResult -> ns_on_connect_result(...); check ns_state(si, sg) == ns_state_open
// TcpRecvEvent     -> n = current_payload_load_i32(4); ns_recv_copy(chunk, n); ns_consumed(si, sg, n);
// TcpClosedEvent   -> ns_on_closed(...); ns_close(si, sg);
```

Lines are tcpc:191, 263-283 and 299-351. Pitfalls:
* Call `ns_consumed`, or the receive window closes.
* Give each socket its own `ns_rq_base(slot)`.
* Copy bytes with `local_bytes_copy_safe` (tcpc:18-19).
* Pair the connection with a one-shot timer for timeouts (4.4).

Higher-level options (not examined in detail): `epa/app/cli/curl` with `epa/lib/curl/curl_client.em`,
`epa/lib/http/`, and DNS via `epa/app/cli/dig` with `io/stream/network/dns_protocol.em`.

### 4.11 Logging and drop reports

* `exlog("app: load starts for slot {} (key {} bytes), pid={}", slot, key_len, current_process_id());`
  (`epa/io/frame/window/app_icon_cache.em:671`). `{}` is an i32 and lines are truncated at 512 bytes
  (`stdlib/common/exlog.em:299`). The leveled form is `exlogt(type, level, fmt, ...)` (:417); set levels with
  `loglevel <type_id> <0-100>`.
* An unexpected or refused message should be dropped with
  `os_drop(os_drop_denied | os_drop_unknown_message | ..., "why")` from `epa/common/drop_report.em:35-50`. It
  records a recoverable fault and the worker continues. A deliberate ignore carries an `// os_ignored: …` comment
  (cat:463).
* Reading the log: see 1.2. Logging to the host is on by default and off with `--prod` / `--no-exlog`
  (`cpp/src/main.cpp:174-198`).

### 4.12 Publishing and reading shared state (GSM)

Publish (owner): `gsm_update(key, record)` plus `gsm_acl { global "<key>" -> *.* r; }` (service Hello World above;
`epa/app/shell/desktop_prefs.em:174-189`). Read (`epa/app/shell/desktop_prefs_protocol.em:104-110`):

```e
gsm_ref record_ref;
if (gsm_acl_can_read(key) != 1) { return fallback; }
if (gsm_get_size(key) < sizeof(Record)) { return fallback; }
record_ref = gsm_get(key);
return gsm_read_i32(record_ref, offset);
```

Rules (CURRENT_E_LANGUAGE.md:1644-1715, 1773-1785):
* Scopes are local (the default), `global` and `session`.
* `gsm_publish` is create-only; `gsm_update` is an atomic upsert.
* The name must be a literal.
* A denied access faults, so preflight with `gsm_acl_can_*`.

Number formatting: `local_i32_decimal_into(out, off, cap, value)` (`stdlib/common/string.em:306`; used at
whoami:171).

---

## 5. Recommended shape for the public guide

1. "Your first command" (3.1) end to end: `elara_dev.py new`, build, pack, `eos install`, run.
2. "Your first window" with a form (3.3), then the hand-rolled template as a "how it works underneath" appendix.
3. Services (3.4/3.5) with the corrected `run.es`.
4. Control Panel plugin (3.6).
5. Packaging and ElaraScript reference (3.10), with ElaraScript clearly labelled as an installer language.
6. Practical recipes (§4).
7. Libraries (3.9), marked "advanced, preview" until a real consumer exists.

Every in-OS run step is still UNVERIFIED. Someone with a built `cpp/build/elara-os` should run the six bundles once
before publication.

---

## Open questions for the owner

1. **Accidental change to your tree, needs restoring.** While validating `run.es` files I imported
   `elara-os/tools/gen_elara_script_vectors.py`. At import time it writes its generated test to `sys.argv[1]`, which
   overwrote `elara.cpp/elara-os/examples/eos/hello/run.es` with generated E code. My attempts to restore it were
   (correctly) blocked. Please run
   `git -C /home/nyhl/workspace/elara.cpp checkout -- elara-os/examples/eos/hello/run.es`. Nothing else in
   elara.cpp was changed (checked with `git status`). The `hello.eos` I packed was made before the overwrite. You
   may also want a `__main__` guard on that generator.
2. The in-tree `elara-os/build/lib/common_kernels.bin` (2026-10-14) is incompatible with the current `e2epabin`
   ("unknown opcode 0x0020"). Should the guide tell developers to always run `elara_dev.py build`, which rebuilds it
   (≈ 13 min on a Pi)? Or will a prebuilt reference image ship with the SDK?
3. The service template's `run.es` lacks `register service`. Is that intentional (left to the developer)? If not,
   should the template add `register service <cmd> "$APP_HOME/<cmd>.epa.bin" manual`, plus `register user`?
4. Should APPLICATION_TYPES.md §1, §2 and §4 be updated to the template patterns (hash app id, no shell or bash
   edits, plugins instead of built-in tools)? The public guide should not repeat them as written.
5. Dynamic libraries: is the `.eos` `kind library` plus `requires` plus `dep_*` path ready to document publicly?
   There is no in-tree consumer to base an example on. Should a library's `kernalId` equal its package id?
6. Is a default signing key in `e2epabin` (used when no `signing` block is given) the intended developer
   experience? Should the public guide mention the `executable.signing` block, or only `elara_dev.py pack`'s
   developer identity?
7. Public naming: should the guide call the `.eos` app identity "package id" (as in `run.es` `bundle`) or "app
   id"? Should kernel ids follow the template's `<id>.v<maj>.<min>.x` convention as a rule?
8. Can a developer without a VM build (e.g. on Raspberry Pi, where `cpp/build/elara-os` was not built here) test
   anything locally? Is there a supported emulator path for the guide's "run it" step?
