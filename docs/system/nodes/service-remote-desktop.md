---
kernel: elara.service.remote_desktop
title: Remote desktop
group: services
status: partial
summary: A prototype that gives each remote client its own desktop session and sends it drawing commands.
summary_es: Un prototipo que da a cada cliente remoto su propia sesión de escritorio y le envía órdenes de dibujo.
summary_de: Ein Prototyp, der jedem entfernten Client eine eigene Desktop-Sitzung gibt und ihm Zeichenbefehle sendet.
related: os-window-manager, os-shell, os-tcp, tunnels-service
commit: 40117c5d4
---
## What it does

A client program on another computer gets a full Elara desktop, starting at the login screen. The service does not send pictures of the screen: it passes on the window manager's drawing commands and the client draws them. Keys and pointer movements travel the other way.

## How it works

One program has two roles:

- **Listener.** The process started at boot listens on port 5959. For each client it launches another copy of itself and hands it the connection. [[os-tcp]] holds the client's first bytes until then.
- **Relay.** The new process serves that one client. After the client's hello it launches a separate [[os-window-manager]] and asks [[os-shell]] for a session on it. The acknowledgement goes out as soon as the login screen exists.

From then on the relay is the only writer on the connection. Drawing data, replies and assets such as the wallpaper go through one queue, one send at a time. When a whole frame does not fit, it is dropped, because the next one repaints everything. When the client leaves, its session ends and the window manager with it.

## Talk to it

The wire format is a stream of messages, each with a 32-bit length, a 32-bit tag and the fields. The client begins with a hello that carries the protocol version; a server with another version refuses it. After the acknowledgement the client may send input events and ask for assets by hash, and it receives drawing frames.

The existing client is `ElaraUiService`, a Vulkan program for the host computer. There is no client for Elara OS itself.

## Good to know

- It is a prototype and listens on loopback only. [[tunnels-service]] can put TLS in front of it.
- At most 16 clients at once, of which 8 may still be at the login screen. A login must be finished within two minutes.
- The message types are copied by hand on both sides. Change them together.
- There is no orderly stop: a stop request is answered with an error.

## Where to start

- `elara-os/epa/app/service/remote_desktop/entry.e@remote_desktop_listener_ingress`: listener, relay and the send queue.
- `elara-os/epa/app/service/remote_desktop/remote_desktop_protocol.em@RemoteDesktopHello`: the wire protocol.
- `docs/ELARA_REMOTE_RENDER_IR.md`: the drawing commands and assets.
