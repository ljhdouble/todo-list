const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;
let compactWindow = null;

function createMainWindow() {
  try {
    mainWindow = new BrowserWindow({
      width: 400,
      height: 500,
      resizable: true,
      frame: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js')
      }
    });

    mainWindow.loadFile(path.join(__dirname, 'src/renderer/index.html'));

    mainWindow.on('close', (event) => {
      if (!app.isQuitting) {
        event.preventDefault();
        mainWindow.hide();
        createCompactWindow();
      }
    });
  } catch (error) {
    console.error('Failed to create main window:', error);
  }
}

function createCompactWindow() {
  if (compactWindow) {
    compactWindow.show();
    return;
  }

  try {
    compactWindow = new BrowserWindow({
      width: 250,
      height: 180,
      resizable: false,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js')
      }
    });

    compactWindow.loadFile(path.join(__dirname, 'src/renderer/compact.html'));
  } catch (error) {
    console.error('Failed to create compact window:', error);
  }
}

app.whenReady().then(() => {
  // IPC handlers
  ipcMain.on('toggle-always-on-top', () => {
    if (compactWindow) {
      const isOnTop = compactWindow.isAlwaysOnTop();
      compactWindow.setAlwaysOnTop(!isOnTop);
    }
  });

  ipcMain.on('hide-main-window', () => {
    if (mainWindow) {
      mainWindow.hide();
    }
  });

  ipcMain.on('show-main-window', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  ipcMain.on('close-compact-window', () => {
    if (compactWindow) {
      compactWindow.close();
      compactWindow = null;
    }
  });

  createMainWindow();
});

// Handle quit - set isQuitting to true
app.on('before-quit', () => {
  app.isQuitting = true;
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