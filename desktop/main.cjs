const {app, BrowserWindow, ipcMain, session, shell} = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");

let mainWindow;
let applicationOrigin = "";

const settingsPath = () => path.join(app.getPath("userData"), "settings.json");
const bundledConfigPath = () => path.join(__dirname, "app-config.json");
const setupUrl = () => pathToFileURL(path.join(__dirname, "setup.html")).href;

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return {};
  }
}

function validUrl(value) {
  try {
    const url = new URL(String(value || "").trim());
    if (url.username || url.password || url.hash) return false;
    if (url.protocol === "https:") return true;
    return url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch {
    return false;
  }
}

function normalizedUrl(value) {
  if (!validUrl(value)) return "";
  return new URL(String(value).trim()).toString();
}

function bundledServerUrl() {
  const fromEnvironment = normalizedUrl(process.env.ESCALA_TJCE_SERVER_URL);
  if (fromEnvironment) return fromEnvironment;
  return normalizedUrl(readJson(bundledConfigPath()).serverUrl);
}

function savedServerUrl() {
  return normalizedUrl(readJson(settingsPath()).url);
}

function configuredUrl() {
  return bundledServerUrl() || savedServerUrl();
}

function runtimeConfigurationAllowed() {
  return !app.isPackaged || process.env.ESCALA_TJCE_ALLOW_RUNTIME_CONFIG === "1";
}

function senderIsSetup(event) {
  return event.senderFrame && event.senderFrame.url === setupUrl();
}

function secureWindowNavigation(targetUrl) {
  applicationOrigin = new URL(targetUrl).origin;

  mainWindow.webContents.setWindowOpenHandler(({url}) => {
    try {
      const destination = new URL(url);
      if (destination.protocol === "https:" && destination.origin !== applicationOrigin) {
        shell.openExternal(destination.toString());
      }
    } catch {
      // URL inválida: permanece bloqueada.
    }
    return {action: "deny"};
  });

  mainWindow.webContents.on("will-navigate", (event, destination) => {
    try {
      if (new URL(destination).origin !== applicationOrigin) event.preventDefault();
    } catch {
      event.preventDefault();
    }
  });
}

function openApplication(value) {
  const target = normalizedUrl(value);
  if (!target) {
    applicationOrigin = "";
    mainWindow.loadFile("setup.html", {query: {locked: runtimeConfigurationAllowed() ? "0" : "1"}});
    return;
  }

  secureWindowNavigation(target);
  mainWindow.loadURL(target);
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));

  mainWindow = new BrowserWindow({
    title: "Escala TJCE - Procuradorias Cíveis",
    width: 1440,
    height: 920,
    minWidth: 1000,
    minHeight: 700,
    backgroundColor: "#f5f7fa",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, "preload.cjs")
    }
  });

  mainWindow.setMenuBarVisibility(false);
  openApplication(configuredUrl());

  ipcMain.handle("configuration-status", event => {
    if (!senderIsSetup(event)) return {locked: true, currentUrl: ""};
    return {
      locked: !runtimeConfigurationAllowed(),
      currentUrl: configuredUrl()
    };
  });

  ipcMain.handle("configure-url", async (event, value) => {
    if (!senderIsSetup(event)) return {ok: false, error: "Origem inválida."};
    if (!runtimeConfigurationAllowed()) {
      return {ok: false, error: "Este instalador deve ser configurado pela TI. Contate o suporte institucional."};
    }

    const target = normalizedUrl(value);
    if (!target) {
      return {ok: false, error: "Informe um endereço HTTPS válido da intranet (ou localhost para teste)."};
    }

    fs.writeFileSync(settingsPath(), JSON.stringify({url: target}, null, 2), "utf8");
    openApplication(target);
    return {ok: true};
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
