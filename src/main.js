const path = require('node:path');
const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
const { taskbarHides, panelPosition, perchPosition, iconBitmap } = require('./platform');
const { createSession } = require('./session');
const art = require('./ui/pixels');
const format = require('./ui/format');

const PANEL = { width: 288, height: 328 }; // the panel reports its real height once it is drawn
const FADE_MS = 260; // time for the owl to fade out before its window is hidden
const session = createSession();
let tray = null;
let panel = null;
let perch = null;
let closedAt = 0;
let sent = '';
let look = '';

// One owl in three sizes: the panel (open), on the taskbar (minimized) or only the tray icon (hidden).
let closeTo = 'minimized'; // where the owl goes when the panel closes: 'minimized' | 'hidden'
let perched = false;
let hideTimer = null;
let perchOffset = 0; // how far the owl was dragged from its corner
let grabbedAt = 0;
let tools = false; // the buttons above the owl are showing
let shape = []; // the parts of the taskbar window that exist
let shaped = '';

const state = () => session.state(performance.now());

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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), partition: 'owlet', sandbox: true, contextIsolation: true, nodeIntegration: false, ...webPreferences },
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
    if (!app.isQuitting) { event.preventDefault(); closePanel(); } // Alt+F4 hides, only Quit quits
  });
  // Windows often hides new tray icons, so show the panel at start to make clear that Owlet is running.
  // It opens without focus, so it stays until it has been clicked or closed.
  panel.once('ready-to-show', () => { placePanel(); panel.showInactive(); });
}

function createPerch() {
  perch = createWindow('perch.html', { transparent: true, backgroundColor: '#00000000', hasShadow: false, focusable: false }, { backgroundThrottling: false });
  perch.setAlwaysOnTop(true, 'screen-saver'); // the highest level, to stay above maximized windows
  placePerch();
}

// Gives the window the outline of the owl, so clicks beside it reach the window behind.
function shapePerch(rounds) {
  const display = screen.getPrimaryDisplay();
  const cell = art.perchCell(display.scaleFactor);
  const shelf = taskbarHides(display);
  const key = `${Math.min(rounds, 8)} ${tools} ${shelf} ${cell}`;
  if (key === shaped) return;
  shaped = key;
  shape = art.perchShape({ rounds, tools, shelf }, cell);
  perch.setShape(shape);
}

// Asks for the real position: changing the shape can make Windows report that the mouse left when it did not.
function mouseOnPerch() {
  const mouse = screen.getCursorScreenPoint(), { x, y } = perch.getBounds();
  return shape.some(r => mouse.x >= x + r.x && mouse.x < x + r.x + r.width && mouse.y >= y + r.y && mouse.y < y + r.y + r.height);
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
  const cell = art.perchCell(display.scaleFactor);
  const size = { width: Math.ceil(art.PERCH_W * cell), height: Math.ceil(art.PERCH_H * cell) };
  const { x, y, offset } = perchPosition(display, size, perchOffset);
  perchOffset = offset;
  perch.setBounds({ x, y, ...size });
}

function openPanel() {
  placePanel();
  panel.show();
  panel.focus();
  updatePerch();
}

function closePanel() {
  if (!panel.isVisible()) return;
  panel.hide();
  closedAt = performance.now();
  updatePerch();
}

function togglePanel() {
  // Clicking the icon first takes focus from the panel, which closes it. Do not reopen it with the same click.
  if (panel.isVisible()) closePanel();
  else if (performance.now() - closedAt > 250) openPanel();
}

// Shows the owl on the taskbar during a session, unless the panel is open or the owl was hidden.
function updatePerch() {
  const next = state().phase !== 'idle' && closeTo === 'minimized' && !panel.isVisible();
  if (next !== perched) {
    perched = next;
    clearTimeout(hideTimer);
    if (perched) {
      placePerch();
      perch.showInactive();
    } else {
      tools = false;
      hideTimer = setTimeout(() => perch.hide(), FADE_MS);
    }
  }
  publish();
}

// Tells the windows and the tray icon about the current state, but only when something visible changed.
function publish() {
  if (!panel || !perch) return;
  const now = { ...state(), perched, tools, shelf: taskbarHides(screen.getPrimaryDisplay()) };
  const text = JSON.stringify({ ...now, progress: Math.floor(now.progress * 1500), totalMs: Math.floor(now.totalMs / 1000) });
  if (text === sent) return;
  sent = text;
  shapePerch(now.rounds);
  for (const window of [panel, perch]) window.webContents.send('state', now);
  tray.setToolTip(now.phase === 'idle' ? 'Owlet' : `Owlet: ${format.label(now)}, ${format.clock(now.seconds)}`);
  const nextLook = { focus: 'awake', break: 'break', asleep: 'asleep' }[format.mood(now)];
  if (nextLook !== look) {
    look = nextLook;
    tray.setImage(trayIcon());
  }
}

function listenToWindows() {
  // Messages only count when they come from the window that may send them.
  const on = (channel, windows, handler) => ipcMain.on(channel, (event, ...values) => {
    if (windows.some(window => event.sender === window.webContents)) handler(event.sender === perch.webContents, ...values);
  });
  on('act', [panel, perch], (fromPerch, name, value) => {
    const { phase } = state();
    session.act(name, performance.now(), value);
    if (name === 'start' && phase !== state().phase) {
      if (phase === 'idle') closeTo = 'minimized';
      closePanel(); // out of the way: time to study
    }
    if (name === 'stop' && fromPerch) openPanel(); // show the summary
    updatePerch();
  });
  on('view', [panel, perch], (fromPerch, name) => {
    if (name === 'open') return openPanel();
    if (name === 'minimize') closeTo = 'minimized';
    else if (name === 'hide') closeTo = 'hidden';
    else return;
    closePanel();
    updatePerch();
  });
  on('height', [panel], (fromPerch, height) => {
    if (!(height > 0)) return;
    PANEL.height = Math.min(Math.ceil(height), 600);
    placePanel();
  });
  on('tools', [perch], () => { tools = perched; publish(); });
  on('grab', [perch], () => { grabbedAt = perchOffset; });
  on('drag', [perch], (fromPerch, distance) => {
    if (!Number.isFinite(distance)) return;
    perchOffset = grabbedAt + distance;
    placePerch();
  });
}

if (!app.requestSingleInstanceLock()) {
  console.log('Owlet is already running. Its panel has been opened.');
  app.exit(); // at once, before Electron tries to use files that the running copy has open
} else {
  app.setAppUserModelId('io.github.owlet');
  app.on('second-instance', () => { if (panel) openPanel(); });
  app.on('before-quit', () => { app.isQuitting = true; });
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
    screen.on('display-metrics-changed', () => {
      tray.setImage(trayIcon());
      placePerch();
      shapePerch(state().rounds);
      if (panel.isVisible()) placePanel();
    });
    setInterval(() => {
      session.tick(performance.now());
      if (tools && !mouseOnPerch()) tools = false;
      publish();
    }, 250);
  });
}
