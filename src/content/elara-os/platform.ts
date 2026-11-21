import type { Library, PlatformTopic, Service } from "./types";

export const platformTopics: PlatformTopic[] = [
  {
    slug: "authorities",
    title: "The authority-based design",
    summary:
      "Elara OS is a microkernel-style system written in E and compiled to EPA, the instruction set of the Elara processor. Every operating-system service is an independent program called an authority that owns exactly one resource.",
    points: [
      "Authorities share no memory. They exchange typed, bounded messages, and names look like elara.os.filesystem or elara.os.tcp.",
      "Each authority declares an ACL of allowed senders. Cross-authority routes are granted dynamically, only when both ends are registered and the route follows the authority tree.",
      "The VM stamps every message with the real sender’s process id and owner id, so a user process can never assert a uid in a payload.",
      "Sensitive senders are also bound to their launch path: the install authority acts only for the real /usr/bin/eos running as root.",
      "Global shared memory holds published status records that apps can read, such as the wall clock, under ACL rules.",
    ],
    status: "working",
    analogy:
      "A town of single-purpose offices: one owns the land registry, one the post room, one the ID desk. They only talk by posting standard forms, and a front-door guard checks that a visitor is on the list for the office they want.",
  },
  {
    slug: "boot",
    title: "Boot sequence",
    summary:
      "The host reads the virtual disk, firmware boot code finds the real kernel image on the ext4 root partition, and the OS brings up its authorities and the login screen.",
    points: [
      "The host launches from a TPM-style NVRAM image and extracts the firmware only after the virtual TPM verifies the firmware and certificate hashes.",
      "The firmware reads the GPT, registers partitions and block devices, mounts the root ext4 filesystem and streams /boot/elara/kernel.bin through block IO.",
      "The staged kernel starts runtime authorities, mounts runtime filesystems, launches HID and the shell. The shell launches the login app first, then the desktop.",
      "System components live in /elara/system/, owned by the kernel and read-only.",
      "It boots at 1280 × 720, 60 Hz, composed by the window manager.",
    ],
    status: "working",
    analogy:
      "Like a PC BIOS finding the OS on disk, except the BIOS first verifies itself against a virtual security chip, and the kernel is read through the same ext4 driver the OS uses later.",
  },
  {
    slug: "processes",
    title: "Processes",
    summary: "The process authority is the single place that launches, lists and kills programs and remembers which file each came from.",
    points: [
      "Programs are packed ELXPE001 executables. A launch opens the file through the filesystem authority, stages it, registers a PID and applies the owner chosen by the trusted launch path.",
      "Children inherit the parent’s owner. A root launch path can choose a lower-privilege owner, which is how a user’s shell is created without ever being root.",
      "Executable signatures are checked before every launch: an invalid signature is always refused, and unsigned images are allowed only under a system policy.",
      "Apps are launched by key through a manifest and launch index.",
      "A process can register a fault handler; recoverable faults can be parked and resumed.",
      "A hypervisor primitive (hvrun) runs a command isolated in a group.",
    ],
    status: "working",
  },
  {
    slug: "io",
    title: "IO authorities",
    summary: "The hardware-facing half of the OS: each resource has one authority, closest to the virtual IO chipset on the host.",
    points: [
      "Frame IO owns the display. The window manager composes windows, taskbar and pointer, and presents a final RGB24 frame to the host.",
      "HID IO routes keyboard, mouse and other input to the focused window, with layouts and dead keys applied once for every app.",
      "Block IO is the only authority that speaks in raw blocks. Partition IO reads the GPT. The filesystem authority adds ext4 and a class of kernel-owned objects that even root cannot change.",
      "Stream IO bridges framed packets to the host. The network controller, TCP, UDP and DNS authorities sit on top, with a firewall inside the network kernel.",
      "A USB channel carries devices from the host, and secure devices add a sealed AES-128-GCM channel keyed from the TPM.",
      "Recorded limits: writes of at most 512 bytes per request, no fsync, no ext4 journal yet, and no IPv6.",
    ],
    status: "working",
    analogy:
      "A shipping port: block IO is the crane that only moves containers, partition IO the yard map, the filesystem the warehouse index, and the network stack the road system with its own customs office.",
  },
  {
    slug: "registry",
    title: "Registry and policy authorities",
    summary: "The policy authorities above the IO layer decide who a user is, who may do what, and how random numbers and installs are handled.",
    points: [
      "The user authority holds the account database, verifies passwords, tracks groups and manages locked service accounts (service uids 200 to 999, people from 1000).",
      "The entropy authority mixes the host generator, the clock, a persistent seed and timer jitter, and is the only source of key material for apps.",
      "The install authority performs the file writes eos needs on kernel-owned objects, but only for root running the real eos.",
      "The hypervisor authority answers a guest’s privileged calls inside an isolated group and refuses the rest.",
      "A kernel-only owner sits above root and owns manifests, the launch index, app homes and /elara/system, read-only.",
      "The security authority is a placeholder that serves no request yet, and the browsable registry tree is a design rather than a feature.",
    ],
    status: "partial",
  },
  {
    slug: "packages",
    title: "Packages: .eos and the installer",
    summary:
      "An .eos file is one gzip-compressed tar archive holding the app and an install script, run.es, written in Elara Script. The installer applies it without dependency conflicts and records exactly what it did.",
    points: [
      "run.es is a small declarative script: bundle, name, version, kind, an elara compatibility range, and on install and on uninstall blocks with copy, register and echo.",
      "It runs in a sandbox and can touch only its own home and what the register commands expose: app, menu, service, panel and user.",
      "Versions are MAJOR.MINOR.PATCH with ranges such as >=1.2.0 <2.0.0. A dependency is installed system-wide when compatible, otherwise into the app’s own home.",
      "Archives are strictly checked before extraction: regular files only, no links, devices, .. or absolute paths.",
      "Bundles can be signed with Ed25519, with post-quantum signatures as an opt-in, and --require-signed refuses unsigned bundles.",
      "Developer tools: eos_pack, elara_dev new, build, pack and publish, and templates for GUI, LLM, command, service, 2D and 3D game apps.",
    ],
    status: "working",
    analogy:
      "A shipping container with a packing list: the list says where each item goes, and the harbour inspector checks the seals and writes down every shelf used.",
  },
  {
    slug: "updates",
    title: "Updates and recalls",
    summary: "A root-owned update service plans updates against the package server, keeps a local cache and handles security recalls. System updates are separate signed releases.",
    points: [
      "The service builds a plan request for up to eight components itself, and the server answers one transaction with dependencies, artifact URLs, hashes and install order.",
      "It mirrors the package server into a local repository two minutes after start and every fifteen minutes.",
      "Before an update, running apps are asked to close the way their close button does; nothing is force-killed.",
      "System releases are signed, monotonically numbered so they cannot roll back, and applied with an A/B kernel slot and a trial boot.",
      "A confirmed validation gap leads the server to take that version offline and issue a signed recall that devices pick up in the background.",
    ],
    status: "partial",
  },
  {
    slug: "provisioning",
    title: "Provisioning server",
    summary: "The single source of truth for software and system releases, written in E and installed like any other app.",
    points: [
      "Stores every published version forever, append-only with CRC-protected records and content-addressed blobs.",
      "Indexes by package, version, kernel id and developer certificate, and keeps a register that stops two vendors using the same kernel name.",
      "Serves publish, download, update planning, system release channels, findings and recalls over HTTP.",
      "Planned: a profile package kind so a new client can be set up from the server, with its OS channel, apps, network, hostname and account.",
    ],
    status: "partial",
  },
  {
    slug: "host",
    title: "How Elara OS runs today",
    summary: "Elara OS runs in a virtual machine on a Linux host. There is no shipping bare-metal Elara silicon yet.",
    points: [
      "The C++ host is a simple Vulkan surface that owns the display window, launches the EPA VM, services block IO against virtual drive images, injects input, proxies USB and taps the network.",
      "A Python virtual IO chipset provides raw block IO and clock routing.",
      "The libElaraParallelAssembly runtime provides the VM, the instruction set and the E compiler, with hardware-parity tests. A VHDL backend exists as a parity target.",
      "An end-user launcher and a Buildroot-based appliance ISO boot straight into the launcher in QEMU and VirtualBox. Choosing a profile from a server and getting a finished desktop is still incomplete.",
      "A front-panel window offers Config and Disk buttons before boot: core count, network adapter and the disk set.",
    ],
    status: "working",
  },
  {
    slug: "app-types",
    title: "Writing for Elara OS",
    summary: "Four user-extensible executable types, all packed EPA executables launched by the process authority and talking to authorities through typed messages.",
    points: [
      "GUI app: launched by launch key, draws widgets described as forms and receives input through an ingress router.",
      "CLI command: launched by the shell or an SSH command session, writes stdout and stderr and ends with an exit event.",
      "System service: launched by the service manager, long-lived and usually publishing bounded status.",
      "Control Panel extension: a headless tool whose state the Control Panel window draws, registered with register panel.",
      "Start with elara_dev new, or the IDE’s File › New Project wizard. There is no framework: the docs show the raw process contract plus the registration each type needs.",
      "Three speeds of change: a hot update of one app into a running VM, a native rebuild and VM restart, and a full disk rebuild that preserves accounts and data.",
    ],
    status: "working",
  },
  {
    slug: "status",
    title: "Honest status",
    summary: "What Elara OS can claim today, and what it cannot.",
    points: [
      "It boots in a VM to a login screen and desktop, with a window manager, shell, terminal, browser, IDE, firewall app, Software Centre and Control Panel.",
      "It has an authority architecture with explicit routes and VM-stamped sender identity, an ext4 authority and IPv4 networking with TCP, UDP, DNS, DHCP and a firewall.",
      "It has a package system with sandboxed install scripts, sealed app homes and signatures, and a package server and Software Centre built on it.",
      "Not yet true: the secure-update gate for a public alpha is not met, the signing roots are mock, update traffic is plain HTTP, and there is no IPv6, TLS server or real silicon.",
      "Install and file IO are slow in the VM, so large bundles take minutes.",
      "Word and Sheets are early, Studio 3D is stage 1, Local has not run on a booted OS, and Tor has only been tried on a private network.",
    ],
    status: "partial",
  },
];

