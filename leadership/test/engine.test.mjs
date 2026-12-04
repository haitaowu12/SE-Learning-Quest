import test from 'node:test';
import assert from 'node:assert/strict';
import { newRoom, joinRoom, viewRoom, act, ROUND_SECONDS } from '../server/room.mjs';
import { createRoomServer } from '../server/index.mjs';

const epoch = 500000;
function workshop(count = 3) {
  const { room, player: host } = newRoom('D7VF8H', 'Nico', epoch);
  const people = [host];
  for (let i = 1; i < count; i++) people.push(joinRoom(room, 'Guest ' + i, epoch));
  const send = (p, action, time = 0) => act(room, p, action, epoch + time);
  const see = (p, time = 0) => viewRoom(room, p, epoch + time);
  send(host, { type: 'start' });
  return { room, host, people, send, see, ...Object.fromEntries(people.map((p) => [p.role, p])) };
}

function directionsTo(board, pawn, target) {
  const queue = [{ x: pawn.x, y: pawn.y, moves: [] }];
  const seen = new Set();
  while (queue.length) {
    const current = queue.shift();
    const key = current.x + ',' + current.y;
    if (seen.has(key)) continue;
    seen.add(key);
    if (current.x === target.x && current.y === target.y) return current.moves;
    for (const [dx, dy] of [
      [0, -1],
      [1, 0],
      [-1, 0],
      [0, 1],
    ]) {
      const x = current.x + dx,
        y = current.y + dy;
      if (x < 0 || y < 0 || x >= board.size || y >= board.size) continue;
      const blocked = [board.obstacle, ...board.pawns.filter((p) => p.id !== pawn.id && !p.checkedIn)];
      if (blocked.some((p) => p.x === x && p.y === y)) continue;
      queue.push({ x, y, moves: [...current.moves, { dx, dy }] });
    }
  }
  throw Error('No passable route to ' + target.shape);
}

