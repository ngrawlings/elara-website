---
library: std/gfx3d
title: std/gfx3d
group: libraries
status: working
summary: A 3D pipeline in plain E: scene, camera, level of detail and a sorted draw list.
summary_es: Una cadena de gráficos 3D en E puro: escena, cámara, nivel de detalle y una lista de dibujo ordenada.
summary_de: Eine 3D-Pipeline in reinem E: Szene, Kamera, Detailstufen und eine sortierte Zeichenliste.
related: app-viewport3d, lib-game3d, os-window-manager
commit: 40117c5d4
---
## What it does

Turns points in space into flat shapes in the right order. A scene is a set of spheres, gathered in nested groups and joined by lines, which suits data pictures such as clusters or molecules. [[app-viewport3d]] shows it.

## Talk to it

`g3_scene_init` prepares a block; `g3_scene_add_group`, `g3_scene_add_point` and `g3_scene_add_edge` fill it, and `g3_scene_fit_all` works out the group sizes. The camera circles a target with `g3_cam_orbit` and `g3_cam_zoom`. For each picture, `g3_build_frame` produces the draw list, farthest shape first.

## Good to know

It draws no pixels: [[os-window-manager]] carries out the list. A group that would be small on the screen becomes a single dot and fades into its contents as you approach, so large scenes stay fast. All numbers are 32-bit floats stored as bit patterns in integers; use `g3_add` and its relatives, never `+`. The same input gives the same picture on every machine. Solid meshes are the business of [[lib-game3d]], which borrows the maths.
