---
title: Sign in
title_es: Iniciar sesión
title_de: Anmelden
summary: From the start of the shell router to a desktop with a taskbar.
summary_es: Desde el arranque del enrutador de shell hasta un escritorio con barra de tareas.
summary_de: Vom Start des Shell-Routers bis zum Desktop mit Taskleiste.
order: 2
commit: 40117c5d4
---
The shell appears in two roles here. The **router** is the one machine-wide process at PID 3. The **session shell** is started for this session and first runs as guest. Both are the kernel `elara.os.shell`, so both are [[os-shell]] in the steps. A remote session starts in the same way, except that its window manager is started by [[service-remote-desktop]].

Nothing that belongs to the user is loaded before the password has been accepted, and the desktop is started only when the theme and Start menu are ready.

1. os-process -> os-shell | ShellBootLoginRequest | The process authority has started the router at boot and tells it to begin the console session.
2. os-shell -> os-process | ProcessPathLaunchInternalRequest | The router asks for a window manager process for this session.
3. os-process ~> os-shell | ProcessPathLaunchResult | The window manager runs. The result carries its process id.
4. os-shell -> os-display-dispatcher | WindowManagerDisplayLease | The router gives that window manager the physical screen, keyboard and mouse. It then has the session shell started in the same way as in steps 2 and 3, as guest.
5. os-shell -> os-shell | ShellBootLoginRequest | The router tells the new session shell to start and which window manager it has.
6. os-shell -> os-process | ProcessLaunchRequest | The session shell asks for the login screen.
7. app-login-standard -> os-shell | ShellOsRouteRegistration | The login screen reports its process id and the worker that takes messages.
8. os-shell -> app-login-standard | ShellLoginControl | "Registered": the login surface is active, so frames will now be shown.
9. app-login-standard -> os-shell | WidgetFrameBegin | The first frame of the form starts. Its widgets and a commit follow.
10. os-shell -> os-window-manager | WindowManagerLoginWidgetRenderRequest | The session shell passes the form on, and the window manager draws it over the wallpaper.
11. app-login-standard -> os-shell | ShellLoginSubmit | The user has typed a name and a password and pressed Enter.
12. os-shell -> os-process | ProcessAuthRequest | The session shell checks that this is its own login screen and forwards the request.
13. os-process -> os-user | UserAuthRequest | The process authority checks that shell and login belong together, then asks the user authority about the credentials.
14. os-user -> os-process | UserAuthResult | Yes or no, with the user's id and group.
15. os-process -> os-shell | ProcessAuthResult | On yes, the process authority has already made the signed-in user the owner of the session shell. On no, the shell resets the form with a failure message and the flow continues from step 11.
16. os-shell -> app-login-standard | ShellLoginControl | "Show loading": the form gives way to the loading card.
17. os-shell -> os-filesystem | FilePosixPathRequest | The session shell, which now belongs to the user, opens that user's theme and Start menu files.
18. os-filesystem -> os-shell | FileIoDataResponse | The contents arrive in pieces. A missing file also ends the loading, so the desktop does not wait for ever.
19. os-shell -> os-process | ProcessLaunchRequest | With both loaded, the session shell asks for the desktop.
20. app-desktop-standard -> os-shell | ShellOsRouteRegistration | The desktop reports that it is ready.
21. os-shell -> os-window-manager | WindowManagerDesktopRenderRequest | The shell hides the login window and has the desktop drawn.
22. os-shell -> os-process | ProcessLaunchRequest | Only now does it ask for the taskbar and the desktop icons, so that no Start button appears without a desktop behind it.
23. app-taskbar -> os-shell | ShellAppRouteRegistration | The taskbar registers like any app and is asked to paint itself. The session is ready.
