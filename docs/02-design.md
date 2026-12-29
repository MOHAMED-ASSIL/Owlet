# Owlet: System Design

Status: **final**, last updated 2026-12-29
Based on: `01-requirements.md`

## 1. Technology

| Need | Choice | Why |
|---|---|---|
| Desktop app | **Electron** | Tray, notifications and sleep detection are built in. Uses only JavaScript, HTML and CSS. |
| Interface | **Plain HTML, CSS, JavaScript** | Two small windows do not need a framework or a build step. |
| Owlet's drawing | **Pixel grid in code** | Text grids are easy to edit and stay sharp when enlarged. The tray icon has its own 16x16 grid to match its real size. |
| Tests | **Node's built-in test runner** | Nothing to install. |
| Installer | **electron-builder** | Produces one setup file, installed per user without administrator rights. |

**Alternatives considered**

- **Tauri:** much smaller and lighter, but needs Rust and Microsoft's C++ build tools, plus a second language to learn.
- **Python with a tray library:** a small start, but a colorful animated panel is harder to build and package.

**The trade-off:** Electron includes a whole browser engine, so the installer is about 113 MB and memory use about 135 MB. That is acceptable for an app open only while studying. Drawing without the graphics card saves about 80 MB of memory. Tauri remains an option because the interface code could be reused.

## 2. Architecture

Electron apps have two sides: a **main process** that talks to Windows, and a **renderer** for each window.

```
Main process                              Renderers (one per window)
+-------------------------------+         +----------------------+
| main.js                       |  state  | panel.js: the panel  |
|  tray, windows, notifications | ------> | perch.js: the branch |
|        |                      |         | pixels.js: drawings  |
|  session.js                   | <------ |                      |
|  timer rules, no Electron     | actions |                      |
|  view.js                      |         |                      |
|  open, minimized or hidden    |         |                      |
+-------------------------------+         +----------------------+
                     preload.js: the only bridge
```

**Main rule:** the main process owns the truth and the windows only display it. That is why hiding or minimizing Owlet cannot affect the timer.

## 3. Components

| File | Job |
|---|---|
| `session.js` | All timer rules: modes, start, pause, stop, rounds, totals. Receives the current time as input, so tests can simulate hours instantly. |
| `view.js` | The rules for which of its three sizes the owl has. No Electron, so they can be tested. |
| `main.js` | Tray icon, both windows, notifications, quit confirmation, noticing sleep and a locked PC. |
| `platform.js` | Window positions and other Windows-specific details, kept apart so other systems could be added later. |
| `preload.js` | Exposes a few safe functions to the two windows. |
| `panel.html/.css/.js` | The panel (Owlet opened). |
| `perch.html/.css/.js` | Owlet on the branch (Owlet minimized). Only draws, has no controls. |
| `format.js` | How a state is put into words and moods. Shared by the tray and both windows. |
| `pixels.js` | Drawings used by the tray and both windows: tray icon, owl, props, panel scene and digits. |
| `branch.js` | The branch: wood, leaves, sign, books, hammock and the squirrel's story. |

## 4. Data model (in memory only)

```
session.js
  mode:      'stopwatch' | 'pomodoro'
  phase:     'idle' | 'focus' | 'break' | 'waiting'
  subject:   text
  since:     when the running phase started or resumed, null while nothing runs
  before:    time in this phase before the last pause
  earlier:   focus time from earlier Pomodoros of this session
  sessions:  [ { subject, focusMs } ]   finished sessions

view.js
  open:       the panel is showing
  closeTo:    'minimized' | 'hidden'    where the owl goes when the panel closes
  closedAt:   when the panel last closed

main.js
  perched:    the branch is showing
  near:       the mouse is close to the branch
  cheerUntil: when the celebration ends
```

Totals, the bar and rounds are not stored, because they can be calculated. Rounds are the full 25-minute blocks in each session, added together.

## 5. Timer rules

```
idle --Start--> focus --Stop--> idle (session added to the list)
                focus --25 min, Pomodoro only--> break --5 min or Skip--> waiting
                waiting --Start--> focus        waiting or break --Stop--> idle
Pause and Resume work during focus. A break can only be skipped.
```

