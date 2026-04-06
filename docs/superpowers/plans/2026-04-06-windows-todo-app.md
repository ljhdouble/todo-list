# Windows 桌面待办应用实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 todo.html 转换为 Windows 桌面应用，支持置顶、悬浮栏、主题切换

**Architecture:** Electron + localStorage，主进程处理窗口/托盘/快捷键，渲染进程处理 UI

**Tech Stack:** Electron, electron-builder

---

## 文件结构

```
.worktrees/todo-app/
├── package.json           # Electron 项目配置
├── main.js                # Electron 主进程入口
├── preload.js             # 预加载脚本（主进程/渲染进程桥接）
├── src/
│   ├── renderer/
│   │   ├── index.html     # 主窗口 HTML
│   │   ├── styles.css     # 样式文件
│   │   └── app.js         # 前端逻辑
│   ├── windows/
│   │   ├── main.js        # 主窗口管理
│   │   └── compact.js     # 悬浮栏窗口管理
│   ├── tray.js            # 托盘图标管理
│   ├── shortcuts.js       # 全局快捷键
│   ├── store.js           # localStorage 封装
│   └── theme.js           # 主题管理
└── build/                 # 打包输出
```

---

## Task 1: 项目初始化

**Files:**
- Create: `.worktrees/todo-app/package.json`
- Create: `.worktrees/todo-app/.gitignore`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "todo-app",
  "version": "1.0.0",
  "description": "Windows 桌面待办应用",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder --win"
  },
  "build": {
    "appId": "com.todo.app",
    "productName": "待办事项",
    "directories": {
      "output": "build"
    },
    "win": {
      "target": "portable"
    }
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.1"
  }
}
```

- [ ] **Step 2: 提交**

```bash
cd .worktrees/todo-app
git add package.json
git commit -m "chore: add package.json with Electron config"
```

---

## Task 2: 主进程基础

**Files:**
- Create: `.worktrees/todo-app/main.js`
- Create: `.worktrees/todo-app/preload.js`

- [ ] **Step 1: 创建 main.js 基础结构**

```javascript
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
```

- [ ] **Step 2: 创建 preload.js**

```javascript
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  hideMainWindow: () => ipcRenderer.send('hide-main-window'),
  showMainWindow: () => ipcRenderer.send('show-main-window'),
  closeCompactWindow: () => ipcRenderer.send('close-compact-window'),
  onThemeChange: (callback) => ipcRenderer.on('theme-changed', (event, theme) => callback(theme))
});
```

- [ ] **Step 3: 提交**

```bash
git add main.js preload.js
git commit -m "feat: add main process and preload"
```

---

## Task 3: 主窗口 UI

**Files:**
- Create: `.worktrees/todo-app/src/renderer/index.html`
- Create: `.worktrees/todo-app/src/renderer/styles.css`
- Create: `.worktrees/todo-app/src/renderer/app.js`

- [ ] **Step 1: 创建 index.html（主窗口）**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>待办事项</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body class="theme-light">
  <div class="header">
    <span class="title">📝 待办事项</span>
    <div class="header-buttons">
      <button id="pinBtn" class="header-btn" title="置顶">📌</button>
      <button id="minimizeBtn" class="header-btn" title="最小化">➖</button>
      <button id="closeBtn" class="header-btn close" title="关闭">✕</button>
    </div>
  </div>

  <div class="input-box">
    <input type="text" id="todoInput" placeholder="添加新任务...">
    <select id="prioritySelect">
      <option value="low">低</option>
      <option value="medium" selected>中</option>
      <option value="high">高</option>
    </select>
    <button id="addBtn" class="add-btn">添加</button>
  </div>

  <div class="filter-box">
    <button class="filter-btn active" data-filter="all">全部</button>
    <button class="filter-btn" data-filter="high">高</button>
    <button class="filter-btn" data-filter="medium">中</button>
    <button class="filter-btn" data-filter="low">低</button>
    <button id="themeBtn" class="theme-toggle">🌓</button>
  </div>

  <div class="todo-list">
    <div class="stats">
      <span>总计: <b id="totalCount">0</b></span>
      <span>已完成: <b id="completedCount">0</b></span>
    </div>
    <div id="todoList"></div>
  </div>

  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: 创建 styles.css（包含浅色/深色主题）**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  min-height: 100vh;
  padding: 0;
}

/* 浅色主题 */
.theme-light {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #333;
}

.theme-light .header {
  background: rgba(255,255,255,0.95);
}

.theme-light .todo-list {
  background: white;
  color: #333;
}

.theme-light .todo-item {
  border-bottom: 1px solid #eee;
}

.theme-light .todo-item:hover {
  background: #f8f9fa;
}

.theme-light .todo-text {
  color: #333;
}

.theme-light .stats {
  background: #f8f9fa;
  color: #666;
}

/* 深色主题 */
.theme-dark {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  color: #fff;
}

.theme-dark .header {
  background: rgba(30,30,50,0.95);
  color: #fff;
}

.theme-dark .header-btn {
  color: #fff;
}

.theme-dark .todo-list {
  background: #1e1e2e;
  color: #fff;
}

.theme-dark .todo-item {
  border-bottom: 1px solid #333;
}

.theme-dark .todo-item:hover {
  background: #2a2a3e;
}

.theme-dark .todo-text {
  color: #fff;
}

.theme-dark .stats {
  background: #151525;
  color: #aaa;
}

/* 通用样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  -webkit-app-region: drag;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.header-buttons {
  display: flex;
  gap: 8px;
  -webkit-app-region: no-drag;
}

.header-btn {
  padding: 5px 10px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px;
  transition: background 0.2s;
}

.header-btn:hover {
  background: rgba(0,0,0,0.1);
}

.header-btn.close:hover {
  background: #ff6b6b;
  color: white;
}

.input-box {
  display: flex;
  gap: 10px;
  padding: 15px;
}

input[type="text"] {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
}

.theme-light input[type="text"] {
  background: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.theme-dark input[type="text"] {
  background: #2a2a3e;
  color: #fff;
  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
}

.priority-select {
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
}

.theme-light .priority-select {
  background: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.theme-dark .priority-select {
  background: #2a2a3e;
  color: #fff;
}

.add-btn {
  padding: 10px 18px;
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.add-btn:hover {
  background: #ff5252;
}

.filter-box {
  display: flex;
  gap: 8px;
  padding: 0 15px 10px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 15px;
  font-size: 12px;
  cursor: pointer;
  background: rgba(255,255,255,0.3);
  color: white;
}

.theme-light .filter-btn {
  background: rgba(255,255,255,0.3);
}

.theme-dark .filter-btn {
  background: rgba(255,255,255,0.15);
}

.filter-btn:hover, .filter-btn.active {
  background: white;
  color: #667eea;
}

.theme-toggle {
  margin-left: auto;
  padding: 6px 10px;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  background: rgba(255,255,255,0.3);
  font-size: 14px;
}

.todo-list {
  border-radius: 12px;
  overflow: hidden;
  margin: 0 15px 15px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.stats {
  display: flex;
  justify-content: space-around;
  padding: 10px;
  font-size: 13px;
}

.stats b {
  color: #667eea;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  transition: background 0.2s;
}

.todo-item.completed .todo-text {
  text-decoration: line-through;
  opacity: 0.6;
}

.checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #667eea;
  border-radius: 50%;
  margin-right: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.todo-item.completed .checkbox {
  background: #667eea;
}

.checkbox::after {
  content: '✓';
  color: white;
  font-size: 12px;
  display: none;
}

.todo-item.completed .checkbox::after {
  display: block;
}

.todo-text {
  flex: 1;
  font-size: 14px;
}

.priority-badge {
  padding: 2px 7px;
  border-radius: 10px;
  font-size: 11px;
  margin-right: 8px;
}

.priority-high { background: #ffe0e3; color: #ff4757; }
.priority-medium { background: #fff3d4; color: #ffa502; }
.priority-low { background: #d4f8e4; color: #2ed573; }

.delete-btn {
  background: none;
  border: none;
  color: #ff6b6b;
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  opacity: 0.6;
}

.delete-btn:hover {
  opacity: 1;
}

.empty-state {
  text-align: center;
  padding: 30px;
  color: #999;
}
```

