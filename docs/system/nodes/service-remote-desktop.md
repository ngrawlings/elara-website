---
kernel: elara.service.remote_desktop
title: Remote desktop
group: services
status: partial
summary: Gives each remote client its own desktop session: drawing commands out, input in, plus sound, microphone, camera and video.
summary_es: Da a cada cliente remoto su propia sesión de escritorio: órdenes de dibujo hacia fuera, entrada hacia dentro, y además sonido, micrófono, cámara y vídeo.
summary_de: Gibt jedem entfernten Client eine eigene Desktop-Sitzung: Zeichenbefehle hinaus, Eingaben herein, dazu Ton, Mikrofon, Kamera und Video.
related: os-window-manager, os-shell, os-tcp, tunnels-service, service-desktop-manager-registry, bin-mediacap, bin-mediaplay, control-panel-sound, control-panel-policy, service-indexed-records
commit: 36742b3a8
---
## What it does

A client program on another computer gets a full Elara desktop, starting at the login screen. The service does not send pictures of the screen: it passes on the window manager's drawing commands and the client draws them. Keys, pointer and touch input travel the other way.

The same connection carries media for the session's programs: sound to the client's speakers, the client's microphone and camera, and video streams that the client decodes and shows inside a window.

## How it works

One program has two roles:

- **Listener.** The process started at boot listens on port 5959. For each client it launches another copy of itself and hands it the connection. [[os-tcp]] holds the client's first bytes until then.
- **Relay.** The new process serves that one client. After the client's hello it launches a separate [[os-window-manager]] and asks [[os-shell]] for a session on it. The acknowledgement goes out as soon as the login screen exists.

**Pairs and screen size.** The hello names the login/desktop pair the client wants and describes its screen: size, density, whether it can be turned, and whether it is a touch screen. The relay looks the pair up in [[service-desktop-manager-registry]] and accepts it only if it is flagged for remote use. It then fits the pair's display modes into the client's screen, at most 1920 pixels a side, and starts the session's window manager at that size. The agreed display is published for the session, so a desktop can lay itself out for a phone or a monitor. Every acknowledgement, a refusal included, lists the pairs a client may choose, with their modes.

From then on the relay is the only writer on the connection. Drawing data, replies, assets such as the wallpaper, and media go through one queue, one send at a time. When a whole frame does not fit, it is dropped, because the next one repaints everything. When the client leaves, its session ends and the window manager with it.

**Media.** A program of the session sends `RemoteMediaRequest` to its relay's media worker, which it finds through a session record.

- **Microphone and camera.** The relay asks the client, and the client's user decides: a client not started with permission for that device answers "denied" and reads nothing. The feed goes only to the process that asked. One feed of each kind per session; its holder must renew a lease, or the relay stops the feed, so a program that exits cannot leave a microphone running.
- **Sound out.** Up to eight playback streams at once, mono, stereo or 5.1. The client mixes them into the output it has. Each stream may send up to a byte position the client grants and raises as it plays, so a slow client is never flooded. The session has one volume and mute, which the Sound page of the Control Panel ([[control-panel-sound]]) sets.
- **Video.** The window manager marks a rectangle in a window; the program sends the video file's bytes as they are, and the client decodes and paints them there. The machine decodes nothing. Up to two streams per session.
- **Codecs.** Raw PCM is the default for sound; IMA ADPCM, a quarter of the size, can be used when the client offers it.

**Policy.** An installation can deny sound out, microphone, camera, video or compressed audio for every session ([[control-panel-policy]]). The relay reads that policy from [[service-indexed-records]], denies everything until it has read it, answers a denied start with `policy`, and stops running streams of a kind that becomes denied.

## Talk to it

The wire format is a stream of messages, each with a 32-bit length, a 32-bit tag and the fields. The client begins with a hello that carries the protocol version (4 today), the pair's name and its screen; versions 2 and 3 are still accepted, with a default screen of 1280x720. The answer is ok or a refusal: wrong version, no session, pair unavailable or display unsupported. After the acknowledgement the client may send input events, its media capabilities and media frames, and ask for assets by hash; it receives drawing frames and media.

Inside the system, programs use the media messages above; [[bin-mediacap]] and [[bin-mediaplay]] are small working examples, and [[app-gallery]] and [[app-browser]] play video this way.

The existing client is `ElaraUiService`, a Vulkan program for the host computer. There is no client for Elara OS itself.

## Good to know

- It listens on loopback only. [[tunnels-service]] can put TLS in front of it.
- At most 16 clients at once, of which 8 may still be at the login screen. A login must be finished within two minutes. A new client can push out one that has waited a full minute without logging in, never one that has logged in.
- Local programs are told apart by the process that connected: one user may hold two clients at the login screen, the tunnel service four, root any number.
- The message types are copied by hand on both sides. Change them together.
- Media has been run end to end through a TLS tunnel, but not everything: real microphone and webcam capture, lease expiry and more than two sound streams at once are still unchecked (`elara-os/REMOTE_MEDIA.md` lists them). On the slow test machine sound arrived with gaps.
- There is no orderly stop: a stop request is answered with an error.

## Where to start

- `elara-os/epa/app/service/remote_desktop/entry.e@remote_desktop_listener_ingress`: the listener and its limits.
- `elara-os/epa/app/service/remote_desktop/entry.e@remote_desktop_send_hello_ack`: the acknowledgement and the pairs it lists.
- `elara-os/epa/app/service/remote_desktop/entry.e@remote_desktop_media_ingress`: feeds, playback, video and the policy.
- `elara-os/epa/app/service/remote_desktop/remote_desktop_protocol.em@RemoteDesktopHello`: the wire protocol.
- `elara-os/epa/app/service/remote_desktop/remote_media_protocol.em@RemoteMediaRequest`: the media messages.
- `elara-os/REMOTE_MEDIA.md` and `docs/ELARA_REMOTE_RENDER_IR.md`: media, and the drawing commands and assets.
