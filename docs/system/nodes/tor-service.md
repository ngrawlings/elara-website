---
kernel: org.elara.tor.service.v0.1.x
title: Elara Tor service
title_es: Servicio Elara Tor
title_de: Elara-Tor-Dienst
group: packages
app: elara-tor
status: partial
summary: A Tor client written in E: a local SOCKS5 port, onion addresses and hosted onion services.
summary_es: Un cliente Tor escrito en E: un puerto SOCKS5 local, direcciones .onion y servicios onion propios.
summary_de: Ein in E geschriebener Tor-Client: lokaler SOCKS5-Port, .onion-Adressen und eigene Onion-Dienste.
related: tunnels-service, app-browser, os-tcp, lib-crypto, lib-net
commit: 40117c5d4
---
## What it does

Programs connect to its local SOCKS5 port, and their traffic leaves through a three-relay Tor circuit. It can reach `.onion` addresses and host up to two onion services itself. It has no window.

It has been tested on a private network of unmodified Tor relays only. Do not rely on it for anonymity.

## How it works

One worker runs everything, in phases that it publishes as a percentage:

1. Read `/var/lib/tor/torrc`: the directory authorities to trust, and optionally the SOCKS port and an onion service.
2. Fetch the authorities' keys, the consensus and the relay descriptions. These documents are signed and are checked.
3. Open a TLS link to the first relay, verify that relay's identity and build the circuit.
4. Accept SOCKS connections. Each one becomes a stream on the circuit.

Host names are sent to the exit relay unresolved, so [[os-dns]] never sees them. An onion address gets its own rendezvous circuit over the same link. Flow control runs end to end: bytes taken from a local client are acknowledged only once they have been packed into Tor cells.

## Talk to it

Install the package, write a `torrc`, then run `sudo service start tor`. Programs connect with [[os-tcp]] to 127.0.0.1 port 9050 and speak SOCKS5 CONNECT. First read `org.elara.tor.status`: it gives the actual address and port, the progress and a flag that says when the circuit is ready. [[lib-net]] has helpers for this, and [[app-browser]] uses them for `.onion` pages.

To publish an onion service, use the Tunnels page: [[tunnels-service]] asks this service through a shared record. Progress and the address appear in `org.elara.tor.onion.0` and `.1`.

## Good to know

- There is no built-in list of authorities. Without a `torrc` the port opens, but every connection is refused.
- It does not start at boot.
- At most 64 relays are read, far fewer than the public network has. Path choice is uniform, and the first relay is not kept between runs.
- It handles 8 streams, and one onion address at a time as a client.
- In tests it carried about 7 KiB per second.
- Keep the SOCKS port on loopback. [[os-tcp]] refuses any other listen address for this program.

## Where to start

- `standalone-apps/elara-tor/README.md`: what is covered and what is not.
- `standalone-apps/elara-tor/service/tor_client.em@tor_circuit_begin`: phases, the circuit and SOCKS streams.
- `standalone-apps/elara-tor/service/tor_hs.em@tor_hs_request` and `standalone-apps/elara-tor/service/tor_svc.em@tor_svc_configure`: onion services as client and as host.
- `standalone-apps/elara-tor/protocol/tor_protocol.em@TorServiceStatus`: the status records other programs read.
