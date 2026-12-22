const path = require('node:path');
const { app, BrowserWindow, Menu, Tray, nativeImage, screen } = require('electron');
const { panelPosition, iconBitmap } = require('./platform');
const art = require('./ui/pixels');

const PANEL = { width: 288, height: 224 }; // multiples of 8 stay whole at 125%, 150% and 175% scaling
let tray = null;
let panel = null;
let closedAt = 0;

function trayIcon(look) {
  // Draw at the exact size Windows shows (16 px, times the display scaling), so it is never stretched.
  const size = Math.round(16 * screen.getPrimaryDisplay().scaleFactor);
  return nativeImage.createFromBitmap(iconBitmap(art.icon(look), size), { width: size, height: size });
}

function createPanel() {
  panel = new BrowserWindow({
    ...PANEL,
    title: 'Pip',
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: '#12141f',
    webPreferences: { partition: 'pip', sandbox: true, contextIsolation: true, nodeIntegration: false },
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
  // Windows often hides new tray icons, so show the panel at start to make clear that Pip is running.
  // It opens without focus, so it stays until it has been clicked or closed.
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
  app.setAppUserModelId('io.github.pip-owl');
  app.on('second-instance', () => { if (panel) openPanel(); });
  app.on('before-quit', () => { app.isQuitting = true; });
  app.whenReady().then(() => {
    tray = new Tray(trayIcon('asleep'));
    tray.setToolTip('Pip');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Open', click: openPanel },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]));
    tray.on('click', togglePanel);
    screen.on('display-metrics-changed', () => tray.setImage(trayIcon('asleep')));
    createPanel();
  });
}
