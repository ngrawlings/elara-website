---
kernel: org.elara.studio3d.v0.1.x
title: Elara Studio 3D
group: packages
status: partial
summary: An early 3D scene editor: the app sends meshes, camera and light, and the window manager turns them into a picture.
summary_es: Un editor de escenas 3D en fase inicial: la aplicación envía mallas, cámara y luz, y el gestor de ventanas las convierte en imagen.
summary_de: Ein früher 3D-Szeneneditor: Die App sendet Netze, Kamera und Licht, der Fenstermanager macht daraus das Bild.
related: app-model, app-viewport3d, std-gfx3d, lib-game3d, os-window-manager, service-remote-desktop
app: elara-studio-3d
commit: 36742b3a8
---
## What it does

Lets you place boxes, spheres and floor tiles, look around them, and select or delete them by clicking. Its other purpose is to exercise Elara's 3D record format with real scenes.

## How it works

A hand-built window (see [[app-model]]) with a viewport widget and a side panel.

Any change rebuilds one complete record, the Elara 3D IR: the meshes, the camera matrices, a light, and one draw step per object. The app sends it to [[os-window-manager]], which rasterises it in software. A remote session can draw the same record on the client's graphics card; see [[service-remote-desktop]]. The app never produces pixels, so both show the same scene.

The meshes come from [[lib-game3d]], the same shapes games use. The orbit camera comes from [[std-gfx3d]].

Clicking to select uses the same renderer. The app runs the record for the single pixel under the pointer and learns which object drew it. A click selects only if the pointer did not drag.

## Good to know

- 24 objects at most, and the whole scene must fit in a 16 KiB record. The status line says so when either is full.
- Scenes cannot be saved or loaded yet.
- Every redraw rasterises the whole viewport in software, so a drag repaints on every second move.
- It registers the launch key `studio3d` but no Start menu entry.
- The viewport stays empty on a window manager too old to know this widget.

## Where to start

- `standalone-apps/elara-studio3d/src/entry.e@kernel`: the whole app.
- `elara-os/epa/io/frame/widget/ir3d_build.em@ir3d_begin`: building a 3D record.
- `docs/ELARA_3D_IR_AND_STUDIO_PLAN.md`: the format and the stages.
