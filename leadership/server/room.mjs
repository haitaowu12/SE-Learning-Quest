import { randomBytes, randomInt, randomUUID } from 'node:crypto';

import {
  teamPlan,
  livePrompt,
  openDiscussion,
  nextDiscussion,
  trackDiscussion,
  progressDiscussion,
  discussionSecondsLeft,
  commonPrompt,
  reactionLabels,
} from './facilitation.mjs';

export const ROUND_SECONDS = 480;
const TRAVEL_MS = 3000;
const CART_MS = 6000;
const roles = ['floor', 'relay', 'control'];
const starts = [
  [1, 4],
  [3, 4],
  [0, 4],
  [4, 4],
  [1, 3],
  [3, 3],
];
// Every route from the staging rows to either station crosses the cart's aisle.
const cartTrack = [1, 2, 3, 4, 3, 2, 1, 0].map((x) => [x, 2]);
const stationEnds = [
  [
    [0, 0],
    [1, 0],
    [0, 1],
  ],
  [
    [4, 0],
    [3, 0],
    [4, 1],
  ],
];
const objective = 'Check in every unit at its assigned station before the shift ends.';
const rules = [
  'A unit checks in when it reaches its assigned shape. The station then clears for the next arrival.',
  'Units move one square at a time. Another unit or the moving cart can close a path.',
  'The floor can choose its route once a runner has spoken there.',
];
export class RoomError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function requireThat(test, message, status = 409) {
  if (!test) throw new RoomError(status, message);
}
function shortText(value, limit, label) {
  requireThat(typeof value === 'string', 'Enter ' + label + '.', 400);
  const text = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  requireThat(
    text.length > 0 && text.length <= limit,
    'Enter ' + label + ' in ' + limit + ' characters or fewer.',
    400,
  );
  return text;
}
function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}
function coordinate(point) {
  return String.fromCharCode(65 + point.x) + (point.y + 1);
}
function elapsed(room, now) {
  return Math.max(0, Math.floor((now - room.started) / 1000));
}
function event(room, now, text) {
  room.events.push({ t: elapsed(room, now), text });
}
function shuffled(players) {
  const order = [...players];
  for (let i = order.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
function addPlayer(room, name, host) {
  requireThat(room.phase === 'lobby', 'This round is already under way. Join a new room.');
  requireThat(room.people.length < (room.size || 18), 'All seats in this room are taken.');
  const player = {
    id: randomUUID(),
    name: shortText(name, 32, 'a name'),
    token: randomBytes(24).toString('base64url'),
    host,
    role: null,
    callSign: null,
    requests: new Set(),
  };
  room.people.push(player);
  return player;
}

export function newRoom(code, name, now = Date.now()) {
  const room = { code, phase: 'lobby', mode: 'auto', size: 0, round: 0, people: [], touched: now };
  const player = addPlayer(room, name, true);
  return { room, player };
}
export function joinRoom(room, name, now = Date.now()) {
  const player = addPlayer(room, name, false);
  room.touched = now;
  return player;
}
function ready(room) {
  return room.people.length >= (room.size || (room.mode === 'human' ? 4 : 3));
}
function begin(room, now) {
  requireThat(ready(room), 'Wait for the remaining participants or change the group size in Assembly.');
  if (!room.round) room.order = shuffled(room.people.filter((p) => !(room.mode === 'human' && p.host)));
  if (room.discussion) (room.pastNotes ??= []).push(notes(room));
  if (room.mode === 'human')
    Object.assign(room.people[0], {
      role: 'coordinator',
      callSign: 'Coordinator',
      location: 'gallery',
    });
  room.cues = [];
  room.reactions = {};
  room.flags = {};
  room.lastBlock = null;
  room.round++;
  room.phase = 'playing';
  room.started = now;
  room.released = false;
  room.cartTick = 0;
  room.cartIndex = 0;
  room.obstacle = { x: cartTrack[0][0], y: cartTrack[0][1] };
  room.events = [];
  room.messages = [];
  room.msgId = 0;
  room.visits = { floor: 0, control: 0 };
  room.blocks = 0;
  room.firstMoves = new Set();
  const previousA = room.assignments?.[0].shape;
  const sides = shuffled(stationEnds);
  room.stations = sides.map((side, i) => {
    const [x, y] = side[randomInt(side.length)];
    return { shape: i === 0 ? 'circle' : 'triangle', x, y };
  });
  const floors = [];
  const numbers = { relay: 0, control: 0 };
  for (const [i, person] of room.order.entries()) {
    person.role = roles[(i + room.round - 1) % 3];
    if (person.role === 'floor') floors.push(person);
    else person.callSign = (person.role === 'relay' ? 'Runner ' : 'Desk ') + ++numbers[person.role];
    person.location = person.role === 'floor' ? 'floor' : 'control';
    person.destination = null;
    person.arrives = null;
    person.departure = null;
    person.returnedFromFloor = false;
    person.spokeOnFloor = false;
  }
  const positions = room.round === 1 ? starts : shuffled(starts);
  room.pawns = Array.from({ length: Math.max(2, floors.length, numbers.control) }, (_, i) => ({
    id: String.fromCharCode(65 + i),
    x: positions[i][0],
    y: positions[i][1],
    owner: floors[i % floors.length].id,
    checkedIn: false,
  }));
  for (const operator of floors) {
    const units = room.pawns.filter((p) => p.owner === operator.id).map((p) => p.id);
    operator.callSign = (units.length === 1 ? 'Unit ' : 'Units ') + units.join(' & ');
  }
  const shapes = shuffled(room.pawns.map((_, i) => (i % 2 ? 'triangle' : 'circle')));
  if (shapes[0] === previousA) {
    const other = shapes.findIndex((shape) => shape !== previousA);
    [shapes[0], shapes[other]] = [shapes[other], shapes[0]];
  }
  room.assignments = room.pawns.map((pawn, i) => ({ pawn: pawn.id, shape: shapes[i] }));
  event(
    room,
    now,
    'Shift opened. The floor saw the board, the desk received the assignments and the runners began at the desk.',
  );
}
function finish(room, outcome, now) {
  const why = {
    completed: 'Every unit checked in.',
    time: 'The shift timer expired.',
    facilitated: 'The facilitator ended the shift.',
  };
  room.phase = 'debrief';
  room.outcome = outcome;
  event(room, now, why[outcome]);
  const n = room.pawns.filter((p) => p.checkedIn).length;
  room.summary = n + ' of ' + room.pawns.length + ' units checked in.';
  if (outcome !== 'completed') room.summary += ' ' + why[outcome];
  room.ended = now;
  room.messages = [];
  openDiscussion(room, now);
}
function advance(room, now) {
  if (room.phase === 'debrief') return progressDiscussion(room, now);
  if (room.phase !== 'playing') return;
  const deadline = room.started + ROUND_SECONDS * 1000;
  const through = Math.min(now, deadline);
  const tick = Math.floor((through - room.started) / CART_MS);
  while (room.cartTick < tick) {
    room.cartTick++;
    const nextIndex = (room.cartIndex + 1) % cartTrack.length;
    const [x, y] = cartTrack[nextIndex];
    if (!room.pawns.some((p) => !p.checkedIn && sameCell(p, { x, y }))) {
      room.cartIndex = nextIndex;
      room.obstacle = { x, y };
    }
  }
  for (const person of room.people) {
    if (person.destination && person.arrives <= through) {
      person.location = person.destination;
      if (person.location === 'control') person.returnedFromFloor = true;
      room.visits[person.location]++;
      event(
        room,
        person.arrives,
        person.callSign + ' arrived at the ' + (person.location === 'floor' ? 'floor.' : 'desk.'),
      );
      person.destination = null;
    }
  }
  if (now >= deadline) finish(room, 'time', deadline);
}
function speak(room, player, action, now) {
  const text = shortText(action.text, 280, 'a message');
  const common = room.phase === 'debrief';
  requireThat(common || player.location !== 'transit', 'Finish the crossing before speaking.');
  requireThat(
    common || player.role !== 'coordinator',
    'Use the coordinator microphone to address a team.',
  );
  const stage = common ? discussionStage(room, action) : null;
  const location = common ? 'common' : player.location;
  requireThat(
    action.location === undefined || action.location === location,
    'The room changed before your message arrived. Check the audience and send again.',
  );
  const recipients = room.people.filter((p) => common || p.location === location);
  const message = {
    id: ++room.msgId,
    stage,
    sender: player.callSign + ' · ' + player.name,
    text,
    location,
    t: elapsed(room, now),
    recipients: recipients.map((p) => p.id),
  };
  room.messages.push(message);
  if (room.messages.length > 200) room.messages.shift();
  if (common) {
    trackDiscussion(room, player, stage, 'reply', text, now);
    return;
  }
  if (player.role === 'relay' && location === 'control' && player.departure) {
    const observed = player.departure;
    if (!room.flags.stale && !sameCell(observed, room.obstacle)) {
      room.flags.stale = true;
      event(
        room,
        now,
        player.callSign +
          ' left the floor with the cart at ' +
          coordinate(observed) +
          '. When the runner spoke at the desk the cart was at ' +
          coordinate(room.obstacle) +
          '.',
      );
    }
    player.departure = null;
  }
  const relayPresent = recipients.some((p) => p.role === 'relay');
  if (relayPresent && room.msgId <= 200) {
    event(
      room,
      now,
      message.sender +
        ' at the ' +
        (location === 'control' ? 'desk' : 'floor') +
        ' said “' +
        text +
        '”',
    );
  }
  if (location === 'floor' && player.role === 'relay') {
    player.spokeOnFloor = true;
    if (!room.released) {
      room.released = true;
      event(room, now, 'The floor could move after ' + player.callSign + ' spoke to the team.');
    }
  }
}
function move(room, player, input, now) {
  requireThat(player.role === 'floor', 'Only floor operators can move units.', 403);
  requireThat(room.released, 'Hold position until a runner speaks on the floor.');
  const pawn = room.pawns.find((p) => p.id === input.pawn);
  requireThat(pawn && pawn.owner === player.id, 'Choose one of your own units.', 403);
  requireThat(!pawn.checkedIn, 'This unit has already checked in.');
  const { dx, dy } = input;
  requireThat(
    Number.isInteger(dx) && Number.isInteger(dy) && Math.abs(dx) + Math.abs(dy) === 1,
    'Move one square up, down, left or right.',
    400,
  );
  const next = { x: pawn.x + dx, y: pawn.y + dy };
  requireThat(
    next.x >= 0 && next.x < 5 && next.y >= 0 && next.y < 5,
    'That square is outside the floor.',
  );
  if (sameCell(next, room.obstacle)) {
    room.lastBlock = { at: now, unit: pawn.id, square: coordinate(next) };
    if (room.blocks++ === 0)
      event(room, now, 'The cart at ' + room.lastBlock.square + ' blocked Unit ' + pawn.id + '’s attempted move.');
    throw new RoomError(409, 'The cart blocks ' + coordinate(next) + '. Wait or choose another route.');
  }
  requireThat(
    !room.pawns.some((p) => !p.checkedIn && sameCell(p, next)),
    'Another unit occupies that square.',
  );
  Object.assign(pawn, next);
  if (!room.firstMoves.has(pawn.id)) {
    room.firstMoves.add(pawn.id);
    event(room, now, 'Unit ' + pawn.id + ' made its first move, to ' + coordinate(next) + '.');
  }
  const target = room.assignments.find((a) => a.pawn === pawn.id).shape;
  const station = room.stations.find((s) => sameCell(s, next));
  if (!station || station.shape !== target) return;
  pawn.checkedIn = true;
  event(
    room,
    now,
    'Unit ' + pawn.id + ' checked in at the ' + target + ' on ' + coordinate(next) + '.',
  );
  if (room.pawns.every((p) => p.checkedIn)) finish(room, 'completed', now);
}
function travel(room, player, to, now) {
  requireThat(player.role === 'relay', 'Only runners can travel between rooms.', 403);
  requireThat(player.location !== 'transit', 'Already crossing between rooms.');
  requireThat(
    (to === 'control' || to === 'floor') && to !== player.location,
    'Choose the other room.',
    400,
  );
  if (player.location === 'floor') player.departure = { ...room.obstacle };
  player.location = 'transit';
  player.destination = to;
  player.arrives = now + TRAVEL_MS;
}
function discussionStage(room, action) {
  const stage = action.stage ?? room.discussion.index;
  requireThat(
    Number.isInteger(stage) && stage >= 0 && stage <= room.discussion.index,
    'Unknown discussion question.',
  );
  return stage;
}
function notes(room) {
  const d = room.discussion;
  return {
    round: room.round,
    summary: room.summary,
    prompts: d.prompts,
    entries: d.entries.map((e) => ({ ...e })),
  };
}
function apply(room, player, action, now) {
  if (action.type === 'say') {
    requireThat(room.phase !== 'lobby', 'The room is waiting to start.');
    return speak(room, player, action, now);
  }
  if (action.type === 'travel' || action.type === 'move') {
    requireThat(room.phase === 'playing', 'The shift is closed.');
    if (action.type === 'move') return move(room, player, action, now);
    return travel(room, player, action.to, now);
  }
  if (action.type === 'react') {
    requireThat(
      room.phase === 'playing' && player.role !== 'coordinator' && player.location !== 'transit',
      'Send a signal from your station.',
    );
    requireThat(Object.hasOwn(reactionLabels, action.kind), 'Choose a station signal.', 400);
    const prior = room.reactions[player.location];
    if (prior?.id === player.id && prior.kind === action.kind && now - prior.at < 10000) return;
    room.reactions[player.location] = { id: player.id, kind: action.kind, name: player.name, at: now };
    room.flags[action.kind] = true;
    event(
      room,
      now,
      player.name + ' at the ' + player.location + ' signalled: ' + reactionLabels[action.kind] + '.',
    );
    return;
  }
  if (action.type === 'pass') {
    requireThat(room.phase === 'debrief' && !room.discussion.done, 'This question is closed.');
    const stage = discussionStage(room, action);
    requireThat(stage === room.discussion.index, 'The next question is open.');
    return trackDiscussion(room, player, stage, 'pass', '', now);
  }
  requireThat(player.host, 'Only the facilitator can do that.', 403);
  switch (action.type) {
    case 'setup': {
      requireThat(room.phase === 'lobby', 'Set up the group before starting.');
      requireThat(
        [0, 4, 6, 10].includes(action.size) && ['auto', 'human'].includes(action.mode),
        'Choose a listed size and facilitator.',
        400,
      );
      requireThat(
        !action.size || action.size >= room.people.length,
        'More people are already in this room.',
      );
      room.mode = action.mode;
      room.size = action.size;
      return;
    }
    case 'cue': {
      requireThat(
        room.mode === 'human' && room.phase !== 'lobby',
        'Only the human coordinator can send a prompt.',
      );
      const text = shortText(action.text, 280, 'a prompt');
      if (room.phase === 'debrief') {
        requireThat(
          !room.discussion.done && discussionStage(room, action) === room.discussion.index,
          'This question is closed.',
        );
        room.discussion.entries.push({
          stage: room.discussion.index,
          kind: 'prompt',
          name: player.name,
          role: player.role,
          text,
        });
      } else {
        requireThat(['all', ...roles].includes(action.to), 'Choose a team.', 400);
        room.cues.push({ to: action.to, text });
        event(room, now, 'Coordinator to ' + action.to + ': ' + text);
      }
      return;
    }
    case 'start':
      requireThat(room.phase === 'lobby', 'This room has already started.');
      return begin(room, now);
    case 'end':
      requireThat(room.phase === 'playing', 'There is no active shift.');
      return finish(room, 'facilitated', now);
    case 'nextPrompt':
      requireThat(room.phase === 'debrief' && !room.discussion.done, 'The discussion is closed.');
      requireThat(
        discussionStage(room, action) === room.discussion.index,
        'The next question is open.',
      );
      return nextDiscussion(room, now);
    case 'replay':
      requireThat(room.phase === 'debrief', 'Finish the current shift first.');
      return begin(room, now);
    default:
      throw new RoomError(400, 'Unknown room action.');
  }
}
export function act(room, player, action, now = Date.now()) {
  advance(room, now);
  requireThat(action && typeof action === 'object', 'Send a room action.', 400);
  const key = action.requestId;
  if (key !== undefined) {
    requireThat(
      typeof key === 'string' && key.length > 0 && key.length <= 80,
      'Invalid request ID.',
      400,
    );
    if (player.requests.has(key)) return viewRoom(room, player, now);
  }
  requireThat(
    action.round === undefined || action.round === room.round,
    'The room has moved to a new round.',
  );
  apply(room, player, action, now);
  if (key !== undefined) {
    player.requests.add(key);
    if (player.requests.size > 200) player.requests.delete(player.requests.values().next().value);
  }
  return viewRoom(room, player, now);
}
export function viewRoom(room, player, now = Date.now()) {
  advance(room, now);
  room.touched = now;
  const revealed = room.phase === 'debrief';
  const seat = (p) => ({ id: p.id, name: p.name, host: p.host });
  const identity = (p) => ({ ...seat(p), role: p.role, callSign: p.callSign });
  const view = {
    code: room.code,
    phase: room.phase,
    round: room.round,
    me: identity(player),
    roster: room.people.map(revealed ? identity : seat),
    mode: room.mode,
    size: room.size,
    canStart: room.phase === 'lobby' && player.host && ready(room),
    narration:
      room.phase === 'lobby'
        ? 'Join on a separate device or tab for each person.'
        : revealed
          ? commonPrompt(room, now)
          : livePrompt(room, player, now),
    secondsLeft:
      room.phase === 'playing' ? Math.ceil((room.started + ROUND_SECONDS * 1000 - now) / 1000) : null,
    messages: [],
  };
  if (room.phase === 'lobby') {
    view.plan = teamPlan(
      room.size || Math.max(room.mode === 'human' ? 4 : 3, room.people.length),
      room.mode,
    );
    return view;
  }
  const coordinator = player.role === 'coordinator';
  if (coordinator && !revealed) {
    view.roster = room.people.map(identity);
    view.observations = room.events.slice(-12);
  }
  if (!revealed) {
    const signal = room.reactions[player.location];
    if (signal && now - signal.at < 45000)
      view.signal = signal.name + ' · ' + reactionLabels[signal.kind];
    view.coordinatorCue =
      room.mode === 'human' && room.cues.some((c) => c.to === 'all' || c.to === player.role);
  }
  view.location = revealed ? 'common' : player.location;
  if (!revealed) {
    view.present =
      player.location === 'transit'
        ? []
        : room.people
            .filter((p) => p.location === player.location)
            .map(({ id, name, callSign, role }) => ({ id, name, callSign, role }));
  }
  if (!revealed && player.location === 'transit') {
    view.travelTo = player.destination;
    view.travelSeconds = Math.max(0, Math.ceil((player.arrives - now) / 1000));
  }
  if (revealed || coordinator || player.location === 'floor') {
    view.board = {
      size: 5,
      pawns: room.pawns.map((p) => ({ ...p })),
      markers: room.stations.map((s) => ({ ...s })),
      obstacle: { ...room.obstacle },
      released: room.released,
    };
  }
  if (revealed || coordinator || player.role === 'control') {
    view.objective = objective;
    view.rules = [...rules];
    const desks = room.order.filter((p) => p.role === 'control');
    view.assignments = room.assignments
      .filter((_, i) => revealed || coordinator || desks[i % desks.length] === player)
      .map((a) => ({ ...a }));
  }
  view.messages = room.messages
    .filter((m) => m.recipients.includes(player.id))
    .map(({ id, sender, text, location, t, stage }) => ({ id, sender, text, location, t, stage }));
  if (revealed) {
    view.debrief = {
      outcome: room.outcome,
      summary: room.summary,
      events: [...room.events].sort((a, b) => a.t - b.t),
      prompts: room.discussion.prompts,
      promptIndex: room.discussion.index,
      done: room.discussion.done,
      participated: room.discussion.responded.has(player.id),
      responseCount: room.discussion.responded.size,
      secondsLeft: room.mode === 'auto' ? discussionSecondsLeft(room.discussion, now) : null,
      notes: notes(room),
      history: room.pastNotes ?? [],
    };
  }
  return view;
}
