import type { Guide } from "./types";

export const systemGuides: Guide[] = [
  /* ------------------------------ Command line ------------------------------ */
  {
    slug: "terminal-basics",
    title: "The Terminal and the shell",
    group: "Command line",
    summary: "Open a terminal and get around with the built-in shell.",
    apps: ["terminal"],
    sections: [
      {
        heading: "Open a terminal",
        steps: [
          "Start › Terminal. You get a prompt like name@elara:~$ (a # for root).",
          "Type a command and press Enter. Press Ctrl+C to stop a running command.",
          "Drag to select text; Ctrl+Shift+C copies and Ctrl+Shift+V pastes, or right-click for Copy and Paste.",
        ],
      },
      {
        heading: "Basic commands",
        bullets: [
          "ls -l, cd /etc, pwd and cat file.txt to look around.",
          "mkdir -p projects/demo, cp a b, mv a b and rm -r folder to manage files.",
          "echo hello > hello.txt writes a file; >> appends.",
          "grep -n hello hello.txt searches text.",
          "cd on its own, or cd ~, goes home. $HOME, $PWD and $USER expand.",
        ],
      },
      {
        heading: "Pipes, loops and globs",
        paragraphs: [
          "Elara’s shell is not GNU bash. It runs simple lines itself and hands anything with pipes, lists, loops or globs to a POSIX-style sh, so these work as you would expect: ls | wc -l, grep -r TODO . | sort | uniq -c, and for f in *.txt; do wc -l $f; done.",
          "Lines longer than 256 bytes once wrapped are refused with “the line is too long to run with sh”. An unknown command prints “bash: foo: command not found”.",
        ],
      },
      {
        heading: "Who and what is running",
        bullets: ["whoami prints your user name.", "ps lists processes with PID, owner and path.", "kill <pid> ends one."],
        callout: {
          title: "Not there yet",
          body: "Tab completion and command history have not been confirmed in the source, and there is no man, wget, ping or git init. See the command reference for what does exist.",
        },
      },
    ],
  },
  {
    slug: "sudo-and-accounts",
    title: "Administrator rights and accounts",
    group: "Command line",
    summary: "Use sudo, add users and set passwords from the command line.",
    apps: ["run-as-root", "control-panel"],
    sections: [
      {
        heading: "Run a command as administrator",
        steps: [
          "Put sudo in front of the command, for example sudo eos list.",
          "At “[sudo] password:” type your password.",
        ],
        paragraphs: [
          "Your account must be listed in /etc/sudoers. Messages you may see: “sudo: not sudoer”, “sudo: authentication failed” and “sudo: missing command”. To run a command as another user, use runas <user> <command>.",
        ],
      },
      {
        heading: "Add a user",
        steps: ["Run sudo adduser <name> <password>. The result is “adduser: user added” or “adduser: user exists”."],
        paragraphs: [
          "adduser --system <name> makes a locked service account. Names are at most 16 bytes and passwords at most 128, and both commands print “account: permission denied” without root.",
        ],
      },
      {
        heading: "Change a password",
        steps: ["Run sudo passwd <name> <newpassword>. The result is “passwd: password updated”."],
        paragraphs: ["The graphical route is Settings › Users: look up the user, type a new password and click “Change password”."],
      },
      {
        heading: "Make someone an administrator",
        steps: [
          "Start › Settings › “Users”.",
          "Type the name in “Username” and click “Look up”.",
          "Click “Administrator” (or “Standard”). The status shows “Role updated”.",
        ],
        callout: {
          title: "Two places",
          body: "The Control Panel role is membership of the administrator group. Using sudo also requires the user to appear in /etc/sudoers.",
        },
      },
      {
        heading: "Virtual accounts and locked accounts",
        paragraphs: [
          "A virtual account is a login name with its own password that signs in a real account, so a team app can have many members on one system account. As root, sudo vaccount add anna team <password> creates one, and sudo vaccount lock <name> <pair> lets a name sign in only through one login and desktop pair.",
          "Settings › Users has a “Virtual login mapping” section for the table and field names these rows use.",
        ],
      },
    ],
  },
  {
    slug: "services-guide",
    title: "Starting and stopping services",
    group: "Command line",
    summary: "Control background services such as sshd and the web server.",
    sections: [
      {
        heading: "The service command",
        bullets: [
          "service status sshd shows “sshd running pid N” or “sshd inactive”.",
          "sudo service start http_server starts a service.",
          "sudo service stop http_server stops it.",
        ],
        paragraphs: [
          "Services with a configured user start as that user and never silently as root. If a service does not answer in time you will see “service: no answer from the service in time”.",
        ],
      },
      {
        heading: "What starts at boot",
        paragraphs: [
          "The list lives in /etc/services.json. By default indexed_records, network_manager, sshd, remote_desktop, update and privileged start at boot; http_server does not. Set an entry’s boot flag to true or false (as root) to change it. An OS update adds services that are new in the shipped list and keeps your own entries.",
        ],
      },
      {
        heading: "Config files worth knowing",
        bullets: [
          "/etc/ssh/sshd.json for the SSH server.",
          "/etc/networking/interfaces.json for the network manager.",
          "/etc/system.json for system policy such as locale and power rules.",
          "/etc/elara/privileged-ops for who may shut down, restart, change the package server and start or stop services through the privileged service.",
          "/etc/desktop_pairs.tab for the installed login and desktop pairs.",
        ],
      },
    ],
  },
  {
    slug: "git-and-ssh",
    title: "Git and SSH",
    group: "Command line",
    summary: "Clone, commit and push from Elara, and connect to other machines.",
    apps: ["elara-ide"],
    sections: [
      {
        heading: "Git",
        steps: [
          "Set your identity: git config user.name \"Your Name\" and git config user.email you@example.com.",
          "Clone a repository: git clone https://host/user/repo.",
          "Edit files, then git status, git add . and git commit -m \"message\".",
          "Publish with git push.",
        ],
        paragraphs: [
          "Elara has its own Git client with HTTPS and SSH transports, branching, three-way merge with conflict markers, stash, tag, rebase and more. For an HTTPS remote that needs a token, run git auth TOKEN (git auth --clear removes it).",
        ],
        callout: {
          title: "No git init",
          body: "Create a repository by cloning one. Branch names containing a slash are not supported yet.",
        },
      },
      {
        heading: "SSH keys",
        steps: [
          "Run git ssh-keygen to write ~/.ssh/id_ed25519.",
          "Add the public key to the server you want to reach.",
          "Add the server’s host key to ~/.ssh/known_hosts.",
        ],
      },
      {
        heading: "Run a remote command",
        paragraphs: [
          "ssh [-i KEYFILE] [-p PORT] user@host COMMAND runs one command, for example ssh admin@myhost ls /home. Only Ed25519 keys are supported, and the usage requires a command rather than opening an interactive login.",
        ],
      },
    ],
  },
  {
    slug: "network-commands",
    title: "Network tools",
    group: "Command line",
    summary: "Check your address, resolve names, fetch pages and test connections.",
    sections: [
      {
        heading: "What is my address?",
        bullets: [
          "ip lists lo and eth0 with their addresses and gateway.",
          "arp lists the ARP table; arp a.b.c.d resolves one address.",
          "dhcp refreshes the DHCP lease on eth0.",
        ],
      },
      {
        heading: "Names, pages and ports",
        bullets: [
          "dig example.org prints an A record. @server and +options are not supported.",
          "curl -i https://example.org/ fetches a page over HTTP or HTTPS. -k skips validation and --pin pins a key.",
          "tcpc host 80 \"GET / HTTP/1.0\" opens a TCP connection, sends a message and prints the reply.",
          "icmp sends one echo to the gateway only. It is a layer test, not a general ping.",
        ],
      },
      {
        heading: "Run code",
        bullets: [
          "node -p \"2+2\" and node script.js run JavaScript on Elara’s own engine (partial, no REPL yet).",
          "sh script.sh runs a shell script.",
          "claude auth <token> once, then claude \"explain this error\" asks Claude from the shell.",
        ],
      },
    ],
  },

  /* ------------------------------ Software & updates ------------------------------ */
  {
    slug: "installing-software",
    title: "Installing and removing software",
    group: "Software & updates",
    summary: "Use the Software Centre or the eos command.",
    apps: ["software-centre", "run-as-root"],
    sections: [
      {
        heading: "The Software Centre way",
        steps: [
          "Start › System › Software Centre and choose “Discover”.",
          "Click “Install” on the app’s card.",
          "Enter the administrator password in the “Admin password” row and click “OK”.",
          "Wait for “Installed”, and click “Refresh” if the card has not changed.",
        ],
        paragraphs: [
          "Installs always require a valid signature. To remove an app choose “Installed” and click “Remove”. If the app is open you will be asked to close it first.",
        ],
      },
      {
        heading: "The eos way",
        steps: [
          "Copy a .eos bundle to the machine.",
          "Run sudo eos install app.eos --require-signed.",
          "Check it with eos list and eos info <id>, and verify it with eos verify <id>.",
          "Remove it with sudo eos uninstall <id>.",
        ],
        paragraphs: [
          "Without --require-signed, eos accepts unsigned bundles; the Software Centre always passes it. eos check <file> validates a bundle without installing and without root.",
        ],
      },
      {
        heading: "Straight from the package server",
        steps: [
          "sudo sh /usr/share/elara/elara-get.sh versions <id> lists what the server offers.",
          "sudo sh /usr/share/elara/elara-get.sh install <id> downloads the app and installs it with signatures required.",
          "sudo sh /usr/share/elara/elara-get.sh update <id> updates it, and remove <id> uninstalls it.",
        ],
        paragraphs: ["An app that needs other packages from the server cannot be installed this way yet."],
      },
      {
        heading: "What an installed app can do",
        paragraphs: [
          "Each app lives in its own sealed home under /elara/apps/<id>/, which even root cannot modify directly. A package can add Start menu entries, boot services and Settings pages only through its install script, and can only change its own entries. Where two apps need incompatible versions of a library, each gets its own private copy.",
        ],
      },
    ],
  },
  {
    slug: "standalone-apps",
    title: "Getting the standalone apps",
    group: "Software & updates",
    summary: "Elara Word, Sheets, Tunnels, Tor, Local and Studio 3D.",
    apps: ["elara-word", "elara-sheets", "elara-tunnels", "elara-tor", "local", "elara-studio-3d"],
    sections: [
      {
        heading: "Never preinstalled",
        paragraphs: [
          "Standalone apps are built outside the OS tree and shipped as signed .eos bundles through a provisioning server, which is the package repository. They are installed on demand from the Software Centre or with eos.",
        ],
      },
      {
        heading: "Install one",
        steps: [
          "Open the Software Centre and find the app in Discover, then click “Install”.",
          "Or run sudo eos install <bundle>.eos from the Terminal.",
          "Open it from the Start menu if it registered an entry.",
        ],
        bullets: [
          "Elara Word and Elara Sheets appear under Start › Office.",
          "Elara Tunnels adds a Tunnels page to Settings.",
          "Elara Tor is a service: configure a torrc, then sudo service start tor.",
          "Local and Elara Studio 3D register no Start menu entry yet. For Local, add { \"label\": \"Local\", \"app\": \"local\" } to ~/.config/start_menu.json.",
        ],
      },
      {
        heading: "How the repository is kept in sync",
        paragraphs: [
          "The update service mirrors the package server into a local repository two minutes after start and then every fifteen minutes. The Software Centre lists that local copy. Until an administrator chooses a server, the system’s default server is used.",
        ],
      },
    ],
  },
  {
    slug: "updating-elara-os",
    title: "Updating apps and Elara OS",
    group: "Software & updates",
    summary: "Update one app, all apps, or the whole system, and what a recall means.",
    apps: ["software-centre"],
    sections: [
      {
        heading: "Update apps",
        steps: [
          "Open the Software Centre and select “Updates”.",
          "Click “Update” on a card, or “Update all” to work through them one at a time.",
          "Enter the administrator password when asked.",
        ],
        paragraphs: [
          "An update removes the installed version and installs the new one. If the new install fails, the previous version is put back from the cache. Open windows of the app are asked to close first; if one stays open for 30 seconds the update is skipped with “The app is still open: close it, then update again”.",
        ],
      },
      {
        heading: "Update Elara OS itself",
        steps: [
          "On the Updates page look for the banner “Elara OS update available”.",
          "Click “Update system” and enter the administrator password if asked.",
          "Save your work and close the apps the toast names. Apps are never force-killed.",
          "When it finishes the status reads “System updated: restart apps to use it”.",
        ],
      },
      {
        heading: "Choose the package server",
        steps: [
          "Start › Settings › “Updates” shows the “Server in use”.",
          "Type an address such as https://host:port in “New address” and click “Apply”, or click “Use default” to go back to the system’s server.",
          "Wait for “Server saved”. “Saved, but it does not answer” means the address was kept but the server did not reply.",
        ],
        paragraphs: ["Only administrators can change it; others see “Administrators only”. Addresses are at most 32 characters."],
      },
      {
        heading: "Security recalls",
        paragraphs: [
          "If a confirmed security problem is found in an app or release, the package server recalls that version and devices learn about it through a background check. You will see a system dialog, “Security recall”, with “Update now” and “Later”. Choosing Update now moves you to the safe version; Later asks again at the next session start.",
        ],
      },
      {
        heading: "Where updates stand",
        callout: {
          title: "Pre-release update system",
          body: "App updates and the system-update channel work with small releases. A full-size system release is still too large and slow for the guest path, not all update traffic is encrypted yet, and the signing root is a mock. The project’s own gate for a public alpha is not met yet.",
        },
      },
    ],
  },

  /* ------------------------------ Security & networking ------------------------------ */
  {
    slug: "network-setup",
    title: "Setting up the network",
    group: "Security & networking",
    summary: "DHCP or a static IPv4 address in Settings.",
    apps: ["control-panel", "taskbar"],
    sections: [
      {
        heading: "Check the connection",
        paragraphs: [
          "Start › Settings › “Network” shows the live Adapter (for example “eth0, DHCP lease”), Address and Gateway. The host provides an Ethernet device; everything else is configured here.",
        ],
      },
      {
        heading: "Use DHCP",
        steps: ["Under “Mode:” click “DHCP”.", "Click “Apply”. Wait for “Applied and saved”."],
      },
      {
        heading: "Use a static address",
        steps: [
          "Click “Static”.",
          "Fill “IP address”, “Prefix length” and “Gateway”, using digits and dots.",
          "Click “Apply”. Wait for “Applied and saved”.",
        ],
        callout: {
          title: "IPv4 only",
          body: "Each address part needs 1 to 3 digits up to 255 and exactly three dots. If the network manager is stopped the page says “service not up”. There is no IPv6 and no Wi-Fi yet.",
        },
      },
      {
        heading: "Switch an interface off or on",
        steps: ["Click the network icon in the tray.", "Click the switch on the interface row (administrators only)."],
      },
    ],
  },
  {
    slug: "firewall-basics",
    title: "Firewall basics",
    group: "Security & networking",
    summary: "Block or allow traffic with the Firewall app or iptables.",
    apps: ["firewall", "run-as-root"],
    sections: [
      {
        heading: "How it works",
        paragraphs: [
          "The firewall is an iptables-style filter inside the network kernel, so no program can bypass it. At boot the table is empty and every policy is ACCEPT. Rules are tried in order and the first match wins, then the chain policy applies.",
        ],
      },
      {
        heading: "Allow SSH, drop the rest of inbound",
        steps: [
          "Open a Terminal.",
          "Allow established connections: sudo iptables -A INPUT -m state --state ESTABLISHED -j ACCEPT",
          "Allow SSH: sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT",
          "Make DROP the default: sudo iptables -P INPUT DROP",
          "Check with iptables -L -n -v.",
        ],
        callout: {
          title: "Rules are lost on reboot",
          body: "Persistence is not built yet, so re-apply your rules after each boot. Anyone can list the table but only root can change it.",
        },
      },
      {
        heading: "The same thing with the app",
        steps: [
          "Start › System › Firewall and click “Unlock”, then enter your password in “Run as root”.",
          "In “Add a rule” choose Chain INPUT, Target ACCEPT, Protocol TCP and a destination port.",
          "Click “Add rule”, then set the chain policy with “Set policy”.",
        ],
      },
    ],
  },
  {
    slug: "remote-access",
    title: "Remote access and tunnels",
    group: "Security & networking",
    summary: "SSH in, serve a web page and use the remote desktop, all through Elara Tunnels.",
    apps: ["elara-tunnels", "elara-tor"],
    sections: [
      {
        heading: "How network services are reached",
        paragraphs: [
          "Elara’s own services, such as sshd, the web server and the remote desktop, listen only on the machine itself. Only Elara Tunnels may listen on the network, so each service you want to reach from outside gets a tunnel entry: TLS for ordinary clients, or Elara’s own handshake between two Elara machines. Install Elara Tunnels and set the entries up on its Settings page.",
        ],
      },
      {
        heading: "SSH into an Elara machine",
        steps: [
          "Make sure sshd is running: service status sshd (it starts at boot).",
          "Put your Ed25519 public key in ~/.ssh/authorized_keys on the account, or use password login, which is on by default.",
          "Add an Elara Tunnels entry for port 22 and connect through it. You get an interactive shell, command execution and SFTP.",
        ],
        paragraphs: ["sshd reads /etc/ssh/sshd.json. Only port and the two authentication booleans are honoured today."],
      },
      {
        heading: "Serve a web page",
        steps: [
          "Put files in /var/www/<host>/ (or /var/www/default).",
          "Run sudo service start http_server. It listens on port 80 of the loopback address.",
          "To publish it, add an Elara Tunnels entry for port 80. A TLS entry serves it as HTTPS.",
        ],
        callout: {
          title: "A basic server",
          body: "http_server itself speaks HTTP/1.0 only; encryption comes from the tunnel in front of it.",
        },
      },
      {
        heading: "Encrypted tunnels",
        paragraphs: [
          "Elara Tunnels wraps a TCP connection in an authenticated, layered-cipher tunnel, offers TLS 1.3 entries for ordinary clients, and can route through Tor. See its page in the apps section.",
        ],
      },
      {
        heading: "Remote desktop",
        steps: [
          "On the Elara machine, add an Elara Tunnels TLS entry for the remote desktop port, 5959.",
          "On a Linux computer, install the elara-remote-desktop package from the Elara apt repository and run elara-remote-desktop with the machine’s address and TLS on. On a phone, use the Elara Remote app.",
          "Sign in. Each client gets its own desktop session; a phone gets the mobile desktop.",
        ],
        paragraphs: [
          "Programs in the session can play sound on your computer, ask for its microphone or camera, and stream video to it. The client must allow each device, and an administrator can deny any of them for every session with the policy command or the Policy page in Settings.",
        ],
        callout: {
          title: "Still in development",
          body: "The remote desktop now travels inside a TLS tunnel, but it is still a work in progress: some media paths have not been tried on real devices, and the Android app is in testing.",
        },
      },
    ],
  },
  {
    slug: "trust-and-signing",
    title: "Package signing and trust",
    group: "Security & networking",
    summary: "What signed packages guarantee today, and what is still a mock.",
    apps: ["software-centre", "security-test-centre"],
    sections: [
      {
        heading: "What is checked",
        bullets: [
          "Bundles can carry Ed25519 signatures, with ML-DSA-65 and SLH-DSA post-quantum signatures as an opt-in. Every signature must be valid and in date, with the right usage, and not revoked.",
          "Executables can carry developer signatures that are checked before launch. An invalid signature is always refused.",
          "System releases are signed under a separate update authority, so a developer key cannot authorise a system update.",
          "The filesystem treats app homes and system folders as kernel-owned, so even root changes software only through the installer.",
        ],
      },
      {
        heading: "What is not finished",
        callout: {
          title: "A mock trust root",
          body: "The developer certificate authority and the update authority are mock roots in the development trust profile, so every certificate says MOCK. Unsigned executables are allowed unless the policy is switched on, and not all update traffic is encrypted yet. Treat package trust as mechanics-only until a real authority ships.",
        },
      },
      {
        heading: "See for yourself",
        paragraphs: [
          "The Security Test Centre runs about 80 live probes against the running OS, such as buffer overflows, forged sender identities and privilege growth, and shows PASS or FAIL with evidence. It is a self-test of those probes, not a certification of the system.",
        ],
      },
    ],
  },
  {
    slug: "secure-devices",
    title: "Secure USB devices",
    group: "Security & networking",
    summary: "Remember a device and its key for an encrypted channel.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Remember a device",
        steps: [
          "Plug in the device. It appears in lsusb.",
          "Start › Settings › “Secure devices”. Under “Remember a USB device” press “Next” until the device shows.",
          "Enter a “Name” and the 32-hex-digit “Key”, then press “Remember”. Wait for “Device remembered”.",
        ],
      },
      {
        heading: "Forget a device",
        steps: ["Select it in “Remembered devices” and press “Forget”."],
      },
      {
        heading: "How it works",
        paragraphs: [
          "The 128-bit key is held in the TPM, and every frame to the device is sealed with AES-128-GCM, so the host-side USB layer can neither read nor forge it. States are Not connected, Connecting, Secure, Wrong key, Error and In use. From the command line, securedev lists remembered devices and echo-tests one.",
        ],
        callout: {
          title: "Built for FPGA devices",
          body: "The device side expects FPGA hardware. A reference virtual device exists in the C++ host.",
        },
      },
    ],
  },
];
