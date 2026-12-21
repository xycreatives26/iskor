// Iskor desktop app (Electron shell around the offline Iskor app)
const { app, BrowserWindow, Menu, session, shell, dialog } = require('electron');
const path = require('path');

app.setAppUserModelId('app.iskor.desktop');          // groups taskbar icon + notifications under "Iskor"

// only one Iskor window: a second launch just focuses the first
if (!app.requestSingleInstanceLock()) { app.quit(); }
let win = null;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 1000, minHeight: 600,
    title: 'Iskor', icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#f3f8f7', show: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));

  // links to outside websites open in the normal browser, never inside Iskor
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });

  // downloads (backups, CSV/Excel, test copies, icons): ask where to save, like any program
  win.webContents.session.on('will-download', (e, item) => {
    item.setSaveDialogOptions({ title: 'Save', defaultPath: path.join(app.getPath('downloads'), item.getFilename()) });
  });
}

const menu = Menu.buildFromTemplate([
  { label: 'File', submenu: [{ role: 'reload', label: 'Reload Iskor' }, { type: 'separator' }, { role: 'quit', label: 'Exit' }] },
  { label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
  { label: 'Help', submenu: [
    { label: 'Where is my data?', click: () => dialog.showMessageBox(win, { type: 'info', title: 'Iskor data', message: 'Your classes, quizzes and scores are stored on this computer in:', detail: app.getPath('userData') + '\n\nMake backups with Settings → Backup & Data.' }) },
    { label: 'About Iskor', click: () => dialog.showMessageBox(win, { type: 'info', title: 'About Iskor', message: 'Iskor ' + app.getVersion(), detail: 'Print, scan, grade, offline.\nIskor = score · Isko = the scholar it serves.\n\nDeveloper: JCP Villanueva\nMade by Joselito Christian Paulus Villanueva\n© 2026. Made in the Philippines.\n\nMabuhay ang mga Guro!' }) }
  ] }
]);

app.whenReady().then(async () => {
  if (process.platform === 'darwin') { try { const { systemPreferences } = require('electron'); await systemPreferences.askForMediaAccess('camera'); } catch (e) { } }
  Menu.setApplicationMenu(menu);
  // the webcam is needed for scanning: allow camera for Iskor's own pages only
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb, details) => {
    const local = (details.requestingUrl || wc.getURL() || '').startsWith('file:');
    cb(local && (permission === 'media' || permission === 'clipboard-sanitized-write'));
  });
  session.defaultSession.setPermissionCheckHandler((wc, permission, origin) => (origin || '').startsWith('file') && (permission === 'media' || permission === 'clipboard-sanitized-write'));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
