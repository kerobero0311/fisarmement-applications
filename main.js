// FISARMEMENT — application de bureau (Windows, macOS, Linux).
// Fenêtre native qui ouvre le portail en ligne ; les liens externes s'ouvrent dans le navigateur,
// une page hors ligne s'affiche sans connexion, taille et position de la fenêtre sont mémorisées.
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');

const SITE = 'https://fisarmement-unilasalle.netlify.app';
const HOTE = new URL(SITE).host;
const ETAT = () => path.join(app.getPath('userData'), 'fenetre.json');

function lireEtat() { try { return JSON.parse(fs.readFileSync(ETAT(), 'utf8')); } catch { return { width: 1280, height: 860 }; } }
function sauverEtat(w) { try { if (!w.isMinimized()) fs.writeFileSync(ETAT(), JSON.stringify({ ...w.getBounds(), max: w.isMaximized() })); } catch {} }

let win;
function creer() {
  const e = lireEtat();
  win = new BrowserWindow({
    width: e.width, height: e.height, x: e.x, y: e.y, minWidth: 360, minHeight: 500,
    title: 'FISARMEMENT', backgroundColor: '#141d2b', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: true }
  });
  if (e.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  ['resize', 'move', 'close'].forEach(ev => win.on(ev, () => sauverEtat(win)));

  // Liens : le portail reste dans l'application, tout le reste part dans le navigateur.
  win.webContents.setWindowOpenHandler(({ url }) => {
    try { if (new URL(url).host === HOTE) { win.loadURL(url); return { action: 'deny' }; } } catch {}
    shell.openExternal(url); return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (ev, url) => {
    try { if (new URL(url).host !== HOTE && !url.startsWith('file:')) { ev.preventDefault(); shell.openExternal(url); } } catch {}
  });
  win.webContents.on('did-fail-load', (_e, code, _d, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'), { query: { retour: url || SITE } });
  });
  win.loadURL(SITE + '/index.html?source=desktop');
}

const modele = [
  { label: 'FISARMEMENT', submenu: [
    { label: 'Accueil', accelerator: 'CmdOrCtrl+H', click: () => win && win.loadURL(SITE + '/index.html?source=desktop') },
    { label: 'StatMaster', click: () => win && win.loadURL(SITE + '/revisions/statmaster/index.html') },
    { label: 'Ouvrir dans le navigateur', click: () => win && shell.openExternal(win.webContents.getURL()) },
    { type: 'separator' }, { role: 'quit', label: 'Quitter' } ] },
  { label: 'Affichage', submenu: [
    { role: 'reload', label: 'Recharger' }, { role: 'forceReload', label: 'Recharger sans cache' }, { type: 'separator' },
    { role: 'resetZoom', label: 'Taille réelle' }, { role: 'zoomIn', label: 'Agrandir' }, { role: 'zoomOut', label: 'Réduire' },
    { type: 'separator' }, { role: 'togglefullscreen', label: 'Plein écran' } ] },
  { label: 'Navigation', submenu: [
    { label: 'Précédent', accelerator: 'Alt+Left', click: () => win && win.webContents.navigationHistory.canGoBack() && win.webContents.navigationHistory.goBack() },
    { label: 'Suivant', accelerator: 'Alt+Right', click: () => win && win.webContents.navigationHistory.canGoForward() && win.webContents.navigationHistory.goForward() } ] }
];

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(['notifications', 'clipboard-sanitized-write', 'fullscreen'].includes(perm)));
    Menu.setApplicationMenu(Menu.buildFromTemplate(modele));
    creer();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) creer(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