test('three perspectives share information by travelling, recover their seat, and reunite at debrief', () => {
  const { host, floor, relay, control, see, send } = workshop();
  const goal = see(control);
  assert.equal(see(floor).me.callSign, 'Units A & B');
  const target = goal.assignments.find((a) => a.pawn === 'A');
  assert.equal(goal.board, undefined);
  assert.equal(see(floor).assignments, undefined);
  assert.equal(see(relay).objective, undefined);
  assert.equal(see(relay).board, undefined);
  assert.deepEqual(
    see(floor).present.map((p) => p.id),
    [floor.id],
  );
  assert.deepEqual(new Set(goal.present.map((p) => p.id)), new Set([relay.id, control.id]));
  assert.ok(goal.present.every((p) => p.callSign && p.role && !p.token));
  assert.equal(
    see(host).roster.every((p) => !('role' in p)),
    true,
  );
  assert.throws(() => send(floor, { type: 'move', pawn: 'A', dx: 0, dy: -1 }), /Hold/);
  assert.throws(() => send(control, { type: 'move', pawn: 'A', dx: 0, dy: -1 }), /Only floor/);
  assert.throws(() => send(floor, { type: 'travel', to: 'control' }), /Only runners/);
  send(control, {
    type: 'say',
    text: 'Take unit A to the ' + target.shape + '. Choose your own route.',
  });
  send(relay, { type: 'travel', to: 'floor' });
  assert.equal(see(relay, 1500).location, 'transit');
  assert.equal(see(relay, 1500).board, undefined);
  assert.deepEqual(see(relay, 1500).present, []);
  assert.deepEqual(
    see(control, 1500).present.map((p) => p.id),
    [control.id],
  );
  assert.deepEqual(
    see(floor, 1500).present.map((p) => p.id),
    [floor.id],
  );
  assert.throws(() => send(relay, { type: 'say', text: 'ghost message' }, 1500), /crossing/);
  send(floor, { type: 'say', text: 'Field note while runner is walking.' }, 1800);
  const arrived = see(relay, 3000);
  assert.equal(arrived.board.size, 5);
  assert.deepEqual(new Set(arrived.present.map((p) => p.id)), new Set([relay.id, floor.id]));
  assert.deepEqual(see(floor, 3000).present, arrived.present);
  assert.deepEqual(
    see(control, 3000).present.map((p) => p.id),
    [control.id],
  );
  assert.equal(arrived.messages.length, 1);
  assert.ok(arrived.messages[0].text.includes('Choose your own route'));
  assert.equal(see(floor, 3000).messages.length, 1);
  const old = see(floor, 3000).board.obstacle;
  send(
    relay,
    { type: 'say', text: 'I will report the positions. Tell me if your route changes.' },
    3001,
  );
  send(relay, { type: 'travel', to: 'control' }, 3002);
  send(floor, { type: 'move', pawn: 'A', dx: 0, dy: -1 }, 3500);
  assert.throws(() => send(floor, { type: 'move', pawn: 'A', dx: 0, dy: -1 }, 4000), /cart blocks B3/);
  assert.match(see(floor, 4100).narration, /cart blocked Unit A at B3/);
  assert.doesNotMatch(see(control, 4100).narration, /B3/);
  assert.throws(() => send(floor, { type: 'move', pawn: 'A', dx: 0, dy: -2 }, 4500), /one square/);
  const newBoard = send(
    floor,
    { type: 'move', pawn: 'A', dx: 0, dy: -1, requestId: 'a-unit-move' },
    6500,
  ).board;
  assert.notDeepEqual(newBoard.obstacle, old);
  assert.equal(newBoard.pawns[0].y, 2);
  assert.equal(
    send(floor, { type: 'move', pawn: 'A', dx: 0, dy: -1, requestId: 'a-unit-move' }, 6600).board
      .pawns[0].y,
    2,
  );
  send(relay, { type: 'say', text: 'I saw the cart at B3. Unit A had a clear path to B4.' }, 7000);
  assert.equal(see(control, 7000).messages.length, 2);
  assert.equal(see(relay, 7000).board, undefined);
  let final;
  for (const assignment of goal.assignments) {
    const { board } = see(floor, 8000);
    const pawn = board.pawns.find((p) => p.id === assignment.pawn);
    const marker = board.markers.find((m) => m.shape === assignment.shape);
    for (const offset of directionsTo(board, pawn, marker))
      final = send(floor, { type: 'move', pawn: pawn.id, ...offset }, 8000);
  }
  assert.equal(final.phase, 'debrief');
  assert.throws(
    () => send(control, { type: 'say', location: 'control', text: 'For the desk only.' }, 8001),
    /room changed/,
  );
  assert.equal(see(floor, 8001).messages.length, 0);
  assert.equal(final.debrief.outcome, 'completed');
  assert.match(final.debrief.prompts[1], /between an observation and a report|older view of the cart/);
  assert.ok(final.debrief.events.some((e) => e.text.includes('B3') && e.text.includes('C3')));
  assert.ok(final.debrief.events.some((e) => e.text.includes('blocked Unit A')));
  assert.deepEqual(see(control, 8100).debrief, see(relay, 8100).debrief);
  assert.ok(final.roster.every((p) => p.role && p.callSign));
  send(control, { type: 'say', text: 'Next time I would share the intent first.' }, 8300);
  assert.equal(see(floor, 8400).messages.at(-1).location, 'common');
  send(host, { type: 'nextPrompt' }, 9000);
  assert.equal(see(relay, 9000).debrief.promptIndex, 1);
  const lastRole = see(floor, 9000).me.role;
  send(host, { type: 'replay' }, 9100);
  assert.notEqual(see(floor, 9200).me.role, lastRole);
  assert.equal(see(floor, 9200).messages.length, 0);
  assert.throws(
    () => send(floor, { type: 'say', text: 'stale submission', round: 1 }, 9200),
    /new round/,
  );
});

test('an idle shift expires at eight minutes; a facilitator can end an unfinished replay', () => {
  const { host, people, send, see } = workshop(18);
  const nonhost = people.find((p) => p !== host);
  const group = people.filter((p) => p.role === 'floor');
  assert.equal(group.length, 6);
  const board = see(group[0]).board;
  assert.equal(new Set(board.pawns.map((p) => p.owner)).size, 6);
  const relay = people.find((p) => p.role === 'relay');
  send(relay, { type: 'travel', to: 'floor' });
  send(relay, { type: 'say', text: 'Positions, please.' }, 3000);
  for (const owner of group) {
    const wrong = board.pawns.find((p) => p.owner !== owner.id);
    assert.throws(() => send(owner, { type: 'move', pawn: wrong.id, dx: 1, dy: 0 }, 3200), /your own/);
  }
  assert.throws(() => send(nonhost, { type: 'end' }, 3500), /facilitator/);
  const closed = see(host, (ROUND_SECONDS + 90) * 1000);
  assert.equal(closed.debrief.outcome, 'time');
  assert.equal(closed.debrief.events.at(-1).t, ROUND_SECONDS);
  send(host, { type: 'replay' }, 600000);
  assert.equal(send(host, { type: 'end' }, 601000).debrief.outcome, 'facilitated');
});

