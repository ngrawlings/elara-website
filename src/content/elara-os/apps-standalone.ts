import type { App } from "./types";

/**
 * Standalone apps: built outside the OS tree, shipped as signed .eos bundles and never preinstalled.
 * Source: standalone-apps/*, checked against master 36742b3a8 (12 Dec 2026).
 */
export const standaloneApps: App[] = [
  {
    slug: "elara-word",
    name: "Elara Word",
    category: "Everyday",
    tagline: "A word processor with A4 print layout, DOCX save/open and PDF export.",
    summary:
      "The first standalone app project: a real paged document editor written in E. It draws A4 pages with one-inch margins on a grey desk, saves genuine DOCX files and exports PDF.",
    launch: "Start › Office › Elara Word",
    distribution: "standalone",
    features: [
      "A4 print-layout pages with a caret, typing, Enter, Backspace/Delete, arrows, Home/End, Page Up/Down and Ctrl+word moves",
      "Bold, italic, underline and strike; font size; left, centre, right and justify alignment; UTF-8 text",
      "File and Format menus with a toolbar: New, Open, Save, B, I, U, alignment, Export PDF",
      "Save writes a real DOCX and Open reads it back (paragraphs, alignment, runs and formatting)",
      "Export PDF writes a PDF 1.4 file",
      "Bundled fonts: DejaVu, Liberation Serif/Sans/Mono, Carlito and Caladea",
    ],
    status: "partial",
    statusNote:
      "A working basic word processor, verified live on an Elara OS image. It is far from industry-standard: tables, images, styles, lists, headers, spell check and undo history are all still open.",
    tasks: [
      {
        title: "Install Elara Word",
        steps: [
          "Open the Software Centre and find “Elara Word” in Discover.",
          "Click “Install”, type the admin password and click “OK”.",
          "Or, from the Terminal with a local bundle: sudo eos install word.eos",
        ],
      },
      {
        title: "Write and save a document",
        steps: [
          "Start › Office › Elara Word.",
          "Type in the page; use the B, I and U buttons and the alignment buttons.",
          "Click Save (or File › Save). Document.docx is written to your Documents folder and the status reads “Saved to Documents”.",
        ],
      },
      {
        title: "Open a saved document",
        steps: ["Click Open (or File › Open). Document.docx is read back from your Documents folder."],
      },
      {
        title: "Export to PDF",
        steps: ["Choose File › Export › PDF, or click Export PDF.", "The status reads “PDF saved to Documents”."],
      },
    ],
    limits: [
      "The file name is fixed (Document.docx and Document.pdf), so one document at a time; there is no file picker yet.",
      "No tables, images, styles, lists, headers or footers, spell check or track changes.",
      "Install is slow in the VM: a multi-megabyte bundle takes minutes to verify and longer to unpack.",
    ],
  },
  {
    slug: "elara-sheets",
    name: "Elara Sheets",
    category: "Everyday",
    tagline: "A spreadsheet with multiple sheets, a formula bar, 13 chart types and CSV export.",
    summary:
      "An early spreadsheet in E: a grid with column letters and row numbers, active cell, selection ranges, a name box and formula bar, multiple named sheets and charts built from a selection.",
    launch: "Start › Office › Elara Sheets",
    distribution: "standalone",
    features: [
      "Grid with selection ranges (A1:C4), name box and formula bar",
      "Cell values are IEEE binary64; TRUE and FALSE booleans",
      "Up to 255 named sheets with tabs and a Sheet menu: insert, delete, rename, next and previous",
      "13 chart types: column, stacked and 100% column, bar, line, stacked line, area, stacked area, pie, doughnut, scatter and scatter with lines",
      "Status bar showing Sum, Average and Count of the selection",
      "CSV export (RFC 4180) of the active sheet",
    ],
    status: "partial",
    statusNote:
      "Grid, charts and CSV export work. Formula evaluation, XLSX, Open/Save and PDF export are not available yet (those menu items say “Not available yet”).",
    tasks: [
      {
        title: "Enter data and make a chart",
        steps: [
          "Start › Office › Elara Sheets.",
          "Click cells and type values; press Enter or Tab to move.",
          "Select the data, then choose Insert › Chart and a chart type.",
        ],
      },
      {
        title: "Export a sheet to CSV",
        steps: [
          "Choose File › Export › CSV.",
          "The file is written to your Documents folder as <sheet name>.csv, for example “Sheet1.csv saved to Documents”.",
        ],
      },
      {
        title: "Manage sheets",
        steps: ["Use the Sheet menu to insert, rename, delete or switch sheets, or click a sheet tab."],
        note: "Sheet names are at most 31 characters and cannot contain : \\ / ? * [ ].",
      },
    ],
    limits: [
      "No formulas yet: the formula bar shows cell input text only.",
      "No number formats, sort or filter, or XLSX/ODS interop.",
    ],
  },
  {
    slug: "elara-studio-3d",
    name: "Elara Studio 3D",
    category: "Creative",
    tagline: "A 3D design studio where a person and Claude build scenes together, in its first stages.",
    summary:
      "Every scene is meant to be saved as a test case for the Elara 3D IR, the op stream that both the window manager’s software renderer and the remote-desktop client’s Vulkan pipeline execute. Today it has the viewport stages of the plan: a viewport, a small set of objects and click to select.",
    launch: "Launch key studio3d (no Start menu entry is registered yet)",
    distribution: "standalone",
    features: [
      "A 560 × 440 viewport with a side panel; the app sends one 3D IR record to the window manager, which rasterises it",
      "Starting scene with ground plane, box, sphere and a directional light; Lambert shading with back-face culling",
      "Orbit camera: left or middle drag orbits, right drag pans, wheel and +/− zoom, R resets",
      "Add a box (B), sphere (S) or plane tile (P); Delete removes the selection",
      "Click an object to select it; the pick is what is drawn, on the machine’s screen and in a remote session alike",
      "A ground grid under the scene",
      "Several studio windows can run side by side",
    ],
    status: "partial",
    statusNote:
      "The viewport stages of a staged plan, seen working live in November 2026. Saving and loading scenes, the outliner and properties panels, a transform gizmo and the Claude collaboration are later stages and are not shipped.",
    tasks: [
      {
        title: "Look around and add objects",
        steps: [
          "Install the org.elara.studio3d bundle from the Software Centre or with sudo eos install.",
          "Drag to orbit, right-drag to pan, scroll to zoom, or click “Reset view”.",
          "Press B, S or P (or use the buttons) to add a box, sphere or plane tile. The new object is selected.",
          "Click an object to select it, or the background to deselect. Press Delete (or click “Delete”) to remove the selection.",
        ],
      },
    ],
    limits: [
      "At most 24 objects (“Scene full”) and a 16 KB IR record.",
      "Needs a window manager that knows the 3D IR widget kind, or the viewport draws nothing.",
    ],
  },
  {
    slug: "elara-tor",
    name: "Elara Tor",
    category: "Internet",
    tagline: "A native Tor client written in E: SOCKS5 and onion services, on a private test network.",
    summary:
      "A background service that bootstraps from directory authorities, builds a three-hop circuit and carries SOCKS5 connections over it. It can reach v3 onion services as a client and host up to two. It has no GUI of its own.",
    launch: "Service: sudo service start tor",
    distribution: "standalone",
    features: [
      "Consensus and microdescriptor handling, ntor handshake, TLS 1.2 link to the guard, SENDME flow control",
      "SOCKS5 CONNECT to an IPv4 address or host name, with names resolved at the exit so DNS does not leak",
      "Onion-service client for 56-character .onion addresses",
      "Hosts up to two v3 onion services from torrc lines or from the Tunnels Control Panel page",
      "Bootstrap progress published to the system; the Browser and Elara Tunnels can use it",
    ],
    status: "partial",
    statusNote:
      "Verified on a private network of unmodified Tor relays: bootstrap in under ten seconds and intact data transfer. The public Tor network has not been tried, so it should not be used as an anonymity tool yet.",
    tasks: [
      {
        title: "Install and start the service",
        steps: [
          "Install the bundle with sudo eos install org.elara.tor-0.1.0.eos (or from the Software Centre).",
          "Create /var/lib/tor/torrc with DirAuthority lines (and optionally a SocksPort).",
          "Run sudo service start tor.",
        ],
        note: "There is no built-in list of directory authorities; without a torrc the service refuses every connection. The service is manual and does not start at boot.",
      },
      {
        title: "Browse through Tor",
        steps: [
          "Make sure the service is running.",
          "In the Browser, click the route button so it shows Tor instead of “direct”.",
          "Load a page, including .onion addresses.",
        ],
      },
    ],
    limits: [
      "Handles at most 64 relays per request, which is fine for a test network and far short of the public network’s size.",
      "No bandwidth-weighted path selection, guard persistence, circuit isolation or onion client authorisation.",
      "Throughput is VM-bound, around 7 KiB/s in tests.",
    ],
  },
  {
    slug: "elara-tunnels",
    name: "Elara Tunnels",
    category: "Internet",
    tagline: "Persistent encrypted TCP tunnels with a layered cipher stack, TLS 1.3 server tunnels and a Control Panel page.",
    summary:
      "One bundle installs the tunneld service and a Settings page called Tunnels. A tunnel is either a server (accepts, authenticates and relays to a local target) or a client (listens locally and wraps each connection in an encrypted tunnel). A server tunnel can also speak standard TLS 1.3, which is how Elara services are put on the network.",
    launch: "Settings › Tunnels",
    distribution: "standalone",
    features: [
      "Per-tunnel authentication: pre-shared key, asymmetric (ephemeral P-256 ECDH with Ed25519 identities) or hybrid",
      "One to four ordered encryption layers from aes128-ctr, aes128-gcm, sha256-ctr and hmac-sha256, with at least one authenticating layer",
      "TLS 1.3 server tunnels: ordinary clients such as curl or a web browser reach a service that itself listens only on the machine",
      "Replayed, dropped or reordered frames end the session",
      "One Ed25519 identity per service, shown as the Identity key",
      "Optional routing of a client tunnel through Elara Tor, and publishing a server tunnel as an onion service",
      "Control Panel page with Reload, tunnel pages, traffic and error counters and a cipher-stack editor",
    ],
    status: "working",
    statusNote:
      "A tested prototype: verified live on a booted guest, with data up to 1 MB through chained tunnels and the Control Panel page driven live. TLS server tunnels are how the provisioning server is reached over HTTPS. Throughput is low because the crypto runs in the VM.",
    tasks: [
      {
        title: "Install and open the page",
        steps: [
          "Install with sudo eos install org.elara.tunnels-0.1.3.eos (or from the Software Centre). The service starts straight away and at each boot.",
          "Open Start › Settings and choose “Tunnels” in the left list.",
        ],
      },
      {
        title: "Configure tunnels",
        steps: [
          "Edit /var/lib/tunnels/tunnels.json (up to 16 tunnels).",
          "In Settings › Tunnels press “Reload”.",
          "Exchange identity public keys between the two ends and use the same auth mode and cipher stack on both.",
        ],
        note: "Creating a brand-new tunnel from the GUI is not documented; adding tunnels means editing the JSON file.",
      },
    ],
    limits: [
      "At most 16 tunnels and 64 concurrent sessions; IPv4 only.",
      "Roughly 40 KiB/s through one tunnel, less with GCM or chained stacks.",
      "Existing sessions keep their old stack after an edit.",
    ],
  },
  {
    slug: "local",
    name: "Local",
    category: "Everyday",
    tagline: "Chat and shared project boards for everyone who logs in to the same machine.",
    summary:
      "An intranet for one multi-user Elara machine. A hub service owns all channels, messages and files; each user runs a client window. The hub reads each caller’s identity from the VM-stamped sender, so one user cannot impersonate another.",
    launch: "Launch key local (no Start menu entry is registered yet)",
    distribution: "standalone",
    features: [
      "A # global room, groups, and direct conversations with unread counts",
      "New group, Message, Add member and Leave",
      "Messages up to 400 bytes, with edit and delete of your own messages",
      "Attachments up to 2 MB with image thumbnails; click one to save it to ~/Downloads",
      "Project boards shared by group members: cards, columns, assignees and due dates, with drag to move",
    ],
    status: "partial",
    statusNote:
      "Chat, attachments and boards are built and host-checked in the VM, but the app has not been run on a booted Elara OS yet. Treat it as not working end to end.",
    tasks: [
      {
        title: "Install and open Local",
        steps: [
          "As an administrator run sudo eos install org.elara.local-0.1.2.eos.",
          "Each user opens Local by its launch key; add a Start menu entry by hand in ~/.config/start_menu.json if wanted.",
        ],
      },
      {
        title: "Start a conversation",
        steps: [
          "Pick a channel on the left, or click “Message” and type a user name.",
          "Type in the message box and click “Send” (Enter sends; Shift+Enter adds a new line).",
        ],
      },
    ],
    limits: [
      "Nothing leaves the machine: it is not a network chat.",
      "The hub serves the last 4096 messages across all channels; each user may hold up to 1024 of them and 256 attachments (“You hold your share; wait a bit”).",
      "Paged history, card checklists and comment threads are still to do.",
    ],
  },
  {
    slug: "provisioning-server",
    name: "Elara Provisioning Server",
    category: "System",
    tagline: "The Elara package repository: stores every published version and serves updates.",
    summary:
      "A standalone service written in E. It stores every version of every .eos bundle, indexes them, keeps a register of package and kernel ids and serves an HTTP REST API, including the update protocol and system-release channels. The first server is made by installing its bundle by hand; other machines then fetch apps from it.",
    launch: "Service: elara.service.provisioning",
    distribution: "standalone",
    features: [
      "Publish with signature check; the first signer owns a package id and versions are immutable",
      "Download by id and version or by SHA-256, streamed",
      "Update protocol that plans a whole transaction with dependencies, artifact URLs, hashes and install order",
      "System release channels, validation-gap findings, recalls and signed recall advisories",
      "Append-only, CRC-protected storage with content-addressed blobs",
      "HTTPS through an Elara Tunnels TLS tunnel in front of it; by default the server itself listens only on the machine",
      "Long upload checks can answer later: a client that asks for it gets an upload number and fetches the outcome",
      "A /healthz endpoint",
    ],
    status: "partial",
    statusNote:
      "The engine is verified against a reference planner, and the server has run live on a dedicated virtual disk; a live system-update test runs it behind an Elara Tunnels TLS tunnel. It handles one request at a time.",
    tasks: [
      {
        title: "Set up a package server",
        steps: [
          "Build the bundle with the provisioning build tool.",
          "Install it by hand with eos install <bundle> --require-signed on a machine with the network configured.",
          "Put an Elara Tunnels TLS tunnel in front of it, then check it with an HTTPS GET to /healthz through the tunnel.",
        ],
      },
    ],
    limits: [
      "No TLS of its own: HTTPS comes from the Elara Tunnels TLS tunnel in front of it.",
      "Package resolve and developer endpoints are deferred.",
    ],
  },
];
