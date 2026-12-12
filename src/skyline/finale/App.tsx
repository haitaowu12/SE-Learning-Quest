import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { allowance, cases, equal, lawful, reference, requirement, run, stamp } from './model.ts';
import type { Plan, Result } from './model.ts';
import { load as loadQuay } from '../save.ts';
import { load, observe, revise, save, sign } from './progress.ts';
import { routes } from '../service.ts';
import { Bay } from './Bay.tsx';
import './ticket.css';

function imported() {
  try {
    const s = loadQuay().data;
    const i = Math.min(2, s.signed.length - 1);
    return i < 0 ? undefined : { name: 'Quay shift ' + (i + 1), plan: s.signed[i].plan };
  } catch {
    return undefined;
  }
}

function Panel({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="tt-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2 id="tt-title">{title}</h2>
        <button onClick={close} aria-label="Close">
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}

function Options({
  title,
  labels,
  active,
  set,
  disabled,
}: {
  title: string;
  labels: string[];
  active: number;
  set: (n: number) => void;
  disabled?: (n: number) => boolean;
}) {
  return (
    <div role="group" aria-label={title} className="tt-options">
      <b>{title}</b>
      <div>
        {labels.map((s, i) => (
          <button key={i} disabled={disabled?.(i)} aria-pressed={i === active} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function phase(r: Result, t: number) {
  const last = r.last;
  if (t < last.leave) return 'Four visitors are waiting for the next local train.';
  if (t < last.rail) return 'The last visitors are riding the feeder to Quay.';
  if (t < last.rail + 60) return 'Leave one minute to change trains at Quay.';
  if (t < last.depart)
    return t < r.first.depart
      ? 'The group waits at North platform.'
      : 'Four visitors are waiting for the relief shuttle.';
  if (t < last.pier)
    return 'The last visitors are on the ' + (last.route === 'Loop' ? 'coastal loop.' : 'bridge service.');
  if (t < last.pier + r.check) return 'Ticket and security checks add ' + r.check + ' seconds.';
  if (t < last.doors) return 'Visitors head to the stairs and lifts.';
  if (t < last.ready)
    return t >= r.sailing
      ? 'The ferry has sailed. Check the last pair.'
      : 'Four riders take the stairs. Four need the lift.';
  return 'The last pair reached the pier.';
}
function margin(r: Result) {
  return Math.abs(r.margin) + ' s ' + (r.margin < 0 ? 'late' : 'spare');
}
function Manifest({ r, before, inspect }: { r: Result; before?: Result; inspect: (t: number) => void }) {
  return (
    <>
      <p>Last pair · {cases[r.scenario].name}. Select a checkpoint to freeze this trip there.</p>
      <div className="tt-log">
        {(
          [
            ['Arrive at Quay', r.last.rail],
            ['Ready after the walk', r.last.rail + 60],
            ['Shuttle leaves', r.last.depart],
            ['Arrive at Pier 9', r.last.pier],
            ['Enter transfer route', r.last.doors],
            ['Last pair reaches water', r.last.ready],
            ['Ferry leaves', r.sailing],
          ] as const
        ).map(([label, t]) => (
          <button key={label} onClick={() => inspect(t)}>
            <span>{label}</span>
            <strong>{stamp(t)}</strong>
          </button>
        ))}
      </div>
      <p>
        Stairs · {stamp(r.first.ready)}
        <br />
        Step-free pair 1 · {stamp(r.people[4].ready)}
        <br />
        Step-free pair 2 · {stamp(r.last.ready)}
      </p>
      <h3>
        {r.aboard} of 8 aboard · {margin(r)}
      </h3>
      <p>
        {r.locals} commuters · {r.shuttle.total - r.shuttle.ferry} reached Pier 9 on time. Island bus{' '}
        {r.pier.bus ? 'kept' : 'missed'}.
      </p>
      {before && (
        <p>
          Previous plan in this same case · {before.aboard} aboard, {margin(before)}, {before.credits}{' '}
          credits.
        </p>
      )}
      <h3>Local promises</h3>
      <p>
        {r.tests[0] ? '✓' : '×'} Feeder · All eight at Quay by 08:10.
        <br />
        {r.tests[1] ? '✓' : '×'} Dispatch · All passengers at Pier 9 by 08:11.
        <br />
        {r.tests[2] ? '✓' : '×'} Pier · With an 08:09 arrival and no ticket check, all eight make the ferry
        and bus.
      </p>
      <p>
        Actual Pier 9 check · {r.check} s. The isolated pier trial has{' '}
        {r.pier.margin! < 0 ? -r.pier.margin! + ' s of delay' : r.pier.margin + ' s to spare'}.
      </p>
    </>
  );
}
function Guide() {
  return (
    <>
      <p>
        Station times on the board track the last pair. Use one plan to carry eight visitors from Pine to the
        ferry on three different days. Keep the island bus and get everyone, including other commuters, to
        Pier 9 by 08:11. Spend at most ten credits.
      </p>
      <h3>1 · Sound Lines</h3>
      <p>
        The 08:00 express delivers eight riders in three minutes. A local train takes four riders in four
        minutes and repeats every six minutes. Everyone needs a minute to change trains at Quay.
      </p>
      <h3>2 · Bridge Control</h3>
      <p>
        The shuttle seats twelve. Commuters queue first. Protecting the visitors moves them to the front only
        if they have arrived. When split, the four stair users go first.
      </p>
      <p>
        The bridge takes three minutes. During works the bridge reopens at 08:08. Book the five-minute loop to
        leave at the planned time. Relief shuttles collect anyone waiting from 08:08 as the bridge becomes
        available.
      </p>
      <h3>3 · Asterfall Quay</h3>
      <p>
        Convert train minutes to seconds at Pier 9. Add an 8 s ticket check unless the party prepaid. An
        approach takes 25 s less any advance you fund for the doors. Stairs then take 28 s. With one lift, two
        pairs finish in 42 and 66 s, or 30 and 54 s on express. Twin lifts deliver both pairs in 42 s.
      </p>
      <p>
        Boarding at departure counts. Holding over 10 s breaks the island bus connection. Pier equipment, door
        advance and ferry hold share a four-credit limit inside the ten-credit overall allowance.
      </p>
    </>
  );
}

export default function ThroughTicket() {
  const [state, write] = useState(load);
  const { book, warning } = state,
    { draft, signed } = book,
    p = draft.plan,
    q = p.quay;
  const [index, pick] = useState(draft.tests.at(-1) ?? 0);
  const [panel, open] = useState<
    'Field guide' | 'Passenger log' | 'Service signed' | 'Use a Quay plan' | 'Reference plan?' | null
  >(null);
  const [running, play] = useState(false);
  const [message, tell] = useState('');
  const r = useMemo(() => run(p, index), [p, index]);
  const recorded = index === 3 ? book.stress : draft.tests.includes(index);
  const [time, seek] = useState<number | null>(recorded ? r.finish : null);
  const t = time ?? 0,
    finished = t >= r.finish,
    partial = time !== null && !finished;
  const passed = useMemo(() => draft.tests.filter((j) => run(p, j).pass), [draft]);
  const awards = passed.length;
  const ready = awards === requirement.length;
  const onFile = signed && equal(signed, p);
  const prior = useMemo(
    () => (book.prior?.tests.includes(index) ? run(book.prior.plan, index) : undefined),
    [book.prior, index],
  );
  const other = useMemo(imported, []);
  const chart = useRef<HTMLElement>(null);
  function showJourney() {
    const el = chart.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }
  const boarded = r.people.filter((v) => v.aboard && v.ready <= t).length;
  function conclude() {
    play(false);
    seek(r.finish);
    write(save(state, observe(book, index)));
  }
  useEffect(() => {
    if (!running) return;
    const start = performance.now(),
      at = t;
    // Slow down at the pier to make both boarding and the sailing visible.
    const approach = Math.max(0, Math.min(r.first.pier, r.sailing - 60) - at);
    const fast = approach / 0.135;
    let frame = 0;
    function tick(stamp: number) {
      const elapsed = Math.max(0, stamp - start);
      const n = at + Math.min(fast, elapsed) * 0.135 + Math.max(0, elapsed - fast) * 0.034;
      if (n >= r.finish || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        conclude();
        return;
      }
      seek(n);
      frame = requestAnimationFrame(tick);
    }
    const pause = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener('visibilitychange', pause);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [running]);
  function inspect(time: number) {
    play(false);
    seek(time);
    open(null);
    tell('');
    showJourney();
  }
  function testCase(i: number) {
    showJourney();
    play(false);
    pick(i);
    tell('');
    seek((i === 3 ? book.stress : draft.tests.includes(i)) ? run(p, i).finish : null);
  }
  function edit(plan: Plan) {
    if (!lawful(plan)) return;
    const next = revise(book, plan);
    open(null);
    if (next === book) return;
    write(save(state, next));
    seek(null);
    play(false);
    tell(
      next.draft.tests.length
        ? 'Restored the signed plan and its three observations.'
        : draft.tests.length
          ? 'New revision. Repeat all three tests on this plan.'
          : '',
    );
    if (index === 3) pick(0);
  }
  function field(k: 'priority' | 'express' | 'divert' | 'prepay', title: string, labels: string[]) {
    return (
      <Options title={title} labels={labels} active={Number(p[k])} set={(n) => edit({ ...p, [k]: !!n })} />
    );
  }
  function approach(k: 'early' | 'hold' | 'route', title: string, labels: string[]) {
    const unit = k === 'route' ? 1 : 10;
    const choose = (n: number) => ({ ...p, quay: { ...q, [k]: n * unit } });
    return (
      <Options
        title={title}
        labels={labels}
        active={q[k] / unit}
        disabled={(n) => !lawful(choose(n))}
        set={(n) => edit(choose(n))}
      />
    );
  }
  function replay() {
    showJourney();
    if (running) {
      play(false);
      return;
    }
    tell('');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      conclude();
      return;
    }
    if (!partial) seek(0);
    play(true);
  }
  function go() {
    if (finished && ready && !onFile) {
      write(save(state, sign(book)));
      open('Service signed');
      return;
    }
    if (finished && onFile) {
      open('Service signed');
      return;
    }
    if (finished && r.pass) {
      const next = requirement.find((i) => !passed.includes(i));
      if (next !== undefined) {
        testCase(next);
        return;
      }
    }
    replay();
  }
  const action = running
    ? 'Pause'
    : partial
      ? 'Resume'
      : finished && onFile
        ? 'View service'
        : finished && ready
          ? 'Sign service'
          : finished && r.pass
            ? 'Next case'
            : finished
              ? 'Run again'
              : 'Run journey';
  const stops = [
    ['Pine', 0],
    ['Quay', r.last.rail],
    ['Pier 9', r.last.pier],
    ['Ferry', r.sailing],
  ] as const;
  return (
    <main className="tt-root">
      <header className="tt-head">
        <a href="#skyline" className="tt-brand">
          Skyline
        </a>
        <a href="#games">All games</a>
        <div />
        <button
          onClick={() => {
            play(false);
            open('Field guide');
          }}
        >
          Field guide
        </button>
        {signed && (
          <button
            onClick={() => {
              play(false);
              open('Service signed');
            }}
          >
            Signed plan
          </button>
        )}
      </header>
      <div className="tt-page">
        <section className="tt-intro">
          <div>
            <small>04 &nbsp; / &nbsp; Integrated acceptance</small>
            <h1>Through Ticket</h1>
          </div>
          <p>
            Get eight visitors from Pine to the 08:10 ferry. Keep the island bus and get everyone to Pier 9 by
            08:11. Pass three cases on one plan.
          </p>
        </section>
        <section ref={chart} className="tt-chart" aria-label="Journey replay">
          <div className="tt-stops">
            {stops.map(([label, at], i) => (
              <button
                key={label}
                onClick={() => inspect(at)}
                disabled={!recorded}
                className={time !== null && t >= at ? 'tt-here' : ''}
              >
                <strong>{label}</strong>
                <span>{recorded || i === 0 || i === 3 ? stamp(at) : '– – : – –'}</span>
              </button>
            ))}
          </div>
          <Bay result={r} time={t} />
        </section>
        <section className="tt-tape">
          <strong>{stamp(t)}</strong>
          <input
            type="range"
            aria-label="Journey clock"
            aria-valuetext={stamp(t)}
            min={0}
            max={r.finish}
            value={Math.floor(t)}
            disabled={!recorded}
            onChange={(e) => inspect(Number(e.target.value))}
          />
          <b>{boarded}/8 aboard</b>
          {partial ? (
            <button onClick={conclude}>Skip</button>
          ) : (
            recorded && <button onClick={replay}>Replay</button>
          )}
        </section>
        <section className="tt-box">
          <div className="tt-cases" role="group" aria-label="Test days">
            {cases.map(({ name }, i) =>
              i === 3 && !onFile ? null : (
                <button key={name} aria-pressed={i === index} onClick={() => testCase(i)} disabled={running}>
                  {i === 3
                    ? book.stress
                      ? '× '
                      : ''
                    : draft.tests.includes(i)
                      ? passed.includes(i)
                        ? '✓ '
                        : '× '
                      : ''}
                  {name}
                </button>
              ),
            )}
          </div>
          <div className="tt-read">
            <div className="tt-result" role="status">
              <strong>
                {finished
                  ? r.pass
                    ? 'Connection kept · ' + margin(r)
                    : (r.aboard < 8 ? 'Service missed' : 'Plan rejected') + ' · ' + r.aboard + '/8 aboard'
                  : partial
                    ? phase(r, t)
                    : cases[index].brief}
              </strong>
              {finished ? (
                <p>{r.reason}</p>
              ) : message ? (
                <p>{message}</p>
              ) : (
                !partial && <p>Run a journey. Compare the three local checks with the actual sailing.</p>
              )}
              {index === 3 && finished && (
                <p>The signed plan stays fixed. Select View service to review its limits.</p>
              )}
              {finished && (
                <button className="tt-text" onClick={() => open('Passenger log')}>
                  Passenger log · {r.tests.filter(Boolean).length}/3 local checks passed
                </button>
              )}
            </div>
            <div className="tt-go">
              <span className={r.credits > allowance ? 'tt-warn' : ''}>
                {r.credits}/{allowance} credits
              </span>
              <span>{awards}/3 passed</span>
              <button className="tt-primary" onClick={go}>
                {action}
              </button>
            </div>
          </div>
        </section>
        {warning && <p className="tt-warning">{warning}</p>}
        <fieldset disabled={running || index === 3} className="tt-edit">
          <div>
            <h2>01 · Pine</h2>
            {field('express', 'Feeder train', ['Local', 'Express +2'])}
            <p>
              {r.seats} seats · {p.express ? '3 min' : '4 min, every 6 min'}. Allow 1 min to change at Quay.
            </p>
            {field('prepay', 'Pier ticket check', ['8 s at pier', 'Prepay +1'])}
          </div>
          <div>
            <h2>02 · Quay</h2>
            <Options
              title={'Dispatch · ' + r.capacity + ' seats'}
              labels={['08:04 +2', '08:05 +1', '08:06']}
              active={p.minute - 4}
              set={(n) => edit({ ...p, minute: n + 4 })}
            />
            {field('priority', 'Board first', ['Commuters', 'Visitors +1'])}
            {field('divert', 'During bridge works', ['Wait to 08:08', 'Loop +1'])}
          </div>
          <div>
            <h2>03 · Pier 9</h2>
            {approach('route', 'Lifts for four visitors', ['Local', 'Express +2', 'Twin +2'])}
            {approach('early', 'Advance doors', ['0 s', '10 s +1', '20 s +2'])}
            {approach('hold', 'Ferry hold · bus limit 10 s', ['0 s', '10 s +1', '20 s +2'])}
            <p>Pier limit · 4 credits. Lower a setting to free credits.</p>
          </div>
        </fieldset>
        <div className="tt-foot">
          <button className="tt-return" onClick={showJourney}>
            {r.credits}/{allowance} credits · Back to journey ↑
          </button>
          <button disabled={running} onClick={() => open('Use a Quay plan')}>
            Use a Quay plan
          </button>
          <button disabled={running} onClick={() => open('Reference plan?')}>
            Reference plan
          </button>
          <button disabled={running} onClick={() => open('Field guide')}>
            How the clocks join
          </button>
        </div>
      </div>
      {panel && (
        <Panel title={panel} close={() => open(null)}>
          {panel === 'Field guide' && <Guide />}
          {panel === 'Passenger log' && <Manifest r={r} before={prior} inspect={inspect} />}
          {panel === 'Use a Quay plan' &&
            (other ? (
              <>
                <p>
                  Copy the pier settings from your signed {other.name}. Your original remains unchanged.
                  Re-run the cases after a change.
                </p>
                <p>
                  {routes[other.plan.route]} · doors {other.plan.early} s early · ferry held {other.plan.hold}{' '}
                  s.
                </p>
                <button className="tt-primary" onClick={() => edit({ ...p, quay: other.plan })}>
                  Copy settings
                </button>
              </>
            ) : (
              <>
                <p>
                  Use your latest signed Asterfall Quay shift from the first three timetables. Winter ramps
                  are outside this terminal’s equipment list.
                </p>
                <p>No compatible saved shift in this browser. The reference plan includes twin lifts.</p>
                <a href="#skyline/quay">Play Asterfall Quay</a>
              </>
            ))}
          {panel === 'Reference plan?' && (
            <>
              <p>
                Return to the opening timetable? Your signed service and original Quay games are preserved.
              </p>
              <button onClick={() => edit(reference())}>Use reference</button>
            </>
          )}
          {panel === 'Service signed' && signed && (
            <>
              <small>Skyline · Through Ticket</small>
              <h3>Eight travellers. One promise.</h3>
              <p>
                Three teams could each pass their own test while the visitors missed the boat. Your plan
                covers the handoffs between them.
              </p>
              {requirement.map((i) => {
                const y = run(signed, i);
                return (
                  <div className="tt-mark" key={i}>
                    <strong>{cases[i].name}</strong>
                    <span>
                      {y.aboard}/8 · {margin(y)}
                    </span>
                  </div>
                );
              })}
              <p>
                Weakest margin · {Math.min(...requirement.map((i) => run(signed, i).margin))} s. What if a
                crowd and closure coincide, and security needs 20 s more?
              </p>
              {book.stress && (
                <p>
                  The last pair missed by {-run(signed, 3).margin} s. This does not undo the original tests.
                  Before extending the promise, agree who can change boarding or the protected bus departure.
                </p>
              )}
              {onFile ? (
                <button
                  className="tt-primary"
                  onClick={() => {
                    open(null);
                    testCase(3);
                  }}
                >
                  {book.stress ? 'Review stress test' : 'Try the stress test'}
                </button>
              ) : (
                <button onClick={() => edit(signed)}>Restore signed plan</button>
              )}
              <div className="tt-foot">
                <a href="#skyline">Skyline campaign</a>
                <a href="#games">All games</a>
              </div>
            </>
          )}
        </Panel>
      )}
    </main>
  );
}
