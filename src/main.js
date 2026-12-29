const path = require('node:path');
const { app, BrowserWindow, Menu, Notification, Tray, dialog, ipcMain, nativeImage, powerMonitor, screen } = require('electron');
const { panelPosition, perchPosition, iconBitmap } = require('./platform');
const { createSession } = require('./session');
const { createView } = require('./view');
const art = require('./ui/pixels');
const branch = require('./ui/branch');
const format = require('./ui/format');

const PANEL = { width: 288, height: 328 }; // the panel reports its real height once it is drawn
const NEAR = 24; // how close the mouse comes before the branch fades
const CHEER_MS = 5600; // the 16 frames of the celebration
const FADE_MS = 260; // time for the owl to fade out before its window is hidden
const session = createSession();
const view = createView();
let tray = null;
let panel = null;
let perch = null;
let sent = '';
let look = '';

let perched = false; // the branch is showing
let hideTimer = null;
let rounds = 0;
let cheerUntil = 0; // a finished round is celebrated until then, in both windows at once
let notice = null; // the last notification, kept so that clicking it still works
let asking = false; // the question before quitting is open
let quitting = false; // from here on the windows are closing, so nothing may use them any more
let near = false; // the mouse is close to the branch, so it fades

// For trying things out from source: with --fast, a 25 minute round takes one minute.
const speed = !app.isPackaged && process.argv.includes('--fast') ? 25 : 1;
const clock = () => performance.now() * speed;

function trayIcon() {
  // Draw at the exact size Windows shows (16 px, times the display scaling), so it is never stretched.
  const size = Math.round(16 * screen.getPrimaryDisplay().scaleFactor);
  return nativeImage.createFromBitmap(iconBitmap(art.icon(look), size), { width: size, height: size });
}

function createWindow(page, options, webPreferences = {}) {
  const window = new BrowserWindow({
    title: 'Owlet',
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    ...options,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      partition: 'owlet',
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      ...webPreferences,
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  window.webContents.on('did-finish-load', () => { sent = ''; publish(); });
  window.loadFile(path.join(__dirname, 'ui', page));
  return window;
}

function createPanel() {
  panel = createWindow('panel.html', { ...PANEL, backgroundColor: '#12141f' });
  panel.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape') closePanel();
  });
  panel.on('blur', closePanel);
  panel.on('close', event => {
    if (!quitting) { event.preventDefault(); closePanel(); } // Alt+F4 hides, only Quit quits
  });
  // Windows often hides new tray icons, so show the panel at start to make clear that Owlet is running.
  // It opens without focus, so it stays until it has been clicked or closed.
  panel.once('ready-to-show', () => { view.open(); placePanel(); panel.showInactive(); });
}

function createPerch() {
  const options = { transparent: true, backgroundColor: '#00000000', hasShadow: false, focusable: false };
  perch = createWindow('perch.html', options, { backgroundThrottling: false });
  perch.setAlwaysOnTop(true, 'screen-saver'); // the highest level, to stay above maximized windows
  perch.setIgnoreMouseEvents(true); // only for looking: every click reaches the window behind
  placePerch();
}

// The branch ignores the mouse, so it cannot notice it by itself.
function watchMouse() {
  const mouse = screen.getCursorScreenPoint(), { x, y, width, height } = perch.getBounds();
  const next = perched && mouse.x > x - NEAR && mouse.x < x + width + NEAR && mouse.y > y - NEAR && mouse.y < y + height + NEAR;
  if (next === near) return;
  near = next;
  publish();
}

function placePanel() {
  let trayBounds = tray.getBounds();
  if (!trayBounds.width) { // Windows may not have placed the icon yet: assume the usual corner
    const { bounds } = screen.getPrimaryDisplay();
    trayBounds = { x: bounds.x + bounds.width - 1, y: bounds.y + bounds.height - 1, width: 1, height: 1 };
  }
  panel.setBounds({ ...panelPosition(screen.getDisplayMatching(trayBounds), trayBounds, PANEL), ...PANEL });
}

function placePerch() {
  const display = screen.getPrimaryDisplay();
  const cell = branch.cell(display.scaleFactor);
  // Multiples of 4 are whole screen pixels at 125%, 150% and 175% too, so the window ends exactly at the screen edge.
  const size = { width: Math.ceil(branch.W * cell / 4) * 4, height: Math.ceil(branch.H * cell / 4) * 4 };
  perch.setBounds({ ...perchPosition(display, size), ...size });
}

function openPanel() {
  if (quitting) return;
  view.open();
  placePanel();
  panel.show();
  panel.focus();
  updatePerch();
}

function closePanel() {
  if (quitting || !view.close(performance.now())) return;
  panel.hide();
  updatePerch();
}

function togglePanel() {
  const next = view.click(performance.now());
  if (next === 'open') openPanel();
  else if (next === 'close') closePanel();
}

