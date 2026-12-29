// Starts the real app and goes through a short session: `npm run test:app`.
// It uses its own profile, so it does not disturb a copy of Owlet that is already running.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, Menu, dialog, powerMonitor } = require('electron');

const profile = path.join(__dirname, '..', 'dist', 'test-profile');
fs.rmSync(profile, { recursive: true, force: true }); // Windows holds the files until the app has ended, so clean up before, not after
fs.mkdirSync(profile, { recursive: true });
app.setPath('userData', profile);

function finish(error) {
  console.log(error ? error.stack : 'The app starts, runs a session and quits.');
  app.exit(error ? 1 : 0);
}
process.on('uncaughtException', finish);
process.on('unhandledRejection', finish);
setTimeout(() => finish(new Error('The test took too long.')), 30000);

async function until(what, check) {
  for (let i = 0; i < 100; i++) {
    if (await check()) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error('Did not happen: ' + what);
}

require('../src/main');

app.whenReady().then(async () => {
  const window = page => BrowserWindow.getAllWindows().find(w => w.webContents.getURL().endsWith(page));
  await until('both windows load', () => window('panel.html') && window('perch.html'));
  const panel = window('panel.html'), perch = window('perch.html');
  const run = code => panel.webContents.executeJavaScript(code);
  const press = id => run(`document.getElementById('${id}').click()`);
  const shows = text => until('the panel shows "' + text + '"', () => run(`document.getElementById('state').textContent === '${text}'`));

  await until('the panel opens at start', () => panel.isVisible());
  await shows('ready');
  assert.equal(perch.isVisible(), false);
  assert.equal(Menu.getApplicationMenu(), null);

  await press('go');
  await until('starting a session shows the branch', () => perch.isVisible() && !panel.isVisible());
  assert.equal(perch.isFocusable(), false);
  await shows('studying');

  await new Promise(resolve => setTimeout(resolve, 1100)); // long enough to be worth asking about
  powerMonitor.emit('lock-screen');
  await shows('paused');
  await press('go');
  await shows('studying');

  app.emit('second-instance'); // the same as starting Owlet again
  await until('the panel opens and the branch leaves', () => panel.isVisible() && !perch.isVisible());
  await press('hide');
  await until('the panel closes', () => !panel.isVisible());
  await new Promise(resolve => setTimeout(resolve, 400));
  assert.equal(perch.isVisible(), false, 'a hidden owl stays hidden');

  let asked = 0, answer = 0;
  dialog.showMessageBox = async () => { asked++; return { response: answer }; };
  app.quit();
  await until('quitting asks first', () => asked === 1);
  await shows('studying');

  answer = 1;
  app.once('will-quit', () => finish());
  app.quit();
}).catch(finish);
