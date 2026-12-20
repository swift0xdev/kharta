const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("khartaDesktop", {
  platform: process.platform,
  version: process.env.npm_package_version || "1.0.0",
  setTheme: (theme) => ipcRenderer.send("shell:set-theme", theme === "atelier" ? "atelier" : "obsidian"),
  onNavigate: (cb) => {
    const handler = (_event, view) => cb(String(view || "home"));
    ipcRenderer.on("shell:navigate", handler);
    return () => ipcRenderer.removeListener("shell:navigate", handler);
  },
});
