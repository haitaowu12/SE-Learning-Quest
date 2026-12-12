import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { capacity, clock, evidence, shifts, sum, run, onSide } from './model.ts';
import type { Shift, State, Attempt, Action } from './model.ts';

export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="bc-title"
    >
      <header>
        <h2 id="bc-title">{title}</h2>
        <button onClick={close} aria-label="Close panel">
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function Rules({ m }: { m: Shift }) {
  return (
    <>
      <h3>Run the bridge</h3>
      <p>
        Read the passenger waves to see who is due first. Choose the bridge or the loop on the map. Press a
        platform’s send button to board up to twelve people. Each send advances one minute. Wait a minute to
        hold a train.
      </p>
      <p>
        Stay in step mode or start the live clock. Dispatching during live play starts a fresh minute. Undo an
        order, or drag the replay clock to try a different decision.
      </p>
      <h3>Protect the connection</h3>
      <p>
        Riders must reach Pier 9 by their own deadline. Arriving on the minute counts. People who are late
        remain in the queue until served. The ferry rule, when shown, requires every marked rider on time. Use
        Ferry first to let them move ahead of regular riders.
      </p>
      <h3>Read the constraints</h3>
      <p>
        The two platforms share {m.sets} train sets. Each set returns to the shared pool two minutes after
        arrival. The model assumes separate return tracks with instant access to either platform at that
        point.
      </p>
      <p>
        The bridge journey takes three minutes and blocks new bridge departures for two minutes. A bridge
        dispatch must leave the entire two-minute slot clear of engineering work. The loop takes five minutes,
        blocks new loop departures for three minutes and uses one permit.
      </p>
      <p>
        One dispatch per minute. Service rules, passenger loads, clock and circulation are fictional. Only the
        selected route and shift are being tested.
      </p>
    </>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="bc-bar">
      <div style={{ width: (value / max) * 100 + '%' }} />
    </div>
  );
}

export function PromiseList({ m }: { m: Shift }) {
  const transfers = sum(m.waves.filter((w) => w.ferry));
  return (
    <p>
      Targets · {m.goal} of {sum(m.waves)} on time{transfers ? ' · ' + transfers + ' ferry riders' : ''}
      {m.minimum ? ' · ' + m.minimum + ' from each platform' : ''}.{' '}
      {m.closed ? 'Bridge work ' + clock(m, m.closed[0]) + '–' + clock(m, m.closed[1]) + '.' : ''}
    </p>
  );
}

