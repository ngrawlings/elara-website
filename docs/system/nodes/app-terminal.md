---
kernel: elara.app.terminal
title: Terminal
group: apps
status: working
summary: A terminal window: asks for a shell session, interprets escape codes into a grid of cells, and sends your keys to the shell.
summary_es: Una ventana de terminal: pide una sesión de shell, convierte los códigos de escape en una cuadrícula de celdas y envía tus teclas al shell.
summary_de: Ein Terminalfenster: Es fordert eine Shell-Sitzung an, setzt Escape-Codes in ein Zellenraster um und schickt deine Tasten an die Shell.
related: app-model, bin-bash, os-shell, os-window-manager, command-model, lib-edit
app: terminal
commit: 40117c5d4
---
## What it does

Shows a running [[bin-bash]] and lets you type into it. It is also the reference for showing large amounts of text in a window.

## How it works

**The session.** The app does not start the shell process. It sends `WindowManagerShellSessionRequest` to [[os-window-manager]], which records who really asked and forwards the request. The session service in [[os-shell]] launches `bash` as that user and answers with `ShellSessionReady`: a session id and a secret token. Every key goes back as `ShellSessionInput` with that token. Output arrives as `ShellSessionOutput`, and the end as `ShellSessionExit`.

**The screen.** Each output byte runs through a VT100/ANSI interpreter, the only code that may change the grid. It marks the rows it touched. After a burst of output the app copies the grid into one block and hands it to the window manager, which draws the characters. Widgets carry only the window frame and the right-click menu (see [[app-model]]).

**Selection and clipboard.** A selection runs between two cell borders. Copy reads the characters back out of the grid and puts them in the session clipboard, which the shell keeps for every app of the same login.

## Talk to it

A program running inside it just prints text and escape codes; see [[command-model]]. To embed a shell in your own app, use the same session messages. The dispatch worker in `entry.e` shows which senders to accept.

## Good to know

- The grid is at most 240 by 68 cells. Resizing crops or pads rows; lines are not wrapped again.
- There is no scrollback.
- The alternate screen only clears the grid on entry and exit. The previous screen does not come back.
- Delete sends the same byte as Backspace.
- A character that needs a combining mark is shown only if it exists as a single code point.
- Window titles set by programs are read and ignored.

## Where to start

- `elara-os/epa/app/terminal/terminal_vt.em@terminal_vt_feed_byte`: the escape code interpreter.
- `elara-os/epa/app/terminal/entry.e@terminal_state_ingress`: the session and the window.
- `elara-os/epa/io/frame/window/terminal_grid_protocol.em@WindowManagerTerminalGridBlob`: the cell grid any app can send.
