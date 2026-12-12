import { useLayoutEffect, useRef, useState } from 'react';
import type { Episode } from '../contract.ts';
import { Lamp } from '../Tide.tsx';
import {
  trial,
  prove,
  rearrange,
  seals,
  trials,
  cleared,
  makers,
  stamp,
  contacts,
  rescue,
  fresh,
  bell,
  type Seal,
  type State,
  type Inputs,
  type Contact,
} from './model.ts';
import './watch.css';
type Props = Episode<State, Inputs>;
function Rack({ lit, people, live = false }: { lit: boolean; people: number[]; live?: boolean }) {
  return (
    <div className="nw-rack" aria-label="Lamp register" role="group">
      <svg viewBox="0 0 460 68" aria-hidden="true">
        <path d="M0 8Q203 24 385 8L460 8M410 0V12" fill="none" stroke="#d1a15f" strokeWidth="2" />
        {makers.map((_, i) => (
          <g key={i}>
            <Lamp
              x={25 + i * 46}
              y={29 + 6 * Math.sin((Math.PI * i) / 7)}
              lit={people.includes(i)}
              scale={1.18}
            />
            <text
              x={25 + i * 46}
              y={66}
              textAnchor="middle"
              fontSize="13"
              fontWeight="bold"
              fill={people.includes(i) ? '#ffeac3' : '#b9cbe2'}
            >
              {makers[i]}
            </text>
          </g>
        ))}
        <Lamp x={410} y={30} scale={1.53} lit={lit} />
        <text x={410} y={66} textAnchor="middle" fill="#ffcf85" fontSize="13" fontWeight="bold">
          Home
        </text>
      </svg>
      <span>
        {people.length} of 8 names · {lit ? (live ? 'Ready to light' : 'Light on') : 'Light off'}
      </span>
    </div>
  );
}
const descriptions = [
  'At yesterday’s sailing. Four made it. Keep their slips and leave the lamp dark.',
  'Tonight’s plan with an old stamp, a gate slip and a repeated message. Keep all eight makers once.',
  'Two stray records arrive last. Keep only this sailing’s eight deck slips, one per person.',
];
function Bench({ state: s, save, input }: { state: State; save: Props['save']; input: Inputs }) {
  const [pick, select] = useState<Seal | null>(null),
    [stage, view] = useState(3),
    [printed, print] = useState(false);
  const run = trial(input, s.line, s.trial),
    passed = s.tested.includes(s.trial);
  const go = (i: number) => {
    save({ ...s, trial: i });
    view(3);
    print(false);
    select(null);
  };
  function place(k: Seal, n: number) {
    const next = rearrange(s, k, n);
    select(null);
    if (next === s) return;
    save(next);
    print(false);
    view(3);
  }
  const labels = ['Raw feed', ...s.line.map((k, i) => i + 1 + ' · ' + seals[k][0])];
  const more = trials.findIndex((_, i) => !s.tested.includes(i));
  return (
    <>
      <header>
        <div className="nt-kicker">Drift · Workshop</div>
        <h1>Kit’s punch press</h1>
        <p>
          Three punches decide which slips reach the lamp. Eight surviving slips switch it on. Make each slip
          stand for one person aboard this sailing.
        </p>
      </header>
      <div className="nw-pair">
        <section className="nw-press">
          <h2>Arrange the punches</h2>
          <p>
            Tap two punches to swap them, or fit a spare. Order matters. Changing the press clears all three
            tests.
          </p>
          <div className="nw-machine">
            {s.line.map((k, i) => (
              <button
                key={i}
                aria-label={'Punch ' + (i + 1) + ' · ' + seals[k][0]}
                aria-pressed={pick === k}
                draggable
                onDragStart={(e) => {
                  select(k);
                  e.dataTransfer.setData('text/plain', k);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const v = e.dataTransfer.getData('text/plain');
                  if (Object.hasOwn(seals, v)) place(v as Seal, i);
                }}
                onClick={() => (pick ? place(pick, i) : select(k))}
              >
                <b>{i + 1}</b>
                <span>{seals[k][0]}</span>
                <small>
                  {run.rows[i].length} in · {run.rows[i + 1].length} out
                </small>
              </button>
            ))}
          </div>
          <div className="nw-parts">
            {(Object.keys(seals) as Seal[])
              .filter((x) => !s.line.includes(x))
              .map((k) => (
                <button
                  key={k}
                  draggable
                  onDragStart={(e) => {
                    select(k);
                    e.dataTransfer.setData('text/plain', k);
                  }}
                  onClick={() =>
                    pick && s.line.includes(pick)
                      ? place(k, s.line.indexOf(pick))
                      : select(k === pick ? null : k)
                  }
                  aria-pressed={pick === k}
                >
                  {seals[k][0]}
                </button>
              ))}
          </div>
          <p role="status" className="nw-help">
            {pick ? (
              <>
                <strong>{seals[pick][0]} · </strong>
                {seals[pick][1]} Tap a numbered slot.
              </>
            ) : (
              'Read the slip counts under each punch. Tap one to see its rule.'
            )}
          </p>
          <div className="nw-reset">
            <button
              onClick={() => {
                save(fresh());
                view(3);
                select(null);
                print(false);
              }}
            >
              Reset press
            </button>
            <details>
              <summary>Ask Pip</summary>
              <p>
                On the rehearsal tape, Ira’s gate slip comes first. Watch what happens to his deck slip if you
                remove repeat names too soon. A valid slip needs both the right trip and the right place.
              </p>
            </details>
          </div>
        </section>
        <section>
          <div className="nw-tapes">
            {trials.map((t, i) => (
              <button key={t} aria-pressed={s.trial === i} onClick={() => go(i)}>
                {s.tested.includes(i) ? '✓ ' : ''}
                {t}
              </button>
            ))}
          </div>
          <p>{descriptions[s.trial]}</p>
          <Rack lit={run.lit} people={run.names} />
          <div className="nw-tools">
            <button
              className="nt-primary"
              onClick={() => {
                if (passed) go(more);
                else {
                  print(true);
                  save(prove(s, input));
                }
              }}
            >
              {passed ? 'Next tape' : 'Test tape'}
            </button>
            <div role="status">
              {passed
                ? '✓ Passed · ' + s.tested.length + ' of 3'
                : printed
                  ? run.note
                  : run.holes.length + ' slips reach the lamp. Test your order.'}
            </div>
          </div>
        </section>
      </div>
      <section className="nw-inspect">
        <h2>Follow a slip</h2>
        <div className="nw-steps">
          {labels.map((name, i) => (
            <button key={i} aria-pressed={stage === i} onClick={() => view(i)}>
              {name} ({run.rows[i].length})
            </button>
          ))}
        </div>
        <div className="nw-roll" key={s.trial + ':' + stage}>
          {run.rows[0].map((x) => (
            <div className="nw-slip" data-kept={run.rows[stage].includes(x)} key={x.id}>
              <span>{makers[x.who]}</span>
              <b>{x.deck ? 'Deck' : 'Gate'}</b>
              <small>{x.voyage ? 'This trip' : 'Other trip'}</small>
              <small>{stamp(x.at)}</small>
              <span className="nw-record">{run.rows[stage].includes(x) ? 'Kept' : 'Out'}</span>
            </div>
          ))}
        </div>
        <p>Crossed-out slips have been punched out by this step. The lamp above shows the final output.</p>
      </section>
    </>
  );
}
function Live({ input, state: s, save, finish }: Props) {
  const routes = contacts(input),
    plan = routes[s.contact],
    r = rescue(input, s),
    d = input.service;
  const set = (change: Partial<State>) => save({ ...s, ...change, sent: false });
  const min = Math.min(570, r.lio - 10);
  const pct = (a: number) => (100 * (a - min)) / (bell - min);
  const last = Math.max(...d.times.slice(0, 7)) + input.relay.lag;
  return (
    <>
      <header>
        <div className="nt-kicker">Three tapes passed · Final watch</div>
        <h1>One name short</h1>
        <p>
          A gust swallowed Lio’s receipt. Rebuild the last minute. Take a fresh reading while she’s aboard, by
          cast-off. Kit needs all eight deck records by {stamp(bell)}.
        </p>
      </header>
      <div className="nw-pair">
        <section>
          <h2>Choose a witness</h2>
          <p>The other seven arrive at Drift by {stamp(last)}. Which route can carry Lio’s proof?</p>
          <div className="nw-contacts">
            {(Object.keys(routes) as Contact[]).map((k) => {
              const c = routes[k];
              return (
                <button
                  key={k}
                  disabled={!c.enabled}
                  aria-pressed={s.contact === k}
                  onClick={() => set({ contact: k })}
                >
                  <b>{c.name}</b>
                  <span>
                    {c.enabled
                      ? c.deck
                        ? 'Deck slip · ' + c.delay + ' s'
                        : 'Gate slip · ' + c.delay + ' s'
                      : c.why}
                  </span>
                </button>
              );
            })}
          </div>
          <Rack live lit={s.sent && r.pass} people={s.sent ? r.process.names : [0, 1, 2, 3, 4, 5, 6]} />
        </section>
        <section>
          <h2>Time the reading</h2>
          <p>
            Lio boards at <b>{stamp(r.lio)}</b>. Mara casts off at <b>{stamp(d.departure)}</b>. The shaded
            band covers both instants.
          </p>
          <div
            className="nw-track"
            style={{
              background:
                'linear-gradient(to right,#213657 ' +
                pct(r.lio) +
                '%,#427785 ' +
                pct(r.lio) +
                '%,#427785 ' +
                pct(d.departure) +
                '%,#27334d ' +
                pct(d.departure) +
                '%)',
            }}
          >
            {[
              [r.lio, 'Lio'],
              [d.departure, 'Ferry'],
              [bell, 'Bell'],
            ].map(([v, label], i) => (
              <span key={label} style={{ left: pct(+v) + '%', top: i === 1 ? '65%' : '0' }}>
                {label}
              </span>
            ))}
            <input
              type="range"
              min={min}
              max={bell}
              value={s.at}
              aria-label="Read at"
              aria-valuetext={stamp(s.at)}
              onChange={(e) => set({ at: +e.target.value })}
            />
          </div>
          <div className="nw-adjust">
            <button disabled={s.at === min} onClick={() => set({ at: s.at - 1 })}>
              −1 s
            </button>
            <strong>{stamp(s.at)}</strong>
            <button disabled={s.at === bell} onClick={() => set({ at: s.at + 1 })}>
              +1 s
            </button>
          </div>
          <p>
            Reading + {plan.delay} s → Drift at <b>{stamp(r.eta)}</b>
          </p>
          <div className="nw-tools">
            <button className="nt-primary" onClick={() => save({ ...s, sent: true })}>
              Send reading
            </button>
            <div role="status">
              {s.sent ? r.note : 'Test the source and the time. You can replay the minute.'}
            </div>
          </div>
          {s.sent && r.pass && (
            <div className="nw-final">
              <p>
                All evidence in at <b>{stamp(r.close)}</b>.
              </p>
              <button className="nt-primary" onClick={() => finish(s)}>
                Light the ninth lamp
              </button>
            </div>
          )}
        </section>
      </div>
      <details>
        <summary>Inspect the verified press and tonight’s roll</summary>
        <p>{s.line.map((k) => seals[k][0]).join(' → ')} · Three tapes passed.</p>
        {makers.map((m, i) => (
          <div key={m}>
            {m} · aboard {stamp(d.times[i])} ·{' '}
            {i === 7 ? 'original receipt lost' : 'received ' + stamp(d.times[i] + input.relay.lag)}
          </div>
        ))}
      </details>
    </>
  );
}
export default function Watch(props: Props) {
  const live = cleared(props.state),
    root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    root.current?.closest('.nt-shell')?.scrollTo(0, 0);
  }, [live]);
  return (
    <div ref={root} className="nw-watch">
      {live ? <Live {...props} /> : <Bench {...props} />}
    </div>
  );
}
