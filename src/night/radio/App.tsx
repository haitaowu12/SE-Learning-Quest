import { useEffect, useRef, useState } from 'react';
import type { Episode } from '../contract.ts';
import {
  add,
  cells,
  describe,
  fresh,
  openSites,
  outage,
  probe,
  ready,
  record,
  result,
  shorten,
  spent,
  stop,
  trace,
  trial,
  tune,
} from './model.ts';
import type { Input, Site, State, Target, Test } from './model.ts';
import Chart from './Chart.tsx';
import './radio.css';

const headlines = { clear: 'Clear water', squall: 'Squall', cut: 'Relay blackout' };
const actions = { clear: 'Send test', squall: 'Test squall', cut: 'Cut a relay' };
const tests: Test[] = ['clear', 'squall', 'cut'];
function lineText(line: Target[]) {
  return ['Pier 9', ...line].join(' → ');
}
function effect(s: State, i: Input, mode: Test) {
  const trialRun = trial(s, i, mode);
  const delayed = trialRun.reports.some((t) => t.retry > 0);
  if (mode === 'cut') {
    if (trialRun.pass)
      return 'Any one relay can fail during the squall. Kit still gets a copy within ' + trialRun.lag + ' s.';
    if (s.lines[1].length === 0)
      return (
        'Without ' + trialRun.cut + ', the only path breaks. Try a separate line or publish without backup.'
      );
    if (!i.buffer && trialRun.reports.some((t) => t.failed && t.failed !== trialRun.cut))
      return 'One route went dark in the squall. Cutting a relay on the other silences both. Try two dry paths.';
    return (
      'The surviving line needs ' +
      (trialRun.lag ?? 'more than 12') +
      ' s. Tune it or publish without backup.'
    );
  }
  if (trialRun.lag === null)
    return 'The squall silenced the floats. Manta returned with a live feed only. Route around the water or add a dry path.';
  if (!trialRun.pass)
    return (
      (delayed ? 'A queued retry costs 4 s. ' : '') +
      'Kit waited ' +
      trialRun.lag +
      ' s. The limit is ' +
      trialRun.limit +
      ' s. Tune the slots to cut waiting or use fewer hops.'
    );
  if (mode === 'clear')
    return (
      'Kit heard the test in ' +
      trialRun.lag +
      ' s. Now send the same message in the squall. The limit there is 12 s.'
    );
  return (
    (delayed ? 'The deck recorder resends over floats after 4 s. ' : '') +
    'Kit heard the first copy in ' +
    trialRun.lag +
    ' s. Can she still hear you with one relay out?'
  );
}
function Tuner({
  state: s,
  input,
  update,
  close,
}: {
  state: State;
  input: Input;
  update: (s: State) => void;
  close: () => void;
}) {
  return (
    <section className="nr-tuner">
      <h3>Match the clocks</h3>
      <p>
        Each relay opens once every four seconds. For an arrival at 5 s, choose slot 1. Tune from the pier
        outwards. A change shifts every later arrival.
      </p>
      {s.lines.map((line, c) => {
        if (!line.length) return null;
        const channel = c as 0 | 1;
        const normal = trace(s, input, channel, false),
          storm = trace(s, input, channel, true);
        return (
          <div key={c} className="nr-panel" data-channel={c}>
            <h4>
              {c === 0 ? 'Gold' : 'Blue'} · {normal.lag} s clear ·{' '}
              {storm.lag === null ? 'lost in squall' : storm.lag + ' s squall'}
            </h4>
            {normal.hops.map((h) => {
              if (h.from === 'Pier') return null;
              const site = h.from;
              return (
                <div className="nr-tune" key={site}>
                  <div>
                    <b>{site}</b>
                    <span>In {h.arrive} s</span>
                    <span data-wait={h.wait > 0}>{h.wait ? 'Wait ' + h.wait + ' s' : 'No wait'}</span>
                    <span>Out {h.send} s</span>
                  </div>
                  <div className="nr-slots">
                    {[0, 1, 2, 3].map((n) => (
                      <button
                        key={n}
                        aria-label={site + ' slot ' + n}
                        aria-pressed={(s.slots[site] ?? 0) === n}
                        onClick={() => update(tune(s, site, n))}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      <button className="nr-primary" onClick={close}>
        Back to chart
      </button>
    </section>
  );
}
export default function Radio({ state: s, input: i, save, finish }: Episode<State, Input>) {
  const [channel, choose] = useState<0 | 1>(s.lines[0].at(-1) === 'Drift' && s.lines[1].length ? 1 : 0);
  const [note, say] = useState('');
  const [tuning, toggle] = useState(false);
  const [test, select] = useState<Test | undefined>(s.tested.at(-1));
  const [cut, isolate] = useState<Site>();
  const [time, seek] = useState<number | null>(null);
  const [running, play] = useState(false);
  const [confirm, ask] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const live = ready(s);
  const answer = result(s, i);
  const actual = test && trial(s, i, test);
  const chosen = actual && (test === 'cut' && cut ? probe(s, i, 'cut', cut) : actual);
  const end = chosen ? Math.max(1, ...chosen.reports.map((r) => r.hops.at(-1)?.end ?? 0)) : 1;
  const next = live ? tests.find((t) => !s.tested.includes(t) || !trial(s, i, t).pass) : undefined;
  const spare = cells(i) - spent(s);
  const line = s.lines[channel];
  const tip = line.at(-1) ?? 'Pier';
  const oneLine = s.lines[1].length === 0;
  const slotCount = openSites(s).length;
  useEffect(() => {
    if (tuning) controls.current?.scrollIntoView({ block: 'nearest' });
  }, [tuning]);
  function clearView() {
    say('');
    select(undefined);
    seek(null);
    isolate(undefined);
    ask(false);
  }
  function update(n: State) {
    if (running || n === s) return;
    clearView();
    save(n);
  }
  function place(id: Target) {
    if (running || tuning) return;
    const old = line.indexOf(id);
    if (old >= 0) {
      if (id === 'Drift') {
        say('Drift is already connected. Use Undo to move the last hop.');
        return;
      }
      update(shorten(s, channel, old));
      say('Recovered ' + id + ' and everything after it.');
      return;
    }
    const why = stop(s, i, channel, id);
    if (why) {
      say(why);
      return;
    }
    update(add(s, i, channel, id));
    if (id !== 'Drift')
      say(
        id +
          ' · ' +
          describe(id).name +
          ' · ' +
          describe(id).delay +
          ' s onward. ' +
          (describe(id).name === 'Float' ? 'Exposed to squalls.' : ''),
      );
  }
  function chooseLine(k: 0 | 1) {
    clearView();
    choose(k);
  }
  function halt(t: Test) {
    play(false);
    save(record(s, i, t));
    seek(null);
  }
  function go(t: Test) {
    if (running) return;
    setView(t);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      halt(t);
      return;
    }
    seek(0);
    play(true);
    if (innerWidth < 800) view.current?.scrollIntoView({ block: 'start' });
  }
  function setView(t: Test) {
    say('');
    isolate(undefined);
    ask(false);
    select(t);
    seek(null);
  }
  useEffect(() => {
    if (!running || !test) return;
    const start = performance.now(),
      duration = Math.min(3500, 900 + end * 215);
    const t = test;
    let id = 0;
    function animate(now: number) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration) halt(t);
      else {
        seek((end * elapsed) / duration);
        id = requestAnimationFrame(animate);
      }
    }
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [running, test, end]);
  const prompt =
    note ||
    (test
      ? effect(s, i, test)
      : live
        ? 'The pier sends the first hop in 1 s. Use Tune slots to cut waiting or send a test pulse now.'
        : tip === 'Drift'
          ? 'Finish the other line or clear it before the test.'
          : 'Follow the dotted links from ' +
            (tip === 'Pier' ? 'Pier 9' : tip) +
            '. Tap each site or drag one hop at a time. Finish at Drift.');
  return (
    <div className="nr-wrap">
      <div className="nr-intro">
        <div>
          <small>Breakwater &nbsp; / &nbsp; Radio watch</small>
          <h2>Can you hear me, Kit?</h2>
        </div>
        <div className="nr-power">
          <span>
            {spare} of {cells(i)} cells left
          </span>
          <div>
            {many(cells(i)).map((x) => (
              <i key={x} data-full={x < spare} />
            ))}
          </div>
        </div>
      </div>
      <div className="nr-layout">
        <div className="nr-visual" ref={view}>
          <div className="nr-frame">
            <Chart
              state={s}
              input={i}
              channel={channel}
              place={place}
              inspect={() =>
                say(
                  'The deck sends the first hop in 1 s. Select a dotted destination to extend the active line.',
                )
              }
              locked={running || tuning}
              time={time ?? end}
              reports={chosen?.reports}
              cut={chosen?.cut}
              storm={!!test && test !== 'clear'}
            />
            {chosen && (
              <div className="nr-clock">
                <strong>{Math.floor(time ?? end)} s</strong>
                <input
                  aria-label="Message time"
                  type="range"
                  min={0}
                  max={end}
                  value={time ?? end}
                  onChange={(e) => seek(e.currentTarget.valueAsNumber)}
                  disabled={running}
                />
                {running ? (
                  <button onClick={() => test && halt(test)}>Skip trace</button>
                ) : (
                  <button onClick={() => test && go(test)}>Replay</button>
                )}
              </div>
            )}
            <div className="nr-key">
              {(['mast', 'tower', 'float'] as const).map((t) => (
                <span key={t}>
                  <i className={'nr-' + t} />
                  <b>{t === 'float' ? 'Float' : t === 'tower' ? 'Tower' : 'Mast'}</b>
                  <span>
                    {t === 'tower' ? '2 cells' : '1 cell'} · {t === 'mast' ? '2' : '1'} s
                  </span>
                </span>
              ))}
            </div>
          </div>
          {!tuning && (
            <div className="nr-crew">
              <b>Mara</b> “Just a test pulse, Iona. Kit keeps the ninth lamp dark until the full crew is
              aboard.”{' '}
              <span>
                {i.spare ? 'Manta recovered a sixth cell.' : 'We have five cells.'}{' '}
                {i.buffer
                  ? 'The deck recorder retries flooded floats after 4 s.'
                  : 'The live feed gets one chance. Floats drop out in a squall.'}
              </span>
            </div>
          )}
        </div>
        <div ref={controls} className="nr-tools">
          {tuning ? (
            <Tuner
              state={s}
              input={i}
              update={update}
              close={() => {
                toggle(false);
                say('Slots set. Test this version on both seas.');
              }}
            />
          ) : (
            <>
              {!test && (
                <p className="nr-prompt" role="status">
                  {prompt}
                </p>
              )}
              <div className="nr-lanes">
                {([0, 1] as const).map((k) => (
                  <button
                    key={k}
                    data-channel={k}
                    aria-pressed={channel === k}
                    disabled={running}
                    onClick={() => chooseLine(k)}
                  >
                    <b>{k === 0 ? 'Gold line' : oneLine && channel === 0 ? 'Add backup' : 'Blue line'}</b>
                    {(k === 0 || !oneLine || channel === 1) && <span>{lineText(s.lines[k])}</span>}
                  </button>
                ))}
              </div>
              <div className="nr-edit">
                <button disabled={running || !line.length} onClick={() => update(shorten(s, channel))}>
                  Undo
                </button>
                <button disabled={running || !line.length} onClick={() => update(shorten(s, channel, 0))}>
                  Clear line
                </button>
                <button
                  disabled={running || !live}
                  onClick={() => {
                    clearView();
                    toggle(true);
                  }}
                >
                  Tune slots
                </button>
              </div>
              <div className="nr-strip">
                {tests.map((t, k) => {
                  const ran = s.tested.includes(t);
                  const hit = ran && trial(s, i, t);
                  return (
                    <button
                      key={t}
                      onClick={() => setView(t)}
                      disabled={running || !ran}
                      aria-pressed={test === t}
                    >
                      <span>{k === 0 ? 'Clear' : k === 1 ? 'Squall' : 'Blackout'}</span>
                      <strong data-grade={hit ? (hit.pass ? 'yes' : 'no') : 'na'}>
                        {hit
                          ? (hit.pass ? '✓ ' : '× ') + (hit.lag === null ? 'Lost' : hit.lag + ' s')
                          : t === 'cut'
                            ? 'Optional'
                            : t === 'clear'
                              ? '≤ 8 s'
                              : '≤ 12 s'}
                      </strong>
                    </button>
                  );
                })}
              </div>
              {chosen && test && !running && (
                <div className="nr-reports">
                  {test === 'cut' && (
                    <section>
                      <span>Cut one relay in a squall</span>
                      <div className="nr-fault">
                        {outage(s, i).map((z) => (
                          <button
                            key={z.cut}
                            aria-pressed={z.cut === chosen.cut}
                            onClick={() => {
                              isolate(z.cut);
                              seek(null);
                            }}
                          >
                            {z.cut}
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                  <small>
                    {headlines[test]} {chosen.cut ? '· ' + chosen.cut + ' offline' : ''}
                  </small>
                  {chosen.reports.map((t, k) =>
                    t.hops.length ? (
                      <div className="nr-report" key={k} data-channel={k}>
                        <b>{k === 0 ? 'Gold' : 'Blue'}</b>
                        <span>
                          {t.failed
                            ? 'Lost at ' + t.failed
                            : (t.retry ? 'Retry +4 s · ' : '') +
                              'Waiting ' +
                              t.hops.reduce((sum, h) => sum + h.wait, 0) +
                              ' s'}
                        </span>
                        <strong>{t.lag === null ? '×' : t.lag + ' s'}</strong>
                      </div>
                    ) : null,
                  )}
                </div>
              )}
              {test && (
                <p className="nr-prompt" role="status">
                  {running ? 'Tracing the test pulse…' : prompt}
                </p>
              )}
              <div className="nr-actions">
                {next && (
                  <button disabled={running} className={answer ? '' : 'nr-primary'} onClick={() => go(next)}>
                    {actions[next]}
                  </button>
                )}
                {answer && (
                  <button disabled={running} className="nr-primary" onClick={() => finish(s)}>
                    Publish link
                  </button>
                )}
              </div>
              {answer && !running && (
                <p className="nr-note">
                  To the dispatch desk · {answer.lag} s ·{' '}
                  {answer.backup ? 'Independent fallback proved' : 'No verified fallback'}
                </p>
              )}
              {answer && !answer.backup && oneLine && spare < 2 && (
                <p className="nr-note">
                  A second line takes at least two cells. Rebuild with cheaper sites to free power.
                </p>
              )}
              <details className="nr-help">
                <summary>Field guide & clues</summary>
                <p>
                  Lay a line from Pier 9 to Drift. Every hop must fit inside radio range and clear the cliffs.
                  Dots show legal next hops. Tap a used relay to remove it and the rest of its line.
                </p>
                <p>
                  Kit gets the first successful copy. A mast needs two seconds to forward a signal. A tower
                  takes one, but costs two cells. A float is quick and cheap until the squall hits.{' '}
                  {i.buffer
                    ? 'The deck recorder retries a float line 4 s later.'
                    : 'A float line will fail in the squall.'}
                </p>
                <p>
                  Tune the slots to shorten waits. A signal arriving at 1, 5 or 9 seconds passes through slot
                  1 with no wait. Watch what happens to the next arrival as you turn an earlier dial.
                </p>
                <p>
                  A second line sends a duplicate from the same deck. The blackout trial cuts each relay in
                  turn during the squall. The slowest successful test sets your time promise. Both lines still
                  depend on the same pier and island receiver.
                </p>
                <details>
                  <summary>Pip’s clue</summary>
                  <p>
                    “Try the two southern masts. Can you tune them to reach Drift in 5 seconds? Then take a
                    separate route along the north.”
                  </p>
                </details>
                {slotCount > 0 && (
                  <button
                    disabled={running}
                    onClick={() => {
                      if (!confirm) {
                        ask(true);
                        return;
                      }
                      update(fresh(i));
                      choose(0);
                    }}
                  >
                    {confirm ? 'Confirm reset' : 'Reset radio'}
                  </button>
                )}
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
function many(n: number) {
  return Array.from({ length: n }, (_, k) => k);
}
