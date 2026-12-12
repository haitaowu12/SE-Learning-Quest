import type { Trial } from './model.ts';

// A reversible, fictional experiment. It never writes an action into the
// opening ledger or creates an observation in the later field trials.
export type NightChange = 'none' | 'move' | 'relief';
export function nightWatch(day: Trial, change: NightChange) {
  if (!day.acted || day.device === 'bell' || day.meaning !== 'hold') {
    throw new Error('First rehearse a working hold signal with Mara.');
  }
  const light = day.device === 'beacon';
  const clear = change === 'move';
  const staffed = change === 'relief';
  const noticed = light ? clear : staffed;
  const message = light
    ? clear ? 'Moving the crates restored the sightline. Check it again whenever cargo moves.'
      : staffed ? 'Someone covers the post, but the crates still block the lamp. Your crew uses light.'
      : 'The night delivery blocks the lantern. Your crew still knows the signal. Can they see it?'
    : staffed ? 'The next lookout took over and signalled HOLD. Who covers the next change of shift?'
      : clear ? 'The view is clear, but the lookout has gone home. Who gives the signal?'
      : 'The lookout went home at dusk. Who will give the signal on the next shift?';
  return { clear, staffed, noticed, acted: noticed && day.meaning === 'hold', message };
}
