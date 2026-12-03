---
kernel: elara.os.shell
title: Shell (session router and session shell)
title_es: Shell (enrutador y shell de sesión)
title_de: Shell (Router und Sitzungs-Shell)
group: session
status: working
summary: Starts login and the desktop, launches apps, and passes input and window content between apps and the window manager.
summary_es: Inicia el acceso y el escritorio, lanza aplicaciones y lleva la entrada y el contenido de las ventanas entre ellas y el gestor de ventanas.
summary_de: Startet Anmeldung und Desktop, öffnet Apps und vermittelt Eingaben und Fensterinhalte zwischen Apps und Fenstermanager.
related: os-window-manager, app-login-standard, app-desktop-standard, app-taskbar, os-process, app-model
commit: 40117c5d4
---
## What it does

The shell is the coordinator between a user's programs and the rest of the system. It is not a command line: that is [[bin-bash]].

The same kernel source is built twice and runs in two roles, both under the name `elara.os.shell`:

- **The shell router** is one process at PID 3. It belongs to the whole machine and to no user. It starts the console session, keeps the table of all sessions (local and from [[service-remote-desktop]]), forwards messages to the right session, creates command sessions for terminals, and publishes each user's language choice.
- **A session shell** is one process per login session, with a PID given at run time. It starts as the guest user and becomes the signed-in user's process after authentication. It owns everything that belongs to that session: login, desktop, taskbar, apps, clipboard, theme, Start menu, calendar store and desktop preferences.

The router build leaves out the workers that only make sense for a user.

## How it works

At boot the router asks [[os-process]] for a window manager, gives it the physical screen through [[os-display-dispatcher]], then starts a session shell. That shell launches [[app-login-standard]]. After a successful sign-in it loads the user's theme and Start menu, and only then launches [[app-desktop-standard]], [[app-taskbar]] and [[app-desktop-layout]]. The flow `sign-in` shows the messages.

From then on one worker, `shell_os_message_dispatch_ingress`, takes nearly all traffic and routes each type to its handler:

- An app registers itself. The shell stores its process, worker and preferred window rectangle and answers with a paint request.
- Widget frames from the app are checked against that registration and passed to the session's [[os-window-manager]].
- Input from the window manager goes the other way: to login while login is showing, otherwise to the taskbar, the active app or the desktop.

Separate workers own the slower jobs, such as file loading, settings, the calendar and crash reports, so they do not hold up input.

## Talk to it

Find your shell with `shell_route_target_pid()`: it returns your session's shell, or the router while that is not available. Send `ShellAppRouteRegistration` once with your worker id and window size. The reply is a `ShellAppPaintRequest` to that worker; answer it with a widget frame. Set the raw-input flag in the registration if you want keys and pointer events as `ShellInputEvent`.

To read session data (user, theme, clipboard, Start menu), use the settings client in `elara-os/epa/app/shell/session_settings_client.em@session_settings_client_start`. It fetches a session token, reads each record in 512-byte pieces and is told when a record changes.

To launch an app by key, send `ShellAppKeyLaunchRequest`. The shell takes it from the desktop, the taskbar and the desktop icons; any app in the session may open the assistant this way.

## Good to know

- A registration that arrives before its session is known is kept and retried every 50 ms, up to 20 times.
- The session table holds 32 sessions.
- Closing an app's main window ends the process; closing another of its windows only removes that window.
- Without the raw-input flag an app gets widget events but no `ShellInputEvent`.
- Ctrl+Alt+Esc ends the desktop session and returns to the login screen.
- A power request first asks [[os-filesystem]] to shut down. The machine is only switched off after it reports a safe state.

## Where to start

- `elara-os/epa/app/shell/routines.em@shell_input_event`: the handlers for almost every message.
- `elara-os/epa/app/shell/routers.em@shell_os_message_router`: the short table from message type to handler.
- `elara-os/epa/app/shell/shell_input_protocol.em@ShellAppRouteRegistration`: the messages apps use.
- `elara-os/epa/app/shell_router/entry.e@ELARA_OS_SHELL_ROUTER_BUILD`: how the router build is made from the same source.