export const services: Service[] = [
  {
    name: "service_manager",
    summary: "The boot-time supervisor.",
    details: [
      "Reads /etc/services.json (up to 4096 bytes and 16 services), launches boot services one at a time as their configured user and retries failures after the configured delay.",
      "Controlled by hand with the service command.",
    ],
    status: "working",
  },
  {
    name: "sshd",
    summary: "An SSH server with an interactive shell, command execution and SFTP.",
    details: [
      "Starts at boot. Config is /etc/ssh/sshd.json: port (default 22), password_authentication and public_key_authentication.",
      "A host key at /etc/ssh/ssh_host_ed25519_key is required. Per-user keys go in ~/.ssh/authorized_keys.",
      "Ed25519 only, with AES-128-CTR and HMAC-SHA256.",
    ],
    status: "working",
  },
  {
    name: "http_server",
    summary: "A simple HTTP/1.0 web server with virtual hosts, static files and dynamic routes.",
    details: [
      "Not started at boot. Start it with sudo service start http_server; it listens on port 80.",
      "Serves /var/www/<host>, then wildcard directories, then /var/www/default. A default site ships in the image.",
      "Dynamic routes run a handler binary from the document root. No HTTPS, so keep it behind the firewall unless you mean to publish it.",
    ],
    status: "partial",
  },
  {
    name: "remote_desktop",
    summary: "Each connecting client gets its own relay process, window manager and desktop session.",
    details: [
      "Starts at boot and listens on TCP port 5959.",
      "A prototype: the transport is not encrypted or authenticated, so tunnel it over SSH or firewall it.",
    ],
    status: "partial",
  },
  {
    name: "network_manager",
    summary: "Configures eth0 with DHCP or a static address and keeps the lease fresh.",
    details: [
      "Config is /etc/networking/interfaces.json: mode, address, prefix, gateway, MTU and retry seconds. Defaults are DHCP, prefix 24 and MTU 1500.",
      "The Settings › Network page and the dhcp, ip and arp commands sit on top of it.",
      "One interface plus loopback; IPv4 only.",
    ],
    status: "working",
  },
  {
    name: "update",
    summary: "Plans updates, keeps the local package cache fresh and handles security recalls.",
    details: [
      "Posts update plans to the package server, and mirrors it into /var/lib/elara/repository every fifteen minutes.",
      "Checks for recalls two minutes after start, every six hours and at each session start.",
      "Plain HTTP only today.",
    ],
    status: "partial",
  },
  {
    name: "indexed_records",
    summary: "The OS-wide durable key-value record store.",
    details: [
      "An append-only journal with CRC32C-checked frames; recovery truncates an incomplete final frame.",
      "Keys are 1 to 32 bytes and values up to 512 bytes per message. No delete or compaction yet, and the SQL layer exists only for in-memory tables.",
    ],
    status: "working",
  },
  {
    name: "desktop_manager_registry",
    summary: "Discovers which login and desktop pair is installed so the shell does not hard-code it.",
    details: ["Only the standard pair exists today; a mobile pair is deferred."],
    status: "working",
  },
];

