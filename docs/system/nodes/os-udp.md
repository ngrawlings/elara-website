---
kernel: elara.os.udp
title: UDP authority
group: network
status: working
summary: Owns UDP ports: binds sockets, sends datagrams and delivers the ones that arrive.
summary_es: Es dueña de los puertos UDP: asigna sockets, envía datagramas y entrega los que llegan.
summary_de: Verwaltet die UDP-Ports: bindet Sockets, sendet Datagramme und stellt eintreffende zu.
related: os-network, os-dns, os-tcp
commit: 40117c5d4
---
## What it does

It gives programs UDP sockets over IPv4. Its main user today is the resolver, [[os-dns]].

## How it works

One worker keeps one table of sockets. A bind request gets a fixed port, or a random one from 49152 to 65535 when it asks for port 0. To send, the kernel writes the UDP header and passes the datagram to [[os-network]], which fills in the checksum once it knows the source address. Arriving datagrams come back from the same kernel already parsed, and go to the process and worker that made the bind.

A client socket on a random port receives from the network only what looks like a reply: the source must be an address and port it has sent to recently. The last four peers are remembered. A socket on a port you chose yourself receives loopback datagrams only, unless the program is on the same public-listener list that [[os-tcp]] uses.

## Talk to it

Send to `elara.os.udp`, worker 1:

1. `UdpBindRequest` with your reply route. `UdpBindResult` returns the socket id and the port.
2. `UdpSendToRequest` with that id, an address, a port and up to 1472 bytes. `UdpSendToResult` says whether it was accepted for sending.
3. Wait for `UdpRecvEvent` on the worker you named in the bind.
4. `UdpCloseRequest` frees the port.

## Good to know

- There are 96 sockets in all, at most 16 per process and 32 per user.
- Nothing tells this kernel that a process has ended. Sockets of ended processes are cleared before each new bind.
- If your queue is full, the datagram is lost, as UDP allows.
- Ports up to 1023 are for root and the system.
- `elara-os/UDP_DNS.md` is out of date in places: checksums are written today.

## Where to start

- `elara-os/epa/io/stream/network/udp_authority.e@kernel`: the whole kernel.
- `elara-os/epa/io/stream/network/udp_protocol.em@UdpBindRequest`: messages, statuses and limits.
