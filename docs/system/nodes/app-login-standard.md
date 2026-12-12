---
kernel: elara.app.login_standard
title: Login screen
title_es: Pantalla de inicio de sesión
title_de: Anmeldebildschirm
group: session
status: working
app: login-screen
summary: Asks for the user name and password and hands them to the session shell.
summary_es: Pide el nombre de usuario y la contraseña y los entrega al shell de la sesión.
summary_de: Fragt Benutzernamen und Passwort ab und übergibt sie der Sitzungs-Shell.
related: os-shell, os-process, os-user, service-desktop-manager-registry
commit: 36742b3a8
---
## What it does

The login screen is the first program a session shows. It collects a user name, then a password, and sends both to its [[os-shell]]. It does not check anything itself: the shell passes the request to [[os-process]], which asks [[os-user]].

## How it works

At start the app registers with its session shell and waits. The shell replies with `ShellLoginControl` (registered) once the login surface can be shown, and only then does the app send its first widget frame. Frames sent earlier would be lost.

Each key changes the text in the app's state worker and causes a new frame. Enter moves from the name to the password, and then sends `ShellLoginSubmit`. The password text is cleared from the app's state straight after the send.

The answer is again a `ShellLoginControl`:

- **show loading** after a successful sign-in, while the theme and Start menu load;
- **reset** to start over, with a flag that shows the failure message, or one that says the session was ended for a system update and asks to log in again (sent after [[bin-logoutall]]).

The window manager draws the form and the wallpaper. It also publishes the position of each character, because this app cannot measure text and needs to turn a click into a caret position.

**Pair button.** On the console, when more than one login/desktop pair may run there, the window manager also draws a button with the current pair's name in the top right corner. A click opens a list of up to eight pairs; a click on a row sends `ShellLoginPairSelect` with that row to the shell, which decides whether to switch (see [[os-shell]] and [[service-desktop-manager-registry]]). The app only keeps the list open or closed and hit-tests the same rectangles the window manager paints; typing closes the list. A remote session never shows the button.

**Other screen sizes.** The layout was made for a 1280-wide screen. It now follows the session's width: the card is centred on wider and narrower screens and gets narrower on a phone-sized one.

## Good to know

- The user name is sent with at most 16 bytes, the password with at most 128.
- An older selector between the full desktop and a console session still exists in the messages, but it is not shown; choosing what runs after sign-in is the pair button's job.
- The text follows the system language, since no user is known yet.
- Keyboard copies are accepted as messages but do not edit the form; only `ShellInputEvent` does.
- The shutdown area in the corner works even while the loading card is shown.

## Where to start

- `elara-os/epa/app/desktop_managers/login_standard/entry.e@login_os_message_state_ingress`: layout, states and messages.
- `elara-os/epa/app/desktop_managers/login_standard/login_textbox.em@LoginTextboxBuffer`: the text field.
- `elara-os/epa/app/desktop_managers/login_standard/entry.e@login_pair_hit_test`: where a click lands on the pair button and its list.
- `elara-os/epa/io/frame/window/login_form_state.em@LoginFormState`: the window manager's side of the form.
