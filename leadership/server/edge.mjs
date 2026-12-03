import { randomInt } from 'node:crypto';
import { act, joinRoom, newRoom, RoomError, viewRoom } from './room.mjs';
import { packRoom, unpackRoom } from './snapshot.mjs';

const table = Deno.env.get('SUPABASE_URL') + '/rest/v1/signal_floor_rooms';
const serviceKey = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default
  || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const dbHeaders = { apikey: serviceKey, 'Content-Type': 'application/json' };
if (serviceKey.startsWith('eyJ')) dbHeaders.Authorization = 'Bearer ' + serviceKey;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const day = 24 * 60 * 60 * 1000;
const headers = {
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type, x-seat-token',
  'access-control-max-age': '3600',
};
const json = (value, status = 200) => Response.json(value, { status, headers });

async function db(query, method = 'GET', record) {
  const response = await fetch(table + query, {
    method,
    headers: { ...dbHeaders, Prefer: 'return=representation' },
    body: record && JSON.stringify(record),
  });
  const data = await response.json();
  if (response.ok) return data;
  if (method === 'POST' && data.code === '23505') return null;
  if (data.code === 'P0001') throw new RoomError(503, 'All room slots are busy. Try again later.');
  console.error('Room storage request failed', response.status, data.code);
  throw new RoomError(503, 'Room storage is temporarily unavailable.');
}

async function create(name) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
    const { room, player } = newRoom(code, name);
    const inserted = await db('?select=revision', 'POST', { code, state: packRoom(room) });
    if (inserted) return json({ code, token: player.token, view: viewRoom(room, player) }, 201);
  }
  throw new RoomError(503, 'Could not assign a room code. Try again.');
}

async function handle(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  const match = /\/signal-floor\/rooms(?:\/([A-Z0-9]{6})(?:\/(join|actions))?)?\/?$/i.exec(new URL(request.url).pathname);
  if (!match) throw new RoomError(404, 'Unknown room route.');
  const code = match[1]?.toUpperCase(), op = match[2];
  if (request.method !== (code && !op ? 'GET' : 'POST'))
    throw new RoomError(405, 'Unsupported room request.');
  let input;
  if (request.method === 'POST') {
    if (Number(request.headers.get('content-length')) > 8192)
      throw new RoomError(413, 'This request is too large.');
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > 8192) throw new RoomError(413, 'This request is too large.');
    try { input = JSON.parse(new TextDecoder().decode(bytes)); } catch { /* validated below */ }
    if (!input || typeof input !== 'object' || Array.isArray(input))
      throw new RoomError(400, 'Invalid room request.');
  }
  if (!code) return create(input.name);
  const seat = request.headers.get('x-seat-token');
  if (op !== 'join' && !seat) throw new RoomError(401, 'Open your original tab to return to your seat.');
  const query = '?code=eq.' + code;
  for (let attempt = 0; attempt < 12; attempt++) {
    const [record] = await db(query + '&select=state,revision,expires_at');
    const now = Date.now();
    if (!record || Date.parse(record.expires_at) <= now)
      throw new RoomError(404, 'Room not found. Check the code or start a new room.');
    const room = unpackRoom(record.state);
    const before = JSON.stringify(packRoom(room));
    let result, actionError;
    if (op === 'join') {
      const player = joinRoom(room, input.name, now);
      result = { code, token: player.token, view: viewRoom(room, player, now) };
    } else {
      const player = room.people.find((p) => p.token === seat);
      if (!player) throw new RoomError(401, 'Open your original tab to return to your seat.');
      // A blocked move can add an observation for the debrief even when it returns an error.
      try { result = op ? act(room, player, input, now) : viewRoom(room, player, now); }
      catch (error) { if (!(error instanceof RoomError)) throw error; actionError = error; }
    }
    const state = packRoom(room);
    if (JSON.stringify(state) !== before) {
      const saved = await db(query + '&revision=eq.' + record.revision + '&select=revision', 'PATCH', {
        state, revision: record.revision + 1, expires_at: new Date(now + day).toISOString(),
      });
      if (!saved.length) {
        await new Promise((resolve) => setTimeout(resolve, randomInt(10, 90)));
        continue;
      }
    }
    if (actionError) throw actionError;
    return json(result, op === 'join' ? 201 : 200);
  }
  throw new RoomError(503, 'Several players acted together. Try that action again.');
}

Deno.serve(async (request) => {
  try { return await handle(request); }
  catch (error) {
    if (error instanceof RoomError) return json({ error: error.message }, error.status);
    console.error('Room request failed', error.name);
    return json({ error: 'The room service is temporarily unavailable.' }, 503);
  }
});
