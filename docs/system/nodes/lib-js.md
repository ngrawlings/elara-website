---
library: lib/js
title: lib/js
group: libraries
status: partial
summary: EJS, Elara’s own JavaScript engine: compiler, interpreter and built-in objects.
summary_es: EJS, el motor de JavaScript propio de Elara: compilador, intérprete y objetos integrados.
summary_de: EJS, Elaras eigene JavaScript-Engine: Compiler, Interpreter und eingebaute Objekte.
related: bin-node, app-browser, lib-browser, lib-heap
commit: 40117c5d4
---
## What it does

Runs JavaScript inside an E program. Source text is parsed, compiled to a compact bytecode and interpreted, with all objects in a heap from [[lib-heap]]. [[bin-node]] uses it for scripts and [[app-browser]] for web pages. Behaviour is checked against Node.

## Talk to it

`ejs_vm_create` makes an engine, `ejs_vm_load_script` compiles a program, and `ejs_interp_run` runs it for a limited number of instructions before it returns, so that the worker can handle other messages in between. When it stops for a reason of its own, `ejs_vm_service` does the pending work. For a complete driver to copy, see `elara-os/epa/lib/browser/js_host.em@bjs_run` in [[lib-browser]].

## Good to know

The engine has no input or output: files, timers and the network come from the program around it. There is no translation to machine code, so heavy scripts run slowly. Local time is UTC, because the system has no time zones. Some built-ins are JavaScript themselves (`prelude/`); their E copies are generated. Making an engine is costly, and `ejs_snap_write` and `ejs_snap_load` avoid doing it twice.

## Where to start

- `elara-os/NODE_EPA_PORT.md`: the design of the engine and its known gaps.
