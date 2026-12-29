# Owlet: Build Plan

Status: **final 2026-12-22**, final design agreed the same day
Based on: `01-requirements.md` and `02-design.md`

Each milestone ends with something you can try, and one or more git commits. We move on when it works.

## M1. The owl in the real taskbar

- [x] Set up the project: git, `package.json`, `.gitignore`, short README, Electron
- [x] Move the drawings from the mockup into `src/ui/pixels.js`, with a test
- [x] Draw the three tray icons from the grid at the exact size the screen needs
- [x] Show the tray icon, with Open and Quit on right-click
- [x] Open an empty panel above the clock on click, and hide it when clicking elsewhere
- [x] Keep window positions and Windows details in `platform.js`
- [x] Allow only one running copy

**Check:** the owl looks right next to your clock, and the panel opens in the right place. (F6, F7)

## M2. Timer rules

- [x] Write `session.js`: start, pause, resume, stop, subject, total and session list
- [x] Add Pomodoro: focus, automatic break, skip break, wait for Start
- [x] Add rounds per session and the sleep rules
- [x] Use a steady clock that ignores changes to the computer's time
- [x] Test every rule with a simulated clock

**Check:** all tests pass. Nothing new is visible yet. (F1 to F5)

## M3. The working panel

- [x] Build the panel from the mockup
- [x] Connect it to the timer through `preload.js`
- [x] Change the owl, tray icon and tray tooltip with the state
- [x] Show the break, total focus and session list

**Check:** you can do a real study session. (F8 to F10)

## M4. Owlet on the branch

The first version, an owl on the taskbar with buttons, was built and then replaced by this design.

- [x] Three sizes: open, minimized, hidden in tray
- [x] Subject props
- [x] Agree on the new design with a mockup
- [x] **Step 1, clean up:** remove the hover buttons, dragging, window shape, shelf and taskbar positions, with their tests
- [x] **Step 2, place:** show the branch at the right edge, with every click passing through
- [x] **Step 3, draw:** branch, leaves, sign, books and the owl in each state, with tests
- [x] **Step 4, fade:** almost invisible when the mouse comes near
- [x] **Step 5, pause:** hammock and squirrel, with tests that the round count never changes
- [x] Test at 100%, 125%, 150% and 200% scaling (at 175% the window can end 1 unit past the edge, which is not visible on one screen)
- [ ] Test above a maximized and a full-screen PDF, a text editor and a video

**Check after each step.** At the end: read a PDF and type a document with the branch on screen. (F11 to F18)

## M5. Finishing touches

- [x] Notifications for focus end, break end and completed rounds
- [x] Confirmation before quitting if focus time would be lost
- [x] Pause on sleep, connected to Windows
- [x] All animations respect the Windows animation setting

**Check:** a short Pomodoro using temporary test times, a sleep and wake, and quitting mid-session. (F7, F19)

## M6. Installer and personal use

- [x] Agree on the final design, and make all documents match the app
- [x] Create the app icon and the installer
- [x] Measure memory use and installer size
- [x] Review the code and finish the README, including how to pin the icon
- [x] Run the full checks on the packaged app
- [x] Version 1.0.2, after a full review: pause when the PC is locked, tested window rules, a start test, and small fixes
- [ ] Install it and use it for a real study session

**Check:** Owlet installs, opens from its shortcut and works without the project folder.

## M7. Publish on GitHub

Starts only after you have used Owlet yourself and are happy with it.

- [x] Choose the public name: Owlet
- [ ] Choose the repository name
- [ ] Write the public README: pictures, download, install, use, uninstall, the Windows warning, running from source
- [x] Add the MIT license
- [ ] Add the GitHub workflow: tests, a start test and the setup file build
- [ ] Check the files and commit history for personal details
- [ ] Test the setup file on a PC or account that never had the project
- [ ] Publish the repository and the first release

**Check:** a friend can install and use Owlet with only the GitHub link.

## Done when

All requirements F1 to F19 work in the installed app, all tests pass, and someone else can install it from GitHub.
