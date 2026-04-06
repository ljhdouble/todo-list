# 待办事项 - Windows 桌面应用

一个简洁高效的 Windows 桌面待办事项管理工具，支持窗口置顶、最小化悬浮栏、浅色/深色主题切换。

## 功能特性

- ✅ 添加/完成/删除待办事项
- ✅ 支持优先级（高/中/低）
- ✅ 按优先级筛选显示
- 📌 窗口置顶功能（可切换）
- 🟦 最小化到悬浮栏（显示最近 3 条待办）
- 🌓 浅色/深色主题切换
- ⌨️ 全局快捷键 `Ctrl+Shift+T` 快速显示/隐藏
- 🚀 开机自启支持
- 💾 数据本地存储（localStorage）

## 环境要求

- Windows 10/11 系统
- Node.js 18.x 或更高版本
- npm 9.x 或更高版本

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/ljhdouble/todo-list.git
cd todo-list
git checkout feature/todo-app
```

### 2. 安装依赖

```bash
npm install
```

> 安装过程可能需要 2-5 分钟，请耐心等待。安装完成后会显示 `added 310 packages`。

### 3. 启动开发模式（可选）

```bash
npm start
```

这将启动应用程序，你可以在开发模式下测试各项功能。

### 4. 构建可执行文件

```bash
npm run build
```

构建完成后，可在 `build/win-unpacked/` 文件夹中找到 `待办事项.exe`。

## 详细使用教程

### 第一次使用

#### 步骤 1：安装 Node.js

如果你的电脑没有安装 Node.js，请先下载安装：

1. 访问 Node.js 官网：https://nodejs.org/
2. 下载 LTS（长期支持版）Windows 安装包
3. 运行安装程序，按提示完成安装
4. 打开命令提示符，输入以下命令验证安装：
   ```bash
   node --version
   npm --version
   ```
   如果显示版本号（例如 v18.19.0），则安装成功。

#### 步骤 2：下载项目代码

两种方式：

**方式 A：使用 Git（推荐）**
```bash
# 如果没有安装 Git，先下载安装：https://git-scm.com/
git clone https://github.com/ljhdouble/todo-list.git
cd todo-list
git checkout feature/todo-app
```

**方式 B：直接下载 ZIP**
1. 打开 https://github.com/ljhdouble/todo-list
2. 点击绿色 "Code" 按钮
3. 选择 "Download ZIP"
4. 解压下载的 ZIP 文件
5. 打开解压后的文件夹

#### 步骤 3：安装依赖

在项目文件夹（todo-list）打开命令提示符：

```bash
npm install
```

**可能遇到的问题：**

- **网络问题导致安装失败**
  - 方法 1：使用国内镜像
    ```bash
    npm config set registry https://registry.npmmirror.com
    npm install
    ```
  - 方法 2：开启 VPN/代理后重试

- **权限错误**
  - 以管理员身份运行命令提示符（右击 → 以管理员身份运行）

#### 步骤 4：运行应用

```bash
npm start
```

应用启动后会打开主窗口。

#### 步骤 5：创建桌面快捷方式（可选）

1. 在 `build/win-unpacked/` 文件夹中找到 `待办事项.exe`
2. 右击 → 发送到 → 桌面（创建快捷方式）
3. 双击桌面图标即可运行

### 构建可执行文件

#### 标准构建

```bash
npm run build
```

构建完成后：
- 可执行文件位置：`build/win-unpacked/待办事项.exe`
- 可直接拷贝到任意位置运行

#### 便携版构建（单个 exe）

项目已配置为 portable 模式，运行后会在同目录释放文件。

### 使用技巧

#### 添加待办
1. 在输入框中输入任务内容
2. 选择优先级（高/中/低）
3. 点击"添加"按钮或按 Enter 键

#### 完成/删除待办
- 点击圆形复选框标记完成
- 点击 × 按钮删除

#### 窗口置顶
- 点击标题栏的 📌 按钮
- 再次点击取消置顶

#### 最小化到悬浮栏
- 点击窗口关闭按钮（×）而非退出
- 悬浮栏会显示在屏幕角落
- 显示最近 3 条待办事项
- 点击可直接标记完成
- 点击"展开"恢复主窗口

#### 主题切换
- 点击 🌓 按钮切换浅色/深色主题
- 主题设置会保存

#### 全局快捷键
- `Ctrl+Shift+T`：显示/隐藏主窗口
- 无需聚焦应用即可使用

#### 开机自启
- 右击系统托盘图标
- 勾选"开机自启"

### 常见问题

#### Q：应用打不开
A：检查是否缺少依赖，执行：
```bash
rm -rf node_modules package-lock.json
npm install
```

#### Q：托盘图标不显示
A：需要 icon.png 文件。可自行添加一个 256x256 的 PNG 图标，命名为 icon.png 放到项目根目录。

#### Q：全局快捷键无效
A：可能被其他软件占用，尝试关闭其他软件或更换快捷键。

#### Q：数据丢失
A：数据存储在浏览器 localStorage，清除浏览器数据会导致丢失。建议定期备份（在应用数据文件夹中）。

## 项目结构

```
todo-list/
├── main.js           # Electron 主进程
├── preload.js      # 预加载脚本
├── package.json    # 项目配置
├── src/
│   └── renderer/
│       ├── index.html    # 主窗口
│       ├── compact.html # 悬浮栏
│       ├── styles.css   # 样式
│       ├── app.js      # 主窗口逻辑
│       └── compact.js # 悬浮栏逻辑
└── build/          # 构建输出
    └── win-unpacked/
        └── 待办事项.exe
```

## 技术栈

- **框架**：Electron 28
- **打包工具**：electron-builder
- **存储**：localStorage

## 许可证

MIT License

## 更新日志

### v1.0.0
- 初始版本
- 支持基本待办功能
- 支持置顶、悬浮栏、主题切换
- 支持全局快捷键、开机自启