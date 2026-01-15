// Preload script for security
// contextIsolation is enabled, so renderer has limited access

const { contextBridge, ipcRenderer } = require('electron');

// Expose minimal API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  getConfig: () => ipcRenderer.invoke('get-config')
});
