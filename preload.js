const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  hideMainWindow: () => ipcRenderer.send('hide-main-window'),
  showMainWindow: () => ipcRenderer.send('show-main-window'),
  closeCompactWindow: () => ipcRenderer.send('close-compact-window'),
  onThemeChange: (callback) => ipcRenderer.on('theme-changed', (event, theme) => callback(theme))
});