- **Time is measured, not counted.** The app compares readings of a steady internal clock that ignores changes to the computer's time, instead of adding one every second, because one-second timers drift.
- **Noticing sleep:** Windows announces it, and as a safety net, a gap of more than 30 seconds between two updates also counts as sleep.
- **Sleep:** when the computer sleeps during focus, the timer pauses and stays paused until you press Resume. If it sleeps during a break, the break is over when it wakes.
- **Locking the PC** (Win+L) pauses focus, because you left your desk. A break goes on, because that is what breaks are for.
- **Only checked time is shown.** The state always describes the last update, so time that turns out to be sleep never appears on screen.
- **Pomodoro sessions:** several focus periods belong to one session until you press Stop. Stop also works while waiting for the next period.
- **Mode** can only be changed when no session is active.
- **Rounds belong to a session.** Every session starts with an empty bar, so the bar, the Pomodoro and the celebration always agree.
- **Very short sessions** (under one second) are not added to the list.
- **Round notifications** appear in stopwatch mode. In Pomodoro mode only the period notifications appear, to avoid double messages.

## 6. Bridge between the windows and main

- Window to main, timer: `act(name, value)` with `start`, `pause`, `resume`, `stop`, `skipBreak`, `setMode`, `setSubject`. Unknown names are ignored.
- Window to main, view: `view(name)` with `minimize`, `hide`
- Panel to main: `setHeight(pixels)`, because the session list makes the panel taller
- Main to windows: `onState(state)`, whenever something visible changes, so about once per second while time runs
- Main to the branch: `near`, part of the state, tells it to fade while the mouse is close
- The branch sends nothing back

## 7. Look

The branch is designed in `design/branch-mockup.html`: open it in a browser to try every state. It uses the app's own drawings, so the two cannot differ.

- **Owlet:** a purple pixel-art owl with coral headphones. The tray version is 16x16; the panel version is 20x17 and has more detail.
- **Tray icons:** three looks, drawn by the app at the exact size the screen needs, so there are no image files to maintain. Grey and asleep when idle or paused, purple and awake when focusing, purple and asleep on a break.
- **Panel:** 288 px wide, opening just above the clock. A small night scene on top, controls below.
- **Scene:** at night, Owlet studies and the moon crosses the sky once per round, with a shooting star now and then. A break brings a sunrise. Finished rounds are a pile of books (up to 16 are drawn; the count keeps going).
- **Controls:** time in pixel digits, a bar with one block per minute (the current one pulses), a short hint such as "12 min to the next book", subject line, main and stop buttons, mode switch. Minimize and Hide in tray are at the top right. The session list appears once a session is finished.
- **Owlet on the branch:** the same pixel owl on a branch from the right edge, 204x144 px (a little larger at some scalings, so the pixels stay sharp), on a transparent background with a dark outline. A wooden sign with the time hangs on two ropes, and up to 8 books stand on the branch.
- **While paused:** a visit of about 20 seconds, then 20 quiet seconds. The squirrel looks around the trunk, tiptoes to the books and walks off with one. Owlet opens one eye, then both, and the squirrel freezes, brings it back and runs away. Every second visit it wears a blue mask. With no books yet, it looks left and right, shows a question mark and walks away, while Owlet sleeps on. It is only a drawing: the round count is not touched.
- **Two places, two roles:** the branch is a small companion at the edge of the screen; the panel is Owlet's own place under the sky. They share the owl, the books and the colors, but not their scenes. Pause: hammock and squirrel on the branch, just a sleeping owl in the panel (a cloud with dreams was tried and was too much). Break: a butterfly on the branch, a sunrise in the panel.
- **Round finished:** a simple celebration of 5.6 seconds. In both places Owlet jumps, a little confetti falls and the new book drops in and bounces, and the sign or the bar turns gold. On the branch the squirrel runs in as a friend: they high five, dance to the music in Owlet's headphones, and it runs home. In the panel, Owlet gets a graduation cap and throws it away at the end. A crown and fireworks were tried and were too much.
- **One celebration clock:** the main process decides when a celebration starts and ends, so both windows and the tray always agree.
- **While studying,** movement stays small and slow.
- **Style:** the first flat pixel version. Realistic, smooth cartoon and shaded pixel versions were tried and rejected, so the flat version stays.
- There is one Owlet in three sizes:

  | Size | What you see | How to get there |
  |---|---|---|
  | Open | Panel | Click the tray icon |
  | Minimized | Owl on the branch | Start a session, press Minimize, or click outside the panel |
  | Hidden | Tray icon only | Press Hide in tray; Minimize brings the owl back |

  Clicking outside returns to the last choice, minimized or hidden. Without a session, only the tray icon and panel are used.
