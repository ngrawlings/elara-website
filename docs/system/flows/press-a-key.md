---
title: Press a key
title_es: Pulsar una tecla
title_de: Eine Taste drücken
summary: From the keyboard event on the host to the app that has the focus.
summary_es: Desde el evento de teclado en el host hasta la aplicación que tiene el foco.
summary_de: Vom Tastaturereignis auf dem Host bis zur App, die den Fokus hat.
order: 3
commit: 40117c5d4
---
Say that [[app-text-editor]] is the active window and you press a letter. The event is a small message that is mostly handed on, not copied. Two decisions are made on the way: which session has the keyboard, and which window is active.

The keyboard layout belongs to Elara OS. The host only reports which physical key moved.

1. host -> os-io-chipset-hid | HidInputEvent | The host puts the key's USB code, with "down", into the input kernel. The kernel confirms it at once and accepts such events only from the host.
2. os-io-chipset-hid -> os-display-dispatcher | HidInputEvent | Keys go to the dispatcher, which knows which session currently holds the screen.
3. os-display-dispatcher -> os-window-manager | HidInputEvent | The same message moves on to that session's window manager. Its process id is known only at run time.
4. os-window-manager -> os-window-manager | | It applies the user's layout, modifiers and dead keys. One key can produce several characters or none. An open menu, popup or Start menu may use the key, and then the flow ends here.
5. os-window-manager -> os-shell | ShellInputEvent | Otherwise the character goes to the session shell, with the process that owns the active window as target.
6. os-shell ~> app-text-editor | ShellInputEvent | The shell looks up the worker the app registered and delivers the event. Only apps that asked for raw input get it.
7. app-text-editor -> os-shell | WidgetFrameBegin | The editor changes its text and sends a new frame. The flow `draw-a-window` shows what happens to it.
