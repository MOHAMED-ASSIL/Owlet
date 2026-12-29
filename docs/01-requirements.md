# Owlet: Requirements

Status: **final 2026-12-22**, final design agreed the same day

## 1. Problem

Starting to study is hard, and it is easy to lose track of how long you really studied. Most trackers are heavy: accounts, dashboards, settings. We want something tiny and fun that is one click away and makes study time visible.

## 2. Concept

**Owlet** is a small pixel-art owl with headphones that lives in the Windows system tray, next to the clock. It is drawn like a logo: blocky, flat and readable at 16 pixels.

- Clicking the tray icon opens a tiny terminal-style panel, right next to the icon, like the Windows clock flyout.
- When a session starts, the panel closes and Owlet **sits on a branch** that grows from the right edge of the screen, on top of whatever is open, with a hanging sign that shows the time.
- Owlet reacts: it studies with you, has a hot drink on breaks and jumps when you finish a round. When you pause, it sleeps in a hammock while a squirrel tries to steal a book. When you finish a round, the squirrel comes as a friend and they dance.
- A bar fills over **25 minutes** of focus. Each full bar is a **round**, and each round adds a book to Owlet's branch.

The motivation is a companion that wakes up when you work, a row of books that shows your effort, and a bar that is never far from full.

## 3. Users

- **First:** one student, on their own Windows 11 PC, until the app is finished and tested.
- **Then:** anyone, through a public GitHub repository. Two groups matter:
  - **People who just want to use it:** download one file, install, study. No technical knowledge.
  - **People who want to change it:** clone, `npm install`, `npm start`.

## 4. Functional requirements

| ID | Requirement |
|---|---|
| | **Timer** |
| F1 | A session can be started, paused, resumed and stopped. |
| F2 | **Stopwatch mode** (default) counts up until stopped. |
| F3 | **Pomodoro mode** runs 25 min focus, then a 5 min break that can be skipped. The mode can only be changed between sessions. |
| F4 | A session can have an optional subject, typed as free text and editable until the session is stopped. |
| F5 | A bar fills over 25 minutes of focus in a session. Each full bar counts as one round. Every session starts with an empty bar, and pauses and breaks do not count. |
| | **Tray icon** |
| F6 | The app shows an icon in the system tray that looks different when focusing, on break, and idle or paused. |
| F7 | The panel opens when the app starts. Clicking the icon opens or closes it. Right-clicking offers Open and Quit. Quit asks for confirmation if there is any focus time to lose. |
| F8 | Pointing at the icon during a session shows the state and time. |
| | **Panel (Owlet opened)** |
| F9 | The panel shows Owlet, the time, the bar, a hint about the next book, the round count, the subject, the controls and the mode. |
| F10 | After the first finished session, the panel also shows total focus time and the list of sessions (subject and duration) since the app was opened. |
| F11 | During a session, **Minimize** turns the panel into Owlet on the branch, and **Hide in tray** leaves only the icon. Clicking elsewhere returns to whichever of the two was used last. |
| | **Owlet on the branch (Owlet minimized)** |
| F12 | Starting a session minimizes the panel. Owlet then sits on a branch at the right edge of the screen, below the window buttons, with the time and one book per round (up to 8 are drawn), above other windows such as a PDF or a document. |
| F13 | Owlet on the branch is only for looking: it has no buttons and cannot be dragged. Every click passes through it to the window below. |
| F14 | When the mouse comes near, Owlet becomes almost invisible, and it returns when the mouse leaves. |
| F15 | Owlet never takes keyboard focus. |
| F16 | What Owlet holds depends on the subject: a calculator, a laptop, a flask, or a book by default. |
| F17 | While paused, or while Pomodoro waits for the next start, the panel simply shows Owlet asleep. On the branch, Owlet sleeps in a hammock and a squirrel comes looking for books. If there are books, it tries to steal one: Owlet opens its eyes, and the squirrel puts it back and runs away. If there are none, it finds nothing and leaves, and Owlet sleeps on. The round count never changes. |
| F18 | When a round is finished, both places celebrate for about 5 seconds: the new book drops in, Owlet jumps and the sign or bar turns gold. On the branch the squirrel joins for a high five and a dance. In the panel Owlet throws a graduation cap. Pressing any button ends it. |
| | **Notifications** |
| F19 | A Windows notification appears when a Pomodoro focus or break period ends, and silently when a round completes in stopwatch mode. Clicking it opens the panel. |

