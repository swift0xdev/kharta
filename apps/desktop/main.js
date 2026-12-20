"use strict";

const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  shell,
  Tray,
} = require("electron");
const path = require("node:path");
const { existsSync, readFileSync, writeFileSync } = require("node:fs");
const { pathToFileURL } = require("node:url");

const TITLEBAR_H = 44;
const ALLOWED_EXTERNAL_HOSTS = new Set([
  "github.com",
  "0xswift.space",
  "www.hcp.ma",
  "www.directinfo.ma",
  "www.tax.gov.ma",
  "www.cndp.ma",
  "www.openstreetmap.org",
]);

const TRAY_VIEWS = [
  { label: "Workspace", id: "home" },
  { label: "Map Studio", id: "studio" },
  { label: "Intel Hub", id: "intel" },
  { label: "Mobility Lab", id: "mobility" },
  { label: "Fiscal & Solar Lab", id: "fiscal" },
  { label: "RGPH 2024 Atlas", id: "explorer" },
  { label: "Zellige CAD", id: "zellige" },
  { label: "API Console", id: "api" },
  { label: "Settings", id: "settings" },
];

let mainWin = null;
let splashWin = null;
let tray = null;
let unifiedServer = null;
let baseUrl = "";
let isQuitting = false;
let saveBoundsTimer = null;

app.setAppUserModelId("space.0xswift.kharta");

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

app.on("second-instance", () => {
  if (mainWin && !mainWin.isDestroyed()) {
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.show();
    mainWin.focus();
  }
});

function getRuntimeDir() {
  const packed = path.join(process.resourcesPath, "runtime");
  if (app.isPackaged && existsSync(packed)) return packed;
  return path.join(__dirname, "runtime");
}

function getIconPath(file) {
  const p = path.join(__dirname, "build", file);
  if (existsSync(p)) return p;
  return path.join(__dirname, "build", "icon.png");
}

function stateFilePath() {
  return path.join(app.getPath("userData"), "window-state.json");
}

function loadWindowState() {
  const { width: workW, height: workH } = screen.getPrimaryDisplay().workAreaSize;
  const fallback = {
    width: Math.min(1380, Math.max(980, Math.floor(workW * 0.92))),
    height: Math.min(880, Math.max(640, Math.floor(workH * 0.9))),
    isMaximized: false,
  };
  try {
    const raw = readFileSync(stateFilePath(), "utf8");
    const s = JSON.parse(raw);
    const width = Math.min(workW, Math.max(960, Number(s.width) || fallback.width));
    const height = Math.min(workH, Math.max(620, Number(s.height) || fallback.height));
    return { width, height, isMaximized: Boolean(s.isMaximized) };
  } catch {
    return fallback;
  }
}

function saveWindowState() {
  if (!mainWin || mainWin.isDestroyed() || mainWin.isMinimized()) return;
  try {
    const isMaximized = mainWin.isMaximized();
    const b = isMaximized ? mainWin.getNormalBounds() : mainWin.getBounds();
    writeFileSync(stateFilePath(), JSON.stringify({ width: b.width, height: b.height, isMaximized }));
  } catch {
    // ignore state save failure
  }
}

function scheduleSaveWindowState() {
  if (saveBoundsTimer) clearTimeout(saveBoundsTimer);
  saveBoundsTimer = setTimeout(() => {
    saveBoundsTimer = null;
    saveWindowState();
  }, 250);
}

function sendSplashStage(text, pct) {
  if (!splashWin || splashWin.isDestroyed()) return;
  splashWin.webContents.executeJavaScript(
    `window.__setStage && window.__setStage(${JSON.stringify(text)}, ${Number(pct) || 0})`
  ).catch(() => {});
}

