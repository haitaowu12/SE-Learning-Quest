import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { act, joinRoom, newRoom, RoomError, viewRoom } from './room.mjs';

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const formats = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function json(res, code, value) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(value));
}
async function body(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new RoomError(415, 'Send JSON to the room.');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 8192) throw new RoomError(413, 'This request is too large.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  throw new RoomError(400, 'Invalid room request.');
}
async function servePage(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method))
    throw new RoomError(405, 'Use a page link to open the game.');
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    throw new RoomError(400, 'Invalid page path.');
  }
  const root = resolve(publicRoot);
  const target = resolve(root, '.' + (path === '/' ? '/index.html' : path));
  if (!target.startsWith(root + sep) || path.includes('\0'))
    throw new RoomError(404, 'Page not found.');
  let bytes;
  try {
    bytes = await readFile(target);
  } catch (err) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(err.code)) throw new RoomError(404, 'Page not found.');
    throw err;
  }
  const format = formats[extname(target)] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': format,
    'Content-Length': bytes.length,
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : bytes);
}
function lanOrigins(address) {
  if (!address || typeof address === 'string') return [];
  const wildcard = ['0.0.0.0', '::'].includes(address.address);
  return Object.values(networkInterfaces())
    .flat()
    .filter(
      (info) =>
        info &&
        info.family === 'IPv4' &&
        !info.internal &&
        (wildcard || info.address === address.address),
    )
    .map((info) => 'http://' + info.address + ':' + address.port);
}

export function createRoomServer() {
  const rooms = new Map();
  // Unattended browser tabs may continue polling. Expire rooms that nobody has visited for a day.
  const cleanup = setInterval(
    () => {
      for (const [code, room] of rooms)
        if (Date.now() - room.touched > 24 * 3600 * 1000) rooms.delete(code);
    },
    15 * 60 * 1000,
  );
  cleanup.unref();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      if (!pathname.startsWith('/api/')) return await servePage(req, res, pathname);
      if (pathname === '/api/network' && req.method === 'GET') {
        const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
        return json(res, 200, { origins: local ? lanOrigins(server.address()) : [] });
      }
      if (pathname === '/api/rooms' && req.method === 'POST') {
        const { name } = await body(req);
        if (rooms.size >= 512)
          throw new RoomError(503, 'This host is full. Try again after another session closes.');
        let code;
        do {
          code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
        } while (rooms.has(code));
        const { room, player } = newRoom(code, name);
        rooms.set(code, room);
        return json(res, 201, { code, token: player.token, view: viewRoom(room, player) });
      }
      const match = /^\/api\/rooms\/([a-z0-9]{6})(?:\/(join|actions))?$/i.exec(pathname);
      const room = match && rooms.get(match[1].toUpperCase());
      if (!room)
        throw new RoomError(404, 'Room not found. Check the six-character code or start a new room.');
      const operation = match[2];
      if (operation === 'join' && req.method === 'POST') {
        const { name } = await body(req);
        const player = joinRoom(room, name);
        return json(res, 201, { code: room.code, token: player.token, view: viewRoom(room, player) });
      }
      const token = /^Bearer ([A-Za-z0-9_-]+)$/.exec(req.headers.authorization || '')?.[1];
      const player = token && room.people.find((p) => p.token === token);
      if (!player)
        throw new RoomError(
          401,
          'This seat could not be restored. Open your original tab or join a new room.',
        );
      if (!operation && req.method === 'GET') return json(res, 200, viewRoom(room, player));
      if (operation === 'actions' && req.method === 'POST')
        return json(res, 200, act(room, player, await body(req)));
      throw new RoomError(405, 'Unsupported room request.');
    } catch (error) {
      if (!(error instanceof RoomError)) console.error(error);
      if (!res.headersSent && !res.destroyed)
        json(res, error.status || 500, {
          error:
            error instanceof RoomError
              ? error.message
              : 'The room server could not complete this request.',
        });
    }
  });
  server.on('close', () => clearInterval(cleanup));
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 5192);
  const host = process.env.HOST || '127.0.0.1';
  const server = createRoomServer();
  server.on('error', (err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    const address = server.address();
    const wildcard = ['0.0.0.0', '::'].includes(address.address);
    const local = ['127.0.0.1', '::1'].includes(address.address);
    const format = (value) => (value.includes(':') ? '[' + value + ']' : value);
    const startupHost = wildcard ? '127.0.0.1' : format(address.address);
    console.log(
      'Signal Floor ' +
        (wildcard || local ? 'on this device: ' : 'at ') +
        'http://' +
        startupHost +
        ':' +
        address.port,
    );
    if (local) console.log('For a shared network game, restart with HOST=0.0.0.0 npm run leadership.');
    else if (wildcard)
      for (const origin of lanOrigins(address)) console.log('Same-network players: ' + origin);
  });
}
