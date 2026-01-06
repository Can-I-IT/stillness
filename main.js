const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage, Notification } = require("electron");
const path = require("path");
const fs = require("fs");

let win;
let tray = null;
let homePosition = null;
let wandering = false;
let wanderInterval = null;

const configPath = path.join(app.getPath("userData"), "config.json");

// Set app user model ID for Windows
if (process.platform === "win32") {
  app.setAppUserModelId("com.stillness.orb");
}

// Single instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
}

function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, "utf8"));
    }
  } catch (e) {
    console.error("Failed to load config:", e);
  }
  return {};
}

function saveConfig(config) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  } catch (e) {
    console.error("Failed to save config:", e);
  }
}

function toggleAutoLaunch() {
  const config = loadConfig();
  const enabled = !config.autoLaunch;
  
  app.setLoginItemSettings({
    openAtLogin: enabled,
    path: process.execPath
  });
  
  config.autoLaunch = enabled;
  saveConfig(config);
  
  return enabled;
}

function createTrayIcon() {
  // Create a simple blue orb icon for tray (16x16)
  const size = 16;
  const canvas = {
    width: size,
    height: size,
    data: Buffer.alloc(size * size * 4)
  };
  
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size / 2 - 1;
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      const idx = (y * size + x) * 4;
      
      if (distance <= radius) {
        // Blue gradient
        const brightness = Math.max(0, 1 - distance / radius);
        canvas.data[idx] = Math.floor(125 * brightness);     // R
        canvas.data[idx + 1] = Math.floor(211 * brightness); // G
        canvas.data[idx + 2] = Math.floor(252 * brightness); // B
        canvas.data[idx + 3] = 255;                          // A
      } else {
        canvas.data[idx + 3] = 0; // Transparent
      }
    }
  }
  
  return nativeImage.createFromBuffer(
    Buffer.from(canvas.data),
    { width: size, height: size }
  );
}

function createTray() {
  const icon = createTrayIcon();
  tray = new Tray(icon);
  
  const updateMenu = () => {
    const config = loadConfig();
    const contextMenu = Menu.buildFromTemplate([
      { label: "Show", click: () => win && win.show() },
      { label: "Hide", click: () => win && win.hide() },
      { type: "separator" },
      { 
        label: "Start with Windows", 
        type: "checkbox",
        checked: config.autoLaunch || false,
        click: () => {
          toggleAutoLaunch();
          updateMenu();
        }
      },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() }
    ]);
    
    tray.setContextMenu(contextMenu);
  };
  
  const pkg = require(path.join(__dirname, "package.json"));
  tray.setToolTip(`Stillness v${pkg.version}`);
  updateMenu();
  
  tray.on("click", () => {
    if (win) {
      win.isVisible() ? win.hide() : win.show();
    }
  });
}

function createWindow() {
  const config = loadConfig();
  
  win = new BrowserWindow({
    width: 220,
    height: 220,
    x: config.x,
    y: config.y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      preload: __dirname + "/preload.js",
    },
  });

  win.loadFile("index.html");

  win.once("ready-to-show", () => {
    // Fade in effect
    win.setOpacity(0);
    win.show();
    
    let opacity = 0;
    const fadeIn = setInterval(() => {
      opacity += 0.05;
      if (opacity >= 1) {
        win.setOpacity(1);
        clearInterval(fadeIn);
      } else {
        win.setOpacity(opacity);
      }
    }, 20);
    
    homePosition = win.getPosition();
  });

  // Save position on move
  let saveTimeout;
  win.on("move", () => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      const [x, y] = win.getPosition();
      saveConfig({ x, y });
    }, 500);
  });

  // Keep window on screen when moved
  win.on("move", () => {
    const [x, y] = win.getPosition();
    const { workArea } = screen.getPrimaryDisplay();
    const size = 220;
    
    let newX = x;
    let newY = y;
    
    if (x < 0) newX = 0;
    if (y < 0) newY = 0;
    if (x + size > workArea.width) newX = workArea.width - size;
    if (y + size > workArea.height) newY = workArea.height - size;
    
    if (newX !== x || newY !== y) {
      win.setPosition(newX, newY);
    }
  });
}

app.whenReady().then(() => {
  createTray();
  createWindow();
  
  // Show notification on first run
  const config = loadConfig();
  if (!config.hasRun) {
    if (Notification.isSupported()) {
      new Notification({
        title: "Stillness",
        body: "Your orb companion is here. Right-click for options, drag to move.",
        silent: true
      }).show();
    }
    config.hasRun = true;
    saveConfig(config);
  }
});

app.on("window-all-closed", () => {
  // Keep app running in tray on Windows
  if (process.platform !== "darwin") {
    // Don't quit, stay in tray
  }
});

ipcMain.on("start-wander", () => {
  if (wandering || !homePosition) return;

  wandering = true;

  const { workArea } = screen.getPrimaryDisplay();
  wanderInterval = setInterval(() => {
    if (!win) return;

    const margin = 20; // distance from screen edge
    const size = 220; // window size
    const edge = Math.floor(Math.random() * 4);

    let x, y;

    switch (edge) {
      case 0: // top edge
        x = Math.random() * (workArea.width - size);
        y = margin;
        break;

      case 1: // bottom edge
        x = Math.random() * (workArea.width - size);
        y = workArea.height - size - margin;
        break;

      case 2: // left edge
        x = margin;
        y = Math.random() * (workArea.height - size);
        break;

      case 3: // right edge
        x = workArea.width - size - margin;
        y = Math.random() * (workArea.height - size);
        break;
    }

    win.setPosition(Math.round(x), Math.round(y), true);
  }, 6000); // slow wandering
});

ipcMain.on("stop-wander", () => {
  if (!wandering || !homePosition) return;

  wandering = false;
  clearInterval(wanderInterval);
  wanderInterval = null;

  setTimeout(() => {
    if (win) {
      win.setPosition(homePosition[0], homePosition[1], true);
    }
  }, 700); // shy pause (ms)
});

ipcMain.on("quit-app", () => {
  app.quit();
});

ipcMain.on("minimize-app", () => {
  if (win) {
    win.minimize();
  }
});

ipcMain.on("reset-position", () => {
  if (win && homePosition) {
    win.setPosition(homePosition[0], homePosition[1], true);
  }
});

ipcMain.on("set-click-through", (event, enabled) => {
  if (win) {
    win.setIgnoreMouseEvents(enabled, { forward: true });
  }
});
