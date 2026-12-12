---
kernel: elara.app.viewport3d
title: 3D Viewport
group: apps
status: working
summary: A demo that orbits, slices and selects a generated point scene. The app does all the 3D work and sends the result as 2D drawing steps.
summary_es: Una demostración que gira, corta y selecciona una escena de puntos generada. La aplicación hace todo el cálculo 3D y envía pasos de dibujo 2D.
summary_de: Eine Demo zum Drehen, Schneiden und Auswählen einer erzeugten Punktszene. Die App rechnet alles in 3D und sendet 2D-Zeichenschritte.
related: app-model, studio3d, std-gfx3d, os-window-manager, lib-game3d
app: viewport-3d
commit: 36742b3a8
---
## What it does

Shows three layers of point clusters that you can fly through. It was written as the first user of the 3D library [[std-gfx3d]].

## How it works

A hand-built window (see [[app-model]]) with one special widget for the scene.

On every change the state worker runs the whole chain itself: camera, culling, slicing, level of detail, sorting. The result is a 16 KiB list of flat drawing steps in back-to-front order. The app copies it into a block and sends it to [[os-window-manager]], which keeps it for that window and draws it wherever the scene widget sits. The window manager knows nothing about 3D here.

Level of detail works by size on screen. A far layer is one disc, which fades into its clusters and then into single points as you approach.

Selecting needs the projected positions. A click builds the list once to find what was hit, and again to show it selected.

[[studio3d]] takes the other route: it sends meshes, a camera and lights, and the window manager does the rasterising.

## Good to know

- The scene is generated from a fixed seed, so it is the same every time. There is no file support.
- The camera, list and scratch space are large local blocks, about 45 KB out of the roughly 64 KB a worker has. A copy of this app with a bigger scene must move some of that elsewhere.
- While dragging, only every second pointer move repaints, so the queue can drain.
- Several viewports can run at once; each window has its own list.

## Where to start

- `elara-os/epa/app/viewport3d/entry.e@vp_build_scene`: scene, camera and publishing in one file.
- `elara-os/epa/lib/ui/view3d_client.em@view3d_publish`: how an app sends a 3D record.
- `libElaraParallelAssembly/docs/GFX3D.md`: the library.
