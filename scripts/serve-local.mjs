import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', 'dist');
const startPort = Number(process.argv[2]) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff2':'font/woff2',
};

function getLanIps() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const info of list || []) {
      if (info.family === 'IPv4' && !info.internal) ips.push(info.address);
    }
  }
  return ips;
}

function handleReq(req, res) {
  const rawUrl = (req.url || '/').split('?')[0];
  let rel = decodeURIComponent(rawUrl);
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.resolve(rootDir, '.' + rel);
  if (!filePath.startsWith(rootDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const ct = MIME[ext] || 'application/octet-stream';
    const cc = ext === '.html' ? 'no-cache' : 'public, max-age=3600';
    res.writeHead(200, { 'Content-Type': ct, 'Content-Length': st.size, 'Cache-Control': cc });
    fs.createReadStream(filePath).pipe(res);
  });
}

function startServer(port, host = '0.0.0.0') {
  const server = http.createServer(handleReq);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < startPort + 15) {
      startServer(port + 1, host);
    } else if (host === '0.0.0.0') {
      startServer(port, '127.0.0.1');
    } else {
      console.error('伺服器啟動失敗：', err.message);
      process.exit(1);
    }
  });
  server.listen(port, host, () => {
    const localUrl = `http://localhost:${port}/`;
    console.log('');
    console.log('==============================================================');
    console.log('  寶0夢 2D 全世代大對決｜離線本機遊戲伺服器已啟動！');
    console.log('==============================================================');
    console.log(`  本機遊玩網址：      ${localUrl}`);
    if (host === '0.0.0.0') {
      const ips = getLanIps();
      for (const ip of ips) {
        console.log(`  同教室同學試玩網址： http://${ip}:${port}/`);
      }
    }
    console.log('--------------------------------------------------------------');
    console.log('  ※ 請保持此視窗開啟；關閉此視窗或按 Ctrl+C 即可停止遊戲伺服器。');
    console.log('==============================================================');
    console.log('');
  });
}

startServer(startPort, '0.0.0.0');
