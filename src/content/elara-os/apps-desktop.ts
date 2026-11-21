import type { App } from "./types";

/** The desktop environment itself: login, taskbar, Start menu, windows, Control Panel. */
export const desktopApps: App[] = [
  {
    slug: "login-screen",
    name: "Login screen",
    category: "Desktop",
    tagline: "The full-screen sign-in that starts every Elara OS session.",
    summary:
      "The first thing you see after boot: a full-screen window with a prompt line and one input field. You type your user name, press Enter, then type your password. The login app only collects input; the OS user authority checks the credentials.",
    launch: "Shown at boot and after logout",
    distribution: "bundled",
    features: [
      "Two-stage prompt: LOGIN for the user name, then password: in a masked field",
      "“Incorrect username or password” feedback before the next attempt",
      "A loading card (“Elara OS - v. Genesis”) while authentication runs",
      "Full text editing: Backspace, Delete, Left/Right, Home/End and click-to-place caret",
      "Wallpaper behind the login card, set separately from the desktop wallpaper",
      "Shutdown area at the bottom-left corner",
      "Translated into all 24 OS languages",
    ],
    status: "working",
    statusNote:
      "User name and password sign-in works. A visible session-type selector (full desktop versus simple console desktop) is not shown yet, and a first-boot language and keyboard picker is not built.",
    tasks: [
      {
        title: "Sign in",
        steps: [
          "Wait for the login card (prompt LOGIN).",
          "Type your user name and press Enter.",
          "When the prompt changes to password:, type your password and press Enter.",
          "If you see “Incorrect username or password”, type your user name again and retry.",
        ],
      },
      {
        title: "Shut down from the login screen",
        steps: ["Click the shutdown area in the bottom-left corner of the login screen."],
      },
      {
        title: "Log out quickly from the desktop",
        steps: ["While working in the desktop, press Ctrl+Alt+Esc. The login screen returns."],
      },
    ],
    limits: [
      "Only the first 16 bytes of the user name and password are submitted.",
      "The login screen follows the system default language, since no user has signed in yet.",
    ],
  },
  {
    slug: "taskbar",
    name: "Taskbar",
    category: "Desktop",
    tagline: "A fixed bar with the Start button, running apps, a system tray and the clock.",
    summary:
      "A round Start button on the left, one tile per running app in the middle, and a tray and clock on the right. It is a normal app that draws its own widgets.",
    launch: "Always at the bottom of the screen",
    distribution: "bundled",
    features: [
      "Round Start button with the event-horizon mark",
      "One tile per running app, with identical apps grouped",
      "Hover a tile for a window list, with live preview tiles when enabled",
      "Right-click a tile for “New Window” and “Close”",
      "Clock with time and date in your language and date format",
      "System tray with a network icon and the Elara assistant face",
      "A network popup with an on/off switch per interface",
    ],
    status: "working",
    statusNote: "Eight running-app slots; no per-window titles reach the taskbar, so instances are told apart by launch order.",
    tasks: [
      {
        title: "Open a second window of a running app",
        steps: ["Right-click the app’s tile on the taskbar.", "Choose “New Window”."],
      },
      {
        title: "Close an app from the taskbar",
        steps: ["Right-click its tile and choose “Close”."],
        note: "This closes the active instance, otherwise the oldest.",
      },
      {
        title: "Switch to a particular window of an app with several windows",
        steps: ["Hover the tile.", "Click the row (or preview) of the window you want."],
      },
      {
        title: "Switch a network interface off or on",
        steps: [
          "Click the network icon in the tray.",
          "Click the switch on the interface row. Non-administrators see “Administrators only”.",
          "Click anywhere outside the popup rows to close it.",
        ],
      },
      {
        title: "Turn live previews off",
        steps: ["Open Start › Settings › Performance and untick “Live previews”."],
      },
    ],
    limits: [
      "At most eight running-app slots, and three tray icons are visible at once.",
      "Address configuration is done in Settings › Network, not in the tray popup.",
    ],
  },
  {
    slug: "start-menu",
    name: "Start menu",
    category: "Desktop",
    tagline: "A glass card with search, categories and an app list, driven by a JSON file.",
    summary:
      "A floating rounded card above the taskbar with a dark side strip, a search field, a category column and an application column. Installed packages can add their own entries.",
    launch: "Click the round Start button",
    distribution: "bundled",
    features: [
      "Categories: All Apps, Accessories, Internet, System and Development, with cascading submenus",
      "A search field (“Search apps”) that filters as you type; Enter launches the first result",
      "A side strip with Files, Control Panel and Power buttons",
      "Entries come from a JSON file, merged with package registrations and an optional per-user file",
      "Labels translated into your language",
    ],
    status: "working",
    statusNote: "Search accepts printable ASCII only, and the installed menu is generated at install time, so a given system may differ.",
    tasks: [
      {
        title: "Open an app from the Start menu",
        steps: [
          "Click the round Start button at the bottom-left of the taskbar.",
          "Click a category, for example “System”, then click the app, for example “Settings”.",
        ],
      },
      {
        title: "Find an app by typing",
        steps: [
          "Open the Start menu.",
          "Type part of the app name in the search field.",
          "Press Enter to launch the first match, or click a result. Esc clears the search.",
        ],
      },
      {
        title: "Open the Control Panel",
        steps: ["Start › “Settings” (the Control Panel app), or the C button in the left strip."],
      },
      {
        title: "Shut down, restart or log out",
        steps: [
          "Click the Start button, then the Power button (P) in the left strip.",
          "In the “Power” dialog press the shut-down (S), restart (R) or log-out (L) button.",
        ],
      },
    ],
    limits: [
      "Search accepts printable ASCII only, up to 24 bytes.",
      "The Power dialog buttons show single initials (S, R, L) in the shipped English catalogue.",
    ],
  },
  {
    slug: "windows-and-clock",
    name: "Windows and clock",
    category: "Desktop",
    tagline: "Title bars, resizing, shaped windows and a world-clock popup.",
    summary:
      "The window manager composes everything you see: app windows with title bars and soft shadows, popups, the cursor and the taskbar. Clicking the taskbar clock opens a popup with a calendar and a world clock of every national capital.",
    launch: "Built into the desktop; the clock is on the taskbar",
    distribution: "bundled",
    features: [
      "Title bar with Minimize, Maximize and Close; draggable, with resize from any edge",
      "App menus that appear as title-bar tabs and collapse to a hamburger button in narrow windows",
      "Rounded corners and soft shadows; vector cursors (40 shapes)",
      "Shaped, title-less windows with per-pixel alpha and click-through, used by the mascot",
      "Clock popup with Calendar and World Clock tabs",
      "World Clock: 241 capitals with local time, date and whether today is a working day, in Map or List view",
      "Set a home capital or a visiting capital; the tray clock follows",
    ],
    status: "working",
    statusNote:
      "The world clock uses standard (non-DST) offsets only, so times can be an hour off in summer. Alt+Tab, window snapping, virtual desktops and touch input are not in the source.",
    tasks: [
      {
        title: "Minimise, maximise or close a window",
        steps: ["Use the three buttons at the right of the title bar."],
      },
      {
        title: "Resize a window",
        steps: ["Move the pointer to a window edge or corner until the resize cursor appears, then drag."],
      },
      {
        title: "Open a collapsed window menu",
        steps: ["Click the hamburger button in the title bar."],
      },
      {
        title: "See the calendar and today’s plan",
        steps: ["Click the clock at the right end of the taskbar.", "Stay on the “Calendar” tab."],
      },
      {
        title: "Show another city’s time in the tray",
        steps: [
          "Click the clock and open the “World Clock” tab.",
          "Right-click a capital on the map or in the list and choose “Visiting” (or “Set as home”).",
          "Press Esc to close.",
        ],
      },
    ],
    limits: ["Window titles are at most 32 bytes.", "Window size is clamped to the screen’s working area."],
  },
  {
    slug: "control-panel",
    name: "Settings (Control Panel)",
    category: "Desktop",
    tagline: "Users, display, performance, network, language, themes, Elara and secure devices.",
    summary:
      "One window with a navigation list on the left and a settings page on the right. Installed packages can add their own pages, such as the Tunnels page.",
    launch: "Start › Settings",
    distribution: "bundled",
    features: [
      "Users: look up a user, change a password, set Administrator or Standard",
      "Display: pick a screen mode from the host’s published list",
      "Performance: Alpha renderer, Live previews, Mascot and Reduce motion",
      "Network: DHCP or static IPv4 address, prefix and gateway",
      "Language & Keyboard: ordered languages, formats and 30 keyboard layouts, per user",
      "Themes: nine ready-made themes, a part-by-part customiser and import/export",
      "Elara: sign in and pick the assistant’s model",
      "Secure devices: remember USB devices with a 128-bit key for an encrypted channel",
      "Plugin pages added by installed packages (up to four)",
    ],
    status: "working",
    statusNote:
      "Themes are saved as drafts and only apply after the next sign-in; live apply is on the open checklist. Built-in pages are hard-wired.",
    tasks: [
      { title: "Open the Control Panel", steps: ["Start › “Settings”, or the C button in the Start menu’s left strip."] },
    ],
    limits: ["The window is 780 × 460 and the page list is fixed in the build."],
  },
  {
    slug: "desktop-mascot",
    name: "Desktop Mascot",
    category: "Desktop",
    tagline: "Elara, a dot-matrix figure who floats above your windows and opens the chat.",
    summary:
      "A shaped, click-through window layered above app windows and below the taskbar. She floats and blinks, hops when she talks, and her speech bubble says what the assistant is doing. Click her to open the Elara chat.",
    launch: "Start › Accessories › Desktop Mascot, or Settings › Performance › Mascot",
    distribution: "bundled",
    features: [
      "Gentle float and blink animation; drag to move her",
      "Speech bubble that follows the assistant’s state: thinking, answered, needs a sign-in, failed",
      "Never takes keyboard focus; clicks pass through except on her figure and bubble",
      "Honours “Reduce motion”",
      "Off by default",
    ],
    status: "working",
    statusNote: "Bubble text is English only for now.",
    tasks: [
      {
        title: "Show the mascot",
        steps: ["Start › Settings › Performance, tick “Mascot”.", "Or Start › Accessories › “Desktop Mascot”."],
      },
      { title: "Ask Elara a question", steps: ["Click the mascot, or the Elara icon in the tray, to open the chat window."] },
      {
        title: "Dismiss the mascot",
        steps: ["Right-click her; she says goodbye and exits.", "Untick “Mascot” to stop her starting at login."],
      },
    ],
    limits: ["One mascot at a time."],
  },
];