// Shows or hides the branch.
function updatePerch() {
  if (quitting) return;
  const next = view.size(session.state().phase) === 'minimized';
  if (next !== perched) {
    perched = next;
    clearTimeout(hideTimer);
    if (perched) {
      placePerch();
      perch.showInactive();
    } else {
      hideTimer = setTimeout(() => { if (!quitting) perch.hide(); }, FADE_MS);
    }
  }
  publish();
}

// Brings the timer up to date, then tells the windows and the tray icon, but only when something visible changed.
function publish() {
  if (!panel || !perch || quitting) return;
  announce(session.tick(clock()));
  const now = { ...session.state(), perched, near };
  if (now.rounds > rounds) cheerUntil = performance.now() + CHEER_MS;
  rounds = now.rounds;
  now.cheering = performance.now() < cheerUntil && now.phase !== 'idle' && !now.paused;
  const text = JSON.stringify({ ...now, progress: Math.floor(now.progress * 1500), totalMs: Math.floor(now.totalMs / 1000) });
  if (text === sent) return;
  sent = text;
  for (const window of [panel, perch]) window.webContents.send('state', now);
  tray.setToolTip(now.phase === 'idle' ? 'Owlet' : `Owlet: ${format.label(now)}, ${format.clock(now.seconds)}`);
  const nextLook = { focus: 'awake', cheer: 'awake', break: 'break', asleep: 'asleep' }[format.mood(now)];
  if (nextLook !== look) {
    look = nextLook;
    tray.setImage(trayIcon());
  }
}

// Windows notifications for what the timer reports. Clicking one opens the panel.
function announce(events) {
  for (const event of events) {
    const { title, body } = format.notice(event, session.state());
    if (notice) notice.close();
    // A finished round in stopwatch mode makes no sound: you are still studying.
    notice = new Notification({ title, body, silent: event === 'round' });
    notice.on('click', openPanel);
    notice.show();
  }
}

// Nothing is saved, so quitting with focus time asks first. Windows shutting down is never held up by this.
async function beforeQuit(event) {
  const { totalMs } = session.state();
  if (quitting || totalMs < 1000) { quitting = true; return; }
  event.preventDefault();
  if (asking) return;
  asking = true;
  const { response } = await dialog.showMessageBox({
    type: 'question',
    title: 'Owlet',
    message: 'Quit Owlet?',
    detail: `You have studied for ${format.duration(totalMs)}. Owlet does not save anything, so this will be cleared.`,
    buttons: ['Keep Owlet open', 'Quit'],
    defaultId: 0,
    cancelId: 0,
    noLink: true,
  });
  asking = false;
  if (response !== 1) return;
  quitting = true;
  app.quit();
}

function listenToWindows() {
  // Only the panel has controls, so messages from anywhere else are ignored.
  const on = (channel, handler) => ipcMain.on(channel, (event, ...values) => {
    if (event.sender === panel.webContents) handler(...values);
  });
  on('act', (name, value) => {
    const { phase } = session.state();
    announce(session.act(name, clock(), value));
    if (name !== 'setSubject') cheerUntil = 0; // you are already moving on: end the celebration
    if (name === 'start' && phase !== session.state().phase) {
      if (phase === 'idle') view.closeTo('minimized'); // a new session always starts on the branch
      closePanel(); // out of the way: time to study
    }
    updatePerch();
  });
  on('view', name => {
    const size = { minimize: 'minimized', hide: 'hidden' }[name];
    if (!size) return;
    view.closeTo(size);
    closePanel();
  });
  on('height', height => {
    if (!(height > 0)) return;
    PANEL.height = Math.min(Math.ceil(height), 600);
    placePanel();
  });
}

if (!app.requestSingleInstanceLock()) {
  console.log('Owlet is already running. Its panel has been opened.');
  app.exit(); // at once, before Electron tries to use files that the running copy has open
} else {
  // Windows only shows notifications for a name it knows. From source, that is Electron itself.
  app.setAppUserModelId(app.isPackaged ? 'io.github.owlet' : process.execPath);
  app.disableHardwareAcceleration(); // two small pictures do not need the graphics card, and this saves about 80 MB of memory
  app.on('second-instance', () => { if (panel) openPanel(); });
  app.on('before-quit', beforeQuit);
  Menu.setApplicationMenu(null); // Electron's own menu is invisible here, but its shortcuts (reload, zoom) would still work
  app.whenReady().then(() => {
    look = 'asleep';
    tray = new Tray(trayIcon());
    tray.setToolTip('Owlet');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Open', click: openPanel },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]));
    tray.on('click', togglePanel);
    createPanel();
    createPerch();
    listenToWindows();
    const interrupt = name => { announce(session.act(name, clock())); publish(); };
    powerMonitor.on('suspend', () => interrupt('sleep'));
    powerMonitor.on('lock-screen', () => interrupt('pause')); // you left your desk. A break simply goes on
    // The scaling or resolution changed, or a screen was plugged in or removed.
    for (const change of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(change, () => {
      if (quitting) return;
      tray.setImage(trayIcon());
      placePerch();
      if (panel.isVisible()) placePanel();
    });
    setInterval(publish, 250);
    setInterval(() => { if (!quitting && (perched || near)) watchMouse(); }, 100);
  });
}
