import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { Episode } from '../contract.ts';
import type { State, Sensor, Input } from './model.ts';
import {
  first,
  sailing,
  last,
  check,
  start,
  end,
  events,
  stamp,
  frame,
  note,
  skew,
  correct,
  lock,
  mark,
  compare,
  missing,
  testPair,
  replay,
} from './model.ts';
import { Pier } from './Pier.tsx';
import './case.css';
const limit = (value: number, a: number, b: number) => Math.min(b, Math.max(a, value));
const offset = (value: number) => (value > 0 ? '+' : '') + value + ' s';
function Reels({ current, set }: { current: number; set: (n: number) => void }) {
  const dragging = useRef<number[] | null>(null);
  function begin(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = [e.clientX, current];
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const [x, c] = dragging.current;
    set(limit(c + Math.round(((e.clientX - x) * 60) / e.currentTarget.clientWidth), -12, 12));
  }
  const gap = current + skew;
  return (
    <div className="nc-reels">
      <div className="nc-signals">
        <div>
          <span>Pier 9</span>
          <span>Drift</span>
        </div>
        <div
          className="nc-tape"
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={() => (dragging.current = null)}
          onPointerCancel={() => (dragging.current = null)}
        >
          <svg aria-hidden="true" viewBox="0 0 600 120" preserveAspectRatio="none">
            <path d="M0 60H600" stroke="#304968" />
            <path
              d="M200 3V117M360 3V117"
              fill="none"
              stroke="#fae7a4"
              strokeWidth="2"
              opacity=".7"
              strokeDasharray="4 5"
            />
            {[0, 1].map((i) => (
              <g
                key={i}
                transform={'translate(' + (i ? gap * 10 : 0) + ' ' + (30 + i * 60) + ')'}
                fill={!i || !gap ? '#8ce5ea' : '#ffc56c'}
              >
                {Array.from({ length: 218 }, (_, j) => {
                  const x = j * 5 - 240;
                  const h = Math.max(
                    1 + ((j * 31) % 7),
                    26 - 2.5 * Math.abs(x - 200),
                    16 - 1.1 * Math.abs(x - 230),
                    26 - 0.63 * Math.abs(x - 360),
                    11 - 1.8 * Math.abs(x - 416),
                  );
                  return <rect key={j} x={x} y={-h} width="3.4" rx="1.7" height={h * 2} />;
                })}
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="nc-adjust">
        <small>Drift clock correction</small>
        <strong>{offset(current)}</strong>
      </div>
      <div className="nc-row">
        <button
          aria-label="Move Drift back one second"
          onClick={() => set(current - 1)}
          disabled={current <= -12}
        >
          −
        </button>
        <input
          type="range"
          aria-label="Drift clock correction"
          min={-12}
          max={12}
          value={current}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
        <button
          aria-label="Move Drift ahead one second"
          onClick={() => set(current + 1)}
          disabled={current >= 12}
        >
          +
        </button>
      </div>
    </div>
  );
}
function Patch({ wire, connect }: { wire: Sensor; connect: (w: Sensor) => void }) {
  const [from, pick] = useState<Sensor | null>(null);
  const [temp, setTemp] = useState<number[] | null>(null);
  const pressed = useRef<{ wire: Sensor; x: number; y: number } | null>(null);
  const skip = useRef(false);
  const ports = ['gate', 'lift', 'deck'] as const;
  const row = (w: Sensor) => ports.indexOf(w) * 50 + 25;
  function choose(e: PointerEvent<HTMLButtonElement>, src: Sensor) {
    pressed.current = { wire: src, x: e.clientX, y: e.clientY };
    skip.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!pressed.current || Math.hypot(e.clientX - pressed.current.x, e.clientY - pressed.current.y) < 6)
      return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTemp([((e.clientX - rect.x) / rect.width) * 320, ((e.clientY - rect.y) / rect.height) * 150]);
  }
  function join(port: Sensor) {
    connect(port);
    pick(null);
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const current = pressed.current;
    if (!current) return;
    if (temp) {
      skip.current = true;
      if (document.elementFromPoint(e.clientX, e.clientY)?.closest('.nc-target')) join(current.wire);
      else pick(current.wire);
    }
    setTemp(null);
    pressed.current = null;
  }
  return (
    <>
      <div
        className="nc-patch"
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={() => {
          pressed.current = null;
          setTemp(null);
        }}
      >
        <svg viewBox="0 0 320 150" aria-hidden="true" preserveAspectRatio="none">
          <path
            d={`M127 ${row(wire)}C180 ${row(wire)} 151 75 197 75`}
            fill="none"
            stroke="#8ce2ed"
            strokeWidth="4"
          />
          {temp && pressed.current && (
            <path
              d={`M127 ${row(pressed.current.wire)}L${temp.join(' ')}`}
              stroke="#ffbd58"
              strokeDasharray="6 4"
              strokeWidth="3"
            />
          )}
        </svg>
        <div>
          {ports.map((w) => (
            <button
              key={w}
              data-joined={wire === w}
              aria-describedby={wire === w ? 'nc-linked' : undefined}
              aria-pressed={from === w}
              aria-label={w[0].toUpperCase() + w.slice(1) + ' counter'}
              onPointerDown={(e) => choose(e, w)}
              onClick={(e) => {
                if (skip.current && e.detail) {
                  skip.current = false;
                  return;
                }
                pick(from === w ? null : w);
              }}
            >
              {w[0].toUpperCase() + w.slice(1)} counter
            </button>
          ))}
        </div>
        <button
          className="nc-target"
          data-lit={!!from}
          aria-label="Home Light"
          disabled={!from && !temp}
          onClick={() => from && join(from)}
        >
          Home Light
        </button>
      </div>
      <span id="nc-linked" hidden>
        Connected to Home Light
      </span>
      <p className="nc-muted">
        {from ? 'Now tap Home Light to connect.' : 'Tap a counter, then Home Light. Or drag a cable.'}
      </p>
    </>
  );
}
const titles = {
  sync: 'Two clocks, one pier',
  film: 'Where were the eight?',
  test: 'Make the lamp tell the truth',
  post: 'A witness for tonight',
};
const steps = ['sync', 'film', 'test', 'post'];
type Playback = { kind: 'film' | 'before' | 'after'; t: number };
export default function Investigation({ state: s, save, finish }: Episode<State, Input>) {
  const [message, tell] = useState('');
  const [showHelp, hint] = useState(false);
  const [motion, play] = useState<Playback | null>(null);
  const scene = useRef<HTMLElement>(null);
  const testing = motion?.kind === 'before' || motion?.kind === 'after';
  const trial = s.step === 'test' || s.step === 'post';
  const moved = trial && motion?.kind !== 'before' ? s.move : 0;
  const time = motion?.t ?? s.at;
  const source = trial ? s.wire : 'gate';
  const view = frame(time, moved, source);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = replay(s.move, s.wire);
  function revise(p: Partial<State>) {
    play(null);
    tell('');
    save({ ...s, ...p });
  }
  function changeStage(n: State) {
    play(null);
    tell('');
    hint(false);
    save(n);
    if (scene.current) {
      scene.current.scrollIntoView({ block: 'start' });
    }
  }
  function finishTrial() {
    const next = testPair(s);
    if (next.step === 'post') changeStage(next);
    else {
      play(null);
      save(next);
      scene.current?.scrollIntoView({ block: 'start' });
    }
  }
  useEffect(() => {
    if (!motion) return;
    const { kind, t } = motion;
    const began = performance.now();
    let id = 0;
    function tick(now: number) {
      const dt = Math.max(0, (now - began) * 0.001);
      if (kind === 'film') {
        const at = t + dt * 10;
        if (at >= end) {
          play(null);
          save({ ...s, at: end });
          return;
        }
        play({ kind, t: at });
      } else {
        if (dt >= 5.6) {
          finishTrial();
          return;
        }
        play({ kind: dt < 2.8 ? 'before' : 'after', t: Math.min(sailing + 6, start + (dt % 2.8) * 31) });
      }
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [motion !== null]);
  function point(t: number) {
    revise({ at: limit(Math.floor(t), start, end) });
  }
  function adjacent(direction: number) {
    const t = Math.floor(time);
    point(direction === 1 ? (events.find((v) => v > t) ?? end) : (events.findLast((v) => v < t) ?? start));
  }
  function pin() {
    const at = Math.floor(time);
    if (s.pins.length === 3 && !s.pins.includes(at)) {
      tell('The strip is full. Remove a frame before adding another.');
      return;
    }
    play(null);
    tell('');
    save(mark({ ...s, at }, at));
  }
  function checkClock() {
    if (correct(s)) changeStage(lock(s));
    else
      tell(
        'The pulse on Drift is ' +
          Math.abs(skew + s.correction) +
          ' s ' +
          (skew + s.correction > 0 ? 'late. Slide it left.' : 'early. Slide it right.'),
      );
  }
  function checkPins() {
    play(null);
    const why = missing(s);
    if (why) {
      tell(why + (s.pins.length === 3 ? ' Remove a frame to free a slot.' : ''));
      return;
    }
    changeStage(compare(s));
  }
  function experiment() {
    if (reduced()) {
      finishTrial();
      return;
    }
    tell('');
    play({ kind: 'before', t: start });
    scene.current?.scrollIntoView({ block: 'start' });
  }
  const prior = () => {
    if (s.step === 'post') changeStage({ ...s, step: 'test', tested: false, witness: null });
    if (s.step === 'test') changeStage({ ...s, step: 'film', move: 0, wire: 'gate', tested: false });
    if (s.step === 'film') changeStage({ ...s, step: 'sync', at: first.doors + 5, pins: [] });
  };
  const label =
    s.step === 'sync'
      ? 'Pier 9 · Yesterday'
      : s.step === 'film'
        ? 'Yesterday · Replay'
        : testing
          ? motion?.kind === 'before'
            ? '1 / 2 · Old timing'
            : '2 / 2 · New timing'
          : 'Pier 9 · Trial';
  return (
    <article ref={scene} className="nc-case">
      <div className="nc-layout">
        <section aria-label="Pier 9 reconstruction" className="nc-deck">
          <div className="nc-reel">
            <b>{label}</b>
            <span>
              {s.step === 'sync'
                ? 'Two recordings'
                : testing
                  ? 'Replaying'
                  : s.step === 'film'
                    ? 'Rehearsal'
                    : 'At the horn'}
            </span>
          </div>
          <Pier time={time} move={moved} wire={source} />
          {s.step === 'sync' ? (
            <Reels current={s.correction} set={(correction) => revise({ correction })} />
          ) : (
            <>
              <div className="nc-data">
                <div>
                  Gate <strong>{view.card} / 8</strong>
                </div>
                <div>
                  On deck <strong>{view.deck} / 8</strong>
                </div>
                <div>
                  Home Light <strong data-lit={view.lit}>{view.lit ? 'Lit' : 'Dark'}</strong>
                </div>
              </div>
              {s.step === 'film' && (
                <div className="nc-film">
                  <div className="nc-track">
                    <div>
                      {events.map((e) => (
                        <i
                          key={e}
                          data-pin={s.pins.includes(e)}
                          style={{ left: (100 * (e - start)) / (end - start) + '%' }}
                        />
                      ))}
                    </div>
                    <input
                      type="range"
                      aria-label="Pier replay"
                      aria-valuetext={stamp(Math.floor(time))}
                      min={start}
                      max={end}
                      value={Math.floor(time)}
                      onChange={(e) => point(e.currentTarget.valueAsNumber)}
                    />
                  </div>
                  <div className="nc-row">
                    <button aria-label="Previous event" disabled={time <= start} onClick={() => adjacent(-1)}>
                      ‹
                    </button>
                    <button
                      aria-label={motion ? 'Pause replay' : 'Play replay'}
                      onClick={() =>
                        motion ? point(time) : play({ kind: 'film', t: time >= end ? start : time })
                      }
                    >
                      {motion ? 'Ⅱ Pause' : '▶︎ Play'}
                    </button>
                    <button aria-label="Next event" disabled={time >= end} onClick={() => adjacent(1)}>
                      ›
                    </button>
                    <button className="nc-pin" onClick={pin}>
                      {s.pins.includes(Math.floor(time)) ? 'Unpin frame' : 'Pin frame'}
                    </button>
                  </div>
                  <p className="nc-caption" aria-live={motion ? 'off' : 'polite'}>
                    {note(Math.floor(time))}
                  </p>
                </div>
              )}
              {s.step === 'test' && (
                <>
                  <div className="nc-shift">
                    <div className="nc-adjust">
                      <label htmlFor="nc-check">Check moved to Pine</label>
                      <strong>
                        {s.move} / {check} s
                      </strong>
                    </div>
                    <input
                      id="nc-check"
                      type="range"
                      disabled={testing}
                      min="0"
                      max={check}
                      value={s.move}
                      onChange={(e) => revise({ move: e.currentTarget.valueAsNumber, tested: false })}
                    />
                    <div className="nc-adjust">
                      <span>Horn {stamp(sailing)}</span>
                      <span>Lio {stamp(last.ready - s.move)}</span>
                    </div>
                  </div>
                  {testing && (
                    <button className="nc-skip" onClick={finishTrial}>
                      Skip replay
                    </button>
                  )}
                </>
              )}
              {s.step === 'post' && (
                <div className="nc-day">
                  {[frame(sailing), done.before, done.after].map((f, i) => (
                    <div key={i}>
                      <b>{['Yesterday', 'Rewired', s.move + ' s saved'][i]}</b>
                      <span>{f.deck} aboard</span>
                      <span>Lamp {f.lit ? 'lit' : 'dark'}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
        <div className="nc-panel">
          <div className="nc-row nc-lead">
            <small>Investigation · 0{steps.indexOf(s.step) + 1} / 04</small>
            {s.step !== 'sync' && (
              <button onClick={prior} disabled={testing}>
                Back
              </button>
            )}
          </div>
          <h2>{titles[s.step]}</h2>
          {s.step === 'sync' && (
            <>
              <p>
                “Kit and I taped Mara’s horn over the radio. One short blast, one long. Can you line up our
                tapes?”
              </p>
              <div className="nc-who">Neri · Island archivist</div>
              <p className="nc-desc">
                Drag Drift’s recording until both pairs of peaks match. Use + and − for single seconds.
              </p>
              {correct(s) && <p className="nc-good">Both blasts line up.</p>}
            </>
          )}
          {s.step === 'film' && (
            <>
              <p>Pin three instants. Kit lights the lamp, Mara casts off and Lio reaches the ramp’s end.</p>
              <p className="nc-muted">
                Drag the timeline or use ‹ › to jump between events. Tap a saved time to remove it.
              </p>
              <div className="nc-pins">
                {[0, 1, 2].map((i) => {
                  const t = s.pins[i];
                  return t === undefined ? (
                    <span key={i}>—</span>
                  ) : (
                    <button
                      key={i}
                      aria-label={'Remove frame ' + stamp(t)}
                      onClick={() => {
                        play(null);
                        tell('');
                        save(mark({ ...s, at: t }, t));
                      }}
                    >
                      {stamp(t)} ×
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {s.step === 'test' && (
            <>
              <p>
                Kit saw eight scans. Only four boarded by the horn. Lio arrived {last.ready - sailing} s late.
                Which counter proves all eight boarded?
              </p>
              <div role="status">{!testing && s.tested ? done.feedback : ''}</div>
              <fieldset disabled={testing} aria-label="Connect the light">
                <Patch wire={s.wire} connect={(wire) => revise({ wire, tested: false })} />
              </fieldset>
              <p className="nc-desc">
                Move part of the ticket check to Pine, the earlier stop. Use the fewest seconds that get
                everyone aboard. The lamp must stay dark at the old timing.
              </p>
            </>
          )}
          {s.step === 'post' && (
            <>
              <p>“I could see Kit waving from the tower. I tried to wave back. Then the ferry was gone.”</p>
              <div className="nc-who">Lio · Lantern maker</div>
              <p className="nc-desc">
                Five seconds cost four people the crossing. Ask Sera to witness one count tonight while you
                dive for the lost deck transmitter.
              </p>
              <div className="nc-post">
                {(['deck', 'gate'] as const).map((w) => (
                  <button
                    aria-label={'Sera at the ' + w}
                    aria-pressed={s.witness === w}
                    key={w}
                    onClick={() => revise({ witness: w })}
                  >
                    <b>{w === 'gate' ? 'Gate' : 'Deck'}</b>
                    <span>
                      {w === 'gate'
                        ? 'Watch scans. Guide Manta to the spare cell.'
                        : 'Watch boarding. Guide Manta to the transmitter.'}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {s.step !== 'test' && <div role="status">{message}</div>}
          {s.step === 'sync' ? (
            <button className="nc-go" onClick={checkClock}>
              Sync recordings
            </button>
          ) : s.step === 'film' ? (
            <button className="nc-go" onClick={checkPins}>
              Compare frames
            </button>
          ) : s.step === 'test' ? (
            <button className="nc-go" disabled={testing} onClick={experiment}>
              Test both nights
            </button>
          ) : (
            <button className="nc-go" disabled={!s.witness} onClick={() => finish(s)}>
              Send Sera
            </button>
          )}
          {s.step !== 'post' && (
            <button className="nc-help" aria-expanded={showHelp} onClick={() => hint(!showHelp)}>
              {showHelp ? 'Hide hint' : 'Ask Pip'}
            </button>
          )}
          {showHelp && (
            <p className="nc-tip">
              {s.step === 'sync'
                ? 'Look at the tallest double peaks. Slide the lower strip left by seven seconds.'
                : s.step === 'film'
                  ? 'The vertical marks are events. From the beginning, pin the second, fifth and sixth marks.'
                  : 'Connect Deck counter to Home Light. Bring Lio’s arrival forward just until it matches the horn.'}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
