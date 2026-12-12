import type { App } from "./types";

/** Everyday and demo apps. Source: elara-os epa/app, checked against master 36742b3a8 (12 Dec 2026). */
export const everydayApps: App[] = [
  {
    slug: "file-manager",
    name: "Files",
    category: "Everyday",
    tagline: "A two-pane file browser backed by the real Elara filesystem.",
    summary:
      "A folder tree on the left and the contents of the current folder on the right. It reads real directory listings and can create folders, rename, delete, cut, copy and paste files, in list or icon-grid view.",
    launch: "Start › Files (All Apps or Accessories)",
    distribution: "bundled",
    features: [
      "Tree shortcuts for Documents, Downloads, Pictures and Root",
      "List and grid views with a toggle in the toolbar",
      "Back, Forward, Up and Refresh with eight steps of history each way",
      "File, Edit, View and Go menus: New Folder, Rename, Delete, Cut, Copy, Paste, Hidden Files, Home",
      "Multi-select of files, a confirm dialog for delete, and a draggable splitter between the panes",
      "Status line: Loading, Ready, Empty folder, or the item count",
    ],
    status: "working",
    statusNote: "A working browser with stated gaps: files cannot be opened from it yet, and only the first 15 entries of a folder are listed.",
    tasks: [
      {
        title: "Browse to a folder",
        steps: [
          "Start › Files.",
          "In the left tree click Documents, Downloads, Pictures or Root.",
          "Click a folder row in the right pane to enter it. Click the “..” row, the Up button or Go › Up to go to the parent.",
          "Go › Back, Go › Forward and Go › Home move through history.",
        ],
      },
      {
        title: "Create a new folder",
        steps: [
          "Navigate to where the folder should live.",
          "Choose File › New Folder. A “New Folder” dialog opens pre-filled with a name.",
          "Edit the name and press Enter, or click OK. Escape or Cancel aborts.",
        ],
      },
      {
        title: "Rename a file",
        steps: ["Click the file once to select it.", "Choose File › Rename, edit the name and press Enter or click OK."],
        note: "Only files can be renamed, not folders.",
      },
      {
        title: "Delete files",
        steps: [
          "Click one or more files to select them (click again to deselect).",
          "Choose File › Delete and answer “Delete items?” with Yes.",
        ],
      },
      {
        title: "Copy or move files",
        steps: [
          "Select files, then Edit › Copy (or Edit › Cut).",
          "Navigate to the destination folder.",
          "Choose Edit › Paste.",
        ],
      },
      { title: "Show hidden files", steps: ["Choose View › Hidden Files. Choosing it again hides them."] },
    ],
    limits: [
      "Clicking a file only selects it; there is no open-with yet.",
      "Only 15 entries per folder are listed, and names are shown cut to 16 bytes. A file whose name is longer cannot be renamed, deleted, copied or moved from here.",
      "Copy duplicates only the first 4096 bytes of a file.",
      "No search, drag and drop, trash or keyboard shortcuts for the menus.",
      "Folders cannot be selected for rename, delete, cut or copy.",
    ],
  },
  {
    slug: "text-editor",
    name: "Text Editor",
    category: "Everyday",
    tagline: "A tabbed plain-text editor that opens and saves real files.",
    summary:
      "Edit up to eight documents at once with selection, clipboard and UTF-8 text. Open and Save As use a path bar, and the usual shortcuts all work.",
    launch: "Start › Text Editor (All Apps or Accessories)",
    distribution: "bundled",
    features: [
      "Up to eight tabs, each showing the file name (or “Untitled N”) and “*” when unsaved",
      "File and Edit menus plus New, Open and Save toolbar buttons",
      "Path bar for Open and Save As, accepting absolute, ~/ and home-relative paths",
      "Selection with Shift+movement or the mouse; Home/End and Ctrl+Home/End",
      "Ctrl+S, Ctrl+O, Ctrl+N, Ctrl+W, Ctrl+A, Ctrl+C, Ctrl+X and Ctrl+V",
      "Long lines wrap at the window width; the clipboard is shared with other apps",
    ],
    status: "working",
    statusNote: "Plain editing is solid. There is no undo, find/replace or syntax highlighting yet.",
    tasks: [
      {
        title: "Open a file",
        steps: [
          "Press Ctrl+O, or click Open, or choose File › Open.",
          "A path bar appears pre-filled with “~/Documents/”. Type the rest of the path, or replace it with an absolute path.",
          "Press Enter. The file opens in a new tab, or switches to the tab that already has it.",
        ],
      },
      {
        title: "Create and save a new document",
        steps: [
          "Press Ctrl+N (File › New) for a new “Untitled N” tab and type.",
          "Press Ctrl+S. Because it is untitled the path bar opens with “Save as:”.",
          "Type a path such as ~/Documents/notes.txt and press Enter. The status shows Saving, then Saved.",
        ],
      },
      {
        title: "Save a copy under a new name",
        steps: ["Choose File › Save As.", "Edit the path shown and press Enter."],
      },
      {
        title: "Close a tab with unsaved changes",
        steps: [
          "Press Ctrl+W, choose File › Close Tab, or click the tab’s close button.",
          "The status bar shows “Unsaved: close again to discard”. Repeat to discard, or save first.",
        ],
      },
      {
        title: "Copy and paste text",
        steps: [
          "Select text with Shift+arrows or the mouse, or press Ctrl+A.",
          "Press Ctrl+C (Edit › Copy), then Ctrl+V (Edit › Paste).",
        ],
      },
    ],
    limits: [
      "Each tab holds up to 16 KiB; a larger file opens read-only (“Too large to edit”).",
      "The path bar accepts printable ASCII only, up to 120 bytes.",
      "No undo, search/replace or line numbers.",
    ],
  },
  {
    slug: "terminal",
    name: "Terminal",
    category: "Everyday",
    tagline: "A VT100/ANSI terminal running Elara’s interactive shell.",
    summary:
      "A character-grid window that runs Elara’s own shell, interprets standard escape sequences (so colours and full-screen programs work) and supports mouse selection and copy/paste.",
    launch: "Start › Terminal (All Apps or Accessories)",
    distribution: "bundled",
    features: [
      "Runs the interactive “bash” shell and sends keystrokes as UTF-8",
      "VT100/ANSI interpreter: cursor movement, erase, scroll regions, alternate screen",
      "Basic, bright and 256-colour SGR colours; bold, underline and reverse",
      "Wide characters and combining marks",
      "Mouse selection; right-click menu with Copy and Paste; Ctrl+Shift+C and Ctrl+Shift+V",
      "The grid resizes with the window",
    ],
    status: "working",
    statusNote: "The shell is Elara’s own, not GNU bash. No scrollback, tabs or split panes are described in the source.",
    tasks: [
      {
        title: "Open a terminal",
        steps: ["Start › Terminal.", "Type commands at the prompt and press Enter."],
      },
      {
        title: "Copy text out of the terminal",
        steps: ["Drag with the mouse over the text to select it.", "Press Ctrl+Shift+C, or right-click and choose “Copy”."],
      },
      { title: "Paste into the terminal", steps: ["Press Ctrl+Shift+V, or right-click in the window and choose “Paste”."] },
    ],
    limits: [
      "No scrollback buffer, tabs, split panes or font settings.",
      "A paste sends up to 256 clipboard bytes at a time.",
      "If the shell cannot start, the window prints “bash launch failed”.",
    ],
  },
  {
    slug: "browser",
    name: "Browser",
    category: "Internet",
    tagline: "A web browser written in E, with its own HTML, CSS and JavaScript engines.",
    summary:
      "Loads http and https pages over Elara’s own TCP, DNS and TLS stack, runs page scripts and draws the page in the window. It has tabs, can route all traffic through Tor, and in a remote session it can play video and audio.",
    launch: "Start › Internet › Browser",
    distribution: "bundled",
    features: [
      "Up to eight tabs, an address bar, a Go button and a direct/Tor route toggle",
      "HTML parsing and the CSS cascade: @media, calc(), container query units, modern colour functions, :has(), tables, multi-column layout and sticky positioning",
      "Visual effects: gradients, shadows, 2D and 3D transforms, CSS transitions and animations, filters (blur, drop-shadow, colour filters), clip-path shapes, gradient masks, blend modes and border images",
      "Text: right-to-left and Arabic text, vertical writing modes, emoji, hyphenation, balanced line wrapping and text decorations drawn as Chromium draws them",
      "Light and dark colour schemes, native-looking form controls, progress bars and meters",
      "Web fonts (TrueType, WOFF, WOFF2); PNG, JPEG, GIF, BMP and SVG images; inline SVG and <canvas> 2D drawing",
      "Page JavaScript through the EJS engine: classic and module scripts, fetch and XMLHttpRequest (text or binary), timers, events and form submission",
      "<video> and <audio> in a remote session: the browser fetches the media and streams it to the remote desktop client, which decodes and plays it; pages can drive it with play(), pause(), media events and MediaSource",
      "HTTPS through Elara’s own TLS client, which offers TLS 1.3 and falls back to TLS 1.2",
      ".onion addresses through Tor, with names resolved by Tor",
      "Loading stages shown as ordinary pages: Resolving, Loading, Securing, Receiving",
    ],
    status: "partial",
    statusNote:
      "In active development and measured against Chromium. Video playback in a remote session was first seen working end to end on 12 December 2026. Not yet: cookies, CORS, text selection, <select> pop-ups, form validation, file uploads and window.open.",
    tasks: [
      {
        title: "Open a web page",
        steps: [
          "Start › Internet › Browser.",
          "Click the address bar and type an address such as example.com (the http:// or https:// prefix is optional).",
          "Press Enter or click “Go”.",
        ],
      },
      {
        title: "Open and switch tabs",
        steps: [
          "Press Ctrl+T, or click “+”. The address bar is focused.",
          "Type an address and press Enter.",
          "Switch with Ctrl+Tab or Ctrl+Shift+Tab, or click a tab label. Close with Ctrl+W or the tab’s close button.",
        ],
      },
      {
        title: "Open a link in a background tab",
        steps: ["Ctrl+click (or middle-click) the link.", "Select the new tab with Ctrl+Tab; it loads when selected."],
      },
      {
        title: "Route browsing through Tor",
        steps: [
          "Make sure the Tor app is installed and running.",
          "Click the route button that shows “direct” so it switches to Tor.",
          "Load a page. The setting applies to the next page load and lasts until logout.",
        ],
      },
      {
        title: "Scroll a page",
        steps: ["Use the mouse wheel, Page Up/Page Down or the Up/Down arrows, or drag the scrollbar."],
      },
      {
        title: "Play a video",
        steps: [
          "Connect to Elara with the remote desktop client.",
          "Open a page with a <video> or <audio> element.",
          "Click the video to play or stop it. A muted autoplay video starts by itself when the page is ready.",
        ],
        note: "On the machine’s own screen the video area stays grey and says video is not supported there. An administrator can also turn video streams off for an installation.",
      },
    ],
    limits: [
      "No back/forward buttons, bookmarks, history list, downloads or find-in-page yet.",
      "The HTTP response buffer is capped at 2 MiB, so a longer page is truncated.",
      "Video and audio play only in a remote session, with at most two video streams at a time.",
      "A tab in the background is not kept running: its page loads again when you select it.",
      "How certificate trust is shown to the user has not been confirmed.",
      "Pixel identity with Chromium is not expected: fonts, OS and CPU differ.",
    ],
  },
  {
    slug: "calendar",
    name: "Calendar",
    category: "Everyday",
    tagline: "A month calendar with appointments, diary notes and colour tags.",
    summary:
      "Entries are stored per user by the session shell, so the taskbar clock popup shows the same data. Select a day to see and edit its entries, and colour whole days, weeks or months with named tags.",
    launch: "Start › Calendar, or the clock in the taskbar",
    distribution: "bundled",
    features: [
      "Month grid with previous, next and Today buttons",
      "Appointments with start and end times, and diary notes",
      "Up to 16 named colour tags applied to a day, week or month",
      "Up to 256 entries per user, saved by the session shell",
      "Opens from the taskbar clock popup at the selected day",
    ],
    status: "working",
    statusNote: "No reminders, recurring events, import/export or multiple calendars yet.",
    tasks: [
      {
        title: "Jump to today",
        steps: ["Start › Calendar, then click “Today”. Or click the clock in the taskbar and press “Open Calendar”."],
      },
      {
        title: "Add an appointment",
        steps: [
          "Click the day in the month grid.",
          "Click “New” and choose “Appointment” in the type dropdown.",
          "Enter start and end times as HH:MM (for example 09:00 and 10:00) and type the text in the body box.",
          "Click “Save”. The entry appears in the day list.",
        ],
      },
      {
        title: "Add a diary note",
        steps: ["Select the day and choose “Diary note” in the type dropdown.", "Type the text and click “Save”."],
      },
      {
        title: "Edit or delete an entry",
        steps: ["Click the entry in the day list.", "Change it and click “Save”, or click “Delete”."],
      },
      {
        title: "Colour a day, week or month",
        steps: [
          "Under “Colour tags”, type a name in “Tag name”, pick a colour and click “Save tag”.",
          "Pick the tag in the first dropdown, select a day, then click “Day”, “Week” or “Month”.",
          "“Clear” removes the colour again.",
        ],
      },
    ],
    limits: ["Entry text is capped at 960 bytes.", "An end time earlier than the start time is refused."],
  },
  {
    slug: "elara-assistant",
    name: "Elara",
    category: "Everyday",
    tagline: "A built-in chat assistant, backed by Claude, that answers questions about Elara OS.",
    summary:
      "Elara has three faces: a chat window, a taskbar tray icon and an optional dot-matrix mascot on the desktop. It uses your own Claude Console account. Today it answers and explains; it does not yet operate the OS on your behalf.",
    launch: "Start › Elara, the taskbar tray icon, or the desktop mascot",
    distribution: "bundled",
    features: [
      "Chat window with bubbles, a prompt box, an Ask button and a New chat button",
      "Sign in with Claude from the Control Panel, or use a Console API key",
      "Model choice in the Control Panel: Opus 5.5, Sonnet 5.5 or Haiku 5.5",
      "Replies in your language",
      "Clear notices for sign-in, network and length problems",
      "Agent UI: an OS-wide interface that lets approved AI agents see and drive apps behind a consent prompt",
    ],
    status: "partial",
    statusNote:
      "The chat window, tray icon, mascot and Claude sign-in are built. Acting on your behalf, streaming answers, Markdown rendering and saved chat history are planned. The agent interface is built and awaiting a live test.",
    tasks: [
      {
        title: "Sign in so Elara can answer",
        steps: [
          "Start › Settings, then pick “Elara” in the left list.",
          "Click “Sign in with Claude”. The status shows “Sign-in link copied”.",
          "Paste the link into a browser, sign in, choose an organisation and copy the code the page shows.",
          "Back in the Control Panel click “Paste code”. The status goes to “Signing in…” then “Signed in”.",
        ],
        note: "Alternatively copy a Console API key and click “Paste API key”.",
      },
      {
        title: "Choose the model",
        steps: ["Control Panel › Elara › “Model”: choose Opus 5.5, Sonnet 5.5 or Haiku 5.5. The status shows “Model saved”."],
      },
      {
        title: "Ask a question",
        steps: [
          "Start › Elara, or click the tray icon or the mascot.",
          "Type in the prompt box and press Enter (Shift+Enter for a new line), or click “Ask”.",
          "Wait for “Elara is thinking…” to finish; the answer appears as a bubble.",
        ],
      },
      { title: "Start over", steps: ["Click “New chat”. It does nothing while a question is still out."] },
      { title: "Sign out", steps: ["Control Panel › Elara › “Sign out”."] },
    ],
    limits: [
      "Needs network access and a Claude Console account; usage is billed to that organisation’s Console account.",
      "No persistent chat history, Markdown rendering or streaming yet.",
      "Elara is not yet an allowlisted agent client, so it cannot drive apps.",
    ],
  },
  {
    slug: "widget-gallery",
    name: "Widget Gallery",
    category: "Development",
    tagline: "A developer demo of the extended Elara widget set.",
    summary:
      "Checkboxes, radio buttons, toggles, sliders, steppers, a colour picker, progress bars, a video box and more, built from a JSON form. It proves the form system; its switches are demo controls and change no real settings.",
    launch: "Start › Development › Gallery",
    distribution: "bundled",
    features: [
      "Choices group with checkboxes, radio buttons and a toggle",
      "Values group with a slider, range slider, stepper, number input and colour picker",
      "Progress bar, spinner, card and link",
      "A Video box that plays a sample clip in a remote session",
      "An event line that echoes every interaction",
    ],
    status: "working",
    statusNote: "A developer demo, not a settings app.",
    tasks: [
      {
        title: "Try the widgets",
        steps: ["Start › Development › Gallery.", "Click or drag the controls; the bottom status label reports what changed."],
      },
      {
        title: "Play the sample video",
        steps: [
          "Open the Gallery in a session from the remote desktop client.",
          "In the Video box click “Play”. The label under it shows Loading, Playing and then Finished.",
        ],
        note: "Without a remote client the label says “No remote client”; if video is turned off for the installation it says “Denied by policy”.",
      },
    ],
  },
  {
    slug: "lists-and-nav",
    name: "Lists and Nav",
    category: "Development",
    tagline: "A developer demo of list and navigation widgets.",
    summary:
      "Breadcrumbs, navigation menus, tabs, tables, trees, lists, dropdowns, comboboxes and pagination, all with hard-coded sample data. It is live proof of the form system rather than a file manager.",
    launch: "Start › Development › Lists and Nav",
    distribution: "bundled",
    features: [
      "Breadcrumb and navigation items",
      "Tabs for a table, a tree and a list",
      "A colour dropdown, a size combobox and pagination",
      "A status label that echoes every selection",
    ],
    status: "working",
    statusNote: "A developer demo using sample data only.",
    tasks: [
      {
        title: "See the list and navigation widgets",
        steps: [
          "Start › Development › Lists and Nav.",
          "Click the “Files”, “Tree” and “List” tabs and pick items; the status label echoes the choice.",
        ],
      },
    ],
  },
  {
    slug: "menus-and-more",
    name: "Menus and More",
    category: "Development",
    tagline: "A developer demo of window chrome: menus, toolbars, dialogs and pickers.",
    summary:
      "“Chrome” here means window chrome, not a browser. The app shows a menu bar, toolbar, expanders, a calendar widget, date and time pickers, an alert, a tooltip, a dialog and a status bar, all with placeholder values.",
    launch: "Start › Development › Menus and More",
    distribution: "bundled",
    features: [
      "File and View menus and a toolbar",
      "Expanders, calendar, date and time pickers",
      "Alert, tooltip and confirm dialog",
      "A status bar that echoes each pick",
    ],
    status: "working",
    statusNote: "A developer demo; nothing reads real system data.",
    tasks: [
      {
        title: "Try the window-chrome widgets",
        steps: [
          "Start › Development › Menus and More.",
          "Use the File and View menus, toolbar buttons, expanders and the dialog; the status bar reports each pick.",
        ],
      },
    ],
  },
  {
    slug: "viewport-3d",
    name: "3D Viewport",
    category: "Creative",
    tagline: "A demo of Elara’s 3D foundation: orbit, zoom, slice and select a generated scene.",
    summary:
      "Shows a generated “constellation” of points in three layers that you can orbit, zoom, slice and select. Zooming in dissolves a layer into clusters and a cluster into points. All 3D work happens in E inside the app; the window manager only executes the resulting 2D draw list.",
    launch: "Start › Development › 3D Viewport",
    distribution: "bundled",
    features: [
      "Mouse: wheel zoom, drag orbit, right-drag pan, click select, double-click focus",
      "Keys: + and − zoom, arrows turn, F focus, R reset, S cycle slice mode, A change axis, [ and ] move the slab",
      "Slice modes Off, Clip and Dim on the X, Y or Z axis",
      "Level of detail that cross-fades layers into clusters and points",
      "Readouts for item count, distance, slab, LOD and the selected group or point",
    ],
    status: "working",
    statusNote: "A demo of the built-in scene only. There is no file import, editing or export; see Elara Studio 3D for a standalone 3D app.",
    tasks: [
      {
        title: "Look around the scene",
        steps: [
          "Start › Development › 3D Viewport.",
          "Drag to orbit, scroll (or press + / −) to zoom, right-drag to pan.",
          "Click a cluster or point to select it, then press F (or double-click, or click “Focus”) to centre on it.",
          "Press R (or click “Reset”) to return to the start view.",
        ],
      },
      {
        title: "Slice the scene",
        steps: [
          "Press S to cycle the slice mode: “Clip” removes everything outside the slab, “Dim” fades it.",
          "Press A to choose the axis, and [ or ] (or “Slice -” / “Slice +”) to move the slab.",
        ],
      },
    ],
  },
];
