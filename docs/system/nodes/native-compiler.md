---
title: E compiler written in E
title_es: Compilador de E escrito en E
title_de: In E geschriebener E-Compiler
group: foundation
status: partial
summary: The compiler, assembler and project builder rewritten in E, so that programs can be built inside Elara OS.
summary_es: El compilador, el ensamblador y el constructor de proyectos reescritos en E, para compilar programas dentro de Elara OS.
summary_de: Compiler, Assembler und Projekt-Builder, neu in E geschrieben, damit sich Programme innerhalb von Elara OS bauen lassen.
related: e-compiler, bin-e2epa, bin-e2epabin, bin-epa-builder, app-ide, std-dev
commit: 36742b3a8
source: libElaraParallelAssembly/e/stdlib/dev
---
## What it does

Elara OS can compile its own programs without help from the machine it runs on. The tools of [[e-compiler]] were rewritten in E, function by function, with the aim of producing exactly the same files and the same error messages. They are a library in the `dev` folder of the standard library, and three commands make them usable: [[bin-e2epa]], [[bin-e2epabin]] and [[bin-epa-builder]]. [[app-ide]] works on the same projects.

## How it works

The library has one part per job:

- `compiler/`: preprocessing, parsing, checking, inlining, writing assembly and optimising.
- `assembler/`: assembly text to binary kernels.
- `bundle/`: the executable file with its sections and its Ed25519 signature.
- `builder/`: reads `epa_config.json` and plans the targets.
- `cli/`: arguments, messages and exit codes of the three commands.

None of it performs input or output. The front end in `cli/` puts one request at a time into a box: open this file, read that piece, write this. The command passes the request to [[os-filesystem]] as a message, returns the answer and continues. Because of this, the same code can be tested without an operating system.

A command's run is kept in one shared buffer between messages. Compiling itself happens in one long step, after all files have been read.

No pass calls itself recursively. Every E call frame takes a fixed share of a worker's stack, so recursion ran out after a few dozen levels; the parser now keeps its own stack, and the other recursive passes are generated as state machines from `.em.src` files. Their stacks and the compiler's tables grow with the program instead of having fixed sizes.

## Talk to it

Use the commands. Inside Elara OS, a project is built with `epa-builder --project ~/Projects/hello --e2epabin /usr/bin/e2epabin`. The library is an internal part of the tools and not meant for other programs.

The developer files must be installed: the include tree under `/usr/local/e/include`, and the keys and the reference image under `/usr/share/elara/dev`.

## Good to know

- The compiler in C remains the authority, and releases are built with it. The comparison of both on a full set of programs is not finished.
- The assembler, the executable writer and the planning half of the builder matched the originals on their test collections. The compiler follows the C one's newer language too: bit operators, `for` loops, the generated checks of incoming messages, type reflection, the `session` scope and the audit data with its report of validation gaps, which `--production` refuses. Large system programs, such as the TLS system test, now compile to the same bytes as with the C compiler.
- The builder cannot tell which targets are up to date and compiles all of them.
- When it meets something it does not support, or one of its few remaining limits, such as a very long command line or a file over 16 MiB, it stops with `native unsupported` or `native limit` rather than writing a wrong file.
- Signing a large image takes many minutes; small programs are fine.
- Ctrl-C works between stages only.

## Where to start

- `elara-os/NATIVE_E_TOOLCHAIN_CHECKLIST.md`: what is done and what is open.
- `libElaraParallelAssembly/e/stdlib/dev/cli/README.md`: the request protocol and the status codes.
- `libElaraParallelAssembly/e/stdlib/dev/compiler/compile.em@native_compiler_compile_source`: the stages in order.
- `elara-os/epa/app/cli/e2epa/entry.e@e2epa_ingress`: the smallest of the three commands.
