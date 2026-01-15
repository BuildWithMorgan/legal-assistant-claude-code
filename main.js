const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Load config
function loadConfig() {
  const configPath = path.join(__dirname, 'config.json');
  const exampleConfigPath = path.join(__dirname, 'config.example.json');

  if (!fs.existsSync(configPath)) {
    console.error('config.json not found! Copy config.example.json to config.json and add your webhook URL.');
    // Return example config structure so app doesn't crash
    if (fs.existsSync(exampleConfigPath)) {
      return JSON.parse(fs.readFileSync(exampleConfigPath, 'utf8'));
    }
    return { webhookUrl: '' };
  }

  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

const config = loadConfig();

// Handle config request from renderer
ipcMain.handle('get-config', () => {
  return config;
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 500,
    height: 700,
    minWidth: 400,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1a1a2e'
  });

  mainWindow.loadFile('renderer/index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
