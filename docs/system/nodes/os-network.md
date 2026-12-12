---
kernel: elara.os.network
title: Network controller
group: network
status: working
summary: Owns eth0 and loopback: Ethernet frames, ARP, DHCP, IPv4 routing and the packet filter.
summary_es: Es la autoridad de eth0 y del bucle local: tramas Ethernet, ARP, DHCP, encaminamiento IPv4 y filtro de paquetes.
summary_de: Zuständig für eth0 und Loopback: Ethernet-Frames, ARP, DHCP, IPv4-Routing und den Paketfilter.
related: os-io-chipset-stream, os-tcp, os-udp, service-network-manager, app-firewall, bin-iptables
commit: 36742b3a8
---
## What it does

Every packet that enters or leaves the machine passes through this kernel. It parses the Ethernet frames from [[os-io-chipset-stream]], builds the outgoing ones, and holds the interface address, the ARP cache, the DHCP client and the firewall.

Programs do not send packets here. They use [[os-tcp]], [[os-udp]] or [[os-dns]]; only those two transport authorities may hand it IP payloads.

## How it works

The work is split so that each piece of state has one owner:

- **Receive.** A frame arrives from the stream kernel. ARP senders are reported to the cache owner, ICMP echo requests to the interface address are answered on the spot, DHCP replies go to the interface worker, and TCP and UDP headers are parsed into integers and forwarded to the matching authority. The firewall's INPUT chain runs before delivery.
- **Send.** A TCP or UDP payload passes the OUTPUT chain and gets its headers. A destination on the interface's own subnet that has already answered ARP is sent to its own MAC address; everything else goes to the gateway's. For a neighbour not heard from yet, the address is asked for and this one packet still goes to the gateway. Addresses in 127.0.0.0/8 never reach the wire: the same worker runs INPUT and delivers them straight back to the TCP or UDP authority.
- **ARP cache.** One worker owns the 64-entry cache. Only addresses this machine asked for are learned, so an unsolicited ARP changes nothing. An unanswered lookup ends after about three seconds. Resolved addresses are also published as a neighbour table of 32 entries, oldest replaced first, which the send worker reads.
- **Interface.** One worker applies static, DHCP, up and down changes, and publishes the result in shared memory for everyone to read. A DHCP request is repeated every second and given up after six.
- **Firewall control.** One worker changes the filter table and publishes it whole; the send and receive workers only read it.

## Talk to it

Most programs only need the published records: `elara.os.network.interfaces` (lo and eth0 with address, prefix, gateway, MAC, MTU and flags), `elara.os.network.firewall` (the rules, with counters in separate records) and `elara.os.network.neighbours` (the machines on the same network that have answered).

To change the address, ask [[service-network-manager]], which also saves the setting. A direct `NetworkInterfaceConfigRequest` is taken only from a root process.

For the firewall, send a `FirewallRequest` to worker 6: append, insert, replace, delete by number or by rule, check, flush, set a policy or zero the counters. Only a root process is answered, at its own process id. [[bin-iptables]] and [[app-firewall]] are the two clients.

## Good to know

- Routing is simple: the own subnet directly, everything else through the gateway. There is no routing table and nothing is forwarded.
- While the MAC of the next hop is unknown, outgoing packets are dropped and the address is asked for; TCP resends them.
- A ping result only says that the request was handed to the stream kernel. Echo replies are not matched here. A ping to a known neighbour goes to it directly, any other through the gateway.
- The firewall has the `filter` table only, at most 64 rules, and FORWARD never sees a packet because nothing is routed. Rules are lost on restart. The connection tables hold 128 entries per direction; nothing is classed as RELATED.
- IPv4 only, one Ethernet interface, no fragmentation.
- The firewall does not decide who may listen on a public address. [[os-tcp]] and [[os-udp]] do.

## Where to start

- `elara-os/epa/io/stream/network/network_controller.e@network_ingress`: all six workers, with a note above each part.
- `elara-os/epa/io/stream/network/network_protocol.em@network_ingress_worker_id`: worker numbers, operation codes and the layout of the published records.
- `elara-os/epa/io/stream/network/neighbour_table.em@network_on_link`: the subnet test and the neighbour table.
- `elara-os/epa/io/stream/network/firewall_engine.em@firewall_filter`: verdicts, counters and connection tracking.
- `elara-os/FIREWALL.md`: which parts of iptables are covered.
