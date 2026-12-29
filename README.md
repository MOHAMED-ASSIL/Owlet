# Owlet

A tiny pixel owl that sits on a branch at the edge of your screen and studies with you.

![The panel, and the owl on its branch](docs/owlet.png)

When you pause, Owlet falls asleep, and a squirrel comes for your books:

![A squirrel takes a book, the owl opens its eyes, and the squirrel brings it back](docs/squirrel.gif)

## Install

Download the `Owlet-Setup` file from the [latest release](../../releases/latest) and open it. It needs no administrator rights, and Owlet opens when it finishes. After that, open it from the Start menu.

Windows may show a blue "Windows protected your PC" message, because the installer is not signed (that costs money). Choose **More info**, then **Run anyway**, only if you got the file from this project.

To remove it: Windows **Settings > Apps > Installed apps > Owlet > Uninstall**.

## Use

The panel opens, and a small grey owl appears next to the clock. Windows often hides new icons: click the **^** arrow near the clock and drag the owl out next to it. If there is no **^** arrow, open Windows **Settings > Personalization > Taskbar > Other system tray icons** and turn on **Owlet** (listed as **Electron** when run from source).

- **Click** the owl to open or close the panel. **Right-click** it for Open and Quit.
- **Start** a session, and the owl moves to a branch at the right edge of your screen. Clicks pass through it, and it fades when the mouse comes near.
- Every **25 minutes** of focus earns a book. **Stopwatch** counts up until you stop; **Pomodoro** adds a 5 minute break after each round.
- **Hide in tray** (the x at the top right of the panel) removes the branch. The timer keeps running.
- **Locking the PC** or letting it sleep pauses the timer. Press **resume** when you are back.
- **Nothing is saved:** quitting clears your sessions, so Owlet asks first.

## Run from source

You need Windows 10 or 11 and [Node.js](https://nodejs.org) (version 22 or newer).

```
npm install
npm start
```

To try it out quickly, `npm run fast` makes time run 25 times faster, so a 25 minute round takes one minute.

## Test and build

```
npm test
npm run test:app
npm run dist
```

`npm test` checks the rules and drawings, and `npm run test:app` opens the real app for a few seconds. `npm run dist` makes the installer in the `dist` folder.

## How it works

Owlet is an [Electron](https://www.electronjs.org) app in plain JavaScript, with no other libraries at run time.

- `src/session.js` holds all timer rules, without Electron and without a real clock, so the tests can simulate hours in an instant.
- `src/view.js` decides whether the owl is in the panel, on its branch or only in the tray.
- `src/main.js` connects both to Windows. It owns the one timer, and the two windows only show its state.
- `src/ui/` draws everything pixel by pixel in code: the owl, the squirrel, the digits and even the tray icon.

The thinking behind it is in `docs/`: [requirements](docs/01-requirements.md), [design](docs/02-design.md) and [plan](docs/03-plan.md).

## Name

This project is not related to the Owlet baby monitor company.

## License

[MIT](LICENSE)
