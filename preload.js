const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  hideMainWindow: () => ipcRenderer.send('hide-main-window'),
  showMainWindow: () => ipcRenderer.send('show-main-window'),
  closeCompactWindow: () => ipcRenderer.send('close-compact-window'),
  onThemeChange: (callback) => {
    const handler = (event, theme) => callback(theme);
    ipcRenderer.on('theme-changed', handler);
    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('theme-changed', handler);
    };
  }
});