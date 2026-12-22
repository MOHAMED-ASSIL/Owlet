// The only bridge between the windows and the main process.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('owlet', {
  act: (name, value) => ipcRenderer.send('act', name, value),
  setHeight: height => ipcRenderer.send('height', height),
  onState: callback => ipcRenderer.on('state', (event, state) => callback(state)),
});
