const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {
  platform:  process.platform,
  isElectron: true,

  // open login windows
  openUTSALogin: () => ipcRenderer.send('open-utsa-login'),
  openUHLogin:   () => ipcRenderer.send('open-uh-login'),
  openD2LLogin:  () => ipcRenderer.send('open-d2l-login'),

  // start scraping
  startUTSAScrape: () => ipcRenderer.send('utsa-start-scrape'),
  startUHScrape:   () => ipcRenderer.send('uh-start-scrape'),
  startD2LScrape:  () => ipcRenderer.send('d2l-start-scrape'),

  // cancel
  cancelAllLogins: () => ipcRenderer.send('cancel-all-logins'),

  // events — login detected
  onUTSALoginDetected: (cb) => ipcRenderer.on('utsa-login-detected', () => cb()),
  onUHLoginDetected:   (cb) => ipcRenderer.on('uh-login-detected',   () => cb()),
  onD2LLoginDetected:  (cb) => ipcRenderer.on('d2l-login-detected',  () => cb()),

  // events — window closed
  onUTSAWindowClosed: (cb) => ipcRenderer.on('utsa-window-closed', () => cb()),
  onUHWindowClosed:   (cb) => ipcRenderer.on('uh-window-closed',   () => cb()),
  onD2LWindowClosed:  (cb) => ipcRenderer.on('d2l-window-closed',  () => cb()),

  // events — data / progress / error (shared channel)
  onScrapeProgress: (cb) => ipcRenderer.on('canvas-scrape-progress', (_, d) => cb(d)),
  onDataReady:      (cb) => ipcRenderer.on('canvas-data-ready',      (_, d) => cb(d)),
  onScrapeError:    (cb) => ipcRenderer.on('canvas-scrape-error',    (_, d) => cb(d)),

  removeAllListeners: (ch) => ipcRenderer.removeAllListeners(ch),
});
