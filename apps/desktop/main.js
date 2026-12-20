"use strict";

const {
  app,
  BaseWindow,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  shell,
  Tray,
  WebContentsView,
} = require("electron");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { pathToFileURL } = require("node:url");

const CHROME_HEIGHT = 42;
const ALLOWED_EXTERNAL_HOSTS = new Set([
  "github.com",
  "0xswift.space",
  "www.hcp.ma",
  "www.directinfo.ma",
  "www.tax.gov.ma",
  "www.cndp.ma",
  "www.openstreetmap.org",
]);

const ROUTES = [
  { label: "Suite Home", path: "/" },
  { label: "Kharta Studio", path: "/studio/" },
  { label: "Intel Hub", path: "/intel-hub/" },
  { label: "Mobility Lab", path: "/mobility/" },
  { label: "Fiscal Lab", path: "/fiscal-lab/" },
  { label: "RGPH Explorer", path: "/explorer/" },
  { label: "Zellige Lab", path: "/zellige-lab/" },
  { label: "API Docs", path: "/v1/docs" },
];

let mainWin = null;
let splashWin = null;
let chromeView = null;
let appView = null;
let tray = null;
let unifiedServer = null;
let baseUrl = "";
let isQuitting = false;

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

function sendSplashStage(text, pct) {
  if (!splashWin || splashWin.isDestroyed()) return;
  splashWin.webContents.executeJavaScript(
    `window.__setStage && window.__setStage(${JSON.stringify(text)}, ${Number(pct) || 0})`
  ).catch(() => {});
}

