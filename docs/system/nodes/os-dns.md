---
kernel: elara.os.dns
title: DNS resolver
group: network
status: working
summary: Turns a host name into one IPv4 address for any program that asks.
summary_es: Convierte un nombre de host en una dirección IPv4 para cualquier programa que lo pida.
summary_de: Löst für jedes Programm, das fragt, einen Hostnamen in eine IPv4-Adresse auf.
related: os-udp, os-entropy, bin-dig, bin-curl
commit: 36742b3a8
---
## What it does

Programs ask this kernel for the address of a host name. It is an ordinary client of [[os-udp]] that speaks DNS itself; the host computer's resolver is not involved.

## How it works

The resolver handles one query at a time and keeps up to 16 more waiting.

1. A request is checked and queued. Its reply route must be the sender's own process.
2. The resolver takes random bytes from [[os-entropy]] for the transaction id and source port, and binds a fresh UDP socket on that port.
3. It sends one A query to 8.8.8.8, port 53.
4. An answer counts only if it comes from that address to that socket, with the right id and exactly the question that was asked. The first A record wins.
5. The requester gets its result, the socket is closed and the next query starts.

A timer that ticks once a second ends a query after five ticks.

## Talk to it

Send `DnsResolveARequest` to `elara.os.dns`, worker 1, with your process id, the worker that should get the answer, a request id, the name and its length. One `DnsResolveAResult` comes back with a status (ok, error, timeout, busy or no record) and the address as four numbers. The receiving worker must admit `elara.os.dns`.

If the user typed a dotted address, skip the resolver and connect directly, as [[bin-curl]] does.

## Good to know

- Each process may have one request active or waiting. A second one is answered `busy`. Each user may have four.
- The DNS server is a constant in the source. Neither DHCP nor the network settings change it.
- Nothing is cached, and there is no hosts file. Every request goes to the network; [[tunnels-service]] keeps its own short cache for that reason.
- Only A records: no IPv6, MX or TXT. Names are at most 128 bytes, and an empty name resolves a built-in default.
- If no random bytes are available yet, early in the boot for example, the query waits for them and may time out.

## Where to start

- `elara-os/epa/io/stream/network/dns_authority.e@dns_build_host_query`: query building, answer parsing and the queue.
- `elara-os/epa/io/stream/network/dns_protocol.em@DnsResolveARequest`: the two messages a client needs.
- `elara-os/epa/app/cli/dig/`: the smallest client.
