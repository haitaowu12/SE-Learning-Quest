import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { Episode } from '../contract.ts';
import { Coast } from './Coast.tsx';
import {
  allowed,
  blocked,
  byLift,
  desk,
  lagCost,
  names,
  pairs,
  project,
  rewind,
  staff,
  stamp,
  step,
  waiting,
} from './model.ts';
import type { Desk, Input, Job, Order, Pair, Report, State } from './model.ts';
import './rail.css';

const slots: Record<Job, [string, string, string]> = {
  twin: ['Open twin lifts', 'Twin lifts', 'Both pairs at once'],
  near: ['Shorten loop exit', 'Loop exit', 'Save 10 s'],
  far: ['Shorten bridge exit', 'Bridge exit', 'Save 10 s'],
  stamp: ['Check tickets early', 'Early check', 'Skip the gate delay'],
};
function Twin({ lift, chair }: { lift: boolean; chair: boolean }) {
  return (
    <svg viewBox="0 0 54 40" width="54" height="40" aria-hidden="true" fill="none">
      {[0, 20].map((n) => (
        <g key={n} transform={`translate(${n + 12} 5)`}>
          <circle r="6.4" cx="0" cy="4" fill={n ? '#d1875f' : '#f5cc92'} />
          <path d="M-8 3Q-8-6 0-6T8 3H-8" fill={n ? '#e88668' : '#94c5da'} />
          <path d="M-9 28L-7 12Q0 8 7 12L9 28Z" fill={lift ? '#79d2dc' : '#ffbf64'} />
          <path d="M-6 13H6L2 18H-3Z" fill="#fff0c9" />
          <path d="M-4 28V34M5 28V34" stroke="#6c85ac" strokeWidth="4" />
        </g>
      ))}
      {chair && (
        <g>
          <circle cx="36" cy="29" r="9" fill="#153152" stroke="#efffff" strokeWidth="2.5" />
          <path d="M35 26H46L50 33" stroke="#89e0ec" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}
type Controls = { d: Desk; act: (a: Order) => void; input: Input };
function Roster({ d, act }: Controls) {
  const zone = useRef<HTMLDivElement>(null);
  const from = useRef<{ id: Pair; x: number; y: number } | null>(null);
  const [ghost, move] = useState<{ id: Pair; x: number; y: number } | null>(null);
  const consumed = useRef(false);
  function down(e: PointerEvent<HTMLButtonElement>, id: Pair) {
    if (e.button !== 0) return;
    consumed.current = false;
    from.current = { id, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e: PointerEvent) {
    if (!from.current) return;
    if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > 7) {
      consumed.current = true;
      move({ id: from.current.id, x: e.clientX, y: e.clientY });
    }
  }
  function up(e: PointerEvent) {
    const box = zone.current?.getBoundingClientRect(),
      p = from.current;
    if (
      box &&
      p &&
      consumed.current &&
      !d.first.includes(p.id) &&
      e.clientX >= box.left - 12 &&
      e.clientX <= box.right + 12 &&
      e.clientY >= box.top - 12 &&
      e.clientY <= box.bottom + 12
    )
      act(p.id);
    from.current = null;
    move(null);
  }
  return (
    <>
      <small>01 · Pine</small>
      <h2>The first four seats</h2>
      <p>
        Get all eight to the 20:10 ferry and keep the island bus. Only the first train can catch the loop in
        time. Its platform is 6 s closer to the ferry.
      </p>
      <div className="nrail-car" data-drag={!!ghost} ref={zone}>
        <strong>20:00</strong>
        {[0, 1].map((_, i) => (
          <span key={i} data-filled={!!d.first[i]}>
            {d.first[i] ? names[d.first[i]].replace(' and ', ' + ') : '2 seats'}
          </span>
        ))}
      </div>
      <p className="nrail-dim">Tap two pairs or drag them onto the train. The rest ride at 20:01.</p>
      <div
        className="nrail-pairs"
        onPointerMove={drag}
        onPointerUp={up}
        onPointerCancel={() => {
          from.current = null;
          move(null);
        }}
      >
        {pairs.map((p) => (
          <button
            key={p}
            aria-label={'Board ' + names[p]}
            aria-pressed={d.first.includes(p)}
            onPointerDown={(e) => down(e, p)}
            onClick={(e) => {
              if (consumed.current && e.detail) {
                consumed.current = false;
                return;
              }
              act(p);
            }}
          >
            <Twin lift={byLift(p)} chair={p === 'lio'} />
            <span>
              {names[p].replace(' and ', ' & ')}
              <em>
                {byLift(p) ? 'Lift' : 'Stairs'}{' '}
                {d.first.includes(p) ? ' · 20:00' : d.first.length === 2 ? ' · 20:01' : ''}
              </em>
            </span>
          </button>
        ))}
      </div>
      {ghost && (
        <div className="nrail-ghost" style={{ left: ghost.x, top: ghost.y }}>
          {names[ghost.id]}
        </div>
      )}
      <p className="nrail-line">
        <b>Lio</b> “Jun and Sol carry the front of our lantern. We have to follow them down.”
      </p>
      <button className="nrail-major" disabled={d.first.length !== 2} onClick={() => act('launch')}>
        Launch trains
      </button>
    </>
  );
}
function Dispatch({ d, act }: Controls) {
  const f = d.fleet,
    n = f.time,
    left = waiting(d);
  const cmds = allowed(d),
    load = left > 12 ? 12 : left;
  const loop = blocked(d, 'Loop'),
    bridge = blocked(d, 'Bridge');
  return (
    <>
      <small>02 · Quay</small>
      <h2>{n < 6 ? 'The bridge lifts' : 'The span is clear'}</h2>
      <p className="nrail-line">
        <b>Mara</b>{' '}
        {n < 6
          ? '“A tall ship came in early. The bridge opens to trains at 20:06. We can use the loop only once.”'
          : '“The bridge is clear. Check the arrival time before you send a shuttle.”'}
      </p>
      <div className="nrail-splits">
        <span>
          <b>{left}</b> waiting
        </span>
        <span>
          <b>{2 - f.rides.length}</b> shuttles
        </span>
        <span>
          <b>{f.permits}</b> loop pass
        </span>
      </div>
      <p>
        {f.rides.length
          ? left
            ? 'Four more makers are ready.'
            : 'The second train is still unloading.'
          : 'Eight neighbours are first in line. They need Pier 9 by 20:09. Each shuttle seats twelve.'}
      </p>
      <div className="nrail-paths">
        <button aria-label="Send via loop" disabled={!!loop} onClick={() => act('loop')}>
          <span>
            Loop · 5 min<em>Near platform</em>
          </span>
          <span>
            {loop ?? 'Send ' + load}
            <em>{!loop && 'In ' + stamp(n * 60 + 300)}</em>
          </span>
        </button>
        <button aria-label="Send via bridge" disabled={!!bridge} onClick={() => act('bridge')}>
          <span>
            Bridge · 3 min<em>6 s farther</em>
          </span>
          <span>
            {bridge ?? 'Send ' + load}
            <em>{!bridge && 'In ' + stamp(n * 60 + 180)}</em>
          </span>
        </button>
      </div>
      {cmds.includes('wait') && (
        <button className="nrail-major" aria-label="Wait one minute" onClick={() => act('wait')}>
          Wait one minute · {stamp(n * 60 + 60).slice(0, 5)}
        </button>
      )}
      {f.rides.map((r) => (
        <p className="nrail-dim" key={r.depart}>
          {r.route} · {r.count} riders · Pier 9 at {stamp(r.arrive * 60)}
        </p>
      ))}
    </>
  );
}
function Marshals({ d, act, input }: Controls) {
  const loss = lagCost(input),
    cmds = allowed(d);
  const r = project(d, input);
  return (
    <>
      <small>03 · Pier 9</small>
      <h2>Two hands on the pier</h2>
      <p>
        {input.backup
          ? 'Your second radio path cleared the gate before arrival.'
          : `Drift needs ${input.lag} s to reply. We call 4 s ahead. ${loss ? 'Allow ' + loss + ' s at the gate.' : 'Tickets clear in time.'}`}
      </p>
      <div className="nrail-crew-title">
        <b>Assign two staff</b>
        <span>{2 - d.jobs.length} free</span>
      </div>
      <div className="nrail-pairs">
        {staff.map((k) => (
          <button
            key={k}
            aria-label={slots[k][0]}
            aria-pressed={d.jobs.includes(k)}
            disabled={!cmds.includes(k) || (k === 'stamp' && !loss)}
            onClick={() => act(k)}
          >
            <span>
              {d.jobs.includes(k) ? '✓ ' : ''}
              {slots[k][1]}
              <em>{k === 'stamp' ? (loss ? 'Save ' + loss + ' s' : 'Already clear') : slots[k][2]}</em>
            </span>
          </button>
        ))}
      </div>
      <details>
        <summary>Check the transfer times</summary>
        <p>
          Stairs take 28 s. A lift takes 42 s for two people. With one cabin the next pair can start 24 s
          later. A second lift lets both pairs start together. The front of each lantern must go down first.
        </p>
        {r.groups.map((g) => (
          <p key={g.id}>
            {names[g.id]} · {g.route} · {stamp(g.land)} + {g.walk} s approach + {r.ticket} s check + {g.queue}{' '}
            s queue + {g.lift ? 42 : 28} s transfer.
          </p>
        ))}
      </details>
      <div className="nrail-crew-title">
        <b>Ferry hold</b>
        <span>{stamp(600 + d.hold)}</span>
      </div>
      <div className="nrail-hold">
        {[0, 10, 20].map((s) => (
          <button
            key={s}
            aria-label={'Hold ' + s + ' seconds'}
            aria-pressed={d.hold === s}
            onClick={() => d.hold !== s && act(('hold' + s) as Order)}
          >
            {s ? '+' + s + ' s' : 'On time'}
          </button>
        ))}
      </div>
      <p className="nrail-dim">Mara can hold the ferry for up to 10 s and still catch the island bus.</p>
      <button className="nrail-major" onClick={() => act('run')}>
        Run boarding
      </button>
    </>
  );
}
function Outcome({
  r,
  t,
  send,
  back,
  jump,
}: {
  r: Report;
  t: number;
  send: () => void;
  back: (k: 'pine' | 'quay' | 'pier') => void;
  jump: (t: number) => void;
}) {
  const worst = r.groups.find((g) => g.ready === r.last)!;
  const gap = r.neighbours
    ? r.bus
      ? r.pass
        ? ''
        : r.groups.some((g) => g.land > 540)
          ? 'A shuttle reached the pier too late. Revisit the departures.'
          : worst.queue >= 24 && worst.lift && worst.land === 540
            ? 'A second pair waited for the cabin. Try staffing both lifts.'
            : worst.queue > 0
              ? 'The tail of a lantern had to wait for its front pair. Try sending them together.'
              : `The ${worst.route.toLowerCase()} exit cost ${worst.walk} s. Can you shorten it or move a pair to the other platform?`
      : 'The bus leaves before the ferry can meet it. Cut the hold.'
    : 'The neighbours missed 20:09. Dispatch them earlier at Quay.';
  return (
    <>
      <small>04 · Pier 9</small>
      <h2>{t < r.departure ? 'Last call' : r.pass ? 'Eight on deck' : r.aboard + ' of eight aboard'}</h2>
      <p className="nrail-line">
        <b>{t < r.departure ? 'Mara' : r.pass ? 'Lio' : 'Mara'}</b>{' '}
        {t < r.departure
          ? '“Follow the lanterns. A ticket check at the gate tells me nothing about who’s on deck.”'
          : r.pass
            ? '“We made it, Iona. Don’t light the ninth lamp until Kit hears it from the boat.”'
            : gap}
      </p>
      <p className="nrail-dim">Tap a pair to see when they reach the boat.</p>
      <div className="nrail-register">
        {r.groups.map((g) => (
          <button
            key={g.id}
            onClick={() => jump(g.ready)}
            aria-label={'Inspect ' + names[g.id] + ' at ' + stamp(g.ready)}
          >
            <span>
              {names[g.id]}
              <em>
                {g.route} · {g.lift ? 'Lift' : 'Stairs'}
                {g.queue ? ' · ' + g.queue + ' s wait' : ''}
              </em>
            </span>
            <span>
              {stamp(g.ready)}
              <em>
                {t < g.ready
                  ? t < g.land
                    ? 'In transit'
                    : t < g.gate
                      ? 'Approach'
                      : t < g.start
                        ? 'In queue'
                        : g.lift
                          ? 'In lift'
                          : 'On stairs'
                  : g.aboard
                    ? r.departure - g.ready + ' s spare'
                    : g.ready - r.departure + ' s late'}
              </em>
            </span>
          </button>
        ))}
      </div>
      {t < r.departure ? (
        <p>
          Ferry leaves at {stamp(r.departure)} · {Math.ceil(r.departure - t)} s left
        </p>
      ) : (
        <>
          <p>
            Neighbours {r.neighbours ? 'on time' : 'late'} · Bus {r.bus ? 'kept' : 'missed'} ·{' '}
            {Math.abs(r.margin)} s {r.margin < 0 ? 'late' : 'to spare'}
          </p>
          {r.pass && (
            <button className="nrail-major" onClick={send}>
              Send manifest
            </button>
          )}
        </>
      )}
      <div className="nrail-rework">
        <button onClick={() => back('pine')}>Change seats</button>
        <button onClick={() => back('quay')}>Redispatch</button>
        <button onClick={() => back('pier')}>Restaff pier</button>
      </div>
    </>
  );
}
export default function App({ state, save, finish, input }: Episode<State, Input>) {
  const d = useMemo(() => desk(state), [state]);
  const r = useMemo(() => (d.phase === 'report' ? project(d, input) : undefined), [d, input]);
  const [clock, seek] = useState<number | null>(null);
  const [anim, play] = useState<{ from: number; to: number } | null>(null);
  const end = r ? Math.max(r.last, r.departure + 18) : d.now;
  const t = clock ?? end;
  const top = useRef<HTMLElement>(null);
  function view() {
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }
  function watch(from: number, to: number, manual = false) {
    if (!manual && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      seek(null);
      play(null);
      return;
    }
    if (to <= from) {
      seek(null);
      play(null);
      return;
    }
    seek(from);
    play({ from, to });
  }
  useEffect(() => {
    if (!anim) return;
    const start = performance.now();
    const { from, to } = anim;
    const ms = 720 + (to - from) * 7;
    let id = 0;
    function frame(now: number) {
      const u = Math.max(0, Math.min(1, (now - start) / ms));
      // Linger on the transfer so the walk, lift and sailing remain legible.
      const split = from < 540 && to >= 600;
      const time = split
        ? u < 0.54
          ? from + ((540 - from) * u) / 0.54
          : 540 + ((to - 540) * (u - 0.54)) / 0.46
        : from + (to - from) * u;
      if (u >= 1) {
        seek(null);
        play(null);
      } else {
        seek(time);
        id = requestAnimationFrame(frame);
      }
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [anim]);
  function act(k: Order) {
    const n = step(state, k);
    const next = desk(n);
    save(n);
    if (next.phase === d.phase && d.phase !== 'quay') return;
    if (next.phase === 'report') {
      const outcome = project(next, input);
      watch(d.now, Math.max(outcome.last, outcome.departure + 18));
    } else watch(d.now, next.now);
    if (d.phase !== next.phase) view();
  }
  function back(to: 'pine' | 'quay' | 'pier' | 'undo') {
    seek(null);
    play(null);
    save(rewind(state, to));
    view();
  }
  const controls = { d, act, input };
  const count = r ? r.times.filter((x) => x <= Math.min(t, r.departure)).length : 0;
  const about =
    d.phase === 'pine'
      ? 'Eight makers · Four need a lift'
      : d.phase === 'quay'
        ? waiting(d) + ' at Quay · ' + d.fleet.rides.length + ' sent'
        : d.phase === 'pier'
          ? 'Two shuttles on the way'
          : count + ' / 8 aboard';
  const pulse =
    t < 180
      ? 'Over the harbour'
      : t < 240
        ? 'Crossing Quay'
        : t < 360
          ? 'Tall ship crossing'
          : t < 540
            ? 'Running to Pier 9'
            : t < (r?.departure ?? 600)
              ? 'Boarding'
              : 'Ferry away';
  return (
    <section className="nrail-root" ref={top} aria-label="Lantern Night railway">
      <section className="nrail-stage">
        <div className="nrail-clock">
          <strong>{stamp(t)}</strong>
          <span>{anim || clock != null ? pulse : about}</span>
        </div>
        <div className="nrail-map">
          <Coast d={d} t={t} r={r} />
          {['Pine', 'Quay', 'Pier 9', 'Ferry'].map((title, i) => (
            <span className="nrail-stop" key={title} style={{ left: [9, 34, 71, 92][i] + '%' }}>
              {title}
            </span>
          ))}
          {d.phase === 'quay' &&
            !anim &&
            (['Bridge', 'Loop'] as const).map((k) => (
              <button
                key={k}
                className={'nrail-map-' + k}
                aria-label={'Map ' + k}
                disabled={!!blocked(d, k)}
                onClick={() => act(k === 'Loop' ? 'loop' : 'bridge')}
              >
                {k} · {k === 'Loop' ? '5 min' : d.fleet.time < 6 ? 'Shut' : '3 min'}
              </button>
            ))}
          <span className="nrail-caption">{count} aboard</span>
        </div>
        {r && (
          <div className="nrail-scrub">
            <button
              onClick={() => {
                if (anim) {
                  play(null);
                  seek(null);
                } else watch(t >= end ? 0 : t, end, true);
              }}
            >
              {anim ? 'Skip' : t >= end ? 'Replay' : 'Resume'}
            </button>
            <input
              type="range"
              min={0}
              max={end}
              value={Math.floor(t)}
              aria-label="Journey time"
              aria-valuetext={stamp(t)}
              onChange={(e) => {
                play(null);
                seek(e.currentTarget.valueAsNumber);
              }}
            />
            <button
              onClick={() => {
                play(null);
                seek(r.departure);
              }}
            >
              At sailing
            </button>
          </div>
        )}
        <div className="nrail-strip">
          <div>
            <strong>Pine</strong>
            <span>20:00</span>
          </div>
          <div>
            <strong>Quay</strong>
            <span>20:04</span>
          </div>
          <div>
            <strong>Pier 9</strong>
            <span>{d.fleet.rides.length ? stamp(60 * d.fleet.rides[0].arrive).slice(0, 5) : '—'}</span>
          </div>
          <div>
            <strong>Ferry</strong>
            <span>{stamp(600 + d.hold)}</span>
          </div>
        </div>
        <div className="nrail-tools">
          <button disabled={!state.orders.length} onClick={() => back('undo')}>
            Undo
          </button>
          <button disabled={!state.orders.length} onClick={() => back('pine')}>
            Restart run
          </button>
          {anim && !r && (
            <button
              onClick={() => {
                play(null);
                seek(null);
              }}
            >
              Skip
            </button>
          )}
        </div>
      </section>
      <section className="nrail-panel" aria-label="Dispatch orders">
        {d.phase === 'pine' ? (
          <Roster {...controls} />
        ) : d.phase === 'quay' ? (
          <Dispatch {...controls} />
        ) : d.phase === 'pier' ? (
          <Marshals {...controls} />
        ) : (
          r && (
            <Outcome
              r={r}
              t={t}
              send={() => finish(state)}
              back={back}
              jump={(n) => {
                play(null);
                seek(n);
                view();
              }}
            />
          )
        )}
      </section>
    </section>
  );
}
