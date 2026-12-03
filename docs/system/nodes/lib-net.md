---
library: lib/net
title: lib/net
group: libraries
status: working
summary: A TCP client socket that can go through an Elara tunnel, and a check for Tor.
summary_es: Un socket TCP de cliente que puede pasar por un túnel de Elara, y una comprobación de Tor.
summary_de: Ein TCP-Client-Socket, der durch einen Elara-Tunnel laufen kann, und eine Prüfung auf Tor.
related: os-tcp, tunnels-service, tor-service, bin-tcpc
commit: 40117c5d4
---
## What it does

Makes talking to [[os-tcp]] easier. A socket here queues what you send, hands it over only as fast as TCP accepts it, and can be pointed at a named tunnel of [[tunnels-service]] instead of at the server. `elara-os/epa/lib/net/tor_status.em@tor_status_read` tells an app whether [[tor-service]] is running and where it listens.

## Talk to it

`ns_alloc` makes a socket and `ns_rq_base` gives it its own range of request ids. Open it with `ns_connect` or `ns_connect_route`, then pass your worker's TCP events to `ns_on_connect_result`, `ns_on_send_result` and `ns_on_closed`. Send with `ns_send`, read with `ns_recv_copy`, report what you used with `ns_consumed` and finish with `ns_close`. For Tor there is one call, `tor_status_read`.

## Good to know

With a tunnel, the address you pass is ignored: the tunnel always leads to its own far end. `ns_send` queues everything or nothing, so check its result. The status records of both optional apps are believed only when the system confirms who wrote them. [[bin-tcpc]] is a short example of the socket.
