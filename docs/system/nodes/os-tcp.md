---
kernel: elara.os.tcp
title: TCP authority
group: network
status: working
summary: Owns every TCP connection and listener, and gives programs sockets as messages.
summary_es: Es dueña de todas las conexiones y puertos de escucha TCP y ofrece sockets a los programas mediante mensajes.
summary_de: Verwaltet alle TCP-Verbindungen und lauschenden Ports und bietet Programmen Sockets in Form von Nachrichten.
related: os-network, os-dns, lib-net, tunnels-service, bin-curl, bin-tcpc
commit: 36742b3a8
---
## What it does

This is the socket interface of Elara OS. A program opens a connection, listens, sends and closes by messaging this kernel, and gets results, data and close notices back as messages on a worker of its own.

## How it works

One worker, `tcp_ingress`, owns all connections and listeners. Requests from programs, segments parsed by [[os-network]] and timer ticks all arrive there, so no state is ever changed from two sides.

**Sending.** Bytes are copied into the connection's 64 KiB send buffer, cut to the peer's segment size and kept until they are acknowledged. The resend timeout follows the measured round trip. After eight resends without progress the connection is reset and its owner told.

**Receiving.** In-order data goes straight to the owner's message queue. When that queue is full, the bytes wait in a 64 KiB ring and the window offered to the peer shrinks by as much. Up to three blocks received ahead of a gap are kept.

**Ending.** A process that exits has its listeners freed and its connections closed in order. The kernel learns of it through a process notice from [[os-entry]].

The 100 ms timer runs only while some connection needs it.

## Talk to it

All requests go to `elara.os.tcp`, worker 1. Put your own process id and a worker number in the reply fields; that worker must admit `elara.os.tcp` in its `acl`.

| You send | You get back |
| --- | --- |
| `TcpConnectRequest` | `TcpConnectResult` with the connection id, once the handshake ends or fails |
| `TcpSendRequest`, at most 1460 bytes | `TcpSendResult` with the free space left in the send buffer |
| `TcpListenRequest` | `TcpListenResult`, then a `TcpAcceptedEvent` per client |
| `TcpCloseRequest` | `TcpCloseResult` |

Data arrives as `TcpRecvEvent`, the end of a connection as `TcpClosedEvent`. Host names must be resolved first with [[os-dns]]; TLS is the program's own work, with [[lib-curl]] or [[lib-http]].

Three optional requests help servers. `TcpRecvFlowRequest` limits how far delivery runs ahead of what you report as consumed, or holds new connections without delivering anything. `TcpHandoffRequest` then gives a connection to another process; [[service-remote-desktop]] and [[service-http-server]] work this way. `TcpPeerRequest` asks which local process, with its owner, is at the other end of a loopback connection. Every loopback client has the address 127.0.0.1, so this is how a loopback-only server can tell its clients apart and limit them per user. Only the connection's owner is answered, and for a connection that is not loopback the answer says so.

For a client, [[lib-net]] wraps all this in a socket with a send queue and can route it through a tunnel.

## Good to know

- An `ok` send result means "buffered", not "received by the peer". A `busy` result means **nothing** was queued: send the same bytes again. If you gave a reply route, a later result with status `space` says when.
- Programs may listen on loopback only. A listen on any other address is refused, for root too, unless the sender is on the list compiled into the system image. Today that is only [[tunnels-service]].
- Ports up to 1023 and port 5959 belong to root and the system. The one exception is compiled into the system image: the provisioning server ([[service-provisioning]]), when it is the system's own attested copy, may listen on its own privileged loopback port, so no other program can take that port first.
- Limits: 96 connections in all and 48 per process, 32 listeners in all and 8 per process, with further shares per user.
- There is no half-close: when the peer closes, so does this side.
- IPv4 only, no window scaling, no timestamps and no Nagle delay. Every send request goes out at once, so batch small writes yourself.

## Where to start

- `elara-os/TCP_SOCKETS.md`: the contract for clients, with examples.
- `elara-os/epa/io/stream/network/tcp_protocol.em@TcpConnectRequest`: messages, statuses and limits.
- `elara-os/epa/io/stream/network/tcp_authority.e@tcp_ingress`: the state machine.
- `elara-os/epa/io/stream/network/tcp_send_buffer.em@tcp_conn_resend` and `elara-os/epa/io/stream/network/tcp_recv_buffer.em@tcp_conn_recv_accept`: resending and reassembly.
