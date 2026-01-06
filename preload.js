const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("orbAPI", {
  startWander: () => ipcRenderer.send("start-wander"),
  stopWander: () => ipcRenderer.send("stop-wander"),
  quit: () => ipcRenderer.send("quit-app"),
  minimize: () => ipcRenderer.send("minimize-app"),
  resetPosition: () => ipcRenderer.send("reset-position"),
  setClickThrough: (enabled) => ipcRenderer.send("set-click-through", enabled)
});