function createSplash() {
  splashWin = new BrowserWindow({
    width: 460,
    height: 310,
    frame: false,
    transparent: false,
    backgroundColor: "#060c15",
    resizable: false,
    center: true,
    show: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    icon: getIconPath("icon.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  splashWin.loadFile(path.join(__dirname, "splash.html"));
  splashWin.once("ready-to-show", () => splashWin && !splashWin.isDestroyed() && splashWin.show());
}

function navigateApp(relPath) {
  if (!appView || appView.webContents.isDestroyed() || !baseUrl) return;
  const safe = typeof relPath === "string" && relPath.startsWith("/") ? relPath : "/";
  const target = new URL(safe, baseUrl);
  if (target.origin !== new URL(baseUrl).origin) return;
  appView.webContents.loadURL(target.href);
  if (mainWin && !mainWin.isDestroyed()) {
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.show();
    mainWin.focus();
  }
}

function notifyRoute() {
  if (!chromeView || chromeView.webContents.isDestroyed() || !appView || appView.webContents.isDestroyed()) return;
  try {
    const u = new URL(appView.webContents.getURL());
    chromeView.webContents.send("shell:route-changed", u.pathname);
  } catch {
    chromeView.webContents.send("shell:route-changed", "/");
  }
}

function layoutViews() {
  if (!mainWin || mainWin.isDestroyed() || !chromeView || !appView) return;
  const { width, height } = mainWin.getContentBounds();
  const top = CHROME_HEIGHT;
  chromeView.setBounds({ x: 0, y: 0, width, height: top });
  appView.setBounds({ x: 0, y: top, width, height: Math.max(100, height - top) });
}

function setupTray() {
  const iconFile = existsSync(getIconPath("tray.png")) ? getIconPath("tray.png") : getIconPath("icon.png");
  const img = nativeImage.createFromPath(iconFile).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip("Kharta v0.9 — Offline Morocco Suite");
  const menu = Menu.buildFromTemplate([
    ...ROUTES.map((r) => ({ label: r.label, click: () => navigateApp(r.path) })),
    { type: "separator" },
    { label: "Open in Default Browser", click: () => baseUrl && shell.openExternal(baseUrl) },
    { label: "GitHub Repository", click: () => shell.openExternal("https://github.com/swift0xdev/kharta") },
    { type: "separator" },
    { label: "Quit Kharta", click: () => { isQuitting = true; app.quit(); } },
  ]);
  tray.setContextMenu(menu);
  tray.on("click", () => navigateApp("/"));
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
  sendSplashStage("Loading verified Morocco geometry & registries…", 68);

  const isMac = process.platform === "darwin";
  const { width: workW, height: workH } = screen.getPrimaryDisplay().workAreaSize;
  const winW = Math.min(1380, Math.max(960, Math.floor(workW * 0.92)));
  const winH = Math.min(880, Math.max(620, Math.floor(workH * 0.9)));
  mainWin = new BaseWindow({
    width: winW,
    height: winH,
    minWidth: 960,
    minHeight: 620,
    center: true,
    show: false,
    title: "Kharta — Offline Morocco Suite",
    backgroundColor: "#060c15",
    icon: getIconPath(process.platform === "win32" ? "icon.ico" : "icon.png"),
    titleBarStyle: isMac ? "hiddenInset" : "hidden",
    ...(process.platform === "win32"
      ? {
          titleBarOverlay: {
            color: "#070e18",
            symbolColor: "#e2e8f0",
            height: CHROME_HEIGHT,
          },
        }
      : {}),
    ...(isMac ? { trafficLightPosition: { x: 14, y: 14 } } : {}),
  });

  chromeView = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  appView = new WebContentsView({
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWin.contentView.addChildView(chromeView);
  mainWin.contentView.addChildView(appView);
  layoutViews();

  mainWin.on("resize", layoutViews);
  mainWin.on("maximize", layoutViews);
  mainWin.on("unmaximize", layoutViews);
  mainWin.on("closed", () => {
    mainWin = null;
    chromeView = null;
    appView = null;
  });

  chromeView.webContents.loadFile(path.join(__dirname, "shell.html"), {
    query: { platform: process.platform, version: app.getVersion() },
  });

  // Security allowlist on navigation & popups inside appView
  appView.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(baseUrl)) {
      navigateApp(new URL(url).pathname + new URL(url).search);
      return { action: "deny" };
    }
    if (isAllowedExternal(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  appView.webContents.on("did-navigate", notifyRoute);
  appView.webContents.on("did-navigate-in-page", notifyRoute);

  appView.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    const modKey = isMac ? input.meta : input.control;
    if (modKey && !input.shift && !input.alt) {
      const idx = Number(input.key);
      if (idx >= 1 && idx <= 6) {
        event.preventDefault();
        navigateApp(ROUTES[idx].path);
      } else if (input.key.toLowerCase() === "0" || input.key.toLowerCase() === "h") {
        event.preventDefault();
        navigateApp("/");
      } else if (input.key.toLowerCase() === "r") {
        event.preventDefault();
        appView.webContents.reload();
      }
    } else if (input.alt && input.key === "ArrowLeft" && appView.webContents.navigationHistory.canGoBack()) {
      event.preventDefault();
      appView.webContents.navigationHistory.goBack();
    } else if (input.alt && input.key === "ArrowRight" && appView.webContents.navigationHistory.canGoForward()) {
      event.preventDefault();
      appView.webContents.navigationHistory.goForward();
    }
  });

  ipcMain.on("shell:navigate", (_e, route) => navigateApp(route));
  ipcMain.on("shell:history", (_e, action) => {
    if (!appView || appView.webContents.isDestroyed()) return;
    const h = appView.webContents.navigationHistory;
    if (action === "back" && h.canGoBack()) h.goBack();
    else if (action === "forward" && h.canGoForward()) h.goForward();
    else if (action === "reload") appView.webContents.reload();
  });
  ipcMain.on("shell:open-external", (_e, rawUrl) => {
    if (isAllowedExternal(rawUrl)) shell.openExternal(rawUrl);
  });

  const revealMain = () => {
    if (mainWin && !mainWin.isDestroyed()) {
      if (!mainWin.isVisible()) mainWin.show();
      mainWin.focus();
    }
    if (splashWin && !splashWin.isDestroyed()) {
      splashWin.close();
      splashWin = null;
    }
  };
  const fallbackTimer = setTimeout(revealMain, 3200);
  appView.webContents.once("did-finish-load", () => {
    clearTimeout(fallbackTimer);
    sendSplashStage("Ready.", 100);
    setTimeout(revealMain, 300);
  });

  setupTray();
  sendSplashStage("Opening Kharta Studio launcher…", 88);
  await appView.webContents.loadURL(`${baseUrl}/`);
}

app.whenReady().then(boot).catch((err) => {
  console.error("[kharta:desktop] Boot failure:", err);
  if (splashWin && !splashWin.isDestroyed()) splashWin.close();
  try {
    dialog.showErrorBox("Kharta failed to start", err instanceof Error ? err.message : String(err));
  } catch {
    // ignore headless dialog failure
  }
  isQuitting = true;
  app.quit();
});

app.on("before-quit", async (event) => {
  if (unifiedServer) {
    event.preventDefault();
    const srv = unifiedServer;
    unifiedServer = null;
    try {
      await srv.close();
    } catch {
      // ignore shutdown race
    }
    isQuitting = true;
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin" || isQuitting) {
    app.quit();
  }
});

app.on("activate", () => {
  if (!mainWin && baseUrl) {
    boot().catch(() => {});
  }
});
