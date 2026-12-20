const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("khartaShell", {
  navigate: (route) => ipcRenderer.send("shell:navigate", String(route || "/")),
  history: (action) => ipcRenderer.send("shell:history", String(action || "reload")),
  openExternal: (url) => ipcRenderer.send("shell:open-external", String(url || "")),
  onRouteChanged: (cb) => {
    const handler = (_event, route) => cb(String(route || "/"));
    ipcRenderer.on("shell:route-changed", handler);
    return () => ipcRenderer.removeListener("shell:route-changed", handler);
  },
  platform: process.platform,
  version: process.env.npm_package_version || "0.9.0",
});
