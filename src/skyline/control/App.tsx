import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  capacity,
  clock,
  shifts,
  readSave,
  persist,
  run,
  evidence,
  routeBlock,
  loadTrain,
  record,
  journey,
  onSide,
  sum,
} from './model.ts';
import type { Route, Side, Save, Action } from './model.ts';
import { approach, Sheet, Rules, Demand, Orders, Report, Roster, PromiseList } from './Review.tsx';
import Channel from './Channel.tsx';
import './control.css';

const icons = {
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  back: 'M5 12H20M11 6L5 12L11 18',
  help: 'M8 9C8 4 16 4 16 9Q16 11 13 12Q12 12 12 14M12 17V17.4M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z',
  trains: 'M5 18V6Q5 3 9 3H15Q19 3 19 6V18ZM5 11H19M9 14V15M15 14V15M8 18L5 22M16 18L19 22M7 21H17',
  log: 'M4 4H20V20H4ZM8 8H16M8 12H16M8 16H12',
  play: 'M6 4L19 12 6 20Z',
  pause: 'M8 5V19M16 5V19',
  undo: 'M8 4L3 9L8 14M4 9H15A5 5 0 1 1 15 19H9',
  skip: 'M4 5L14 12L4 19ZM18 5V19',
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function useMedia(query: string) {
  const [match, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const update = () => set(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return match;
}
function Motion(props: Omit<Parameters<typeof Channel>[0], 'time'> & { review: boolean; live: boolean }) {
  const { state, review, live } = props;
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [time, seek] = useState(state.time);
  const last = useRef(state.time);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = state.time;
    if (reduced || state.time !== from + 1 || (review && !live)) {
      seek(state.time);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const draw = (stamp: number) => {
      const progress = Math.max(0, Math.min(1, (stamp - start) / (live ? 1850 : 610)));
      seek(from + progress);
      if (progress < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [state.time, review, reduced, live]);
  return <Channel {...props} time={time} />;
}

type Panel =
  | 'Choose a shift'
  | 'How to play'
  | 'Passenger waves'
  | 'Dispatch log'
  | 'Shift complete'
  | 'Revise the plan'
  | 'Restart shift?';
export default function Control() {
  const [seed] = useState(readSave);
  const [save, setSave] = useState(seed.data);
  const [local, setLocal] = useState(seed.local);
  const prior = useRef(seed.raw);
  const [route, choose] = useState<Route>('Bridge');
  const [priority, prefer] = useState(false);
  const [live, play] = useState(false);
  const [cursor, seek] = useState<number | null>(null);
  const [panel, show] = useState<Panel | null>(null);
  const small = useMedia('(max-width: 885px)');
  const i = save.index,
    m = shifts[i],
    a = save.records[i];
  const reviewing = cursor !== null;
  const orders = useMemo(() => (cursor === null ? a.orders : a.orders.slice(0, cursor)), [a, cursor]);
  const state = useMemo(() => run(m, orders), [m, orders]);
  const e = evidence(m, state),
    t = state.time,
    closed = t === m.duration;
  const finishedBoarding = !e.pending && !e.due,
    free = state.ready.filter((x) => x <= t).length;
  const future = m.waves.filter((w) => w.at > t);
  const blocker = routeBlock(m, state, route);
  const completed = save.records.filter((x) => x.best).length;
  const reportTitle = e.pass ? 'Shift complete' : 'Revise the plan';
  const head = useRef<HTMLHeadingElement>(null);
  const pause = () => play(false);
  function write(data: Save) {
    const saved = persist(data, local, prior.current);
    setLocal(saved);
    if (saved) prior.current = JSON.stringify(data);
    setSave(data);
  }
  function open(panel: Panel) {
    pause();
    show(panel);
  }
  function go(index: number) {
    write({ ...save, index });
    seek(null);
    pause();
    prefer(false);
    choose('Bridge');
    show(null);
    requestAnimationFrame(() => head.current?.focus());
  }
  function turn(order: Action) {
    if (closed || reviewing) return;
    const list = [...orders, order];
    write(record(save, list));
    if (list.length === m.duration) pause();
  }
  function wait() {
    pause();
    if (reviewing) {
      seek(Math.min(t + 1, a.orders.length));
      return;
    }
    turn(null);
  }
  function jump() {
    pause();
    write(record(save, [...orders, ...Array<Action>(m.duration - t).fill(null)]));
  }
  function resumeFrom(minute: number) {
    if (minute < a.orders.length) write(record(save, a.orders.slice(0, minute)));
    seek(null);
    pause();
    show(null);
  }
  function review() {
    seek(0);
    pause();
    show(null);
  }
  function pick(r: Route) {
    if (!reviewing && !closed) choose(r);
    else open('Dispatch log');
  }
  function toReport() {
    if (closed && !reviewing) open(reportTitle);
  }
  useEffect(() => {
    if (!live) return;
    const blur = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', blur);
    const id = setTimeout(() => {
      if (reviewing) {
        seek(Math.min(t + 1, a.orders.length));
        if (t + 1 >= a.orders.length) pause();
      } else turn(null);
    }, 2200);
    return () => {
      clearTimeout(id);
      document.removeEventListener('visibilitychange', blur);
    };
  }, [live, save, cursor]);
  useEffect(() => {
    if (closed && !reviewing) {
      const id = setTimeout(() => show((current) => current ?? reportTitle), 700);
      return () => clearTimeout(id);
    }
  }, [closed, i, reviewing, reportTitle]);
  function platform(side: Side) {
    const queue = onSide(state.queue, side);
    const { load } = loadTrain(state.queue, side, priority);
    const eta = t + journey[route];
    const next = future.find((w) => w.side === side);
    const hold = !queue.length
      ? 'Empty platform'
      : !free
        ? 'No set until ' + clock(m, Math.min(...state.ready))
        : blocker;
    const late = sum(load.filter((w) => w.due < eta));
    const first = load.length ? Math.min(...load.map((w) => w.due)) : null;
    const waiting = sum(queue.filter((w) => w.ferry));
    return (
      <div className={'bc-platform bc-' + side}>
        <div className="bc-due">
          <span>
            {first === null
              ? 'No riders'
              : (waiting ? '◆ ' + waiting + ' · ' : '') + 'Due ' + clock(m, first)}
          </span>
          <span>{next ? '+' + next.count + ' at ' + clock(m, next.at) : 'No more waves'}</span>
        </div>
        <button disabled={!!hold} onClick={() => turn({ side, route, priority })} aria-label={'Send ' + side}>
          <span>Send {side}</span>
          <b>{sum(load)}</b>
        </button>
        <div className={'bc-estimate' + (late && !hold ? ' bc-warn' : '')}>
          {hold ?? 'Arrive ' + clock(m, eta) + (late ? ' · ' + late + ' late' : ' · On time')}
        </div>
      </div>
    );
  }
  return (
    <main className="bc-main" aria-label="Skyline Bridge Control">
      <div className="bc-shell">
        <header className="bc-head bc-wrap">
          <a href="#skyline" title="Back to Skyline" className="bc-brand">
            <Icon name="back" /> Skyline
          </a>
          <span className="bc-name">Bridge Control</span>
          <span className="bc-spacer" />
          <button aria-label="Choose a shift" onClick={() => open('Choose a shift')}>
            <Icon name="grid" />
            <span>Shifts</span>
            {completed}/{shifts.length}
          </button>
          <button aria-label="Dispatch log" onClick={() => open('Dispatch log')}>
            <Icon name="log" />
            <span>Log</span>
          </button>
          <button aria-label="How to play" onClick={() => open('How to play')}>
            <Icon name="help" />
          </button>
        </header>
        <div className="bc-shift bc-wrap">
          <div>
            <small>
              {small ? 'Bridge Control' : 'Asterfall Sound'} · 0{i + 1} / 05
            </small>
            <h1 ref={head} tabIndex={-1}>
              {m.title}
            </h1>
          </div>
          <div className="bc-ledger">
            <p>{m.assignment}</p>
            <div className="bc-goals">
              <span>Goal · {m.goal} on time</span>
              {!!e.needed && (
                <span>
                  ◆ {e.ferry}/{e.needed} ferry
                </span>
              )}
              {m.minimum && (
                <span>
                  N {e.north} · S {e.south}
                </span>
              )}
              {m.closed && (
                <span>
                  Work {clock(m, m.closed[0])}–{clock(m, m.closed[1])}
                </span>
              )}
            </div>
          </div>
          <button onClick={() => open('Passenger waves')} className="bc-waves" aria-label="Passenger waves">
            <Icon name="log" />
            Waves
          </button>
        </div>
        <Motion
          key={i}
          i={i}
          m={m}
          state={state}
          route={reviewing ? (a.orders[t]?.route ?? 'Bridge') : route}
          change={pick}
          small={small}
          total={e.total}
          manifest={() => open('Passenger waves')}
          live={live}
          review={reviewing}
        />
        <div className="bc-console bc-wrap">
          <section className="bc-clock" aria-label="Playback">
            <b>{clock(m, t)}</b>
            <div className="bc-axis">
              {m.closed && (
                <div
                  className="bc-out"
                  style={{
                    left: (100 * m.closed[0]) / m.duration + '%',
                    width: (100 * (m.closed[1] - m.closed[0])) / m.duration + '%',
                  }}
                />
              )}
              <div className="bc-filled" style={{ width: (100 * t) / m.duration + '%' }} />
              {m.waves.map((w, j) => (
                <i
                  className={'bc-dot bc-' + w.side}
                  key={j}
                  style={{ left: (w.at * 100) / m.duration + '%' }}
                />
              ))}
              <div className="bc-marker" style={{ left: (t * 100) / m.duration + '%' }} />
            </div>
            <span className="bc-end">{clock(m, m.duration)}</span>
            <div className="bc-controls">
              {!reviewing && !closed && (
                <button
                  onClick={() => resumeFrom(t - 1)}
                  disabled={!t}
                  aria-label="Undo minute"
                  title="Undo one minute"
                >
                  <Icon name="undo" />
                </button>
              )}
              {(!closed || reviewing) && (
                <button
                  onClick={wait}
                  disabled={reviewing && t === a.orders.length}
                  aria-label={reviewing ? 'Next minute' : 'Wait one minute'}
                >
                  <Icon name="skip" />
                  {reviewing ? 'Step' : 'Wait 1'}
                </button>
              )}
              {(!closed || reviewing) && (
                <button
                  className="bc-main-action"
                  disabled={reviewing && t === a.orders.length}
                  onClick={() => play(!live)}
                  aria-label={live ? 'Pause clock' : 'Run clock'}
                >
                  <Icon name={live ? 'pause' : 'play'} />
                  {live ? 'Pause' : 'Run'}
                </button>
              )}
              {closed && !reviewing && (
                <button className="bc-main-action" onClick={toReport}>
                  View report
                </button>
              )}
            </div>
          </section>
          {!closed && !reviewing && (
            <>
              <section aria-label="Dispatch desk" className="bc-desk">
                <div className="bc-available">
                  <div className="bc-stock">
                    <Icon name="trains" /> {free}/{m.sets} sets ready · {capacity} seats
                    {!!e.needed && (
                      <button
                        aria-pressed={priority}
                        onClick={() => prefer(!priority)}
                        className="bc-priority"
                      >
                        ◆ Ferry first · {priority ? 'On' : 'Off'}
                      </button>
                    )}
                  </div>
                  <p role="status">{approach(m, orders, state)}</p>
                </div>
                {finishedBoarding ? (
                  <button className="bc-main-action bc-finish" onClick={jump}>
                    Run to close
                  </button>
                ) : (
                  <>
                    {platform('North')}
                    {platform('South')}
                  </>
                )}
              </section>
              <div className="bc-foot">
                <span>
                  {e.pending} waiting · {e.riding} riding · {e.late} late
                </span>
                <button onClick={review} disabled={!t}>
                  Replay
                </button>
                <button onClick={() => open('Restart shift?')} disabled={!t}>
                  Restart
                </button>
              </div>
            </>
          )}
          {reviewing && (
            <section className="bc-scrub">
              <label>
                Review minute {t} of {a.orders.length}
                <input
                  aria-label="Replay minute"
                  type="range"
                  min="0"
                  max={a.orders.length}
                  step="1"
                  value={t}
                  onChange={(ev) => {
                    pause();
                    seek(Number(ev.target.value));
                  }}
                />
              </label>
              <p role="status">
                {t === a.orders.length
                  ? 'End of recording'
                  : a.orders[t]
                    ? 'At ' +
                      clock(m, t) +
                      ' · ' +
                      a.orders[t]?.side +
                      ' by ' +
                      a.orders[t]?.route +
                      (a.orders[t]?.priority ? ' · Ferry first' : '')
                    : 'Waited at ' + clock(m, t)}
              </p>
              <div className="bc-actions">
                <button
                  className="bc-main-action"
                  disabled={t >= a.orders.length}
                  onClick={() => resumeFrom(t)}
                >
                  Take over here
                </button>
                <button
                  onClick={() => {
                    pause();
                    seek(null);
                  }}
                >
                  Exit replay
                </button>
              </div>
            </section>
          )}
          {closed && !reviewing && (
            <section className="bc-summary">
              <div>
                <small>{reportTitle}</small>
                <p>
                  {e.total} on time · {e.late} late · {e.pending} left behind
                </p>
              </div>
              <div className="bc-actions">
                <button onClick={review}>Review decisions</button>
                <button onClick={() => resumeFrom(0)}>Try again</button>
              </div>
            </section>
          )}
          {!local && <p className="bc-info">Saving in this tab only. Stored data stays untouched.</p>}
        </div>
      </div>
      {panel && (
        <Sheet key={panel} title={panel} close={() => show(null)}>
          {panel === 'Choose a shift' && <Roster active={i} select={go} records={save.records} />}
          {panel === 'How to play' && (
            <>
              <PromiseList m={m} />
              <Rules m={m} />
            </>
          )}
          {panel === 'Passenger waves' && <Demand m={m} state={state} />}
          {panel === 'Dispatch log' && (
            <>
              <PromiseList m={m} />
              <p>
                {e.total} on time · {e.north} North · {e.south} South · {e.late} late
              </p>
              {e.needed > 0 && (
                <p>
                  {e.ferry} of {e.needed} ferry riders on time.
                </p>
              )}
              {!reviewing && a.orders.length > 0 && <button onClick={review}>Review decisions</button>}
              <Orders m={m} state={state} />
            </>
          )}
          {(panel === 'Shift complete' || panel === 'Revise the plan') && (
            <Report
              m={m}
              state={state}
              attempt={a}
              restart={() => resumeFrom(0)}
              inspect={review}
              next={() => (i + 1 < shifts.length ? go(i + 1) : open('Choose a shift'))}
            />
          )}
          {panel === 'Restart shift?' && (
            <>
              <p>Clear this shift’s open orders? Your other shifts and best result will stay.</p>
              <div className="bc-actions">
                <button onClick={() => show(null)}>Cancel</button>
                <button onClick={() => resumeFrom(0)}>Clear orders</button>
              </div>
            </>
          )}
        </Sheet>
      )}
    </main>
  );
}
