// The only bridge between the windows and the main process.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('owlet', {
  onState: callback => ipcRenderer.on('state', (event, state) => callback(state)),
  act: (name, value) => ipcRenderer.send('act', name, value),
  view: name => ipcRenderer.send('view', name), // 'open' | 'minimize' | 'hide'
  setHeight: height => ipcRenderer.send('height', height), // panel only
  setClickable: yes => ipcRenderer.send('clickable', yes), // taskbar owl only
  grab: () => ipcRenderer.send('grab'),
  drag: distance => ipcRenderer.send('drag', distance),
});
