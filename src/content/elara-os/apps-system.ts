import type { App } from "./types";

/** System, developer and security apps. Source: elara-os epa/app, master 36742b3a8 (12 Dec 2026). */
export const systemApps: App[] = [
  {
    slug: "software-centre",
    name: "Software Centre",
    category: "System",
    tagline: "Browse, install, update and remove apps, and install Elara OS system releases.",
    summary:
      "A store-style window that lists the packages in the local repository next to what is installed. It is the friendly face of the eos installer and the update service: every install requires a valid signature, and a failed update rolls back to the previous version.",
    launch: "Start › System › Software Centre",
    distribution: "bundled",
    features: [
      "Three pages: Discover, Installed and Updates, with a search box and paging",
      "One card per app showing name, version, size and an Install / Update / Installed / Local only button",
      "Update all, which works through available updates one at a time and stops at the first failure",
      "A system-update banner on the Updates page (“Elara OS update available”, “Update system”)",
      "Installs use signed .eos bundles only (--require-signed); a changed or unsigned bundle is refused",
      "Updates are remove + install with automatic rollback to the cached previous version if the new install fails",
      "Open windows of the app are asked to close first, so updates do not pull files from under a running app",
      "System-image packages cannot be removed",
    ],
    status: "partial",
    statusNote:
      "Install, update, remove and signature checks have been exercised on a live guest. Dependency prompts, vetting/score display, per-user installs and the full update manager are not built yet.",
    tasks: [
      { title: "Open the Software Centre", steps: ["Click Start, then “System”, then “Software Centre”."] },
      {
        title: "Install an app",
        steps: [
          "Open the Software Centre and select “Discover” in the left list. Optionally type in “Search apps”.",
          "Click “Install” on the app’s card.",
          "When the “Admin password” row appears, type the administrator password and click “OK”.",
          "Wait for the status line to say “Installed”. Click “Refresh” if the card has not changed yet.",
        ],
        note: "A new directory entry can be listed late; the app retries up to 12 times and then asks you to press Refresh.",
      },
      {
        title: "Update one app or all apps",
        steps: [
          "Select “Updates” in the left list.",
          "Click “Update” on a card, or “Update all” at the top of the page.",
          "Enter the admin password when asked, then “OK”.",
        ],
      },
      {
        title: "Remove an app",
        steps: [
          "Select “Installed” and click “Remove” on the app’s card.",
          "Enter the admin password and click “OK”.",
          "If it says “The app is still open: close it, then remove it again”, close the app and retry.",
        ],
      },
      {
        title: "Install an Elara OS system release",
        steps: [
          "Select “Updates”. If the banner says “Elara OS update available”, click “Update system”.",
          "Enter the admin password if asked. Apps the release changes are asked to close: save your work and close them when the toast asks.",
          "When it finishes the status line says “System updated: restart apps to use it”.",
        ],
      },
    ],
    limits: [
      "Text is English only for now.",
      "Hashing and writing inside the VM are slow: a small package installs in about 10 seconds, a multi-megabyte app can take many minutes.",
      "The list is read from a local cache that the update service re-syncs from the package server every 15 minutes. The server is set in Settings › Updates.",
      "The repository index is limited to 96 packages.",
    ],
  },
  {
    slug: "elara-ide",
    name: "Elara IDE",
    category: "Development",
    tagline: "A code editor, git client, project tracker and builder for Elara apps.",
    summary:
      "A VS Code-inspired development window for Elara OS: file explorer, tabbed editor with syntax highlighting, source control, certificate management and build output in one place. It builds Elara apps with the native E toolchain.",
    launch: "Start › Development › Elara IDE",
    distribution: "bundled",
    features: [
      "Activity bar with Explorer, Source Control, Auto Project and Certificates views",
      "Tabbed editor with line numbers, syntax highlighting, selection, clipboard, undo/redo and auto-indent",
      "New Project wizard for GUI application, LLM assistant, command line, system service, 2D game and 3D game projects; a system service project registers itself with the service manager when installed",
      "Build action that runs the project builder and shows output in a Build Output pane",
      "Source Control view driving the real git CLI: stage state, commit, pull, push and fetch",
      "Project Manager: a task tracker with status, priority, categories and filters",
      "Certificates view for developer signing identities (create, request, install, revoke, export)",
      "Command palette on Ctrl+Shift+P",
      "Auto Project and an Agents panel for AI-assisted task work",
    ],
    status: "working",
    statusNote:
      "Editor, projects, git view, build and the new-project wizard work (the wizard and Build were verified live on 2026-11-07). The Agents panel is a mock, and run/debug are planned.",
    tasks: [
      {
        title: "Create a new project",
        steps: [
          "Start › Development › Elara IDE.",
          "On the welcome screen click New Project, or choose File › New Project.",
          "Type a project name (lower-case letters and digits, up to 16) and pick a kind with Up/Down.",
          "Press Enter or click “Create”. The project is written to ~/Projects/<name> and opens in the explorer.",
        ],
      },
      {
        title: "Open an existing project",
        steps: [
          "Choose File › Open Project.",
          "Navigate with the “..” row and by clicking folders until the picker says “Project found” (the folder must contain epa_config.json).",
          "Click “Open”.",
        ],
      },
      {
        title: "Edit and save a file",
        steps: [
          "Click a file in the project tree to open it in a tab.",
          "Edit, then press Ctrl+S (or File › Save).",
          "For a new untitled tab, File › Save As asks for a file name; click “OK”.",
        ],
      },
      {
        title: "Build the project",
        steps: [
          "Open a project and a file tab, then choose Build › Build or press Ctrl+B.",
          "Read the result in the Build Output pane: “Build succeeded” or “Build failed”.",
        ],
      },
      {
        title: "Commit changes with git",
        steps: [
          "Open the Source Control view from the activity bar.",
          "Type a message in “Commit message” and click “Commit” (changes must be staged first).",
          "Use “Push”, “Pull” or “Fetch” as needed.",
        ],
        note: "If the project is not a git repository the view says “No repository in this project.”",
      },
      {
        title: "Create a developer signing identity",
        steps: [
          "Open the Certificates view.",
          "Type a name in “Name for Create / Request” and click “Create”.",
          "Note the banner “MOCK PKI: not trusted for real”.",
        ],
      },
    ],
    limits: [
      "No run or debug yet, and builds cannot be cancelled.",
      "Ctrl+B only works while a file tab is open.",
      "Scrollbars support click-to-jump only; no mouse-wheel scrolling or thumb dragging yet.",
      "The explorer tree does not refresh automatically.",
      "It needs a display of at least 800 × 440. On a phone it shows “IDE has no layout for this display.” and closes.",
      "Developer certificates come from a mock authority and are not trusted for real.",
    ],
  },
  {
    slug: "security-test-centre",
    name: "Security Test Centre",
    category: "Security",
    tagline: "Run live security probes against the running OS and see PASS / FAIL with evidence.",
    summary:
      "A self-test app. Each probe tries something an attacker or a buggy app would, such as overflowing a buffer, forging a sender identity or asking for a privileged operation, and checks that the OS stops it and carries on running.",
    launch: "Start › System › Security Test Centre",
    distribution: "bundled",
    features: [
      "About 75 active probes in 21 categories (memory overflow, out of bounds, sender identity, privilege growth, filesystem ACL and more)",
      "Each probe runs in a fresh disposable process; PASS needs exactly the expected fault and a healthy follow-up request",
      "Report and Description views for every test: evidence versus the full explanation",
      "“Run all tests”, “Run again” and “Cancel” controls, plus an Archived tests checkbox",
      "A validation-gaps scan over every installed executable",
      "Descriptor fuzzing in isolated guests (may be disabled in some builds)",
    ],
    status: "partial",
    statusNote:
      "The GUI and runner build and the host-side checks pass. Live desktop execution of the full probe set is still pending, and results describe these probes only; they are not a certification of the system.",
    tasks: [
      {
        title: "Run one test",
        steps: [
          "Start › System › Security Test Centre.",
          "Pick a category in the left list (use Previous / Next to page categories).",
          "Click a test button, for example “Write overflow” in Memory overflow, and read the result in the report pane.",
        ],
      },
      {
        title: "Run a batch of tests",
        steps: ["Click “Run all tests”. Use “Cancel” to stop."],
        note: "Whether this runs every category or only the visible one has not been confirmed.",
      },
      {
        title: "Read why a test exists",
        steps: ["Select a test, then choose the “Description” radio button. Choose “Report” to return to the evidence."],
      },
      { title: "Re-run a test", steps: ["Select the test and click “Run again”."] },
      { title: "See archived tests", steps: ["Tick “Archived tests”."] },
    ],
    limits: [
      "Reports live in app memory for the session only.",
      "Probes never exhaust host memory or trigger halt-the-system faults.",
      "Stuck probes are cleaned up after 120 seconds.",
    ],
  },
  {
    slug: "firewall",
    name: "Firewall",
    category: "Security",
    tagline: "View and edit the packet filter built into the network kernel.",
    summary:
      "An iptables-style packet filter that lives inside the network kernel, so no program can bypass it. The window opens read-only for normal users; “Unlock” restarts it with administrator rights.",
    launch: "Start › System › Firewall",
    distribution: "bundled",
    features: [
      "INPUT and OUTPUT chains, rules tried in order, then the chain policy (ACCEPT or DROP)",
      "Match on protocol, interface, source and destination address, ports or ranges, and connection state (NEW, ESTABLISHED, RELATED)",
      "Targets: ACCEPT, DROP, REJECT and LOG",
      "Per-rule and per-chain packet and byte counters refreshed every second",
      "Move up, move down, delete, flush and zero-counters controls",
      "Connection tracking for the state match",
      "An iptables command-line twin (iptables -A, -I, -D, -R, -C, -F, -P, -Z, -L, -S)",
    ],
    status: "working",
    statusNote: "Rule matching is unit-tested against an iptables oracle. Rules do not survive a reboot yet.",
    tasks: [
      {
        title: "View the rules",
        steps: [
          "Start › System › Firewall. A normal user sees “Read-only: Unlock to change”.",
          "Choose INPUT or OUTPUT in the “Chain” dropdown.",
        ],
      },
      {
        title: "Unlock to change rules",
        steps: [
          "Click “Unlock”. The status says “Asking gsudo for root…”.",
          "In the “Run as root” window enter your password and click “Launch”.",
          "The Firewall reopens with “Administrator: changes allowed”.",
        ],
      },
      {
        title: "Add a rule",
        steps: [
          "In “Add a rule”, choose Chain, Target, Protocol and Interface; fill Source, Destination and ports as needed (empty means any).",
          "Click “Add rule”. The status shows “Rule added”, or an error such as “Ports need TCP or UDP”.",
        ],
        note: "The table holds up to 64 rules.",
      },
      {
        title: "Change the default policy",
        steps: ["Pick ACCEPT or DROP in the policy dropdown and click “Set policy”."],
      },
      {
        title: "Reorder or delete a rule",
        steps: ["Click a rule in the table, then “Move up”, “Move down” or “Delete rule”."],
      },
    ],
    limits: [
      "At boot the table is empty and every policy is ACCEPT; rules are lost on reboot.",
      "No nat or mangle tables, user-defined chains or negated matches.",
      "Connection tracking has no timeouts and nothing is classified RELATED yet.",
    ],
  },
  {
    slug: "run-as-root",
    name: "Run as root (gsudo)",
    category: "Security",
    tagline: "The small window that asks for your password before an app gets administrator rights.",
    summary:
      "Elevation to administrator in Elara OS is always explicit. You either run a command with sudo in the Terminal, or an app opens the “Run as root” window. Both check that your account is listed in /etc/sudoers, authenticate your password and only then ask the process authority to launch the target as root.",
    launch: "Opens automatically, for example from the Firewall’s “Unlock” button",
    distribution: "bundled",
    features: [
      "“Run as root” window with Target, Password and Status fields and a Launch button",
      "Checks the sudoers file and authenticates against the user registry",
      "The full path of the program to be run is shown, wrapped over several rows, never shortened",
      "Launch tokens are single-use",
      "Clear status messages: “Not sudoer”, “Bad password”, “Launched as root”",
      "Several wrong passwords in a row lock the account for a while; the user authority enforces this, not the window",
      "The same flow is used by sudo in the Terminal and by the Software Centre’s Admin password row",
    ],
    status: "working",
    statusNote: "Used live by the Software Centre and the Firewall.",
    tasks: [
      {
        title: "Elevate an app that offers Unlock",
        steps: [
          "Click the app’s “Unlock” button, for example in the Firewall.",
          "In “Run as root”, type your password in “Password” and click “Launch”.",
          "“Status” shows “Launched as root”.",
        ],
      },
      {
        title: "Run a command as root in the Terminal",
        steps: [
          "Open the Terminal, type sudo <command> (for example sudo iptables -L) and press Enter.",
          "At “[sudo] password:” type your password.",
        ],
      },
    ],
    limits: [
      "User names are limited to 16 bytes and passwords to 128 bytes.",
      "Adding a user to /etc/sudoers is done by editing the file; no UI for it has been found.",
    ],
  },
  {
    slug: "evc-designer",
    name: "EVC Designer",
    category: "Development",
    tagline: "Edit Elara Vector Container (.evc) graphics, starting with the mouse cursor theme.",
    summary:
      "A small editor for the OS’s own vector graphics format. In practice it edits cursor files: pick a cursor, add shapes, move their control points on a grid and save.",
    launch: "Start › Development › Designer",
    distribution: "bundled",
    features: [
      "Cursor list: Default, Pointer, Hand, IBeam, Text, Move, Crosshair, Wait, EW Resize, NS Resize, All Scroll",
      "A 32 × 32 unit canvas with a grid line every four cells and point handles",
      "Add Line, Square, Circle and Triangle shapes; move control points by clicking a cell",
      "Instruction list and a Properties panel",
      "Save, reload, and an “Unsaved: close again to discard” guard",
    ],
    status: "partial",
    statusNote:
      "The editing flow works. Shapes are previewed as boxes rather than rasterised, only 14 instructions are listed, and no colour or border editing has been found in the UI.",
    tasks: [
      {
        title: "Edit a cursor",
        steps: [
          "Start › Development › Designer.",
          "Click a cursor name in the “Cursors” list. Selecting one loads it, and unsaved edits are discarded.",
          "Click “Add Line”, “Add Square”, “Add Circle” or “Add Tri”, select the shape in “Instructions”, pick a point button (P0 to P3) and click a canvas cell.",
          "Click “Save”. The status reads “Saved”.",
        ],
      },
      {
        title: "Close with unsaved edits",
        steps: ["Click the window’s close button. It warns “Unsaved: close again to discard”; close again to discard."],
      },
    ],
    limits: [
      "Documents are limited to 8 KB.",
      "Saving writes to the system cursor theme files; permission requirements are not yet confirmed.",
    ],
  },
  {
    slug: "ui-forms-test",
    name: "UI Forms Test",
    category: "Development",
    tagline: "A proof app for the declarative forms pipeline: JSON form in, native window out.",
    summary:
      "One window described by a JSON form and generated into E code. It exercises text inputs, a password field, buttons, a list and a multi-line text area. It is a developer test rather than an end-user app.",
    launch: "Start › Development › UI Test",
    distribution: "bundled",
    features: [
      "Name and Password fields with live length",
      "Greet, Clear, Lock name and Close buttons",
      "A list (Alpha, Beta, Gamma) and a “Last event” readout",
      "Font smoke tests: pangram, kerning pairs, mixed widths",
      "A multi-line Notes area with word wrap and a byte counter",
      "A second, one-column layout for phone (handheld) sessions: the same program picks its layout from the display it opens on",
    ],
    status: "working",
    statusNote: "A developer test app; it keeps no persistent data.",
    tasks: [
      {
        title: "Try the forms toolkit",
        steps: [
          "Start › Development › UI Test.",
          "Type a name in “Name” and click “Greet”.",
          "Click a list item (Alpha, Beta or Gamma) and watch “Last event”.",
        ],
      },
      {
        title: "See the phone layout",
        steps: [
          "Connect from a phone (for example with the Elara Remote app for Android), so the session runs the phone home screen.",
          "Tap UI Test on the home screen. The heading reads “Forms test: handheld, touch” and the widgets are in one column.",
        ],
      },
    ],
  },
  {
    slug: "graphics-probe",
    name: "Graphics Probe",
    category: "System",
    tagline: "A diagnostic that checks image and font decoding end to end.",
    summary:
      "Opens the system logo files and default font, drives the PNG, JPEG, BMP and TrueType modules and reports each decode step. It is a diagnostic for OS builders, with no widget interface.",
    launch: "Start › System › Graphics Probe",
    distribution: "bundled",
    features: [
      "Decodes PNG, JPEG and BMP headers and reports size, colour type and depth",
      "Rasterises one glyph through the TrueType directory, cmap, loca and glyf tables",
      "Emits numbered frames for the host to read",
    ],
    status: "partial",
    statusNote: "Developer diagnostic. It is not launched at boot and shows nothing a user would act on.",
    tasks: [],
  },
];
