---
kernel: elara.os.network
title: Network controller
group: network
status: working
summary: Owns eth0 and loopback: Ethernet frames, ARP, DHCP, IPv4 routing and the packet filter.
summary_es: Es la autoridad de eth0 y del bucle local: tramas Ethernet, ARP, DHCP, encaminamiento IPv4 y filtro de paquetes.
summary_de: Zuständig für eth0 und Loopback: Ethernet-Frames, ARP, DHCP, IPv4-Routing und den Paketfilter.
related: os-io-chipset-stream, os-tcp, os-udp, service-network-manager, app-firewall, bin-iptables
commit: 40117c5d4
---
## What it does

Every packet that enters or leaves the machine passes through this kernel. It parses the Ethernet frames from [[os-io-chipset-stream]], builds the outgoing ones, and holds the interface address, the ARP cache, the DHCP client and the firewall.

Programs do not send packets here. They use [[os-tcp]], [[os-udp]] or [[os-dns]]; only those two transport authorities may hand it IP payloads.

## How it works

The work is split so that each piece of state has one owner:

- **Receive.** A frame arrives from the stream kernel. ARP senders are reported to the cache owner, ICMP echo requests to the interface address are answered on the spot, DHCP replies go to the interface worker, and TCP and UDP headers are parsed into integers and forwarded to the matching authority. The firewall's INPUT chain runs before delivery.
- **Send.** A TCP or UDP payload passes the OUTPUT chain, gets its headers and goes to the gateway's MAC address. Addresses in 127.0.0.0/8 never reach the wire: the same worker runs INPUT and delivers them straight back to the TCP or UDP authority.
- **ARP cache.** One worker owns the 64-entry cache. Only addresses this machine asked for are learned, so an unsolicited ARP changes nothing. An unanswered lookup ends after about three seconds.
- **Interface.** One worker applies static, DHCP, up and down changes, and publishes the result in shared memory for everyone to read. A DHCP request is repeated every second and given up after six.
- **Firewall control.** One worker changes the filter table and publishes it whole; the send and receive workers only read it.

## Talk to it

Most programs only need the published records: `elara.os.network.interfaces` (lo and eth0 with address, prefix, gateway, MAC, MTU and flags) and `elara.os.network.firewall` (the rules, with counters in separate records).

To change the address, ask [[service-network-manager]], which also saves the setting. A direct `NetworkInterfaceConfigRequest` is taken only from a root process.

For the firewall, send a `FirewallRequest` to worker 6: append, insert, replace, delete by number or by rule, check, flush, set a policy or zero the counters. Only a root process is answered, at its own process id. [[bin-iptables]] and [[app-firewall]] are the two clients.

## Good to know

- There is no on-link routing. Every packet that is not loopback goes to the gateway, even one for a neighbour on the same network.
- While the gateway's MAC is unknown, outgoing packets are dropped quietly; TCP resends them.
- A ping result only says that the request was handed to the stream kernel. Echo replies are not matched here.
- The firewall has the `filter` table only, at most 64 rules, and FORWARD never sees a packet because nothing is routed. Rules are lost on restart. The connection tables hold 128 entries per direction; nothing is classed as RELATED.
- IPv4 only, one Ethernet interface, no fragmentation.
- The firewall does not decide who may listen on a public address. [[os-tcp]] and [[os-udp]] do.

## Where to start

- `elara-os/epa/io/stream/network/network_controller.e@network_ingress`: all six workers, with a note above each part.
- `elara-os/epa/io/stream/network/network_protocol.em@network_ingress_worker_id`: worker numbers, operation codes and the layout of the published records.
- `elara-os/epa/io/stream/network/firewall_engine.em@firewall_filter`: verdicts, counters and connection tracking.
- `elara-os/FIREWALL.md`: which parts of iptables are covered.
