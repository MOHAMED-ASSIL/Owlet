# Pip: Build Plan

Status: **final 2026-12-22**
Based on: `01-requirements.md` and `02-design.md`

Each milestone ends with something you can try, and one or more git commits. We move on when it works.

## M1. The owl in the real taskbar

- [ ] Set up the project: git, `package.json`, `.gitignore`, short README, Electron
- [ ] Move the drawings from the mockup into `src/ui/pixels.js`, with a test
- [ ] Generate the three tray icons from the grid, in sizes for normal and high-resolution screens
- [ ] Show the tray icon, with Open and Quit on right-click
- [ ] Open an empty panel above the clock on click, and hide it when clicking elsewhere
- [ ] Keep window positions and Windows details in `platform.js`
- [ ] Allow only one running copy

**Check:** the owl looks right next to your clock, and the panel opens in the right place. (F6, F7)

## M2. Timer rules

- [ ] Write `session.js`: start, pause, resume, stop, subject, total and session list
- [ ] Add Pomodoro: focus, automatic break, skip break, wait for Start
- [ ] Add rounds per session and the sleep rules
- [ ] Use a steady clock that ignores changes to the computer's time
- [ ] Test every rule with a simulated clock

**Check:** all tests pass. Nothing new is visible yet. (F1 to F5)

## M3. The working panel

- [ ] Build the panel from the mockup
- [ ] Connect it to the timer through `preload.js`
- [ ] Change the owl, tray icon and tray tooltip with the state
- [ ] Show the break, total focus and session list

**Check:** you can do a real study session. (F8 to F10)

## M4. Pip on the taskbar

- [ ] Add the transparent window on the taskbar edge, never taking focus
- [ ] Three sizes: open, minimized, hidden in tray
- [ ] Click to open, drag sideways, buttons on hover, tray tooltip; let other clicks pass through
- [ ] Subject props
- [ ] Test at 100%, 125% and 150% scaling, and with the taskbar set to hide itself
- [ ] Test above a maximized and a full-screen PDF, a text editor and a video

**Check:** read a PDF and type a document with Pip in the corner. (F11 to F16)

## M5. Finishing touches

- [ ] Notifications for focus end, break end and completed rounds
- [ ] Confirmation before quitting if focus time would be lost
- [ ] Pause on sleep, connected to Windows
- [ ] All animations respect the Windows animation setting

**Check:** a short Pomodoro using temporary test times, a sleep and wake, and quitting mid-session. (F7, F17)

## M6. Installer and personal use

- [ ] Create the app icon and the installer
- [ ] Measure memory use and installer size
- [ ] Review the code and finish the README, including how to pin the icon
- [ ] Install it and use it for a real study session

**Check:** Pip installs, opens from its shortcut and works without the project folder.

## M7. Publish on GitHub

Starts only after you have used Pip yourself and are happy with it.

- [ ] Choose the public name and repository name
- [ ] Write the public README: pictures, download, install, use, uninstall, the Windows warning, running from source
- [ ] Add the MIT license
- [ ] Add the GitHub workflow: tests, a start test and the setup file build
- [ ] Check the files and commit history for personal details
- [ ] Test the setup file on a PC or account that never had the project
- [ ] Publish the repository and the first release

**Check:** a friend can install and use Pip with only the GitHub link.

## Done when

All requirements F1 to F17 work in the installed app, all tests pass, and someone else can install it from GitHub.