- [ ] **Step 3: 创建 app.js（前端逻辑）**

```javascript
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let currentTheme = localStorage.getItem('theme') || 'light';

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme);
  renderTodos();

  document.getElementById('addBtn').addEventListener('click', addTodo);
  document.getElementById('todoInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
  });

  document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => filterTodos(btn.dataset.filter));
  });

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);

  document.getElementById('pinBtn').addEventListener('click', () => {
    window.electronAPI.toggleAlwaysOnTop();
  });

  document.getElementById('minimizeBtn').addEventListener('click', () => {
    window.electronAPI.hideMainWindow();
  });

  document.getElementById('closeBtn').addEventListener('click', () => {
    window.electronAPI.hideMainWindow();
  });

  window.electronAPI.onThemeChange((theme) => {
    currentTheme = theme;
    applyTheme(theme);
  });
});

function applyTheme(theme) {
  document.body.className = `theme-${theme}`;
}

function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(currentTheme);
  localStorage.setItem('theme', currentTheme);
}

function filterTodos(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderTodos();
}

function renderTodos() {
  const todoList = document.getElementById('todoList');
  const filtered = currentFilter === 'all'
    ? todos
    : todos.filter(t => t.priority === currentFilter);

  if (filtered.length === 0) {
    todoList.innerHTML = '<div class="empty-state">暂无待办事项</div>';
  } else {
    todoList.innerHTML = filtered.map((todo, idx) => {
      const origIdx = todos.indexOf(todo);
      const priorityText = todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低';
      return `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
          <div class="checkbox" onclick="toggleTodo(${origIdx})"></div>
          <div class="todo-text">
            <span class="priority-badge priority-${todo.priority}">${priorityText}</span>
            ${escapeHtml(todo.text)}
          </div>
          <button class="delete-btn" onclick="deleteTodo(${origIdx})">×</button>
        </div>
      `;
    }).join('');
  }

  updateStats();
  saveTodos();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addTodo() {
  const input = document.getElementById('todoInput');
  const select = document.getElementById('prioritySelect');
  const text = input.value.trim();

  if (text) {
    todos.push({ text, completed: false, priority: select.value });
    input.value = '';
    renderTodos();
  }
}

function toggleTodo(index) {
  todos[index].completed = !todos[index].completed;
  renderTodos();
}

function deleteTodo(index) {
  todos.splice(index, 1);
  renderTodos();
}

function updateStats() {
  document.getElementById('totalCount').textContent = todos.length;
  document.getElementById('completedCount').textContent = todos.filter(t => t.completed).length;
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}
```

