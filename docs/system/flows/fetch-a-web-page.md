---
title: Fetch a web page
title_es: Descargar una página web
title_de: Eine Webseite abrufen
summary: curl finds the address, opens a connection, encrypts inside its own process and prints the page.
summary_es: curl busca la dirección, abre una conexión, cifra dentro de su propio proceso y muestra la página.
summary_de: curl sucht die Adresse, öffnet eine Verbindung, verschlüsselt im eigenen Prozess und gibt die Seite aus.
order: 7
commit: 40117c5d4
---
This is `curl https://example.com/` from the moment the command is running. It shows how the network kernels stack: each one takes messages only from its neighbours, and the only code that touches the network device is the host's.

TLS is not a system service. The encryption code is compiled into `curl`, so the kernels below it see only encrypted bytes. A plain `http://` address skips steps 1 to 4 and the TLS part.

1. bin-curl -> os-filesystem | FileIoOpenRequest | curl opens the list of trusted root certificates before it touches the network.
2. os-filesystem ~> bin-curl | FileIoResponse | The reply carries a file handle and the size.
3. bin-curl -> os-filesystem | FileIoRequest | It reads the list in pieces of up to 64 KiB, then closes the file.
4. os-filesystem ~> bin-curl | FileIoLargeDataResponse | The certificates arrive and stay in curl's own memory.
5. bin-curl -> os-dns | DnsResolveARequest | curl asks for the address of the host. If you typed an IPv4 address, steps 5 to 17 do not happen.
6. os-dns -> os-udp | UdpBindRequest | The resolver takes a new UDP socket on a random port for this one question.
7. os-udp -> os-dns | UdpBindResult | The socket is ready.
8. os-dns -> os-udp | UdpSendToRequest | It sends the DNS question to the fixed server, port 53.
9. os-udp -> os-network | NetworkSendIpRequest | The UDP authority adds its header and passes the datagram down.
10. os-network -> os-io-chipset-stream | StreamIoRequest | The firewall's OUTPUT chain agrees, and the packet becomes an Ethernet frame for the gateway.
11. os-io-chipset-stream -> host | | The frame leaves Elara OS, and the host writes it to its network device.
12. host ~> os-io-chipset-stream | StreamIoPacketResult | The host's receive thread pushes the answer in as soon as it arrives. Nothing polls for it.
13. os-io-chipset-stream -> os-network | StreamIoPacketResult | The stream kernel checks that the host sent it, and forwards the frame.
14. os-network -> os-udp | UdpDatagramReceived | The headers are read, the INPUT chain runs, and the datagram goes to the UDP authority.
15. os-udp -> os-dns | UdpRecvEvent | The socket's owner gets the datagram.
16. os-dns ~> bin-curl | DnsResolveAResult | The answer matches the question, and curl gets the first IPv4 address.
17. os-dns -> os-udp | UdpCloseRequest | The socket is given back.
18. bin-curl -> os-tcp | TcpConnectRequest | curl asks for a connection to port 443.
19. os-tcp -> os-network | NetworkSendIpRequest | The TCP authority sends a SYN. It travels down through the stream kernel and the host, as in steps 10 and 11.
20. os-network -> os-tcp | TcpSegmentReceived | The server's SYN and ACK come back the same way. The TCP authority acknowledges them.
21. os-tcp ~> bin-curl | TcpConnectResult | The connection exists, and curl gets its id.
22. bin-curl -> lib-curl | | Inside curl's own process, the TLS client builds its first handshake message. This is a function call, not a message to another kernel.
23. bin-curl -> os-tcp | TcpSendRequest | The handshake bytes go out like any other data.
24. os-tcp ~> bin-curl | TcpRecvEvent | The server's reply arrives in pieces of at most 1460 bytes.
25. bin-curl -> lib-crypto | | curl checks the certificate chain against the list from step 4, agrees on keys and encrypts the HTTP request.
26. bin-curl -> os-tcp | TcpSendRequest | The encrypted request is sent. The TCP authority keeps a copy until the server has acknowledged it.
27. os-network -> os-tcp | TcpSegmentReceived | The page comes in, segment by segment. Lost or reordered segments are repaired here.
28. os-tcp ~> bin-curl | TcpRecvEvent | curl gets the bytes in order, decrypts them and takes the HTTP response apart.
29. bin-curl ~> bin-bash | CommandStdoutEvent | The page goes to whoever started curl, here the shell, in pieces of up to 512 bytes.
30. bin-curl ~> bin-bash | CommandExitEvent | curl reports its exit code.
31. bin-curl -> os-process | ProcessTerminateRequest | It asks to be ended. It never closed the connection itself.
32. os-entry -> os-tcp | ProcessLifecycleEvent | The TCP authority hears that the owner is gone, and closes what is left of the connection.
