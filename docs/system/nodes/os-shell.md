---
kernel: elara.os.shell
title: Shell (session router and session shell)
title_es: Shell (enrutador y shell de sesión)
title_de: Shell (Router und Sitzungs-Shell)
group: session
status: working
summary: Starts each session's login and desktop, launches apps, and passes input and window content between apps and the window manager.
summary_es: Inicia el acceso y el escritorio, lanza aplicaciones y lleva la entrada y el contenido de las ventanas entre ellas y el gestor de ventanas.
summary_de: Startet Anmeldung und Desktop, öffnet Apps und vermittelt Eingaben und Fensterinhalte zwischen Apps und Fenstermanager.
related: os-window-manager, app-login-standard, app-desktop-standard, app-taskbar, os-process, app-model, service-desktop-manager-registry
commit: 36742b3a8
---
## What it does

The shell is the coordinator between a user's programs and the rest of the system. It is not a command line: that is [[bin-bash]].

The same kernel source is built twice and runs in two roles, both under the name `elara.os.shell`:

- **The shell router** is one process at PID 3. It belongs to the whole machine and to no user. It starts the console session, keeps the table of all sessions (local and from [[service-remote-desktop]]), forwards messages to the right session, creates command sessions for terminals, and publishes each user's language choice.
- **A session shell** is one process per login session, with a PID given at run time. It starts as the guest user and becomes the signed-in user's process after authentication. It owns everything that belongs to that session: login, desktop, taskbar, apps, clipboard, theme, Start menu, calendar store and desktop preferences.

The router build leaves out the workers that only make sense for a user.

## How it works

At boot the router asks [[os-process]] for a window manager, gives it the physical screen through [[os-display-dispatcher]], then starts a session shell. That shell launches the session's login, normally [[app-login-standard]]. After a successful sign-in it loads the user's theme and Start menu, and only then launches the session's desktop, normally [[app-desktop-standard]], with [[app-taskbar]] and [[app-desktop-layout]] beside it. The flow `sign-in` shows the messages.

### Login/desktop pairs

Which login and which desktop a session runs comes from its **pair**, an installed entry in the table of [[service-desktop-manager-registry]]. The shell never names a program path: it asks [[os-process]] to launch "this session's login" or "this session's desktop" with the pair's slot in the table, and the process authority looks up the image. It then admits the desktop by that role, not by a kernel name.

- The console runs the pair flagged default, or the one picked with the login screen's pair button (`ShellLoginPairSelect`). The shell takes that choice only from its own login, only on the console, and only while nobody is signed in and no sign-in is being judged. If the new pair has another login program, the running login is ended and the new one started. The console's choice is published for other kernels to read.
- A remote session runs the pair its client named, which [[service-remote-desktop]] checked and published for the session.
- The pair slot goes with every sign-in, so [[os-user]] can refuse an account that is locked to another pair. A sign-in with a virtual account carries its name into the session's user record next to the real account, and apps can show the name the person logged in with.
- A **single-app** pair (such as [[app-desktop-app]] or [[app-mvc-app]]) gets no taskbar and no desktop layout: its desktop is drawn full screen, without a frame, as the whole interface.
- A **handheld** pair ([[app-desktop-mobile]]) has no taskbar either. Its desktop sends Home and Back to the shell, which has the window manager put app windows away, and it gets the list of running apps for its recents screen.

From then on one worker, `shell_os_message_dispatch_ingress`, takes nearly all traffic and routes each type to its handler:

- An app registers itself. The shell stores its process, worker and preferred window rectangle and answers with a paint request.
- Widget frames from the app are checked against that registration and passed to the session's [[os-window-manager]].
- Input from the window manager goes the other way: to login while login is showing, otherwise to the taskbar, the active app or the desktop.

Separate workers own the slower jobs, such as file loading, settings, the calendar and crash reports, so they do not hold up input.

## Talk to it

Find your shell with `shell_route_target_pid()`: it returns your session's shell, or the router while that is not available. Send `ShellAppRouteRegistration` once with your worker id and window size. The reply is a `ShellAppPaintRequest` to that worker; answer it with a widget frame. Set the raw-input flag in the registration if you want keys and pointer events as `ShellInputEvent`.

To read session data (user, theme, clipboard, Start menu), use the settings client in `elara-os/epa/app/shell/session_settings_client.em@session_settings_client_start`. It fetches a session token, reads each record in 512-byte pieces and is told when a record changes.

To launch an app by key, send `ShellAppKeyLaunchRequest`. The shell takes it from the desktop, the taskbar and the desktop icons; any app in the session may open the assistant this way.

An app that finds none of its layouts fits the session's display sends `ShellAppDisplayUnsupported` before it ends; the shell has the window manager tell the user. Root can send every session shell `ShellSessionEndRequest` (the [[bin-logoutall]] command): the desktop ends like a sign-out and the login shows that the system is being updated.

## Good to know

- A registration that arrives before its session is known is kept and retried every 50 ms, up to 20 times.
- The session table holds 32 sessions.
- Closing an app's main window ends the process; closing another of its windows only removes that window.
- Without the raw-input flag an app gets widget events but no `ShellInputEvent`.
- Ctrl+Alt+Esc ends the desktop session and returns to the login screen.
- A power request first asks [[os-filesystem]] to shut down. The machine is only switched off after it reports a safe state. Only the default shell may start that, so the desktop's power dialog sends its request there.
- A session shell tells the router when its desktop has registered, so a remote session's record shows that its user has logged in and the relay does not end it at its login deadline.
- The pair selection lasts until another is made or the machine restarts; signing out returns to the selected pair's login.

## Where to start

- `elara-os/epa/app/shell/routines.em@shell_input_event`: the handlers for almost every message.
- `elara-os/epa/app/shell/routers.em@shell_os_message_router`: the short table from message type to handler.
- `elara-os/epa/app/shell/shell_input_protocol.em@ShellAppRouteRegistration`: the messages apps use.
- `elara-os/epa/app/shell/routines.em@shell_session_pair_slot` and `elara-os/epa/app/shell/routines.em@shell_login_pair_select`: which pair a session runs, and the login screen's choice.
- `elara-os/DESKTOP_MANAGER_PAIRS.md`: the design of pairs, display agreement and the handheld desktop.
- `elara-os/epa/app/shell_router/entry.e@ELARA_OS_SHELL_ROUTER_BUILD`: how the router build is made from the same source.
