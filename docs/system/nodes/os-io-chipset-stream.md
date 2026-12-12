---
kernel: elara.os.io_chipset.stream
title: Packet stream
group: network
status: working
summary: The border between Elara OS and the host’s network device: raw Ethernet frames in and out.
summary_es: La frontera entre Elara OS y el dispositivo de red del anfitrión: tramas Ethernet que entran y salen.
summary_de: Die Grenze zwischen Elara OS und dem Netzwerkgerät des Hosts: rohe Ethernet-Frames rein und raus.
related: host, os-network, app-taskbar
commit: 36742b3a8
---
## What it does

This small kernel is the only one that exchanges network frames with the [[host]]. It knows nothing about IP: it checks who is sending and how long the frame is, counts bytes and passes the frame on.

## How it works

**Out.** [[os-network]] sends a `StreamIoRequest` with a complete Ethernet frame. The kernel hands the header and the live payload bytes to the host, which writes them to its network device (a TAP or macvtap interface, or its built-in network).

**In.** The host waits on that device in a thread of its own and pushes each frame into worker 1 as a `StreamIoPacketResult`. The kernel forwards it to [[os-network]]. Nothing polls: the guest sends one `rx_poll` when its interface comes up, which starts the host's receive thread.

Two counters, `elara.os.io_chipset.stream.tx_bytes` and `.rx_bytes`, are published for anyone to read. The [[app-taskbar]] uses them for its network icon.

## Talk to it

You normally cannot and need not. Frames to send are taken only from the system's network kernel or the host, and received frames only from the host. Use [[os-tcp]] or [[os-udp]].

## Good to know

- Worker 1 must stay the first one declared, because the host pushes frames to that number.
- A payload to send is limited to 2028 bytes by the worker's mailbox. A full Ethernet frame of 1514 bytes fits.
- The byte counters are signed 32-bit values that wrap around. Compare two readings instead of trusting the total.
- Requests that break a rule are dropped with a report; there is no error reply.

## Where to start

- `elara-os/epa/io/stream/stream_io_authority.e@stream_io_ingress`: the three workers.
- `elara-os/epa/io/stream/stream_io_protocol.em@StreamIoRequest`: operation codes, message layout and the counters.
- `elara-os/cpp/src/ElaraOsStreamTap.cpp@start`: the host's side of the device.
