const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("todoWidget", {
  togglePanel: () => ipcRenderer.invoke("toggle-panel"),
  collapsePanel: () => ipcRenderer.invoke("collapse-panel"),
  moveBy: (dx, dy) => ipcRenderer.send("move-widget-by", { dx, dy }),
  onPanelState: (callback) => {
    ipcRenderer.on("panel-state", (_event, isOpen) => callback(Boolean(isOpen)));
  }
});
