---
library: lib/game3d
title: lib/game3d
group: libraries
status: partial
summary: A small 3D game engine: scene, camera, input, clock and window.
summary_es: Un pequeño motor de juegos 3D: escena, cámara, entrada, reloj y ventana.
summary_de: Eine kleine 3D-Spiele-Engine: Szene, Kamera, Eingabe, Takt und Fenster.
related: std-gfx3d, studio3d, lib-ui, os-io-chipset-timer
commit: 40117c5d4
---
## What it does

The common part of a 3D game, so that the game itself is only its rules and its scene. Objects are standard shapes such as boxes and spheres, or meshes of your own, with a position, a size and a colour. Of the programs on this map only [[studio3d]] includes it.

## Talk to it

`eg_init` returns a handle to keep. Then, from your worker:

- `eg_handle_input` for every key and pointer event.
- `eg_tick` for every timer event, then your own rules once per step, then `eg_tick_end`.
- `eg_render` to publish the picture, and the `eg_window_begin` family for the window and its labels.

Fill the scene with `eg_scene_add` and move things with `eg_ent_set_pos`.

## Good to know

Game time moves in fixed steps of 20 ms, however fast pictures are drawn. Read actions such as `eg_input_move_x` instead of keys, and the game also works with touch. The engine draws no pixels: it describes the frame and [[os-window-manager]] renders it, at most 1024 pixels on a side. The whole picture must fit one 16 KB record.

## Where to start

- `docs/ELARA_3D_GAME_ENGINE.md`: the contract between the engine and a game.
