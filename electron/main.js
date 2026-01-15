const { app, BrowserWindow, session, dialog, shell } = require('electron');
const https = require('https');
const path = require('path');
const http = require('http');
const fs = require('fs');

let server = null;
let mainWindow = null;
const PORT = 5678;

// Simple static file server
function startServer(outDir, callback) {
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2',
        '.ttf': 'font/ttf',
        '.txt': 'text/plain',
    };

    server = http.createServer((req, res) => {
        let urlPath = req.url.split('?')[0];
        if (urlPath === '/') urlPath = '/index.html';

        let filePath = path.join(outDir, urlPath);

        if (!path.extname(filePath)) {
            const htmlPath = filePath + '.html';
            if (fs.existsSync(htmlPath)) {
                filePath = htmlPath;
            }
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath).toLowerCase();
            const mimeType = mimeTypes[ext] || 'application/octet-stream';

            res.writeHead(200, { 'Content-Type': mimeType });
            fs.createReadStream(filePath).pipe(res);
        } else {
            const indexPath = path.join(outDir, 'index.html');
            if (fs.existsSync(indexPath)) {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                fs.createReadStream(indexPath).pipe(res);
            } else {
                res.writeHead(404);
                res.end('Not Found');
            }
        }
    });

    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
        callback();
    });
}


function checkForUpdates() {
    // TODO: Replace with your actual deployed website URL
    const updateUrl = 'https://kjs-player.vercel.app/version.json';

    https.get(updateUrl, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            try {
                const remoteInfo = JSON.parse(data);
                const localVersion = require('../package.json').version;

                // Simple semantic version check (or just string inequality)
                if (remoteInfo.version !== localVersion) {
                    dialog.showMessageBox(mainWindow, {
                        type: 'info',
                        title: 'Update Available',
                        message: `A new version (${remoteInfo.version}) is available.`,
                        detail: 'Major changes have been detected that require a dedicated app update.',
                        buttons: ['Download Update', 'Later'],
                        defaultId: 0,
                        cancelId: 1
                    }).then(({ response }) => {
                        if (response === 0) {
                            shell.openExternal(remoteInfo.updateUrl || 'https://kjs-player.vercel.app');
                        }
                    });
                }
            } catch (e) {
                console.error('Failed to parse version info', e);
            }
        });
    }).on('error', (e) => {
        console.error('Failed to check for updates', e);
    });
}

const createWindow = () => {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: true,
            allowRunningInsecureContent: false,
            webviewTag: true,
        },
    });

    // Block ALL popups - this prevents video player ads from opening new windows
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        console.log('Blocked popup:', url);
        return { action: 'deny' };
    });

    // Also block popups from iframes (subframes)
    mainWindow.webContents.on('did-create-window', (childWindow, { url }) => {
        console.log('Blocked child window:', url);
        childWindow.close();
    });

    // Block navigation attempts to external ad sites
    mainWindow.webContents.on('will-navigate', (event, url) => {
        // Only allow navigation to our local server
        if (!url.startsWith(`http://localhost:${PORT}`)) {
            console.log('Blocked navigation to:', url);
            event.preventDefault();
        }
    });

    const isDev = process.env.ELECTRON_DEV === 'true';

    if (isDev) {
        mainWindow.loadURL('http://localhost:3000');
        mainWindow.webContents.openDevTools();
    } else {
        const outDir = path.join(__dirname, '../out');
        startServer(outDir, () => {
            mainWindow.loadURL(`http://localhost:${PORT}`);
            // Check for updates after a short delay to ensure app is loaded
            setTimeout(checkForUpdates, 3000);
        });
    }
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
    if (server) server.close();
    if (process.platform !== 'darwin') app.quit();
});
