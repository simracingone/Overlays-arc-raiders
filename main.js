const { app, BrowserWindow, screen, globalShortcut } = require('electron');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const server = express();
const DB_PATH = path.join(__dirname, 'database.json');
let httpServer; // Variable pour stocker l'instance du serveur

app.commandLine.appendSwitch('disable-gpu-cache');
server.use(cors());
server.use(express.json());

if (!fs.existsSync(DB_PATH)) {
    const initData = [{ id: "kills-global", nom: "Kills", cat: "KILLS", img: "assets/images/kills.png", actuel: 0, requis: 0, actif: true }];
    fs.writeFileSync(DB_PATH, JSON.stringify(initData, null, 2));
}

server.get('/data', (req, res) => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        res.json(JSON.parse(data));
    } catch (e) { res.status(500).send("Erreur"); }
});

server.post('/save', (req, res) => {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(req.body, null, 2));
        res.sendStatus(200);
    } catch (e) { res.status(500).send("Erreur"); }
});

// On stocke l'instance pour pouvoir la fermer proprement
httpServer = server.listen(5000, () => console.log('Serveur HUD ARC actif sur port 5000'));

let win;
let interactif = false;

function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    win = new BrowserWindow({
        width: width, height: height,
        x: 0, y: 0,
        transparent: true, frame: false, alwaysOnTop: true, resizable: false,
        skipTaskbar: true,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });

    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true);
    win.loadFile('index.html');
    win.setIgnoreMouseEvents(true, { forward: true });

    // --- RACCOURCIS ---
    globalShortcut.register('CommandOrControl+Alt+F9', () => {
        interactif = !interactif;
        win.setIgnoreMouseEvents(!interactif, { forward: true });
        win.setFocusable(interactif);
        if (interactif) win.focus();
        win.webContents.send('toggle-mode', interactif);
    });

    globalShortcut.register('CommandOrControl+Alt+F10', () => { win.webContents.send('toggle-zone', 'zone-armes'); });
    globalShortcut.register('CommandOrControl+Alt+F11', () => { win.webContents.send('toggle-zone', 'zone-objets'); });
    globalShortcut.register('CommandOrControl+Alt+F12', () => { win.webContents.send('toggle-zone', 'zone-kills'); });
}

app.whenReady().then(createWindow);

// --- FERMETURE PROPRE ---
app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    if (httpServer) httpServer.close(); // Ferme le port 5000 proprement
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});