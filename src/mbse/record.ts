import {
  chapters,
  defaults,
  signature,
  dive,
  valid,
  ids,
  parts,
  outputs,
  inputs,
  seas,
  rules,
} from './model.ts';
import type { Design, Sea } from './model.ts';
export type TrialSet = { model: Design; tested: Sea[]; revision: number };
export type Log = { v: 1; signed: TrialSet[]; live: TrialSet; old?: TrialSet };
export const fresh = (): Log => ({ v: 1, signed: [], live: { model: defaults(), tested: [], revision: 1 } });
export const key = () => 'quest.deep-signal.v1:' + location.pathname.replace(/\/$/, '');
export const certified = (level: number, set: TrialSet) =>
  chapters[level].seas.every((sea) => set.tested.includes(sea) && dive(level, set.model, sea).pass);
export const end = (log: Log) => log.signed.length === chapters.length;
function available(level: number, d: Design) {
  const allowed = chapters[Math.min(level, chapters.length - 1)].tools;
  return (
    ids.every((id) => allowed.includes(id) || d.parts[id] === 0) &&
    (level >= 3 || d.loss === 0) &&
    (level >= 4 || d.speed === 1) &&
    (level >= 5 || d.blind === 0)
  );
}
export function amend(log: Log, model: Design): Log {
  if (
    end(log) ||
    !valid(model) ||
    !available(log.signed.length, model) ||
    signature(log.live.model) === signature(model)
  )
    return log;
  return {
    ...log,
    old: log.live.tested.length ? log.live : log.old,
    live: { model, tested: [], revision: log.live.revision + 1 },
  };
}
export function testCase(log: Log, sea: Sea): Log {
  if (end(log) || !chapters[log.signed.length].seas.includes(sea)) return log;
  return { ...log, live: { ...log.live, tested: [...log.live.tested.filter((s) => s !== sea), sea] } };
}
export function file(log: Log): Log {
  if (end(log) || !certified(log.signed.length, log.live)) return log;
  const signed = log.signed.concat(log.live);
  return { v: 1, signed, live: { model: log.live.model, tested: [], revision: log.live.revision + 1 } };
}
export function parseBook(text: string): Log {
  const b: Log = JSON.parse(text);
  if (b?.v !== 1 || !Array.isArray(b.signed) || b.signed.length > chapters.length) throw Error('Unknown log');
  const parse = (s: TrialSet, i: number, min: number) => {
    if (
      !s ||
      !valid(s.model) ||
      !available(i, s.model) ||
      !Array.isArray(s.tested) ||
      s.tested.some((c) => !chapters[i]?.seas.includes(c)) ||
      new Set(s.tested).size !== s.tested.length ||
      !Number.isSafeInteger(s.revision) ||
      s.revision <= min
    )
      throw Error('Invalid trial');
    return { model: s.model, tested: s.tested, revision: s.revision };
  };
  let min = 0;
  const signed = b.signed.map((s, i) => {
    const set = parse(s, i, min);
    if (!certified(i, set)) throw Error('Unverified dive');
    min = s.revision;
    return set;
  });
  const old = b.old ? parse(b.old, signed.length, min) : undefined;
  const live = parse(b.live, signed.length, old?.revision ?? min);
  if (end(b) && (old || signature(live.model) !== signature(signed.at(-1)!.model)))
    throw Error('Inconsistent final log');
  return { v: 1, signed, live, old };
}
let session: { raw: string | null; log: Log; warning: string } | undefined;
export function load() {
  if (session) return session;
  let raw = null;
  try {
    raw = localStorage.getItem(key());
    return { raw, log: raw === null ? fresh() : parseBook(raw), warning: '' };
  } catch {
    return {
      raw,
      log: fresh(),
      warning:
        raw !== null
          ? 'Unreadable log preserved. Changes last until reload.'
          : 'Storage unavailable. Changes last until reload.',
    };
  }
}
export function store(b: ReturnType<typeof load>, log: Log) {
  let { raw, warning } = b;
  if (!warning)
    try {
      if (localStorage.getItem(key()) !== raw)
        warning = 'Another tab changed the log. Changes here last until reload.';
      else {
        const next = JSON.stringify(log);
        localStorage.setItem(key(), next);
        raw = next;
      }
    } catch {
      warning = 'Storage unavailable. Changes last until reload.';
    }
  const next = { raw, log, warning };
  if (warning) session = next;
  return next;
}
export function report(log: Log) {
  function packet(set: TrialSet, l: number) {
    const model = set.model;
    return {
      contract: chapters[l].request,
      revision: set.revision,
      model,
      allocations: ids.map((id) => ({
        function: parts[id].verb,
        allocatedTo: id,
        implementation: parts[id].options[model.parts[id]],
      })),
      connectors: model.wires.map((w) => ({
        source: w.from,
        output: outputs[w.from],
        sink: w.to,
        input: inputs[w.to],
      })),
      behaviour: {
        contactLost: rules.loss.values[model.loss],
        noFix: rules.blind.values[model.blind],
        speed: rules.speed.values[model.speed],
      },
      verification: chapters[l].seas.map((sea) => ({
        condition: seas[sea][0],
        result: set.tested.includes(sea) ? dive(l, model, sea) : 'Untested',
      })),
    };
  }
  return {
    title: 'Deep Signal · Manta',
    scope:
      'Fictional executable teaching model. Values are game assumptions. Conditional checks apply only to the listed environments.',
    signed: log.signed.map(packet),
    open: end(log) ? undefined : packet(log.live, log.signed.length),
    superseded: log.old ? packet(log.old, log.signed.length) : undefined,
  };
}
