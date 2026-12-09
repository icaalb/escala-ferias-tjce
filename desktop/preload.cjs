const {contextBridge, ipcRenderer} = require("electron");

contextBridge.exposeInMainWorld("setup", {
  status: () => ipcRenderer.invoke("configuration-status"),
  configureUrl: value => ipcRenderer.invoke("configure-url", value)
});
