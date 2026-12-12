import { GamesLink } from '../app/GamesLink.tsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { crossings, tower } from './watch.ts';
import type { Point } from './watch.ts';
import { cases, evaluate, firstGap, openWater, original, snapshot, trialDuration } from './trials.ts';
import type { Plan } from './trials.ts';
import './chart.css';

const place = (p: Point) => 'translate(' + p.x + ' ' + p.z + ')';
const time = (s: number) => Number(s.toFixed(2)) + ' s';
const percent = (s: number) => (s / trialDuration) * 100 + '%';
const moves = [
  ['West', -1, 0], ['North', 0, -1], ['South', 0, 1], ['East', 1, 0],
] as const;
const calls = [[null, 'No horn'], [5, 'At 5 s'], [2, 'At 2 s']] as const;

function Recording({ name, result, cursor }: {
  name: string;
  result: ReturnType<typeof evaluate>;
  cursor: number;
}) {
  const summary = result.turn !== null ? 'Reply at ' + time(result.turn) : 'No reply';
  return (
    <div className="bw-tape">
      <div><strong>{name}</strong> <span>{summary}</span></div>
      <div className="bw-strip" role="img" aria-label={result.bands.map(band =>
        (band.state === 'gap' ? 'No signal' : band.state === 'empty' ? 'Radio only' : 'Crew and signal')
        + ' from ' + time(band.begin) + ' to ' + time(band.end)).join('. ')}>
        {result.bands.map(({ state, begin, end }) =>
          <i className={'bw-' + state} key={begin} style={{ width: percent(end - begin) }} />)}
        <b style={{ left: percent(cursor) }} />
      </div>
    </div>
  );
}