function createSplash() {
  splashWin = new BrowserWindow({
    width: 440,
    height: 300,
    frame: false,
    backgroundColor: "#08090c",
    resizable: false,
    center: true,
    show: false,
    alwaysOnTop: true,
    icon: getIconPath("icon.png"),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  splashWin.loadFile(path.join(__dirname, "splash.html"));
  splashWin.once("ready-to-show", () => splashWin && !splashWin.isDestroyed() && splashWin.show());
}

function goView(viewId) {
  if (!mainWin || mainWin.isDestroyed()) return;
  mainWin.webContents.send("shell:navigate", viewId);
  if (mainWin.isMinimized()) mainWin.restore();
  mainWin.show();
  mainWin.focus();
}

function setupTray() {
  try {
    const iconFile = existsSync(getIconPath("tray.png")) ? getIconPath("tray.png") : getIconPath("icon.png");
    const img = nativeImage.createFromPath(iconFile).resize({ width: 16, height: 16 });
    tray = new Tray(img);
    tray.setToolTip("Kharta Studio OS v1.0.1");
    tray.setContextMenu(
      Menu.buildFromTemplate([
        ...TRAY_VIEWS.map((v) => ({ label: v.label, click: () => goView(v.id) })),
        { type: "separator" },
        { label: "Open in Default Browser", click: () => baseUrl && shell.openExternal(baseUrl) },
        { label: "GitHub Repository", click: () => shell.openExternal("https://github.com/swift0xdev/kharta") },
        { type: "separator" },
        { label: "Quit Kharta", click: () => { isQuitting = true; app.quit(); } },
      ])
    );
    tray.on("click", () => goView("home"));
  } catch {
    // tray optional in headless environments
  }
}

function isAllowedExternal(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.protocol === "https:" && (ALLOWED_EXTERNAL_HOSTS.has(u.hostname) || u.hostname.endsWith(".ma"));
  } catch {
    return false;
  }
}

async function boot() {
  createSplash();
  sendSplashStage("Starting local offline engine…", 28);

  const runtimeDir = getRuntimeDir();
  const servePath = path.join(runtimeDir, "scripts", "serve-all.mjs");
  if (!existsSync(servePath)) {
    throw new Error(`Missing Kharta runtime server at ${servePath}`);
  }

  const mod = await import(pathToFileURL(servePath).href);
  unifiedServer = await mod.startUnifiedServer({ host: "127.0.0.1", port: 0 });
  baseUrl = `http://${unifiedServer.host}:${unifiedServer.port}`;
  sendSplashStage("Loading Studio OS workspace…", 72);

  const isMac = process.platform === "darwin";
  const winState = loadWindowState();

  mainWin = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    minWidth: 960,
    minHeight: 620,
    center: true,
    show: false,
    title: "Kharta Studio OS v1.0.1",
    backgroundColor: "#08090c",
    icon: getIconPath(process.platform === "win32" ? "icon.ico" : "icon.png"),
    titleBarStyle: isMac ? "hiddenInset" : "hidden",
    ...(process.platform === "win32"
      ? { titleBarOverlay: { color: "#0c0e13", symbolColor: "#f2f4f8", height: TITLEBAR_H } }
      : {}),
    ...(isMac ? { trafficLightPosition: { x: 14, y: 15 } } : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWin.setMenuBarVisibility(false);
  mainWin.on("resize", scheduleSaveWindowState);
  mainWin.on("move", scheduleSaveWindowState);
  mainWin.on("close", () => {
    if (saveBoundsTimer) { clearTimeout(saveBoundsTimer); saveBoundsTimer = null; }
    saveWindowState();
  });
  mainWin.on("closed", () => { mainWin = null; });

  ipcMain.on("shell:set-theme", (_e, theme) => {
    if (!mainWin || mainWin.isDestroyed() || process.platform !== "win32") return;
    mainWin.setTitleBarOverlay(
      theme === "atelier"
        ? { color: "#ebedf2", symbolColor: "#0f172a", height: TITLEBAR_H }
        : { color: "#0c0e13", symbolColor: "#f2f4f8", height: TITLEBAR_H }
    );
  });

  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(baseUrl) || isAllowedExternal(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  const reveal = () => {
    if (mainWin && !mainWin.isDestroyed()) {
      if (winState.isMaximized) mainWin.maximize();
      if (!mainWin.isVisible()) mainWin.show();
      mainWin.focus();
    }
    if (splashWin && !splashWin.isDestroyed()) {
      splashWin.close();
      splashWin = null;
    }
  };
  const fallbackTimer = setTimeout(reveal, 3000);
  mainWin.webContents.once("did-finish-load", () => {
    clearTimeout(fallbackTimer);
    sendSplashStage("Ready.", 100);
    setTimeout(reveal, 240);
  });

  setupTray();
  await mainWin.loadURL(`${baseUrl}/`);
}

app.whenReady().then(boot).catch((err) => {
  console.error("[kharta:desktop] Boot failure:", err);
  if (splashWin && !splashWin.isDestroyed()) splashWin.close();
  try {
    dialog.showErrorBox("Kharta failed to start", err instanceof Error ? err.message : String(err));
  } catch {
    // ignore headless dialog error
  }
  isQuitting = true;
  app.quit();
});

app.on("before-quit", async (event) => {
  if (unifiedServer) {
    event.preventDefault();
    const srv = unifiedServer;
    unifiedServer = null;
    try { await srv.close(); } catch { /* ignore */ }
    isQuitting = true;
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin" || isQuitting) app.quit();
});

app.on("activate", () => {
  if (!mainWin && baseUrl) boot().catch(() => {});
});