export const libraries: Library[] = [
  { name: "archive", summary: "Deflate, gzip with CRC checks, a ZIP reader and writer, and a ustar tar reader with path validation. Powers .eos bundles, PNG, git and Office files." },
  { name: "bmp, jpeg, png", summary: "Image decoders running as their own kernels. PNG is the full decoder; JPEG header decode is confirmed." },
  { name: "browser", summary: "The web engine: HTML tree builder, CSS cascade and layout, web fonts including WOFF, SVG boxes, image loading and a script DOM bridging to EJS." },
  { name: "chart", summary: "An Excel-style chart model and renderer: clustered, stacked and 100% column and bar, line, area, pie, doughnut and scatter, with emitters to the rich-text surface and PDF." },
  { name: "claude", summary: "The Anthropic Messages API request builder, a one-request HTTPS link and an OAuth 2.0 with PKCE sign-in for the Claude Console." },
  { name: "compress", summary: "Brotli decompression for web content." },
  { name: "crypto", summary: "SHA-1, 256 and 512, AES-128 with GCM, Ed25519, P-256 and P-384, bignum, Keccak, ML-DSA-65 and SLH-DSA verification, an entropy pool and a TLS 1.2 client." },
  { name: "css", summary: "Theme CSS and a web-conformant stylesheet parser with @media." },
  { name: "edit", summary: "A shared text-buffer editing core that is UTF-8 aware, plus the per-session clipboard." },
  { name: "font", summary: "A multi-face TrueType engine with CFF support, any size, and identical numbers for measure and raster." },
  { name: "game3d", summary: "A 3D game engine with camera, mesh, scene, input, render and clock, shared by desktop and phone layouts." },
  { name: "git", summary: "Objects, packfiles with delta resolution, smart HTTP v2, push, three-way merge, Myers diff, ignore rules and config." },
  { name: "heap", summary: "A language-neutral managed heap with size-class free lists and a sliced, non-moving mark-sweep GC, shared by the JavaScript engine and the DOM." },
  { name: "http", summary: "An HTTP/1.1 message layer, an HTTPS client, URL parsing and a sans-IO server engine." },
  { name: "i18n", summary: "Locale records and plural rules, number, size, date and time formatting, collation and a 24-language catalogue loader." },
  { name: "install", summary: "Version ranges, a dependency resolver, manifest builder with a tamper rule, and the recall notice verifier. Backs eos." },
  { name: "js (EJS)", summary: "A from-scratch JavaScript engine: parser, bytecode compiler, resumable interpreter, regex, BigInt, typed arrays, Map and Set, JSON and a GC. Backs node and the browser." },
  { name: "json, ljson", summary: "A bounded, iterative parser for config files, and a streaming reader for JSON documents of hundreds of megabytes." },
  { name: "net", summary: "TCP client sockets that connect directly or through named tunnels, and Tor status for apps." },
  { name: "pdf", summary: "A PDF 1.4 writer with standard text, rectangles, paths and optional deflate. Used by Elara Word." },
  { name: "pki", summary: "Developer certificate requests, a mock developer CA and revocation requests." },
  { name: "script (Elara Script)", summary: "The lexer, parser and sandboxed interpreter for run.es install scripts." },
  { name: "ssh", summary: "SSH client and server state machines with AES-128-CTR, HMAC-SHA256 and OpenSSH key parsing." },
  { name: "store", summary: "A content-addressed blob store, append-only record files, .eos bundle signing and inspection, and developer signature verification." },
  { name: "text", summary: "UTF-8, case and normalisation, bidirectional text with Arabic shaping, punycode, regular expressions in linear time, glob and keyboard layouts." },
  { name: "ui", summary: "The UI runtime for form-built apps: tool buttons, icon painting, text areas and the rich-text, shaped-window and 3D view clients." },
  { name: "x509", summary: "A DER reader, an X.509 certificate parser, Base64 and certificate-chain validation against the root store." },
  { name: "xml", summary: "An iterative XML parser, reader and writer with HTML-aware rules." },
];