function MapView({ plan, level, cursor, move }: {
  plan: Plan;
  level: number;
  cursor: number;
  move: (point: Point) => void;
}) {
  const { signal, ferry, traffic, ready } = snapshot(level, plan, cursor);
  const gap = firstGap(level, plan, cursor);
  const chart = crossings[level];
  const selected = cases[level].movable;
  const centre = plan.buoys[selected];
  const name = (i: number) => i === 0 ? 'West Light' : i === plan.buoys.length + 1 ? 'Ferry' : 'Buoy ' + i;
  const reading = gap
    ? name(gap.n) + ' to ' + name(gap.i) + ' · ' + (
      gap.condition === 'range' ? 'Outside radio range' :
      gap.condition === 'coaster' ? 'Coaster blocks this hop' : 'Reef blocks this hop')
    : ready ? 'Ferry receiving · Crew on watch' : 'Ferry receiving · Crew still aft';
  function point(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix || !centre) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    move({ x: Math.round(p.x), z: Math.round(p.y) });
  }
  return (
    <figure className="bw-chart-map">
      <svg viewBox="-28 -16 56 33" aria-label={'Radio route at ' + time(cursor) + '. ' + reading}
        role="img" className={centre ? 'bw-movable' : ''}
        onPointerDown={e => {
          if (!centre || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          point(e);
        }}
        onPointerMove={e => { if (e.buttons === 1 && e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}>
        <defs>
          <pattern id="bw-grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 5V0H5" fill="none" stroke="#8ac6db" strokeWidth=".13" opacity=".24" />
            <circle r=".15" fill="#8ac6db" opacity=".5" />
          </pattern>
          <linearGradient id="bw-depth" x2=".45" y2="1">
            <stop stopColor={chart.needsLookout ? '#1d2343' : '#315984'} />
            <stop offset="1" stopColor="#182441" />
          </linearGradient>
        </defs>
        <rect x="-28" y="-16" width="56" height="33" fill="url(#bw-depth)" />
        <rect x="-28" y="-16" width="56" height="33" fill="url(#bw-grid)" />
        <g transform="translate(24 -12)">
          <text y="-1.1">N</text>
          <path d="M0 -.3L.9 2L0 1.5L-.9 2Z" fill="#ffdfac" />
        </g>
        {centre && <circle cx={centre.x} cy={centre.z} r={chart.range} fill="#ffb66e0c" stroke="#ffc079" strokeWidth=".12" strokeDasharray=".35 .35" />}
        {traffic && <path d="M13.5 -11V9" stroke="#9edfea" strokeDasharray=".35 .4" strokeWidth=".16" />}
        {chart.reefs.map((r, i) => (
          <g key={i} transform={place(r) + ' scale(' + r.radius + ')'}>
            <circle r="1.13" fill="none" stroke="#82bed3" opacity=".45" strokeWidth=".035" />
            <circle r="1" fill="#61637b" stroke="#aabbd4" strokeWidth=".05" />
            <path d="M-.96 -.2L-.54 -.84L.19 -.89L.8 -.56L.95 .21L.3 .92L-.5 .79Z" fill="#938b9c" />
            <path d="M-.96 -.2L-.54 -.84L.19 -.89L-.05 .26Z" fill="#dbb49c" />
            <path d="M-.05 .26L.8 -.56L.95 .21L.3 .92L-.5 .79Z" fill="#524c69" />
          </g>
        ))}
        {signal.edges.map(([a, b]) => (
          <line key={b} x1={signal.nodes[a].x} y1={signal.nodes[a].z}
            x2={signal.nodes[b].x} y2={signal.nodes[b].z} stroke="#ffdc89" strokeWidth=".36" />
        ))}
        {gap && <line x1={gap.source.x} y1={gap.source.z} x2={gap.target.x} y2={gap.target.z}
          stroke="#ff8b79" strokeDasharray=".6 .45" strokeWidth=".4" />}
        <g transform={place(tower)}>
          <ellipse rx="2.9" ry="1.65" fill="#b8937f" stroke="#ecd5ad" strokeWidth=".15" />
          <path d="M-1 .5L-.6 -3H.6L1 .5Z" fill="#fff2d1" />
          <path d="M-.83 -.6H.83L.72 -1.6H-.72Z" fill="#d56240" />
          <path d="M-1 -2.9H1V-4L0 -4.6L-1 -4Z" fill="#f9b163" stroke="#192344" strokeWidth=".18" />
          <text y="-5.6">West Light</text>
        </g>
        {traffic && <g transform={place(traffic)}>
          <circle r={traffic.radius} fill="#fb8264" fillOpacity=".25" stroke="#ff9e86" strokeWidth=".15" />
          <path d="M-1 -2H1V1L0 2.5L-1 1Z" fill="#422f46" stroke="#ffcfab" strokeWidth=".15" />
          <path d="M-.68 -1.6H.68V-.9H-.68Z" fill="#fff0ca" />
          <path d="M-.62 -.47H.62V.74H-.62Z" fill="#e16e53" />
        </g>}
        <g transform={place(ferry)}>
          <path d="M-1.5 -2H1.5V1L0 3L-1.5 1Z" fill="#fda356" stroke="#182641" strokeWidth=".24" />
          <rect x="-1" y="-1.6" width="2" height="2.6" fill="#ffefd6" />
          <circle r=".65" fill={signal.received ? '#ffb345' : '#32304d'} />
          {chart.needsLookout && <g transform={'translate(.98 ' + (ready ? -.88 : 1.4) + ')'}>
            <circle r=".73" fill="#fa8562" stroke="#222744" strokeWidth=".13" />
            <circle cy="-.7" r=".5" fill="#ffdfaf" stroke="#222744" strokeWidth=".13" />
          </g>}
          <text y="-3.1">Ferry</text>
        </g>
        {plan.buoys.map((b, i) => (
          <g transform={place(b)} key={i}>
            {i === selected && <circle r="2.1" fill="none" stroke="#ff9755" strokeWidth=".34" />}
            <circle r="1.45" fill={signal.reached.has(i + 1) ? '#ffda82' : '#ffe8d4'} stroke="#1c2d46" strokeWidth=".23" />
            <text y=".62" className="bw-number">{i + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption>{reading}</figcaption>
    </figure>
  );
}

export function ChartRoom({ initial, onExit }: { initial: number; onExit: () => void }) {
  const [level, setLevel] = useState(initial);
  const [plans, setPlans] = useState(() => cases.map((_, i) => original(i)));
  const [cursor, setCursor] = useState(2);
  const [running, setRunning] = useState(false);
  const [issue, setIssue] = useState('');
  const [requireCoverage, setRequireCoverage] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const entry = cases[level];
  const plan = plans[level];
  const buoy = plan.buoys[entry.movable];
  const before = useMemo(() => evaluate(level, original(level)), [level]);
  const result = useMemo(() => evaluate(level, plan), [level, plan]);
  useEffect(() => { panel.current?.focus(); }, []);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setCursor(t => Math.min(trialDuration, +(t + 0.05).toFixed(2))), 50);
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => { if (cursor === trialDuration) setRunning(false); }, [cursor]);

  function change(next: Plan) {
    setRunning(false);
    setIssue('');
    setPlans(plans.map((p, i) => i === level ? next : p));
  }
  function move(p: Point) {
    if (!openWater(level, plan, p)) {
      setIssue('Choose open water inside the chart, clear of other buoys.');
      return;
    }
    if (buoy.x === p.x && buoy.z === p.z) { setIssue(''); return; }
    change({ ...plan, buoys: plan.buoys.map((b, i) => i === entry.movable ? p : b) });
  }
  function select(next: number) {
    setRunning(false);
    setIssue('');
    setCursor(2);
    setLevel(next);
    panel.current?.scrollTo(0, 0);
  }
  const strict = level === 1 && requireCoverage;
  const solved = result.turn !== null && (!strict || result.continuous);
  function feedback() {
    if (level === 1 && result.turn !== null) {
      const gap = result.bands.find(b => b.state === 'gap');
      if (!gap) return 'The signal held for all six seconds. This route meets both the reply and the coverage targets.';
      const length = time(gap.end - gap.begin);
      return strict
        ? 'Coverage failed. A ' + length + ' gap breaks the new requirement. Move the buoy farther from the coaster’s path.'
        : 'The reply meets the target, even with a ' + length + ' gap. Try requiring continuous contact on this same recording.';
    }
    if (solved) return entry.lesson;
    if (level === 2) return plan.call === null
      ? 'The radio worked throughout. No one was on the bridge.'
      : 'One second on watch is too late. Try calling sooner.';
    if (result.longest > 0) return 'The longest clear run was ' + time(result.longest)
      + '. Move buoy ' + (entry.movable + 1) + ' to keep the path open.';
    return 'No warning reached the ferry. Look for the dashed gap and check both ends of your new route.';
  }

  return (
    <section className="bw-chart" tabIndex={-1} ref={panel} aria-label="Chart room"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          // Escape belongs to this view. Do not resume the paused watch below it.
          e.stopPropagation();
          onExit();
        }
      }}>
      <div className="bw-logbook">
        <header>
          <h1>Chart room</h1>
          <GamesLink />
          <button onClick={onExit}>Exit chart</button>
        </header>
        <nav aria-label="Chart trials">
          {cases.map((item, i) => (
            <button key={item.name} aria-pressed={i === level} onClick={() => select(i)}>{item.name}</button>
          ))}
        </nav>
        <h2>{entry.question}</h2>
        <div className="bw-desk">
          <section aria-label="Your radio route">
            <MapView plan={plan} level={level} cursor={cursor} move={move} />
            {buoy ? (
              <>
                <p>Move buoy {entry.movable + 1} by tapping the water or using the buttons. The ring shows its range.</p>
                <div className="bw-shift">
                  {moves.map(([label, x, z]) => (
                    <button key={label} onClick={() => move({ x: buoy.x + x, z: buoy.z + z })}>{label}</button>
                  ))}
                </div>
                <span className="bw-problem" role="alert">{issue}</span>
              </>
            ) : (
              <>
                <p>Your cutter is alongside. Choose when to sound the horn and call the deckhand to the bridge.</p>
                <div className="bw-shift">
                  {calls.map(([call, label]) => (
                    <button key={label} aria-pressed={plan.call === call}
                      onClick={() => change({ ...plan, call })}>{label}</button>
                  ))}
                </div>
              </>
            )}
          </section>
          <section aria-label="Compare recordings" className="bw-recordings">
            <small>Trial record<span>{result.turn === null ? 'No reply' : 'Reply at ' + time(result.turn)}</span></small>
            <p>Get a reply in six seconds. The crew must be on watch with a signal for two seconds in a row.</p>
            {level === 1 && <label className="bw-criterion">
              <input type="checkbox" checked={requireCoverage} onChange={e => setRequireCoverage(e.target.checked)} />
              Also require signal for all 6 s
            </label>}
            <Recording name="Original" result={before} cursor={cursor} />
            <Recording name="Your route" result={result} cursor={cursor} />
            <div className="bw-key">
              <span><i className="bw-ready" />Crew + signal</span>
              {level === 2 ? <span><i className="bw-empty" />Radio only</span> : <span><i className="bw-gap" />No signal</span>}
            </div>
            <div className="bw-playback">
              <button onClick={() => {
                if (!running && cursor >= trialDuration) setCursor(0);
                setRunning(!running);
              }}>{running ? 'Pause' : cursor === trialDuration ? 'Replay' : 'Play'}</button>
              <input type="range" min="0" max={trialDuration} step="0.05" value={cursor}
                aria-label="Inspect trial time" aria-valuetext={time(cursor)}
                onChange={e => { setRunning(false); setCursor(Number(e.target.value)); }} />
              <time>{time(cursor)}</time>
            </div>
            <p role="status" className="bw-lesson">
              <strong>{result.turn === null ? '' : 'Reply at ' + time(result.turn) + '. '}</strong>{feedback()}
            </p>
            <div className="bw-steps">
              <button onClick={() => { change(original(level)); setCursor(2); if (level === 1) setRequireCoverage(false); }}>Reset trial</button>
              {solved && (level + 1 < cases.length
                ? <button className="bw-launch" onClick={() => select(level + 1)}>Try {cases[level + 1].name}</button>
                : <button className="bw-launch" onClick={onExit}>Finish practice</button>)}
            </div>
          </section>
        </div>
        <p className="bw-conditions">Both tests use the same vessel movements, starting four seconds into the crossing. The ferry stays on course for the recording. Practice leaves your watch unchanged.</p>
      </div>
    </section>
  );
}
