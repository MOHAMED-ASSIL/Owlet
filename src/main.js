const path = require('node:path');
const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
const { panelPosition, iconBitmap } = require('./platform');
const { createSession } = require('./session');
const art = require('./ui/pixels');
const format = require('./ui/format');

const PANEL = { width: 288, height: 328 }; // the panel reports its real height once it is drawn
const session = createSession();
let tray = null;
let panel = null;
let closedAt = 0;
let sent = '';
let look = '';

function trayIcon() {
  // Draw at the exact size Windows shows (16 px, times the display scaling), so it is never stretched.
  const size = Math.round(16 * screen.getPrimaryDisplay().scaleFactor);
  return nativeImage.createFromBitmap(iconBitmap(art.icon(look), size), { width: size, height: size });
}

// Tells the panel and the tray icon about the current state, but only when something visible changed.
function publish() {
  const state = session.state(performance.now());
  const text = JSON.stringify({ ...state, progress: Math.floor(state.progress * 1500), totalMs: Math.floor(state.totalMs / 1000) });
  if (text === sent) return;
  sent = text;
  panel.webContents.send('state', state);
  tray.setToolTip(state.phase === 'idle' ? 'Owlet' : `Owlet: ${format.label(state)}, ${format.clock(state.seconds)}`);
  const nextLook = state.phase === 'break' ? 'break' : state.phase === 'focus' && !state.paused ? 'awake' : 'asleep';
  if (nextLook !== look) {
    look = nextLook;
    tray.setImage(trayIcon());
  }
}

function createPanel() {
  panel = new BrowserWindow({
    ...PANEL,
    title: 'Owlet',
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: '#12141f',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), partition: 'owlet', sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  panel.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  panel.webContents.on('will-navigate', event => event.preventDefault());
  panel.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape') closePanel();
  });
  panel.on('blur', closePanel);
  panel.on('close', event => {
    if (!app.isQuitting) { event.preventDefault(); closePanel(); } // Alt+F4 hides, only Quit quits
  });
  // Windows often hides new tray icons, so show the panel at start to make clear that Owlet is running.
  // It opens without focus, so it stays until it has been clicked or closed.
  panel.webContents.on('did-finish-load', () => { sent = ''; publish(); });
  panel.once('ready-to-show', () => { placePanel(); panel.showInactive(); });
  panel.loadFile(path.join(__dirname, 'ui', 'panel.html'));
}

function placePanel() {
  let trayBounds = tray.getBounds();
  if (!trayBounds.width) { // Windows may not have placed the icon yet: assume the usual corner
    const { bounds } = screen.getPrimaryDisplay();
    trayBounds = { x: bounds.x + bounds.width - 1, y: bounds.y + bounds.height - 1, width: 1, height: 1 };
  }
  panel.setBounds({ ...panelPosition(screen.getDisplayMatching(trayBounds), trayBounds, PANEL), ...PANEL });
}

function openPanel() {
  placePanel();
  panel.show();
  panel.focus();
}

function closePanel() {
  if (!panel.isVisible()) return;
  panel.hide();
  closedAt = performance.now();
}

function togglePanel() {
  // Clicking the icon first takes focus from the panel, which closes it. Do not reopen it with the same click.
  if (panel.isVisible()) closePanel();
  else if (performance.now() - closedAt > 250) openPanel();
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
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
    screen.on('display-metrics-changed', () => {
      tray.setImage(trayIcon());
      if (panel.isVisible()) placePanel();
    });
    createPanel();
    const fromPanel = event => event.sender === panel.webContents;
    ipcMain.on('act', (event, name, value) => {
      if (!fromPanel(event)) return;
      session.act(name, performance.now(), value);
      publish();
    });
    ipcMain.on('height', (event, height) => {
      if (!fromPanel(event) || !(height > 0)) return;
      PANEL.height = Math.min(Math.ceil(height), 600);
      placePanel();
    });
    setInterval(() => { session.tick(performance.now()); publish(); }, 250);
  });
}
