import type { Guide } from "./types";

export const desktopGuides: Guide[] = [
  /* ------------------------------ Getting started ------------------------------ */
  {
    slug: "welcome",
    title: "Welcome to Elara OS",
    group: "Getting started",
    summary: "What Elara OS is, how it runs today, and what to expect from this guide.",
    apps: ["login-screen", "taskbar", "start-menu"],
    sections: [
      {
        heading: "What you are looking at",
        paragraphs: [
          "Elara OS is an operating system written in E and compiled for the Elara parallel instruction set. Its services are small, separate programs called authorities, each owning one resource such as the display, storage or network, and they talk through typed messages rather than a shared kernel.",
          "On top of that sits a native glass-style desktop: a login screen, a taskbar, a Start menu and a window manager, plus a set of apps and a command line.",
        ],
      },
      {
        heading: "How it runs today",
        paragraphs: [
          "Elara OS currently runs in a virtual machine on a Linux host. There is no shipping bare-metal Elara silicon yet. The console screen is 1280 × 720 and the display is presented to the host as a final RGB24 frame.",
          "You can also reach a running Elara machine from another computer or a phone with the remote desktop client. A phone gets a mobile desktop made for its screen.",
        ],
        callout: {
          title: "A pre-release system",
          body: "Elara OS is in development. Every feature on this site carries a status of Working, Partial or Planned, and the user guide notes known limits. Disk work inside the VM is slow, so installing large packages takes minutes.",
        },
      },
      {
        heading: "How this guide is organised",
        bullets: [
          "Getting started: signing in, a tour of the desktop.",
          "Desktop: windows, the Start menu, files, themes, language, the clock and the mobile desktop.",
          "Command line: the Terminal and the built-in commands.",
          "Software & updates: installing, updating and removing apps.",
          "Security & networking: accounts, the firewall, network setup and remote access.",
          "Using the apps: a how-to for every app, listed in the sidebar.",
        ],
      },
    ],
  },
  {
    slug: "signing-in-and-out",
    title: "Signing in and out",
    group: "Getting started",
    summary: "Log in, log out, restart and shut down.",
    apps: ["login-screen", "start-menu"],
    sections: [
      {
        heading: "Sign in",
        steps: [
          "Wait for the login card, which shows the prompt LOGIN.",
          "Type your user name and press Enter.",
          "When the prompt changes to password:, type your password and press Enter.",
          "A loading card (“Elara OS - v. Genesis”) appears while the OS checks your credentials, then the desktop opens.",
        ],
        paragraphs: [
          "If more than one login and desktop pair is installed, a button in the top right corner of the login screen names the current one. Click it to pick another before you sign in.",
        ],
        callout: {
          title: "Wrong password?",
          body: "You will see “Incorrect username or password”. Type your user name again and retry. User names are limited to 16 bytes and passwords to 128.",
        },
      },
      {
        heading: "Log out",
        paragraphs: ["There are two ways to end your session and return to the login screen."],
        steps: [
          "Press Ctrl+Alt+Esc while working in the desktop, or",
          "Click the Start button, click the Power button (P) in the left strip, and choose “Log out” in the Power dialog.",
        ],
      },
      {
        heading: "Restart or shut down",
        steps: [
          "Click the Start button and then the Power button (P).",
          "In the “Power” dialog click “Shut down” or “Restart”.",
        ],
        paragraphs: [
          "From the Terminal, the shutdown and reboot commands do the same. By default any user may run them; an administrator can change that in /etc/elara/privileged-ops. On the login screen you can also click the shutdown area in the bottom-left corner.",
        ],
      },
    ],
  },
  {
    slug: "desktop-tour",
    title: "A tour of the desktop",
    group: "Getting started",
    summary: "The taskbar, Start menu, tray, windows and the clock in five minutes.",
    apps: ["taskbar", "start-menu", "windows-and-clock", "desktop-mascot"],
    sections: [
      {
        heading: "The taskbar",
        paragraphs: [
          "The bar along the bottom has the round Start button on the left, one tile for each running app, then the tray and the clock on the right.",
        ],
        bullets: [
          "Hover a tile to see its windows, and click a row to bring that window forward.",
          "Right-click a tile for “New Window” or “Close”.",
          "The tray shows the network icon and the Elara face. Click the network icon to switch an interface on or off, or the Elara face to open the chat.",
          "Click the clock for the calendar and the World Clock.",
        ],
      },
      {
        heading: "The Start menu",
        paragraphs: [
          "Click the Start button to open the menu. Categories are All Apps, Accessories, Internet, System and Development. Start typing to search, and press Enter to launch the first match.",
        ],
      },
      {
        heading: "Windows",
        paragraphs: [
          "Each window has Minimize, Maximize and Close at the right of its title bar. Drag the title to move a window and drag an edge or corner to resize. An app’s menu appears as tabs in the title bar and collapses to a hamburger button when the window is narrow.",
        ],
      },
      {
        heading: "The desktop",
        paragraphs: [
          "The desktop shows your wallpaper and a draggable “Files” icon whose position is remembered for next time. If you switch it on, the Desktop Mascot floats above your windows.",
        ],
      },
    ],
  },

  /* ------------------------------ Desktop ------------------------------ */
  {
    slug: "launching-apps",
    title: "Launching and finding apps",
    group: "Desktop",
    summary: "Use the Start menu, search and the taskbar to open apps.",
    apps: ["start-menu", "taskbar"],
    sections: [
      {
        heading: "From the Start menu",
        steps: [
          "Click the round Start button.",
          "Click a category such as “Accessories” or “System”.",
          "Click the app you want.",
        ],
      },
      {
        heading: "By searching",
        steps: [
          "Open the Start menu and type part of the app’s name in “Search apps”.",
          "Press Enter to launch the first match, or click a result.",
          "Esc clears the search, and pressing it again closes the menu.",
        ],
        callout: {
          title: "Good to know",
          body: "Search accepts printable ASCII only, up to 24 bytes. If an app is not found you will see “No apps found”.",
        },
      },
      {
        heading: "Where the built-in apps live",
        bullets: [
          "Accessories: Files, Text Editor, Calendar, Elara, Terminal, Desktop Mascot.",
          "Internet: Browser.",
          "System: Settings, Firewall, Graphics Probe, Security Test Centre, Software Centre.",
          "Development: Designer, Elara IDE, UI Test, Gallery, 3D Viewport, Lists and Nav, Menus and More.",
          "Installed packages add their own entries, for example Office for Elara Word and Elara Sheets.",
        ],
      },
      {
        heading: "Opening a second window or restarting an app",
        paragraphs: [
          "Launching an app that is already running raises it instead of starting a second copy. Right-click its taskbar tile and choose “New Window” if you want another. From the Terminal, relaunch <app> ends and restarts an app by its key.",
        ],
      },
    ],
  },
  {
    slug: "files-and-documents",
    title: "Working with files and documents",
    group: "Desktop",
    summary: "Browse folders, edit text and save work in your home folder.",
    apps: ["file-manager", "text-editor", "elara-word"],
    sections: [
      {
        heading: "Your folders",
        paragraphs: [
          "Each user has a home folder: /root for the administrator and /home/<name> for everyone else. The Files app shows Documents, Downloads and Pictures inside your home folder, plus Root for the whole filesystem.",
        ],
      },
      {
        heading: "Create a note",
        steps: [
          "Start › Text Editor opens with an empty “Untitled” tab.",
          "Type your text.",
          "Press Ctrl+S. Because the tab is untitled, a path bar opens with “Save as:”.",
          "Type ~/Documents/notes.txt and press Enter. The status bar shows Saving, then Saved.",
        ],
      },
      {
        heading: "Find it again",
        steps: [
          "Start › Files, then click “Documents” in the left tree.",
          "Your file appears in the list. Use File › Rename, File › Delete, or Edit › Copy and Paste to manage it.",
        ],
        callout: {
          title: "Current limits",
          body: "Files cannot open a file yet (clicking only selects it), and only the first 15 entries of a folder are listed. Use the Text Editor’s Open dialog to open files by path.",
        },
      },
      {
        heading: "Word documents and spreadsheets",
        paragraphs: [
          "Elara Word and Elara Sheets are standalone apps you install from the Software Centre. They save to the same Documents folder: Word writes Document.docx and Document.pdf, and Sheets exports <sheet name>.csv.",
        ],
      },
    ],
  },
  {
    slug: "calendar-and-clock",
    title: "Calendar, clock and world time",
    group: "Desktop",
    summary: "Plan your days and see the time in other capitals.",
    apps: ["calendar", "windows-and-clock"],
    sections: [
      {
        heading: "Plan a day",
        steps: [
          "Start › Calendar, then click a day in the month grid.",
          "Click “New”, choose “Appointment” or “Diary note”, and type the text. Appointments take start and end times as HH:MM.",
          "Click “Save”. The entry appears in the day list and in the taskbar clock popup.",
        ],
      },
      {
        heading: "Colour your calendar",
        paragraphs: [
          "Under “Colour tags” create a named tag with a colour, then pick it and click “Day”, “Week” or “Month” to tint that span. “Clear” removes the colour.",
        ],
      },
      {
        heading: "World Clock",
        steps: [
          "Click the clock at the right of the taskbar and open the “World Clock” tab.",
          "Switch between “Map” and “List” and hover a capital for its local time and whether today is a working day there.",
          "Right-click a capital and choose “Visiting” to show its time in the tray, or “Set as home”.",
        ],
        callout: {
          title: "Standard time only",
          body: "The clock table has no daylight-saving rules, so times can be an hour off in summer.",
        },
      },
    ],
  },
  {
    slug: "themes-and-appearance",
    title: "Themes and appearance",
    group: "Desktop",
    summary: "Pick a theme, customise its parts and share it.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Choose a theme",
        steps: [
          "Start › Settings, then “Themes” in the left list.",
          "On the “Library” tab click a theme. Choices are Elara Dark, Elara Light, Midnight Glass, Fjord, Ember, Forest, Paper and High Contrast.",
          "Open “Save & Share” and click “Save as My Theme”. The label reads “Saved as your theme: sign in again to see it”.",
          "Log out and sign in again to see it.",
        ],
        callout: {
          title: "Applies at next sign-in",
          body: "The editor works on a local draft. The running session keeps the theme it opened with until you sign in again. Live preview and apply are on the roadmap.",
        },
      },
      {
        heading: "Customise parts",
        steps: [
          "On the Themes page click “Customise Parts”.",
          "Step through the groups Desktop, Login, Windows, Controls and Icons with the arrows.",
          "Edit a part’s Surface, Text, Accent, Muted, Background Alpha, Opacity and corner radii. Use “Restore Field” or “Revert Draft” to undo.",
        ],
        paragraphs: ["Alpha runs from 0 to 255, so you can make panels translucent for the glass look."],
      },
      {
        heading: "Share a theme",
        steps: [
          "On “Save & Share” click “Export Preset”. The theme is written to ~/elara-theme.css.",
          "Send the file. The receiver saves it as ~/elara-theme.css and clicks “Import Preset”, then “Save as My Theme”.",
        ],
        paragraphs: ["Theme files are limited to 16 KB."],
      },
      {
        heading: "Wallpaper",
        paragraphs: [
          "There is no wallpaper page yet. To use your own image, copy a PNG into your home folder and create ~/.config/background.json in the same shape as /etc/background.json, with your image under desktop › default › image. Sign in again to apply it.",
        ],
      },
    ],
  },
  {
    slug: "performance-and-motion",
    title: "Performance and motion",
    group: "Desktop",
    summary: "Trade visual effects against load, show the mascot, reduce motion.",
    apps: ["control-panel", "desktop-mascot"],
    sections: [
      {
        heading: "Settings › Performance",
        bullets: [
          "Alpha renderer: turns the window manager’s alpha (translucency) subsystem on or off.",
          "Live previews: window previews in the taskbar.",
          "Mascot: show the Desktop Mascot at login.",
          "Reduce motion: anything that animates for show holds still. Today only the mascot honours it.",
        ],
        paragraphs: [
          "The “Mode:” line reads “Full visuals” when the alpha renderer and live previews are both on, and “Low impact” otherwise. Changes save immediately to ~/.config/desktop_prefs.json.",
        ],
      },
      {
        heading: "Run light",
        steps: ["Start › Settings › Performance.", "Untick “Alpha renderer” and “Live previews”. The mode shows “Low impact”."],
      },
    ],
  },
  {
    slug: "language-and-keyboard",
    title: "Language and keyboard",
    group: "Desktop",
    summary: "Choose your languages, regional formats and keyboard layout.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "24 languages",
        paragraphs: [
          "Elara OS ships in the 24 official EU languages: Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Irish, Italian, Latvian, Lithuanian, Maltese, Polish, Portuguese, Romanian, Slovak, Slovenian, Spanish and Swedish. Each user picks their own, and a change reaches every app without a restart.",
        ],
      },
      {
        heading: "Change your language",
        steps: [
          "Start › Settings › “Language & Keyboard” › “Languages”.",
          "Click “Add…”, choose a language, then a region (or “Any region”).",
          "Use “Move up” so it is first, then click “Apply”. The status reads “Applied and saved”.",
        ],
        paragraphs: ["Your list can hold up to eight languages; apps use the first one they ship."],
      },
      {
        heading: "Formats and keyboard",
        steps: [
          "Open “Formats” to pick a locale and see live previews of Date, Time, Number and File size.",
          "Open “Keyboard”, click the layout chooser and pick one of 30 layouts, or “Automatic (country layout)”, then “Apply”.",
        ],
      },
      {
        heading: "Go back to defaults",
        steps: ["Click “Use system default”."],
        callout: {
          title: "Good to know",
          body: "Settings are saved in ~/.config/locale.json. The login screen follows the system default because nobody has signed in yet. Right-to-left languages are not shipped.",
        },
      },
    ],
  },
  {
    slug: "mobile-desktop",
    title: "The mobile desktop",
    group: "Desktop",
    summary: "Use Elara from a phone: home screen, Back, Home and Recents.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "A phone signs in to the same Elara machine and account as a computer, so your apps and files are the same. Only the desktop differs: a home screen with one tile per app, and each app you open fills the screen between a status bar and a navigation bar.",
        ],
      },
      {
        heading: "Connect from a phone",
        steps: [
          "Make sure the Elara machine has an Elara Tunnels entry for the remote desktop, with TLS.",
          "Open the Elara Remote app, enter the server address and port, and turn TLS on.",
          "Connect. A phone-sized screen does not fit the standard desktop, so the app is offered the mobile desktop and connects again with it.",
          "Sign in on the login card as usual.",
        ],
        callout: {
          title: "Still in testing",
          body: "The Android app has so far been run on an emulator. It does not play video streams yet.",
        },
      },
      {
        heading: "Find your way",
        bullets: [
          "Tap a tile on the home screen to start the app. Up to 20 tiles are shown.",
          "Home puts every app away and shows the tiles. The apps keep running.",
          "Back puts away the app in front and shows the one under it, or the home screen.",
          "Recents lists the running apps. Tap one to bring it forward, or its X to end it. Sign out is here too.",
          "The Keyboard button in the top right corner opens the on-screen keyboard. A long press is a right-click.",
        ],
      },
      {
        heading: "Current limits",
        paragraphs: [
          "Some apps keep their desktop layout and are cut off at the edge, and an app with no layout for a phone says so and does not open. Turning the phone needs a reconnect.",
        ],
      },
    ],
  },
  {
    slug: "setting-up-elara",
    title: "Setting up Elara, your assistant",
    group: "Desktop",
    summary: "Sign in with Claude, choose a model and ask your first question.",
    apps: ["elara-assistant", "desktop-mascot", "control-panel"],
    sections: [
      {
        heading: "What you need",
        paragraphs: [
          "Elara uses your own Claude Console account (OAuth sign-in or an API key), a working network connection and the system certificate store. Usage is billed to that organisation’s Console account.",
        ],
      },
      {
        heading: "Sign in",
        steps: [
          "Start › Settings and pick “Elara” in the left list.",
          "Click “Sign in with Claude”. The status shows “Sign-in link copied”.",
          "Paste the link into a browser, sign in, choose an organisation and copy the code the page shows.",
          "Back in Settings click “Paste code”. The status goes to “Signing in…” then “Signed in”.",
        ],
        paragraphs: ["Prefer an API key? Copy one from the Console and click “Paste API key”."],
      },
      {
        heading: "Choose a model and ask",
        steps: [
          "In Settings › Elara pick “Model”: Opus 5.5, Sonnet 5.5 or Haiku 5.5.",
          "Open Start › Elara, or click the tray icon or the mascot.",
          "Type a question and press Enter, or click “Ask”.",
        ],
        callout: {
          title: "Answers only, for now",
          body: "Elara explains and answers. She does not yet operate the OS for you. An agent interface exists that lets approved AI agents drive apps, always behind an “Allow AI access?” prompt, but it is awaiting a live test.",
        },
      },
    ],
  },
];
