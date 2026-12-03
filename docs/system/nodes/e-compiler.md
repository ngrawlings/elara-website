---
title: E compiler (host)
title_es: Compilador de E (anfitrión)
title_de: E-Compiler (Host)
group: foundation
status: working
summary: The C programs e2epa and e2epabin, which turn E source into signed executables on a development machine.
summary_es: Los programas en C e2epa y e2epabin, que convierten código E en ejecutables firmados en una máquina de desarrollo.
summary_de: Die C-Programme e2epa und e2epabin, die auf einem Entwicklungsrechner E-Quelltext in signierte ausführbare Dateien übersetzen.
related: native-compiler, vm, std-common, os-process
commit: 40117c5d4
source: libElaraParallelAssembly/e/*.c, libElaraParallelAssembly/e/*.h
---
## What it does

All of Elara OS is built with this compiler. It runs on Linux and has three tools, the first two written in C and the third in Python:

- `e2epa` translates one E file, with everything it includes, to EPA assembly, a readable text.
- `e2epabin` translates one or more kernels, assembles them and packs them into an executable, `.epa.bin`.
- `libElaraParallelAssembly/e/epa_builder.py@build_target` builds all targets of a project from its `epa_config.json` by calling `e2epabin` for each.

It is the reference: where the version written in E, [[native-compiler]], differs, this one is right.

## How it works

1. **Preprocess.** Includes and defines are resolved. A map of lines is kept, so that errors name the right file.
2. **Parse.** The text becomes a tree of kernels, workers, functions and message types.
3. **Check.** Types, message layouts, storage classes and access lists are verified. Kernels used by name are looked up in the files given with `--ref`, usually the image of the system's common kernels.
4. **Emit.** EPA assembly is written and lowered to instructions without an operand stack. `-O1` and above remove needless copies.
5. **Assemble and pack.** The binary kernels go into one `ELXPE001` file, together with the kind of program, icons, translations and a signature.

[[os-process]] reads that file when the program starts.

## Talk to it

For a project, `elara_dev.py build` runs everything in the right order. To check a single file, run `e2epa input.e output.epaasm`. The include paths must contain the standard library and, for programs that use the system, the Elara OS tree.

A build has exactly one root file called `entry.e`. Files ending in `.em` are modules: they are included, never compiled on their own.

## Good to know

- The compiler, the virtual machine and the reference image must come from the same toolchain version. A version stamp is compiled into every tool; after a change, rebuild the image before your program.
- `for` loops are parsed but cannot be compiled yet. Use `while`. There are no signs for bit operations either; [[std-common]] has functions.
- Defines are replaced throughout the whole include tree, so a short macro name can collide with a variable in a library.
- Deep chains of function calls run out of local memory, because every call frame takes a fixed share of it.
- A production build refuses message types with gaps in their validation.

## Where to start

- `libElaraParallelAssembly/e/CURRENT_E_LANGUAGE.md`: the language as the compiler accepts it.
- `libElaraParallelAssembly/e/e2epabin.c@main`: the path from arguments to executable.
- `libElaraParallelAssembly/e/e_semantic.c@e_build_semantic_model`: the checks of types, message layouts and access lists.
- `docs/ELXPE001_FORMAT.md`: the executable format.
