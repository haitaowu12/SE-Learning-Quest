import { useEffect, useMemo, useRef, useState } from 'react';
import {
  boardedAt,
  blank,
  change,
  conditions,
  costs,
  covers,
  descriptions,
  finding,
  initial,
  parseProgress,
  price,
  routes,
  runTrial,
  shifts,
  sign,
  simulate,
} from './service.ts';
import type { Condition, Plan, Progress } from './service.ts';
import { Journal, Modal, Timing } from './Journal.tsx';
import { Quay } from './Quay.tsx';
import './skyline.css';

const key = 'skyline.quay.v1:' + location.pathname.replace(/\/$/, '');
const temporary = 'Progress is held in this tab. Download the log before leaving.';
let session: { raw: string | null; data: Progress; notice: string } | null = null;
function load() {
  if (session?.notice) return session;
  let raw = null;
  try {
    raw = localStorage.getItem(key);
    return { data: raw ? parseProgress(raw) : blank(), raw, notice: '' };
  } catch {
    return {
      data: blank(),
      raw,
      notice: raw ? 'This browser has an unreadable log. It is preserved. ' + temporary : temporary,
    };
  }
}
function useMedia(query: string) {
  const [match, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => set(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return match;
}
const icons = {
  train: 'M5 18V6Q5 3 9 3H15Q19 3 19 6V18ZM5 11H19M9 14V15M15 14V15M8 18L5 22M16 18L19 22M7 21H17',
  ferry:
    'M3 13L12 9 21 13 18 18M6 18L3 13M6 11V6H18V11M10 6V3H14V6M12 9V16M2 21Q5 18 8 21Q11 18 14 21Q17 18 21 21',
  lift: 'M3 3H21V21H3ZM8 16V8M5 11L8 8 11 11M16 8V16M13 13L16 16 19 13',
  log: 'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
  games: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  help: 'M8 9C8 4 16 4 16 9Q16 11 13 12Q12 12 12 14M12 17V17.4M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z',
  edit: 'M4 16L17 3 21 7 8 20 3 21ZM14 6L18 10',
  check: 'M4 12L10 18 21 5',
  play: 'M7 4L20 12 7 20Z',
  pause: 'M8 5V19M16 5V19',
  ticket: 'M3 5H21V9A3 3 0 0 0 21 15V19H3V15A3 3 0 0 0 3 9ZM15 5V7M15 11V13M15 17V19',
  again: 'M3 12A9 9 0 1 1 6 19M3 5V12H10',
  sound: 'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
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
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
type Panel =
  | 'Pier arrivals'
  | 'More games'
  | 'Shift log'
  | 'How to play'
  | 'Step-free route'
  | 'Start over?'
  | 'Shift complete'
  | 'All shifts complete';
const games = [
  ['#breakwater', 'Breakwater', 'Sail the radio relay or chart a path around a moving ship.'],
  ['#adventure', 'Asterfall', 'Search the lantern house and find the people a warning missed.'],
  ['#episodes', 'Coffee Lab & Harbour Line', 'Test the morning queue and take charge of a rail upgrade.'],
  ['#classic', 'Classic RPG', 'Rebuild a warning network across 24 quests.'],
  [
    'https://asterfall.web.app/signal-floor/',
    'Signal Floor',
    'Guide two rooms through one shared task. For groups of 3–18.',
  ],
];
export default function Skyline() {
  const [seed] = useState(load);
  const [s, set] = useState(seed.data);
  const [notice, setNotice] = useState(seed.notice);
  const raw = useRef(seed.raw);
  const done = s.signed.length === shifts.length;
  const i = Math.min(s.signed.length, shifts.length - 1);
  const shift = shifts[i],
    work = done ? s.signed[i] : s.work,
    p = work.plan;
  const [panel, show] = useState<Panel | null>(done ? 'All shifts complete' : null);
  const [test, choose] = useState<Condition>(() =>
    s.joint ? 'combined' : (work.trials.at(-1) ?? shift.tests[0]),
  );
  const t = useMemo(() => simulate(i, p, test), [i, p, test]);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 680px)');
  const [time, seek] = useState<number | null>(() =>
    work.trials.includes(test) || s.joint ? t.finish : null,
  );
  const [playing, play] = useState(false);
  const [note, tell] = useState('');
  const [sound, enable] = useState(true);
  const audio = useRef<AudioContext | null>(null);
  const run = useRef<HTMLButtonElement>(null);
  const tested = test === 'combined' ? !!s.joint : work.trials.includes(test);
  const progress = time ?? 0,
    end = progress >= t.finish,
    inFlight = time !== null && !end;
  const completed = useMemo(() => covers(i, work), [i, work]);
  const remaining = shift.budget - price(p);
  const old = useMemo(
    () => (!done && s.previous?.trials.includes(test) ? simulate(i, s.previous.plan, test) : null),
    [i, done, s.previous, test],
  );
  const pending = shift.tests.find((c) => !work.trials.includes(c));
  function save(data: Progress) {
    let msg = notice;
    if (!msg)
      try {
        if (localStorage.getItem(key) !== raw.current) msg = 'Another tab changed the log. ' + temporary;
        else {
          const next = JSON.stringify(data);
          localStorage.setItem(key, next);
          raw.current = next;
        }
      } catch {
        msg = temporary;
      }
    session = { raw: raw.current, data, notice: msg };
    setNotice(msg);
    set(data);
  }
  function tone(hz: number, duration = 0.21) {
    if (!sound) return;
    try {
      const ac = (audio.current ??= new AudioContext());
      void ac.resume().catch(() => {});
      const osc = ac.createOscillator(),
        gain = ac.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.00001, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, ac.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.00001, ac.currentTime + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + duration + 0.01);
    } catch {
      /* Sound is optional. */
    }
  }
  useEffect(
    () => () => {
      void audio.current?.close().catch(() => {});
    },
    [],
  );
  function finish() {
    seek(t.finish);
    play(false);
    if (!done) save(runTrial(s, test));
    else if (test === 'combined') save({ ...s, joint: true });
    tone(t.passed ? 830 : 208, 0.44);
  }
  useEffect(() => {
    if (!playing) return;
    // Playback follows the active clock, even if a slow display skips frames.
    // Starting a fresh anchor on resume excludes time in a hidden tab.
    const start = performance.now();
    let frame = 0;
    let now = progress;
    const tick = (stamp: number) => {
      const before = now;
      now = progress + Math.max(0, stamp - start) * 0.012;
      if (now >= t.finish || reduced) {
        finish();
        return;
      }
      if (before < t.arrival && now >= t.arrival) tone(659);
      if (before < t.departure && now >= t.departure) tone(146, 0.56);
      seek(now);
      frame = requestAnimationFrame(tick);
    };
    function blur() {
      if (document.hidden) play(false);
    }
    document.addEventListener('visibilitychange', blur);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', blur);
    };
  }, [playing, reduced, sound]);
  function open(view: Panel) {
    play(false);
    show(view);
  }
  function select(c: Condition) {
    play(false);
    tell('');
    choose(c);
    seek((c === 'combined' ? s.joint : work.trials.includes(c)) ? simulate(i, p, c).finish : null);
  }
  function edit(patch: Partial<Plan>) {
    if (done || playing) return;
    const plan = { ...p, ...patch };
    const n = change(s, plan);
    if (price(plan) > shift.budget) {
      tell('No tickets left for that change. Undo a setting to free some.');
      return;
    }
    if (n === s) return;
    save(n);
    play(false);
    seek(null);
    tone(420, 0.12);
    tell(work.trials.length ? 'Plan changed. Run the required trips again.' : '');
  }
  function toggle() {
    tell('');
    if (playing) {
      play(false);
      return;
    }
    if (reduced) {
      finish();
      return;
    }
    if (!inFlight) seek(0);
    tone(494);
    play(true);
  }
  function next(reset = false) {
    const data = reset ? blank() : sign(s);
    save(data);
    show(data.signed.length === shifts.length ? 'All shifts complete' : null);
    play(false);
    tell('');
    seek(null);
    choose(shifts[data.signed.length]?.tests[0] ?? test);
    requestAnimationFrame(() => {
      run.current?.focus({ preventScroll: true });
      document.querySelector('.sk-main')?.scrollTo(0, 0);
    });
  }
  const boarding = boardedAt(t, progress);
  const joint = test === 'combined';
  const info =
    note ||
    (end
      ? finding(t)
      : inFlight
        ? progress < t.arrival
          ? 'The train is approaching Asterfall Quay.'
          : progress >= t.departure
            ? 'The ferry has left the pier.'
            : t.last === null
              ? 'The step-free route is closed.'
              : boarding === t.total
                ? 'Everyone is aboard. Waiting to sail.'
                : progress >= t.arrival + 28
                  ? 'Check the last riders on the step-free route.'
                  : 'Watch both groups make the transfer.'
        : conditions[test].brief);
  const status = done
    ? 'Off duty'
    : end
      ? t.passed
        ? 'Trip passed'
        : t.bus
          ? 'Missed ferry'
          : 'Missed bus'
      : inFlight
        ? playing
          ? 'On the move'
          : 'Paused'
        : 'Ready to test';
  function stepper(id: 'early' | 'hold', label: string, icon: 'train' | 'ferry') {
    const value = p[id];
    return (
      <div className="sk-dial">
        <span>
          <Icon name={icon} />
          {label}
        </span>
        <div>
          <button
            aria-label={'Decrease ' + label.toLowerCase()}
            disabled={!value || playing || done}
            onClick={() => edit({ [id]: value - 10 })}
          >
            −
          </button>
          <strong>{value} s</strong>
          <button
            aria-label={'Increase ' + label.toLowerCase()}
            disabled={value === 20 || playing || done || remaining === 0}
            onClick={() => edit({ [id]: value + 10 })}
          >
            +
          </button>
        </div>
      </div>
    );
  }
  const reports = done ? [...shift.tests, 'combined' as const] : shift.tests;
  function jointTrial() {
    show(null);
    choose('combined');
    tell('');
    seek(s.joint ? simulate(3, p, 'combined').finish : null);
    play(false);
    requestAnimationFrame(() => run.current?.focus({ preventScroll: true }));
  }
  const reviewing = done && end;
  const signLabel = i === shifts.length - 1 ? 'Finish shifts' : 'Sign off shift';
  return (
    <main className={'sk-main sk-stage-' + i} aria-label="Skyline transfer game">
      <div className="sk-frame">
        <header className="sk-nav">
          <div className="sk-logo">
            <svg viewBox="0 0 48 36" width="45" height="34" fill="none" aria-hidden="true">
              <path fill="#ffb759" d="M0 26L16 3l7 10L32 0l16 26H36L31 14l-3 6 4 6H20l-5-9-6 9Z" />
              <path stroke="#93dfe4" strokeWidth="3" d="M4 31h40M14 35h20" />
            </svg>
            Skyline
          </div>
          <button onClick={() => open('More games')} aria-label="More games">
            <Icon name="games" />
            <span>Games</span>
          </button>
          <div className="sk-space" />
          <button onClick={() => open('Shift log')} aria-label="Shift log">
            <Icon name="log" />
            <span>Shift log</span> {s.signed.length}/4
          </button>
          <button
            onClick={() => {
              enable(!sound);
            }}
            aria-label={sound ? 'Mute sound' : 'Enable sound'}
          >
            <Icon name={sound ? 'sound' : 'mute'} />
          </button>
          <button onClick={() => open('How to play')} aria-label="How to play">
            <Icon name="help" />
          </button>
        </header>
        <section className="sk-scene" aria-label="Asterfall Quay">
          <div className="sk-heading">
            <small>Shift 0{i + 1} / 04 &nbsp; · &nbsp; Asterfall Quay</small>
            <h1>{joint ? 'The double failure' : shift.title}</h1>
            <p>{joint ? 'Test the signed plan when ice and a lift outage coincide.' : shift.goal}</p>
          </div>
          <div className="sk-art">
            <Quay trial={t} time={time} small={small} />
            <div className="sk-labels">
              <button
                disabled={playing || done}
                className="sk-train"
                onClick={() => edit({ early: p.early === 20 ? 0 : p.early + 10 })}
                aria-label="Cycle train advance"
              >
                <Icon name="train" />
                Train {t.arrival} s
              </button>
              <button
                disabled={playing || done}
                className="sk-boat"
                onClick={() => edit({ hold: p.hold === 20 ? 0 : p.hold + 10 })}
                aria-label="Cycle ferry hold"
              >
                <Icon name="ferry" />
                Ferry {t.departure} s
              </button>
              <button
                disabled={playing || done}
                className="sk-lift"
                onClick={() => open('Step-free route')}
                aria-label="Change step-free route on map"
              >
                <Icon name="lift" />
                {t.last === null ? 'Closed' : routes[p.route]}
              </button>
            </div>
          </div>
        </section>
        <section className="sk-console" aria-label="Transfer desk">
          <div className="sk-strip">
            <div className="sk-clock">
              <b>{Math.floor(progress)}</b> s
            </div>
            <div className="sk-line">
              <div style={{ width: (100 * progress) / t.finish + '%' }} />
              <i style={{ left: (100 * t.arrival) / t.finish + '%' }} title="Train arrives" />
              <i style={{ left: (100 * t.departure) / t.finish + '%' }} title="Ferry departs" />
              {tested &&
                t.parties.map((g, j) =>
                  g.ready === null ? null : (
                    <b
                      key={j}
                      style={{ left: (100 * g.ready) / t.finish + '%' }}
                      title={'At pier · ' + g.ready + ' s'}
                    />
                  ),
                )}
              <input
                aria-label="Replay clock"
                type="range"
                min={0}
                max={t.finish}
                step=".1"
                value={progress}
                disabled={!tested}
                onChange={(e) => {
                  play(false);
                  seek(+e.target.value);
                  tell('');
                }}
              />
            </div>
            <strong>
              {boarding}/{t.total} aboard
            </strong>
            {inFlight ? (
              <button onClick={finish}>Skip</button>
            ) : tested ? (
              <button
                onClick={() => {
                  seek(0);
                  tell('');
                  play(!reduced);
                }}
                aria-label="Replay trip"
              >
                <Icon name="again" />
              </button>
            ) : null}
          </div>
          <div className="sk-desk">
            <div className="sk-report">
              <div className="sk-conditions">
                {shift.tests.length === 1 ? (
                  <small className={end ? (t.passed ? 'sk-pass' : 'sk-miss') : ''}>{status}</small>
                ) : (
                  reports.map((c) => (
                    <button key={c} disabled={playing} onClick={() => select(c)} aria-pressed={test === c}>
                      {(c === 'combined' ? s.joint : work.trials.includes(c)) &&
                        (simulate(i, p, c).passed ? '✓ ' : '× ')}
                      {conditions[c].name}
                    </button>
                  ))
                )}
                <button
                  className="sk-cost"
                  onClick={() => open('How to play')}
                  aria-label={remaining + ' tickets left. How to play'}
                >
                  <Icon name="ticket" />
                  {remaining} left
                </button>
              </div>
              <p role="status">{info}</p>
              {!end && !inFlight && i === 0 && (
                <div className="sk-note">
                  Run the trip, then adjust the timing. Each 10 s costs one ticket.
                </div>
              )}
              {end && (
                <div className="sk-note">
                  <button className="sk-times" onClick={() => open('Pier arrivals')}>
                    {old
                      ? 'Previous ' + old.aboard + '/' + old.total + ' · Compare trips'
                      : 'Pier arrivals · Stairs ' +
                        (t.arrival + 28) +
                        ' s · Step-free ' +
                        (t.last === null ? 'blocked' : t.last + ' s')}{' '}
                  </button>
                </div>
              )}
              {i > 0 && !done && !end && !inFlight && (
                <div className="sk-note">Test every tab on one plan. Ferry hold limit · 10 s</div>
              )}
            </div>
            <div className="sk-adjust">
              {stepper('early', 'Train advance', 'train')}
              <div className="sk-dial sk-choice">
                <span>
                  <Icon name="lift" />
                  Step-free route
                </span>
                <button disabled={playing || done} onClick={() => open('Step-free route')}>
                  {routes[p.route]} <Icon name="edit" />
                </button>
              </div>
              {stepper('hold', 'Ferry hold', 'ferry')}
            </div>
            <div className="sk-submit">
              <button
                ref={run}
                className="sk-primary"
                onClick={
                  reviewing
                    ? () => open('All shifts complete')
                    : end && completed
                      ? () => open('Shift complete')
                      : end && t.passed && pending
                        ? () => select(pending)
                        : toggle
                }
              >
                <Icon name={reviewing || (end && completed) ? 'check' : playing ? 'pause' : 'play'} />
                {reviewing
                  ? 'Review shifts'
                  : end && completed
                    ? signLabel
                    : end && t.passed && pending
                      ? 'Next trial'
                      : playing
                        ? 'Pause'
                        : inFlight
                          ? 'Resume'
                          : end
                            ? 'Run again'
                            : 'Run trip'}
              </button>
              {!done && (
                <button
                  className="sk-reset"
                  disabled={playing}
                  onClick={() => {
                    edit(initial);
                    seek(null);
                    tell('Base timetable selected.');
                  }}
                >
                  Base timetable
                </button>
              )}
            </div>
          </div>
          {notice && <p className="sk-warning">{notice}</p>}
        </section>
      </div>
      {panel && (
        <Modal title={panel} close={() => show(null)}>
          {panel === 'Pier arrivals' && (
            <Timing
              trial={t}
              previous={old}
              inspect={(second) => {
                show(null);
                seek(second);
              }}
            />
          )}
          {panel === 'More games' && (
            <nav>
              {games.map(([url, name, desc]) => (
                <a key={url} href={url}>
                  <strong>{name}</strong>
                  <span>{desc}</span>
                </a>
              ))}
            </nav>
          )}
          {panel === 'Step-free route' && (
            <>
              <p>
                Four riders take the stairs in 28 s. The rest need step-free access. Times start when the
                train arrives.
              </p>
              <p>
                Choose a route for {shift.budget - (p.hold + p.early) / 10} available tickets. Changing routes
                refunds the previous one.
              </p>
              {routes.slice(0, shift.options).map((r, index) => (
                <button
                  key={r}
                  className="sk-option"
                  aria-pressed={index === p.route}
                  disabled={costs[index] > remaining + costs[p.route]}
                  onClick={() => {
                    edit({ route: index });
                    show(null);
                  }}
                >
                  <strong>
                    {r} · {costs[index]} tickets
                  </strong>
                  <span>{descriptions[index]}</span>
                </button>
              ))}
              {i === 3 && (
                <p>
                  The combined route costs three tickets. Its ramp takes 48 s. Its lift takes 30 s for the
                  first pair and 54 s for the second.
                </p>
              )}
            </>
          )}
          {panel === 'How to play' && (
            <>
              <h3>Meet the ferry</h3>
              <p>
                Run a trip. Watch the orange group take the stairs in 28 seconds. The turquoise group needs
                step-free access. Check the last arrival against sailing time. Arriving on the second of
                departure counts.
              </p>
              <h3>Change one thing</h3>
              <p>
                Tap a vehicle label or use the controls below. One ticket moves the train 10 seconds earlier
                or holds the ferry 10 seconds longer. Reduce a setting to get tickets back. Tap the route to
                change the transfer.
              </p>
              <p>
                After the first shift, holding over 10 seconds breaks the onward bus connection. Test each
                listed condition with the same plan. A change retires its results. The shift log keeps the
                previous trial for comparison.
              </p>
              <h3>Replay a trip</h3>
              <p>
                Drag the clock after a run. Yellow marks show train arrival and sailing. Blue marks show
                riders reaching the pier. The clock runs at 12× speed. With reduced motion, use the slider to
                inspect each instant.
              </p>
              <p>
                This fictional exercise uses fixed transfer times, paired lift loads and a bus that waits for
                no one.
              </p>
            </>
          )}
          {panel === 'Shift complete' && (
            <>
              <small>{shift.skill}</small>
              <h3>{shift.title}</h3>
              {shift.tests.map((c) => {
                const trial = simulate(i, p, c);
                return (
                  <p key={c}>
                    {conditions[c].name} · {trial.aboard} aboard · {trial.margin} s spare
                  </p>
                );
              })}
              <p>{shift.lesson}</p>
              <p>
                <em>{shift.question}</em>
              </p>
              <button className="sk-primary" onClick={() => next()}>
                {i === 3 ? 'File final log' : 'Start shift ' + (i + 2)}
              </button>
            </>
          )}
          {panel === 'All shifts complete' && (
            <>
              <h3>Four shifts, seven crossings</h3>
              <p>
                The island bus kept its connections. Your winter plan covered a lift outage, ice and a late
                train in separate trials.
              </p>
              {s.joint ? (
                <article>
                  <small>Beyond the agreed tests</small>
                  <p>
                    When both routes failed together, only the four stair users boarded. Limit the service
                    promise to the tested conditions. A winter service that covers both faults would need
                    another step-free option.
                  </p>
                </article>
              ) : (
                <>
                  <p>If the ramp freezes while the lifts are out, who still has a way down?</p>
                  <button className="sk-primary" onClick={jointTrial}>
                    Test both at once
                  </button>
                </>
              )}
              <div className="sk-actions">
                <button onClick={() => show('Shift log')}>View shift log</button>
                <a href="#breakwater">Play Breakwater</a>
              </div>
            </>
          )}
          {panel === 'Shift log' && <Journal s={s} storage={notice} reset={() => show('Start over?')} />}
          {panel === 'Start over?' && (
            <>
              <p>Replace this Skyline run and all its shift results? You can download the log first.</p>
              <div className="sk-actions">
                <button onClick={() => show('Shift log')}>Keep playing</button>
                <button onClick={() => next(true)}>Restart Skyline</button>
              </div>
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
