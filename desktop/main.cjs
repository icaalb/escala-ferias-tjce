const {app, BrowserWindow, session, shell} = require("electron");
const path = require("node:path");
const fs = require("node:fs");

let mainWindow;

function localAppPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "area-civel", "index.html");
  }
  return path.join(__dirname, "..", "area-civel", "index.html");
}

function isInsideLocalApp(target) {
  try {
    const localRoot = path.resolve(path.dirname(localAppPath()));
    const filePath = path.resolve(new URL(target).pathname.replace(/^\//, ""));
    return filePath.startsWith(localRoot);
  } catch {
    return false;
  }
}

function openLocalApplication() {
  const indexPath = localAppPath();

  if (!fs.existsSync(indexPath)) {
    mainWindow.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(
      "<h1>Escala TJCE</h1><p>Os arquivos locais da aplicação não foram encontrados. Reinstale o aplicativo.</p>"
    ));
    return;
  }

  mainWindow.webContents.setWindowOpenHandler(({url}) => {
    try {
      const destination = new URL(url);
      if (destination.protocol === "https:") shell.openExternal(destination.toString());
    } catch {
      // Mantém bloqueado.
    }
    return {action: "deny"};
  });

  mainWindow.webContents.on("will-navigate", (event, destination) => {
    if (destination.startsWith("file:") && isInsideLocalApp(destination)) return;
    event.preventDefault();
  });

  mainWindow.loadFile(indexPath);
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
      sandbox: true
    }
  });

  mainWindow.setMenuBarVisibility(false);
  openLocalApplication();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
