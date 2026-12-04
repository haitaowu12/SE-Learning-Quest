// The room clock and the participants' own actions drive facilitation, including after a reconnect.
const teams = ['floor', 'relay', 'control'];
const teamNames = { floor: 'Floor team', relay: 'Runners', control: 'Control team' };
const questions = {
  context: [
    'What piece of context would have changed a decision you made? Who could have supplied it?',
    'When someone asked for context, what could their room see that the other room could not?',
  ],
  wait: [
    'The floor never received a runner’s briefing. What were the three teams waiting for?',
    'The shift ended before the floor could move. What would each team have needed to make the first handoff?',
  ],
  first: [
    'Think back to the first briefing. What did you think the other room already knew?',
    'When the floor was released, what could each team decide for itself? Who was still missing a piece of the picture?',
  ],
  runners: [
    'Several runners spoke on the floor. Which messages helped you check what you heard? Which were hard to keep track of?',
    'How did the runners divide the work? Where did their reports overlap or leave gaps?',
  ],
  stale: [
    'The cart moved between an observation and a report. Which parts of the report were still safe to act on?',
    'The runner came back with an older view of the cart. What could the desk delegate to the people who could see it now?',
  ],
  blocked: [
    'A unit met the cart in its path. Who could see the obstruction, and who could change the route?',
    'When the cart blocked a move, what instruction still helped the floor? Which detail had gone out of date?',
  ],
  changed: [
    'Someone flagged a change on the floor. How did the next decision take that report into account?',
    'When conditions changed, what did you need to report and what could you decide locally?',
  ],
  unfinished: [
    'Which handoff would you change first if you had one more minute? Give the group the words you would use.',
    'Where did progress stop? What would a runner need to carry back to help the floor choose its next move?',
  ],
  complete: [
    'Choose a handoff that helped a unit reach its station. What did it leave the floor free to decide?',
    'You checked every unit in. Which instruction would still have worked if the cart had been on a different square?',
  ],
  transfer: [
    'Name a real decision you can hand over this week. What outcome, limits and feedback will you agree on?',
    'What will you say differently at your next handoff? Give the team one sentence it could actually use.',
  ],
};
function variant(room, alternatives) {
  return alternatives[(room.code.charCodeAt(0) + room.round - 1) % alternatives.length];
}
export function teamPlan(total, mode, round = 1) {
  const coordinator = Number(mode === 'human');
  const counts = { floor: 0, relay: 0, control: 0, coordinator };
  for (let i = 0; i < total - coordinator; i++) counts[teams[(i + round - 1) % 3]]++;
  return counts;
}
export const reactionLabels = { context: 'Needs more context', changed: 'Conditions changed' };

export function livePrompt(room, player, now) {
  if (player.role === 'coordinator')
    return 'Watch one decision unfold. You can send a question to a team or to everyone.';
  if (room.mode === 'human') {
    const addressed = room.cues.findLast((c) => c.to === 'all' || c.to === player.role);
    if (addressed) return addressed.text;
  }
  if (player.location === 'transit') return 'Crossing the passage. You can speak when you arrive.';
  const onFloor = player.location === 'floor';
  if (room.mode === 'auto') {
    const response = room.reactions[player.location];
    if (response && now - response.at < 45000) {
      if (response.kind === 'context')
        return variant(room, [
          response.name + ' asked for context. Which decision is waiting on an answer?',
          response.name +
            ' needs more context. Ask what they can already see and what they still need to decide.',
        ]);
      return variant(room, [
        'What changed since the last report? Decide who needs to hear it.',
        'Which part of your last instruction still holds after the change?',
      ]);
    }
    const block = room.lastBlock;
    if (onFloor && block && now - block.at < 25000) {
      const question = variant(room, [
        'What can the floor decide while the route is changing?',
        'Which constraint should stay fixed while you try another path?',
      ]);
      return 'The cart blocked Unit ' + block.unit + ' at ' + block.square + '. ' + question;
    }
    const runnerHere = room.people.some(
      (p) => p !== player && p.role === 'relay' && p.location === player.location,
    );
    if (onFloor && !room.released) {
      if (player.role === 'relay')
        return 'Your first message here lets the floor move. What do the operators need to hear?';
      if (runnerHere)
        return 'A runner is here. Ask what you need to know before moving.';
      if (now - room.started >= 30000)
        return 'While you wait, agree on one thing you need from the next runner.';
    }
    if (player.role === 'relay' && !onFloor) {
      if (player.returnedFromFloor)
        return 'Which parts of your observation may have changed on the walk back? Tell the desk what you saw and when.';
      if (runnerHere)
        return 'Who will carry each part of the brief, and who will bring back an update?';
      if (!room.released && now - room.started >= 30000)
        return 'What could you learn by going to the floor now?';
    }
    if (onFloor) {
      const checkedIn = room.pawns.filter((p) => p.checkedIn).length;
      if (checkedIn)
        return checkedIn + ' of ' + room.pawns.length + ' units checked in. What can help the remaining operators?';
    }
    if (player.role === 'control' && !runnerHere)
      return room.visits.control
        ? 'Review the last report. What might have changed, and which decision can the floor make without you?'
        : 'While the runners are away, jot down one question that would change your next instruction.';
  }
  if (player.role === 'control')
    return room.people.filter((p) => p.role === 'control').length > 1
      ? 'Your desk holds part of the assignment. Compare briefs with the other desks and decide what a runner should carry.'
      : 'Your desk has the assignment. Decide what the floor needs to know and what you need to hear back.';
  if (player.role === 'relay')
    return onFloor
      ? 'Speak with the operators and decide what to carry back.'
      : 'Talk with the desk or cross to the floor. Only people here can hear you.';
  return room.released
    ? 'Your units are free to move. Talk with the people here and choose your next step.'
    : 'Hold position until a runner speaks here. What do you notice on the floor?';
}

