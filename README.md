# Owlet

A tiny pixel owl that sits on a branch at the edge of your screen and studies with you. **Work in progress.**

## Run from source

You need Windows 10 or 11 and [Node.js](https://nodejs.org) (version 22 or newer).

```
npm install
npm start
```

The panel opens, and a small grey owl appears next to the clock. Windows often hides new icons: click the **^** arrow near the clock and drag the owl out next to it.

If there is no **^** arrow, open Windows **Settings > Personalization > Taskbar > Other system tray icons** and turn on **Owlet** (listed as **Electron** when run from source).

- **Click** the owl to open or close the panel.
- **Right-click** it for Open and Quit.

To try it out quickly, `npm run fast` makes time run 25 times faster, so a 25 minute round takes one minute.

## Test

```
npm test
```

The documents in `docs/` describe what Owlet does, how it is built and what comes next.