- **Props:** chosen by simple keyword matching on the subject. Short keywords only count at the start of a word, so "aftermath" is not math. English keywords for now.
- **Motion:** about three frames per second (six while paused or celebrating), only while the panel or Owlet is visible. Off if animations are disabled in Windows settings.

## 8. Folder structure

```
owlet/
  package.json  package-lock.json  README.md  LICENSE  .gitignore  .gitattributes
  .github/      workflows/build.yml (tests, installer and releases)
  docs/         requirements, design, plan and the README pictures
  design/       branch-mockup.html
  src/          main.js  preload.js  session.js  view.js  platform.js
  src/ui/       panel.html  panel.css  panel.js  perch.html  perch.css  perch.js  branch.js  pixels.js  format.js
  scripts/      icon.js (draws the app icon from the tray icon's pixels), check-app.js (tests the real app)
  test/         session, view, format, platform, pixels and branch tests
  dist/         the finished installer, made by `npm run dist` (not in git)
```

There is no `.env` file because the app has no secrets or machine-specific values.

## 9. Security and privacy

- Both windows run isolated, without access to files or Node.
- Their content policy blocks all network requests, and there is no update check.
- Subject names are inserted as plain text, never as HTML.
- No study data is saved. Electron itself keeps some technical cache files in the user's app data folder.

## 10. Other decisions

- **Owlet on the branch is a second window:** transparent, frameless, always on top and never focused. It gets the same state from the main process as the panel, so there is still only one timer.
- **It ignores the mouse completely.** Anything that stays on top covers something, so it must never catch a click. An earlier version had buttons that appeared on hover. That needed a window that was clickable in some places and at some moments, and it kept failing. Controls now exist only in the panel. The cost is one more click to pause.
- **Fading:** because the window ignores the mouse, the main process compares the real mouse position with the window about ten times per second, only while the branch is visible.
- **Position:** the right edge of the main screen's free area, 88 px from the top, which is below the window buttons and the address bar of a maximized browser. The taskbar can be anywhere and can hide itself without affecting it.
- **Only one copy runs.** Starting the app again opens the existing panel.
- **Installer instead of a portable file:** Windows notifications work reliably only with a Start menu shortcut, which the installer creates.
- **Quitting** asks first when there is focus time to lose. Every way to quit goes through the same check, but Windows shutting down is never held up.
- **Subject** can be edited until the session is stopped.

## 11. Sharing on GitHub

- **For users:** each version is a GitHub Release with one setup file.
- **Built by GitHub, not by a personal PC:** `.github/workflows/build.yml` runs the tests and builds the setup file on every change. Pushing a tag such as `v1.0.2` also prepares a draft release with the setup file, to check and publish by hand.
- **For developers:** Node is the only thing to install. Exact dependency versions are locked in `package-lock.json`. The `overrides` in `package.json` replace a few outdated packages inside electron-builder that have known security problems; they can go once electron-builder updates them itself.
- **License:** MIT, the usual simple choice that lets anyone use and change it.
- **macOS and Linux:** not in version 1. Electron supports them, so they remain possible later.

## 12. Testing

- **Automated:** timer rules (pause, Pomodoro changes, sleep, totals), round counts, which size the owl has, words and notifications, window positions and the pixel drawings.
- **Start test:** `npm run test:app` starts the real app with its own profile and goes through a session: start, lock the PC, resume, hide, and quit. GitHub runs it too.
- **By hand:** tray clicks, window positions, Owlet above maximized and full-screen apps, clicks passing through and fading, notifications, sleep and wake, installer. Repeat the positions at 100%, 125% and 150% scaling.