test('room HTTP API retains a verified participant across reloads and keeps private data off other clients', async (t) => {
  const server = createRoomServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const post = (path, data, token) =>
    fetch(origin + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(data),
    });
  const create = await post('/api/rooms', { name: 'Nico' });
  assert.equal(create.status, 201);
  const first = await create.json();
  const path = '/api/rooms/' + first.code;
  assert.equal((await post(path + '/actions', { type: 'start' }, first.token)).status, 409);
  const seats = [first];
  for (const name of ['Ken', 'Lee']) seats.push(await (await post(path + '/join', { name })).json());
  assert.equal((await post(path + '/actions', { type: 'start' }, seats[1].token)).status, 403);
  assert.equal((await post(path + '/actions', { type: 'start' }, first.token)).status, 200);
  assert.equal((await fetch(origin + path)).status, 401);
  assert.equal((await post(path + '/join', { name: 'Late joiner' })).status, 409);
  const views = await Promise.all(
    seats.map(async (s) =>
      (await fetch(origin + path, { headers: { Authorization: 'Bearer ' + s.token } })).json(),
    ),
  );
  assert.equal(new Set(views.map((v) => v.me.role)).size, 3);
  assert.ok(views.every((v, i) => v.me.id === seats[i].view.me.id));
  assert.ok(views.every((v) => !JSON.stringify(v).includes(seats[0].token)));
  assert.equal(views.filter((v) => v.board).length, 1);
  assert.equal(views.filter((v) => v.assignments).length, 1);
});

for (const count of [4, 6, 10]) {
  for (const mode of ['auto', 'human']) {
    test(count + ' people can complete a ' + mode + ' session with a job for every participant', () => {
      const { room, player: host } = newRoom('FG9MQR', 'Host', epoch);
      const send = (player, action, time = 0) => act(room, player, action, epoch + time);
      const see = (player, time = 0) => viewRoom(room, player, epoch + time);
      const preview = send(host, { type: 'setup', mode, size: count });
      const people = [host];
      for (let i = 1; i < count; i++) {
        assert.equal(see(host).canStart, false);
        people.push(joinRoom(room, 'Player ' + i, epoch));
      }
      assert.throws(() => joinRoom(room, 'Extra'), /seats/);
      send(host, { type: 'start' });
      for (const [role, n] of Object.entries(preview.plan))
        assert.equal(people.filter((p) => p.role === role).length, n);
      const floor = people.filter((p) => p.role === 'floor'),
        desks = people.filter((p) => p.role === 'control'),
        runners = people.filter((p) => p.role === 'relay');
      const assignments = desks.flatMap((p) => see(p).assignments);
      assert.equal(assignments.length, new Set(assignments.map((a) => a.pawn)).size);
      assert.ok(desks.every((p) => see(p).assignments.length > 0 && !see(p).board));
      assert.ok(
        floor.every((p) => see(p).board.pawns.some((a) => a.owner === p.id) && !see(p).assignments),
      );
      if (mode === 'human') {
        assert.equal(host.role, 'coordinator');
        assert.equal(see(host).assignments.length, assignments.length);
        send(host, { type: 'cue', to: 'relay', text: 'What will you carry back?' });
        assert.ok(runners.every((p) => see(p).narration === 'What will you carry back?'));
        assert.ok(desks.every((p) => see(p).narration !== 'What will you carry back?'));
        assert.throws(() => send(host, { type: 'move', pawn: 'A', dx: 0, dy: 1 }), /Only floor/);
      }
      if (count === 10) {
        for (const desk of desks) send(desk, { type: 'say', text: 'Here is my brief.' });
        for (const runner of runners) send(runner, { type: 'say', text: 'I will carry my part.' });
        assert.equal(see(floor[0]).messages.length, 0);
        for (const pawn of see(floor[0]).board.pawns)
          assert.equal(floor.find((p) => p.id === pawn.owner).callSign, 'Unit ' + pawn.id);
      }
      for (const r of runners) send(r, { type: 'travel', to: 'floor' });
      send(runners[0], { type: 'say', text: 'You can choose the route.' }, 3000);
      if (count === 10) send(runners[1], { type: 'say', text: 'I will report arrivals.' }, 3100);
      for (const assignment of assignments) {
        const board = see(floor[0], 4000).board;
        const pawn = board.pawns.find((p) => p.id === assignment.pawn);
        if (count === 10 && mode === 'auto' && board.pawns.filter((p) => p.checkedIn).length === 3)
          assert.match(see(floor[0], 4000).narration, /3 of 4 units checked in/);
        const dest = board.markers.find((m) => m.shape === assignment.shape);
        const operator = floor.find((p) => p.id === pawn.owner);
        for (const step of directionsTo(board, pawn, dest))
          send(operator, { type: 'move', pawn: pawn.id, ...step }, 4000);
      }
      assert.ok(people.every((p) => see(p, 5000).debrief.outcome === 'completed'));
      if (count === 10) {
        const { events, prompts } = see(host, 5000).debrief;
        assert.match(prompts[0], /runners/);
        for (const runner of runners) {
          assert.ok(events.some((e) => e.text.includes(runner.callSign + ' arrived at the floor')));
          assert.ok(events.some((e) => e.text.includes(runner.name + ' at the desk said')));
        }
      }
      for (let i = 0; i < 3; i++) {
        for (const p of people.filter((p) => p.role !== 'coordinator'))
          send(
            p,
            { type: 'say', stage: i, text: 'From ' + p.role + ' on question ' + i },
            6000 + i * 1000,
          );
        if (mode === 'human') {
          assert.equal(see(host, 6000 + i * 1000).debrief.promptIndex, i);
          send(host, { type: 'nextPrompt', stage: i }, 6000 + i * 1000);
        }
      }
      const finished = see(host, 11000).debrief;
      assert.equal(finished.done, true);
      assert.equal(finished.notes.entries.length, (count - (mode === 'human' ? 1 : 0)) * 3);
      send(host, { type: 'replay' }, 12000);
      send(host, { type: 'end' }, 13000);
      assert.deepEqual(see(host, 13000).debrief.history[0], finished.notes);
    });
  }
}

