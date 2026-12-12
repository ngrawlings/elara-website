---
kernel: org.elara.tunnels.service.v0.1.x
title: Elara Tunnels service
title_es: Servicio Elara Tunnels
title_de: Elara-Tunnels-Dienst
group: packages
app: elara-tunnels
status: working
summary: Publishes local services to the network and connects to remote ones, through encrypted tunnels.
summary_es: Publica servicios locales en la red y conecta con otros remotos mediante túneles cifrados.
summary_de: Macht lokale Dienste im Netz erreichbar und verbindet sich mit entfernten, über verschlüsselte Tunnel.
related: tunnels-panel, tor-service, os-tcp, lib-net, lib-crypto
commit: 36742b3a8
---
## What it does

Every service in Elara OS listens on loopback. This one, called `tunneld`, is the only program that [[os-tcp]] allows to listen on the network. It accepts outside connections, does the encryption and authentication, and passes the bytes to a local service. In the other direction it gives local programs a port that leads through a tunnel to another machine.

## How it works

Tunnels are defined in `/var/lib/tunnels/tunnels.json` and come up at boot. Each has a mode:

- **Server:** listens on the network, completes the handshake and only then connects to its local target.
- **Client:** listens locally, and gives each local connection its own tunnel to the remote server.

Between two Elara machines, both sides prove who they are with a shared key, with Ed25519 identities, or with both. Data then goes through one to four encryption layers of your choice, at least one of which must authenticate. A replayed, missing or reordered frame ends the session.

A server tunnel can speak standard TLS 1.3 instead, so browsers, `curl` and other ordinary clients can use it. Such a session normally ends after five idle minutes, but while the client has spoken last and the local service still owes the answer it waits up to two hours, so a slow job such as checking a large upload on [[service-provisioning]] still gets its reply.

Bytes are sent only when [[os-tcp]] is known to have room, and received bytes are reported as consumed only when the other side can take more. A slow end therefore slows the fast one, and nothing is lost.

## Talk to it

Programs do not need its messages. They connect to a client tunnel's local port, or name the tunnel in [[lib-net]], which finds the port in the published records `org.elara.tunnels.t0` to `.t15`.

Control is for [[tunnels-panel]]: `TunnelsControlRequest` to worker 1 enables, disables or restarts a tunnel, changes its layers or route, publishes it as an onion service, reloads the file or asks for a notice at the next change. The service also checks the user behind the request. New tunnels are added by editing the file and pressing Reload.

## Good to know

- Limits: 16 tunnels, 64 sessions and 8 peer keys per tunnel. One tunnel may use at most half of the sessions.
- If any part of the file is not understood, the service runs what it can and never writes the file, so nothing is lost.
- The file holds the service's identity and keys. Only its own account can read it.
- A change of layers applies to new sessions only, and both ends must match.
- Throughput is low because the cryptography runs in E: about 40 KiB per second in tests.
- A target given as a host name is looked up through [[os-dns]] when a session connects. An answer that points at this machine or at broadcast is refused: a local target must be given as an address.
- A session ends before its frame counter could repeat; a new session derives new keys.
- IPv4 and TCP only.

## Where to start

- `standalone-apps/elara-tunnels/README.md`: modes, the file format and examples.
- `standalone-apps/elara-tunnels/service/tn_session.em@tn_frame_dispatch`: framing, handshake and relaying.
- `standalone-apps/elara-tunnels/service/tn_service.em@tn_start_enabled`: start-up, the file, listeners and control.
- `elara-os/SECURE_TRANSPORT.md`: why services stay on loopback.