- [ ] **Step 4: 提交**

```bash
git add src/renderer/
git commit -m "feat: add main window UI with theme support"
```

---

## Task 4: 悬浮栏窗口

**Files:**
- Create: `.worktrees/todo-app/src/renderer/compact.html`
- Create: `.worktrees/todo-app/src/renderer/compact.js`

- [ ] **Step 1: 创建 compact.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>悬浮栏</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 10px;
      -webkit-app-region: drag;
    }
    .title { font-size: 12px; }
    .btn {
      -webkit-app-region: no-drag;
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 11px;
      cursor: pointer;
    }
    .btn:hover { background: rgba(255,255,255,0.3); }
    .list { flex: 1; overflow-y: auto; padding: 5px; }
    .item {
      display: flex;
      align-items: center;
      padding: 6px 8px;
      margin-bottom: 4px;
      background: rgba(255,255,255,0.15);
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
    }
    .item:hover { background: rgba(255,255,255,0.25); }
    .item.completed .text { text-decoration: line-through; opacity: 0.6; }
    .checkbox {
      width: 14px; height: 14px;
      border: 2px solid white;
      border-radius: 50%;
      margin-right: 8px;
    }
    .item.completed .checkbox { background: white; }
    .footer {
      padding: 8px;
      text-align: center;
      font-size: 11px;
      opacity: 0.8;
    }
  </style>