## 5. Non-functional requirements

- **No memory:** nothing is saved. Quitting clears the sessions, the total and the rounds.
- **Active only when used:** the app does not start with the computer and sends no reminders when closed.
- **Private:** no account, no network access, no tracking.
- **Accurate:** the timer is correct even when Owlet is hidden. Time while the PC sleeps is not counted, and locking the PC pauses a focus period (a break goes on).
- **Light:** no noticeable effect on the PC while running.
- **Look:** a small pixel-art logo and a compact terminal-style panel; the time is always easy to read. If animations are turned off in Windows, Owlet stays still.
- **Easy to install:** one setup file, nothing else to install, no configuration, no administrator rights.
- **Works on any Windows 10 or 11 PC:** different screen sizes, display scaling, several monitors, and any taskbar position.
- **Independent of the machine:** no fixed paths, user names or personal details in the code. Changing the clock or time zone does not affect the timer.

## 6. User stories

**S1. Start quickly.** As a student, I want to start a session in two clicks so that starting takes no effort.
- Given the app is running, clicking the icon and then Start begins a session.
- No subject or setting is required.

**S2. See my effort.** As a student, I want Owlet to react while I study so that I feel like continuing.
- Starting a session wakes Owlet up, in the tray and on the branch.
- After 25 minutes of focus in a session, the round count goes up by one, Owlet celebrates and a book is added.
- While paused, Owlet sleeps. While paused, the bar does not move. On a break, it shows the break time that is left.

**S3. Study in Pomodoros.** As a student, I want timed focus and breaks so that I rest regularly.
- When 25 minutes end, I am notified and the break starts automatically.
- When the break ends, I am notified, and the next focus period waits for me to press Start.

**S4. Know where my time went.** As a student, I want to see this sitting's sessions so that I know what I did.
- Stopping a session adds its subject and focus duration to the list and updates the total.
- A session without a subject appears as "Study".

**S5. Not lose progress by accident.** As a student, I want a warning before quitting so that I do not clear my progress by mistake.
- Quitting with focus time asks for confirmation. Quitting without any closes immediately.

**S6. Keep Owlet in sight.** As a student, I want Owlet at the edge of the screen while I read or type so that I feel accompanied and can see my time.
- Switching or maximizing windows does not hide Owlet.
- Typing in another app is never interrupted.
- Owlet never blocks a click, and I can see what is behind it by pointing there.
- I can pause or stop in two clicks: the tray icon, then the button.
- If I hide Owlet, it stays hidden until I minimize the panel or start a new session.

**S7. Install it easily.** As someone who found Owlet on GitHub, I want to install it without technical knowledge so that I can start studying.
- The README's first section links to the download and shows what Owlet looks like.
- Installing takes a few clicks, and Owlet opens when it finishes.
- Uninstalling works from Windows Settings.

## 7. Out of scope for version 1

Saved history, daily goals, streaks, weekly statistics, start with the computer, custom Pomodoro lengths, daily outfits for Owlet, subject keywords in other languages, sounds, website blocking, cloud sync, automatic updates, macOS, Linux, phones and tablets.

Saved history is left out on purpose, not postponed: open Owlet, study, close it. Streaks and weekly statistics would need it, so they are out too.

## 8. Constraints

- Windows 10 and 11 (64-bit) desktop.
- Best result with the least complexity: prefer proven libraries.
- The project folder must work from any location.

## 9. Risks

| Risk | Response |
|---|---|
| Without memory, motivation may fade after a few days | Accepted: Owlet is a companion for the moment, not a tracker (decided 2026-12-29) |
| Owlet distracts instead of helping | Small, slow motion; the squirrel only appears during a pause and for a few seconds after a round; Owlet can be hidden in the tray with one click |
| Owlet covers something | Clicks pass through it, it fades when the mouse comes near, and it can be hidden |
| Owlet may not show above some full-screen apps | Test with a full-screen PDF reader, browser and video; document any limits |
| Windows hides new tray icons in the overflow menu | Explain in the README how to pin the icon |
| Windows warns people because the app is not signed | Explain the warning honestly in the README; the source code is public. Signing costs money, so consider it if many people use Owlet |
| "Owlet" is also a baby monitor brand | The name stays (decided 2026-12-29). State in the public README that this project is unrelated |
| Personal details become public on GitHub | Check the files and the commit history, including the commit email, before publishing |