export function Demand({ m, state }: { m: Shift; state: State }) {
  return (
    <>
      <PromiseList m={m} />
      <p>
        Arrival at Pier 9 must be on or before the time in the last column. Orange diamonds mark ferry riders.
      </p>
      <table>
        <thead>
          <tr>
            <th>Arrive</th>
            <th>Platform</th>
            <th>Riders</th>
            <th>Due</th>
          </tr>
        </thead>
        <tbody>
          {m.waves.map((w, k) => (
            <tr key={k} className={state.time < w.at ? 'bc-future' : ''}>
              <td>{clock(m, w.at)}</td>
              <td>{w.side}</td>
              <td>
                {w.ferry && <strong aria-label="Ferry riders">◆ </strong>}
                {w.count}
              </td>
              <td>{clock(m, w.due)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Brighter rows have reached a platform. Next departures use {capacity} seats each.</p>
      <h3>Set availability</h3>
      {state.ready.map((t, k) => (
        <p key={k}>
          Set {k + 1} · {t <= state.time ? 'Ready' : 'Returns ' + clock(m, t)}
        </p>
      ))}
    </>
  );
}

export function Orders({ m, state }: { m: Shift; state: State }) {
  return (
    <>
      <h3>Dispatch history</h3>
      {!state.rides.length && <p>No departures yet.</p>}
      {state.rides.map((r) => {
        const t = state.time < r.arrive;
        return (
          <article key={r.depart} className="bc-run">
            <strong>
              {clock(m, r.depart)} · {r.side} · {r.route}
            </strong>
            <p>
              Set {r.set + 1} · {r.count}/{capacity} aboard · {t ? 'ETA' : 'Arrived'} {clock(m, r.arrive)} ·
              back {clock(m, r.ready)}
              {r.priority ? ' · Ferry first' : ''}
            </p>
            {r.load.map((w, k) => (
              <div key={k}>
                {w.count} {w.ferry ? 'ferry' : 'regular'} due {clock(m, w.due)} ·{' '}
                {w.due >= r.arrive ? w.due - r.arrive + ' min spare' : r.arrive - w.due + ' min late'}
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
}

function problem(m: Shift, p: State) {
  const e = evidence(m, p);
  const misses = e.landings.filter((x) => x.margin < 0).sort((a, b) => a.margin - b.margin);
  const ferry = e.ferry < e.needed;
  if (m.minimum && e.total >= m.goal && Math.min(e.north, e.south) < m.minimum) {
    const who = e.north < e.south ? 'North' : 'South';
    return (
      'The total passed. ' +
      who +
      ' delivered ' +
      Math.min(e.north, e.south) +
      ' on time against its own target of ' +
      m.minimum +
      '. Shift a departure to ' +
      who +
      '.'
    );
  }
  const first = misses.find((x) => x.ferry === ferry);
  if (first)
    return (
      first.count +
      ' ' +
      first.side +
      ' ' +
      (first.ferry ? 'ferry ' : '') +
      'riders reached the pier ' +
      -first.margin +
      ' min late. ' +
      (ferry
        ? 'Try Ferry first before their departure.'
        : 'Check whether another departure took the bridge slot they needed.')
    );
  if (e.pending) {
    const w = p.queue.find((x) => x.ferry === ferry) ?? p.queue[0];
    return (
      w.count +
      ' ' +
      w.side +
      ' riders due ' +
      clock(m, w.due) +
      ' were still waiting at close. Their last possible bridge departure was ' +
      clock(m, w.due - 3) +
      '.'
    );
  }
  return m.question;
}

function download(m: Shift, state: State) {
  const e = evidence(m, state),
    changed = evidence(m, state, true);
  const text = [
    '# Bridge Control · ' + m.title,
    m.assignment,
    'Fictional dispatch exercise. All times use the shift clock. Missing dispatch minutes represent holds.',
    '## Acceptance',
    'On time ' +
      e.total +
      ' of ' +
      sum(m.waves) +
      ' (goal ' +
      m.goal +
      '). North ' +
      e.north +
      ', South ' +
      e.south +
      (m.minimum ? ' (minimum ' + m.minimum + ' each)' : '') +
      '. Ferry ' +
      e.ferry +
      ' of ' +
      e.needed +
      '.',
    (e.pass ? 'Passed.' : 'Review required.') + ' ' + e.late + ' late and ' + e.pending + ' waiting.',
    'Add one minute on foot at the pier with the same train orders. ' +
      changed.total +
      ' on time, ' +
      changed.north +
      ' North, ' +
      changed.south +
      ' South, ' +
      changed.ferry +
      ' ferry. ' +
      (changed.pass ? 'Passed.' : 'Review required.'),
    '## Orders',
    ...state.rides.map(
      (r) =>
        clock(m, r.depart) +
        ' · Set ' +
        (r.set + 1) +
        ' from ' +
        r.side +
        ' via ' +
        r.route +
        ' · ' +
        (r.priority ? 'ferry first' : 'first in order') +
        ' · arrived ' +
        clock(m, r.arrive) +
        ' · ' +
        r.load
          .map((w) => w.count + ' ' + (w.ferry ? 'ferry' : 'regular') + ' due ' + clock(m, w.due))
          .join(', '),
    ),
    '## ' + m.principle,
    m.lesson,
    m.question,
  ].join('\n\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text + '\n'], { type: 'text/markdown;charset=utf-8' }));
  link.download = 'Bridge-Control-' + m.hour + '.md';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

export function Report({
  m,
  state,
  attempt,
  restart,
  inspect,
  next,
}: {
  m: Shift;
  state: State;
  attempt: Attempt;
  restart: () => void;
  inspect: () => void;
  next: () => void;
}) {
  const e = evidence(m, state),
    check = evidence(m, state, true);
  const old = attempt.previous ? evidence(m, run(m, attempt.previous)) : null;
  const fragile = e.landings.filter((w) => w.margin === 0);
  const onTime = m.goal;
  const spare = state.rides.length * capacity - sum(e.landings);
  const rows = [
    ['On time', e.total, check.total, onTime],
    ['North', e.north, check.north, m.minimum ?? 0],
    ['South', e.south, check.south, m.minimum ?? 0],
    ...(e.needed ? [['Ferry', e.ferry, check.ferry, e.needed]] : []),
  ] as const;
  return (
    <>
      <small>{m.principle}</small>
      <h3>
        {e.total} of {sum(m.waves)} on time
      </h3>
      <Bar value={e.total} max={sum(m.waves)} />
      <p>
        {e.late} late · {e.pending} waiting · {spare} empty seats · {m.permits - state.permits} permits used
      </p>
      <p>{e.pass ? m.lesson : problem(m, state)}</p>
      {old && (
        <p>
          Previous run · {old.total} on time. North {old.north}, South {old.south}
          {old.needed ? ', ferry ' + old.ferry : ''}.
        </p>
      )}
      <div className="bc-actions">
        <button className="bc-main-action" onClick={e.pass ? next : inspect}>
          {e.pass ? (m === shifts.at(-1) ? 'All shifts' : 'Next shift') : 'Review decisions'}
        </button>
        {e.pass && m === shifts.at(-1) && <a href="#skyline/finale">Play Through Ticket</a>}
        {e.pass && <button onClick={inspect}>Review decisions</button>}
        <button onClick={restart}>Try again</button>
      </div>
      <h3>What if the pier adds a check?</h3>
      <p>
        Keep every order. Add one minute on foot after riders leave the train. The sets return on schedule.
      </p>
      <table>
        <thead>
          <tr>
            <th>Measure</th>
            <th>Goal</th>
            <th>Run</th>
            <th>+1 min</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, a, b, goal]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{goal || '—'}</td>
              <td>
                {a}
                {a < goal ? ' ×' : ''}
              </td>
              <td>
                {b}
                {b < goal ? ' ×' : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {check.pass ? 'The altered service passes.' : 'The altered service misses a target.'}{' '}
        {fragile.length
          ? sum(fragile) +
            ' riders had no margin. North ' +
            sum(onSide(fragile, 'North')) +
            ', South ' +
            sum(onSide(fragile, 'South')) +
            '.'
          : 'No on-time riders were lost.'}
      </p>
      {!e.pass && <p>{m.lesson}</p>}
      <p>
        <em>{m.question}</em>
      </p>
      <button onClick={() => download(m, state)}>Download review</button>
      <Orders m={m} state={state} />
    </>
  );
}

export function Roster({
  active,
  records,
  select,
}: {
  active: number;
  records: Attempt[];
  select: (i: number) => void;
}) {
  return (
    <>
      <p>Choose any shift. Your open dispatches are preserved when you switch.</p>
      {shifts.map((m, i) => {
        const a = records[i],
          best = a.best ? evidence(m, run(m, a.best)) : null;
        return (
          <button
            key={m.title}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => select(i)}
            className="bc-roster"
          >
            <small>
              {'0' + (i + 1)} · {m.principle}
            </small>
            <strong>{m.title}</strong>
            <span>
              {m.duration} min · {m.sets} sets · {m.permits} permits
            </span>
            {best ? (
              <span>✓ Best · {best.total} on time</span>
            ) : (
              a.orders.length > 0 && <span>Resume at {clock(m, a.orders.length)}</span>
            )}
          </button>
        );
      })}
      <nav>
        <a href="#skyline/finale">Play Through Ticket</a>
        <a href="#skyline/network">Play Sound Lines</a>
        <a href="#skyline">Skyline</a>
        <a href="#games">All games</a>
      </nav>
    </>
  );
}

export function approach(m: Shift, orders: Action[], state: State) {
  const e = evidence(m, state);
  if (!orders.length) {
    if (m === shifts[0]) return 'Send North or South. Each order advances a minute.';
    if (m.closed)
      return (
        'Bridge work ' +
        clock(m, m.closed[0]) +
        '–' +
        clock(m, m.closed[1]) +
        '. Allow a clear two-minute slot.'
      );
    if (e.needed) return '◆ Ferry riders have tighter deadlines. Check the waves before dispatching.';
    return 'Four early riders at North. Eight more arrive in two minutes.';
  }
  if (m === shifts[0]) {
    if (state.time < state.free.Bridge && e.pending)
      return 'The bridge needs two clear minutes. Wait 1 to open the next slot.';
    if (e.pending && state.ready.every((t) => t > state.time))
      return 'Both sets are away. Wait for the first return at ' + clock(m, Math.min(...state.ready)) + '.';
  }
  const hit = state.rides.find((r) => r.arrive === state.time);
  if (hit) {
    const late = sum(hit.load.filter((w) => w.due < hit.arrive));
    return (
      hit.side +
      ' delivered ' +
      hit.count +
      '. ' +
      (late ? late + ' late.' : 'All on time.') +
      ' Set ' +
      (hit.set + 1) +
      ' returns ' +
      clock(m, hit.ready) +
      '.'
    );
  }
  if (!state.queue.length && !e.due)
    return 'All riders dispatched. Run to close or step through the arrivals.';
  const atRisk = state.queue.filter((w) => w.due === state.time + 3);
  if (atRisk.length)
    return (
      'Last possible bridge departure for ' +
      sum(atRisk) +
      ' riders from ' +
      [...new Set(atRisk.map((w) => w.side))].join(' and ') +
      '.'
    );
  const last = state.rides.at(-1);
  if (last && last.depart === state.time - 1)
    return (
      last.side +
      ' sent ' +
      last.count +
      ' by ' +
      last.route.toLowerCase() +
      '. Due at the pier ' +
      clock(m, last.arrive) +
      '.'
    );
  if (m.closed && state.time >= m.closed[0] && state.time < m.closed[1])
    return 'Bridge closed. Loop service takes five minutes.';
  const pulse = m.waves.find((w) => w.at === state.time);
  if (pulse)
    return pulse.count + ' riders reached ' + pulse.side + '. Due at the pier ' + clock(m, pulse.due) + '.';
  return 'At the pier · ' + e.late + ' late. On the move · ' + e.riding + ' riders.';
}
