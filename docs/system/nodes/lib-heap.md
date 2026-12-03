---
library: lib/heap
title: lib/heap
group: libraries
status: working
summary: A managed heap with a garbage collector, for language runtimes written in E.
summary_es: Un montón gestionado con recolector de basura, para intérpretes de lenguajes escritos en E.
summary_de: Ein verwalteter Heap mit Garbage Collector für in E geschriebene Sprachlaufzeiten.
related: lib-js, lib-browser, vm
commit: 40117c5d4
---
## What it does

E itself has no small dynamic objects. This library gives an interpreter one large shared buffer divided into cells, with fast allocation, a collector that works in slices, and a snapshot that saves and restores a whole heap. [[lib-js]] keeps all JavaScript objects in it, and [[lib-browser]] the document that page scripts change.

## Talk to it

`heap_create` makes a heap and `heap_set_kind` describes each kind of cell, so that the collector knows which words are references. `heap_alloc` returns a cell; `heap_free` gives one back by hand. `heap_gc_run` collects garbage in one go, `heap_gc_step` a slice at a time. `heap_snap_write` and `heap_snap_restore` save and load an image.

## Good to know

References are offsets, not handles, and cells never move. A heap belongs to one worker and stays under 2 GiB; there are 256 kinds and 16 root words. The collector finds live cells only from the roots, so a reference kept in a worker's variable alone does not protect its cell.

## Where to start

- `elara-os/HEAP_LIBRARY.md`: the design, with costs and limits.