export function openDiscussion(room, now) {
  const multipleRunners = room.people.filter((p) => p.spokeOnFloor).length > 1;
  const briefing = multipleRunners ? 'runners' : room.released ? 'first' : 'wait';
  const topics = [
    room.flags.context ? 'context' : briefing,
    room.flags.stale
      ? 'stale'
      : room.blocks
        ? 'blocked'
        : room.flags.changed
          ? 'changed'
          : room.outcome === 'completed'
            ? 'complete'
            : 'unfinished',
    'transfer',
  ];
  room.discussion = {
    prompts: topics.map((topic) => variant(room, questions[topic])),
    index: 0,
    opened: now,
    entries: [],
    responded: new Set(),
    firstResponseAt: null,
    done: false,
  };
}
export function nextDiscussion(room, now) {
  const d = room.discussion;
  if (d.index === d.prompts.length - 1) d.done = true;
  else d.index++;
  d.opened = now;
  d.firstResponseAt = null;
  d.responded.clear();
}
export function trackDiscussion(room, player, stage, kind, text, now) {
  const d = room.discussion;
  if (kind !== 'pass') d.entries.push({ stage, kind, name: player.name, role: player.role, text });
  if (stage === d.index && !d.done && player.role !== 'coordinator') {
    d.responded.add(player.id);
    d.firstResponseAt ??= now;
  }
  progressDiscussion(room, now);
}
export function discussionSecondsLeft(d, now) {
  if (d.firstResponseAt == null) return null;
  return Math.max(0, Math.ceil((d.firstResponseAt + 90000 - now) / 1000));
}
export function progressDiscussion(room, now) {
  const d = room.discussion;
  if (room.mode !== 'auto' || d.done || !d.responded.size) return;
  const members = room.people.filter((p) => p.role !== 'coordinator');
  if (d.responded.size === members.length || discussionSecondsLeft(d, now) === 0)
    nextDiscussion(room, now);
}
export function commonPrompt(room, now) {
  const d = room.discussion;
  if (d.done)
    return 'The discussion is complete. Take the group’s notes with you or change roles for another round.';
  if (room.mode === 'human')
    return 'The coordinator leads the discussion. Share your perspective here so others can take it away.';
  const replies = d.entries.filter((e) => e.stage === d.index && e.kind === 'reply');
  if (!replies.length) {
    if (d.responded.size)
      return 'You can pass. Anyone who wants to add a perspective can still write here.';
    return now - d.opened >= 25000
      ? 'Start with one moment you remember. What did you know at the time?'
      : 'Reply or pass. We’ll move on when everyone has had a turn or 90 seconds after the first response.';
  }
  const heard = new Set(replies.map((e) => e.role));
  const missing = teams.find((role) => !heard.has(role));
  const last = replies.at(-1);
  const quote = last.text.length > 85 ? last.text.slice(0, 82) + '…' : last.text;
  if (missing) {
    const invitation = [
      'what did you know at that point?',
      'how did that affect the next decision you made?',
      'what would you need to put that into practice?',
    ][d.index];
    return last.name + ' wrote “' + quote + '” ' + teamNames[missing] + ', ' + invitation;
  }
  return d.index === 2
    ? 'Which of these changes will you try first, and who should hear how it goes?'
    : 'All three teams have contributed. Where do your accounts agree or differ?';
}
