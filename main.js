const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("node:path");

const COLLAPSED = { width: 104, height: 104 };
const EXPANDED = { width: 440, height: 760 };

let widgetWindow;
let panelOpen = false;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getWorkArea() {
  const display = widgetWindow
    ? screen.getDisplayMatching(widgetWindow.getBounds())
    : screen.getPrimaryDisplay();
  return display.workArea;
}

function clampBounds(bounds) {
  const area = getWorkArea();
  const width = Math.min(bounds.width, area.width);
  const height = Math.min(bounds.height, area.height);

  return {
    ...bounds,
    width,
    height,
    x: clamp(bounds.x, area.x, area.x + area.width - width),
    y: clamp(bounds.y, area.y, area.y + area.height - height)
  };
}

function resizeWidget(open) {
  if (!widgetWindow) {
    return;
  }

  const current = widgetWindow.getBounds();
  const target = open ? EXPANDED : COLLAPSED;
  const next = clampBounds({
    width: target.width,
    height: target.height,
    x: current.x + current.width - target.width,
    y: current.y + current.height - target.height
  });

  widgetWindow.setBounds(next, true);
  widgetWindow.webContents.send("panel-state", panelOpen);
}

function createWidgetWindow() {
  const area = screen.getPrimaryDisplay().workArea;
  const startBounds = {
    ...COLLAPSED,
    x: area.x + area.width - COLLAPSED.width - 24,
    y: area.y + area.height - COLLAPSED.height - 24
  };

  widgetWindow = new BrowserWindow({
    ...startBounds,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  widgetWindow.setAlwaysOnTop(true, "floating");
  widgetWindow.loadFile(path.join(__dirname, "src", "index.html"));
}

app.whenReady().then(() => {
  createWidgetWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWidgetWindow();
    }
  });
});

app.on("window-all-closed", (event) => {
  event.preventDefault();
});

ipcMain.handle("toggle-panel", () => {
  panelOpen = !panelOpen;
  resizeWidget(panelOpen);
  return panelOpen;
});

ipcMain.handle("collapse-panel", () => {
  panelOpen = false;
  resizeWidget(false);
  return panelOpen;
});

ipcMain.on("move-widget-by", (_event, delta) => {
  if (!widgetWindow || !delta) {
    return;
  }

  const current = widgetWindow.getBounds();
  const next = clampBounds({
    ...current,
    x: current.x + Number(delta.dx || 0),
    y: current.y + Number(delta.dy || 0)
  });

  widgetWindow.setBounds(next, false);
});
