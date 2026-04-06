const { app, BrowserWindow, ipcMain } = require('electron');

let mainWindow = null;
let compactWindow = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 500,
    resizable: true,
    frame: true,
    webPreferences: {
      preload: __dirname + '/preload.js'
    }
  });

  mainWindow.loadFile(__dirname + '/src/renderer/index.html');

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      createCompactWindow();
    }
  });
}

function createCompactWindow() {
  if (compactWindow) {
    compactWindow.show();
    return;
  }

  compactWindow = new BrowserWindow({
    width: 250,
    height: 180,
    resizable: false,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: __dirname + '/preload.js'
    }
  });

  compactWindow.loadFile(__dirname + '/src/renderer/compact.html');
}

app.whenReady().then(() => {
  createMainWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

module.exports = { mainWindow, compactWindow };