</head>
<body>
  <div class="header">
    <span class="title">📌 待办</span>
    <button class="btn" onclick="window.electronAPI.showMainWindow()">展开</button>
  </div>
  <div class="list" id="todoList"></div>
  <div class="footer" id="stats">0 条待办</div>
  <script src="compact.js"></script>
</body>
</html>
```

- [ ] **Step 2: 创建 compact.js**

```javascript
let todos = JSON.parse(localStorage.getItem('todos')) || [];

document.addEventListener('DOMContentLoaded', () => {
  renderTodos();

  setInterval(() => {
    todos = JSON.parse(localStorage.getItem('todos')) || [];
    renderTodos();
  }, 1000);
});

function renderTodos() {
  const list = document.getElementById('todoList');
  const active = todos.filter(t => !t.completed).slice(0, 3);

  if (active.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:20px;opacity:0.7;">暂无待办</div>';
  } else {
    list.innerHTML = active.map((todo, idx) => {
      const origIdx = todos.indexOf(todo);
      return `
        <div class="item" onclick="toggleTodo(${origIdx})">
          <div class="checkbox"></div>
          <span class="text">${escapeHtml(todo.text.substring(0, 15))}${todo.text.length > 15 ? '...' : ''}</span>
        </div>
      `;
    }).join('');
  }

  const activeCount = todos.filter(t => !t.completed).length;
  document.getElementById('stats').textContent = `${activeCount} 条待办`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function toggleTodo(index) {
  todos[index].completed = !todos[index].completed;
  localStorage.setItem('todos', JSON.stringify(todos));
  renderTodos();
}
```

- [ ] **Step 3: 提交**

```bash
git add src/renderer/compact.html src/renderer/compact.js
git commit -m "feat: add compact window (floating bar)"
```

---

## Task 5: 托盘和快捷键

**Files:**
- Modify: `.worktrees/todo-app/main.js`

- [ ] **Step 1: 更新 main.js 添加托盘和快捷键**

```javascript
const { app, BrowserWindow, ipcMain, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');

let mainWindow = null;
let compactWindow = null;
let tray = null;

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

  compactWindow.on('closed', () => {
    compactWindow = null;
  });
}

function createTray() {
  const iconPath = __dirname + '/icon.png';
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
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

// IPC handlers
ipcMain.on('toggle-always-on-top', () => {
  if (mainWindow) {
    const isOnTop = mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(!isOnTop);
    mainWindow.webContents.send('always-on-top-changed', !isOnTop);
  }
});

ipcMain.on('hide-main-window', () => {
  if (mainWindow) {
    mainWindow.hide();
    createCompactWindow();
  }
});

ipcMain.on('show-main-window', () => {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
  if (compactWindow) {
    compactWindow.hide();
  }
});

ipcMain.on('close-compact-window', () => {
  if (compactWindow) {
    compactWindow.hide();
  }
});

app.whenReady().then(() => {
  createMainWindow();
  createTray();
  registerShortcuts();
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

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
```

- [ ] **Step 2: 提交**

```bash
git add main.js
git commit -m "feat: add tray and global shortcuts"
```

---

## Task 6: 打包测试

**Files:**
- Create: `.worktrees/todo-app/icon.png`

- [ ] **Step 1: 安装依赖并测试运行**

```bash
cd .worktrees/todo-app
npm install
npm start
```

- [ ] **Step 2: 创建简单图标并打包**

```bash
# 生成一个简单的图标（可以用在线工具或简单占位）
# 然后运行打包
npm run build
```

- [ ] **Step 3: 提交**

```bash
git add build/
git commit -m "feat: add build output"
```

---

## 验收检查清单

- [ ] 应用可以正常启动并显示主窗口
- [ ] 可以添加、完成、删除待办事项
- [ ] 数据保存在 localStorage，重启后保留
- [ ] 可以切换窗口置顶状态
- [ ] 关闭窗口后最小化到托盘
- [ ] 悬浮栏正确显示，可交互
- [ ] 全局快捷键 Ctrl+Shift+T 有效
- [ ] 可以在托盘菜单中开启/关闭开机自启
- [ ] 可以切换浅色/深色主题
- [ ] 可以生成可运行的 .exe 文件