test('a delayed first arrival gives the runner and operators different instructions', () => {
  const { send, see, floor, relay } = workshop(10);
  assert.match(see(floor, 31000).narration, /While you wait/);
  send(relay, { type: 'travel', to: 'floor' }, 32000);
  assert.match(see(relay, 35000).narration, /first message/);
  assert.match(see(floor, 35000).narration, /runner is here/);
  assert.equal(see(floor, 35000).board.released, false);
  send(relay, { type: 'say', text: 'Choose your route.' }, 36000);
  assert.equal(see(floor, 36000).board.released, true);
});

test('hearing all three roles leaves time for the second floor player to answer', () => {
  const { host, people, floor, relay, control, send, see } = workshop(4);
  send(host, { type: 'end' }, 1000);
  for (const player of [floor, relay, control])
    send(player, { type: 'say', stage: 0, text: 'I saw a change.' }, 22000);
  const other = people.find((p) => p.role === 'floor' && p !== floor);
  const waiting = see(other, 60000).debrief;
  assert.equal(waiting.promptIndex, 0);
  assert.equal(waiting.responseCount, 3);
  assert.equal(waiting.secondsLeft, 52);
  send(other, { type: 'say', stage: 0, text: 'I waited for the cart.' }, 61000);
  const next = see(host, 61000).debrief;
  assert.equal(next.promptIndex, 1);
  assert.equal(next.responseCount, 0);
  assert.equal(next.secondsLeft, null);
});

test('automatic facilitation responds locally, invites another perspective, handles silence and keeps late replies with their question', () => {
  const { floor, relay, control, send, see, host } = workshop();
  const deskBrief = see(control).narration;
  send(floor, { type: 'react', kind: 'context' }, 6000);
  assert.match(see(floor, 6000).signal, /Needs more context/);
  assert.match(see(floor, 6000).narration, /context/i);
  assert.equal(see(control, 6000).narration, deskBrief);
  assert.equal(see(control, 6000).signal, undefined);
  send(host, { type: 'end' }, 36000);
  assert.match(see(host, 36000).debrief.prompts[0], /context/i);
  assert.match(see(host, 63000).narration, /one moment/);
  send(floor, { type: 'say', stage: 0, text: 'I had the map but no destination.' }, 64000);
  assert.match(see(relay, 64000).narration, /I had the map but no destination/);
  send(floor, { type: 'say', stage: 0, text: 'I still needed the brief.' }, 65000);
  assert.equal(see(control, 65000).debrief.promptIndex, 0);
  send(relay, { type: 'pass', stage: 0 }, 66000);
  send(control, { type: 'pass', stage: 0 }, 67000);
  assert.equal(see(control, 67000).debrief.promptIndex, 1);
  send(control, { type: 'say', stage: 0, text: 'My reply was still being written.' }, 68000);
  const d = see(control, 168000).debrief;
  assert.equal(d.promptIndex, 1);
  assert.equal(d.notes.entries.at(-1).stage, 0);
  assert.equal(d.participated, false);
  send(relay, { type: 'say', stage: 1, text: 'Ask who can choose a route.' }, 169000);
  assert.equal(see(host, 170000).debrief.promptIndex, 1);
  assert.equal(see(host, 260000).debrief.promptIndex, 2);
  assert.throws(
    () => send(floor, { type: 'cue', to: 'all', text: 'Wrong seat' }, 261000),
    /facilitator|coordinator/,
  );
});
