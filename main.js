const { app, BrowserWindow, ipcMain, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');

let mainWindow = null;
let compactWindow = null;
let tray = null;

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

function createTray() {
  const iconPath = path.join(__dirname, 'icon.png');
  const fs = require('fs');

  // Check if icon.png exists before creating tray
  if (!fs.existsSync(iconPath)) {
    console.warn('icon.png not found, skipping tray creation');
    return;
  }

  try {
    tray = new Tray(iconPath);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示主窗口',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: '显示悬浮栏',
      click: () => createCompactWindow()
    },
    { type: 'separator' },
    {
      label: '开机自启',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (menuItem) => {
        app.setLoginItemSettings({
          openAtLogin: menuItem.checked
        });
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('待办事项');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
  } catch (error) {
    console.error('Failed to create tray:', error);
  }
}

function registerShortcuts() {
  const registered = globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  if (!registered) {
    console.warn('Failed to register global shortcut CommandOrControl+Shift+T');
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
  createTray();
  registerShortcuts();
});

// Handle quit - set isQuitting to true
app.on('before-quit', () => {
  app.isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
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