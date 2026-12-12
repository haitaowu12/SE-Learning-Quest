import { useRef, useState, useEffect } from 'react';
import type { Episode } from '../contract.ts';
import { parts } from '../../mbse/model.ts';
import { Cavern, Cell } from './Cavern.tsx';
import { Pod } from '../../catalogue/Cover.tsx';
import {
  currents,
  demand,
  dock,
  docked,
  moves,
  names,
  order,
  radio,
  range,
  replay,
  rig,
  route,
  start,
  spare,
  blocked,
  height,
  target,
  undo,
  vectors,
  width,
} from './model.ts';
import type { Input, Move, Order, Snapshot, State } from './model.ts';
import './dive.css';

function Choice({
  label,
  items,
  active,
  pick,
  title,
}: {
  label: string;
  items: readonly string[];
  active: number;
  pick: (i: number) => void;
  title?: string;
}) {
  return (
    <div className="ntd-row" role="group" aria-label={label}>
      <span>{label}</span>
      {title && <em>{title}</em>}
      <div>
        {items.map((c, i) => (
          <button key={c} type="button" aria-pressed={i === active} onClick={() => pick(i)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
const bearing = (at: number) => String.fromCharCode(65 + (at % width)) + (1 + Math.floor(at / width));
const keyToOrder: Record<string, Move> = { ArrowLeft: 'L', ArrowRight: 'R', ArrowDown: 'D', ArrowUp: 'U' };
function pilotText(m: Snapshot, need: number, s: State, input: Input) {
  if (m.charge < need)
    return (
      'To finish from here, Manta needs ' +
      (need - m.charge) +
      ' more Wh. Undo a detour or refit at the ship.'
    );
  if (m.charge === 0) return 'Battery empty. Undo a move or refit Manta.';
  if (m.fixed) return 'Position locked. Close the claw to get a receipt.';
  if (target(m) === 'transmitter') return 'The deck transmitter is here. Scan the silt, then latch.';
  if (target(m) === 'cell')
    return rig(s).reading & 1
      ? 'Spare cell below you. Scan the rock shelf, then latch.'
      : 'Echoes scatter off the rock. Bring a camera and Fusion to recover the cell.';
  if (m.brake) return 'Brake armed for the next move. Thrust into the current to hold position there.';
  if (currents.includes(m.at))
    return m.radio
      ? 'Good hold. Thrust left to clear the current.'
      : 'Good hold. Thrust in any open direction to leave the stream.';
  if (m.at === 25 && m.radio)
    return input.proof === 'deck'
      ? 'Brake to cross left or go up through Sera’s passage to save 1 Wh.'
      : 'The stream pushes right. Use Brake before thrusting left.';
  if (s.trace?.endsWith('C') && m.at === spare && m.radio)
    return 'Cell latched. Both items are secure. Head for the ship.';
  if (s.trace?.endsWith('C'))
    return m.radio
      ? 'Transmitter latched. Bring it back to the ship.'
      : 'Cell aboard. Now find the orange transmitter.';
  if (m.radio) return 'Claw receipt recorded. Return to the white ring beneath the ship.';
  if (m.at === dock)
    return 'Tap a lit circle, drag Manta or use the arrows. Bring the orange transmitter home.';
  return 'Steer to the orange transmitter in the silt. Blue arrows push you one extra step.';
}
function coordinateHint(input: Input, m: Snapshot) {
  const goal = m.radio ? dock : radio;
  const r = route(input, m.at, goal);
  const cmd = r.directions[0];
  if (cmd && cmd !== 'B' && m.brake && currents.includes(m.at + vectors[cmd as Move]))
    return 'Release Brake so the current can carry Manta east.';
  if (!cmd) return m.fixed ? 'Latch here while the claw has a fix.' : 'Scan, then latch before moving on.';
  if (cmd === 'B')
    return (
      (m.brake ? 'Brake armed. Thrust ' : 'Brake, then thrust ') +
      names[r.directions[1] as Move] +
      '. The stream will try to push Manta away.'
    );
  return (
    'Pip • “From ' +
    bearing(m.at) +
    ', steer ' +
    names[cmd as Move] +
    ' towards ' +
    (m.radio ? 'the ship' : 'the transmitter') +
    '. This leg needs ' +
    r.cost +
    ' Wh.”'
  );
}
function Arrow({ move }: { move: Move }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23">
      <path
        d="M12 21V3M4 11L12 3L20 11"
        transform={'rotate(' + moves.indexOf(move) * 90 + ' 12 12)'}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
    </svg>
  );
}
export default function App({ state: s, save, finish, input }: Episode<State, Input>) {
  const [note, say] = useState('');
  const root = useRef<HTMLElement>(null);
  const b = rig(s),
    m = replay(s, input) ?? start(s);
  const { home, need, both } = demand(input, m);
  const diving = s.trace !== null,
    done = docked(m);
  const armed = diving && !done;
  function moveTop() {
    const el = root.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }
  function set(next: State) {
    say('');
    save(next);
  }
  function drive(k: Order) {
    const next = order(s, input, k);
    if (typeof next === 'string') {
      say(next);
      return;
    }
    set(next);
  }
  function launch() {
    if (b.error) {
      say(b.error);
      return;
    }
    set({ ...s, trace: '' });
    moveTop();
  }
  useEffect(() => {
    if (!armed) return;
    function steer(e: KeyboardEvent) {
      if (
        !Object.hasOwn(keyToOrder, e.key) ||
        e.defaultPrevented ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        document.querySelector('dialog[open]')
      )
        return;
      const a = e.target;
      if (
        a instanceof HTMLElement &&
        (a.isContentEditable ||
          a.matches('input,select,textarea') ||
          (!root.current?.contains(a) && a !== document.body))
      )
        return;
      e.preventDefault();
      if (!e.repeat) drive(keyToOrder[e.key]);
    }
    window.addEventListener('keydown', steer);
    return () => window.removeEventListener('keydown', steer);
  }, [armed, s, input]);
  const barriers = Array.from({ length: width * height }, (_, i) => i)
    .filter((i) => blocked(input, i))
    .map(bearing)
    .join(', ');
  const advice =
    input.proof === 'gate'
      ? b.reading === 3 || m.spare
        ? 'Sera raised the gate at B4. You can pass through the gold ring by the cell.'
        : 'Sera opened the route to the shelf at B5. This rig can only recover the transmitter at F5.'
      : 'Sera raised the deck screen at D2. The upper passage lets you return around the current.';
  return (
    <section
      className="ntd"
      aria-label="Manta salvage"
      ref={root}
      tabIndex={-1}
      data-phase={!diving ? 'fit' : done ? 'back' : 'pilot'}
    >
      <div className="ntd-chart">
        <div className="ntd-hud" aria-live="polite" aria-atomic="true">
          <span>
            <b>Manta</b> &nbsp; {diving ? bearing(m.at) : 'Pier 9'}
          </span>
          <div className="ntd-charge" data-risk={m.charge <= need}>
            <i style={{ width: (m.charge / range) * 100 + '%' }} />
          </div>
          <span>{m.charge} Wh</span>
        </div>
        <Cavern s={s} input={input} m={m} drive={drive} busy={!armed} />
        <div className="ntd-key">
          <span data-found={m.spare}>
            <svg aria-hidden="true" width="23" height="23" viewBox="-24 -24 48 48">
              <Cell />
            </svg>
            {m.spare ? '✓ Cell aboard' : 'Spare cell'}
          </span>
          <span data-found={m.radio}>
            <svg aria-hidden="true" width="26" height="26" viewBox="-21 -26 42 47">
              <Pod x={0} y={2} />
            </svg>
            {m.radio ? '✓ Radio aboard' : 'Deck transmitter'}
          </span>
        </div>
      </div>
      <div className="ntd-console">
        {!diving ? (
          <div className="ntd-fit">
            <h2>Rig Manta</h2>
            <p>
              Mara’s deck transmitter sank into silt. Recover it with a latch record. A spare cell on the rock
              shelf would power one more relay.
            </p>
            <Choice
              label="Sensor"
              items={parts.eye.options}
              active={s.eye}
              pick={(eye) => set({ ...s, eye })}
              title={['Image', 'Echo', 'Image + echo'][s.eye]}
            />
            <Choice
              label="Tracker"
              items={parts.filter.options}
              active={s.filter}
              pick={(filter) => set({ ...s, filter })}
              title={['Reads images', 'Reads echoes', 'Reads either'][s.filter]}
            />
            <div className="ntd-signals" aria-label="Predicted scan coverage">
              <span data-ok={!!(b.reading & 2)}>{b.reading & 2 ? '✓' : '×'} Silt · echo</span>
              <span data-ok={!!(b.reading & 1)}>{b.reading & 1 ? '✓' : '×'} Rock · image</span>
            </div>
            <Choice
              label="Recorder input"
              items={['Fix', 'Receipt']}
              active={Number(s.receipt)}
              pick={(receipt) => set({ ...s, receipt: !!receipt })}
              title={s.receipt ? 'Claw closed' : 'Object located'}
            />
            <Choice
              label="Radio repair"
              items={['Stream', 'Buffer']}
              active={Number(s.buffer)}
              pick={(buffer) => set({ ...s, buffer: !!buffer })}
              title={s.buffer ? 'Retry on loss · 4 Wh' : 'Live only · 1 Wh'}
            />
            <div role="status" className="ntd-note" data-warn={!!note}>
              {note ||
                'Gear uses ' +
                  b.hardware +
                  ' of 54 Wh. Recovery needs at least ' +
                  need +
                  ' Wh.' +
                  (b.reading === 3 ? ' Both targets need ' + both + ' Wh.' : '')}
            </div>
            <button className="ntd-action" onClick={launch}>
              Launch Manta
            </button>
          </div>
        ) : done ? (
          <div className="ntd-end">
            <small>Pier 9 · Recovered</small>
            <h2>Back in Mara’s hands</h2>
            <p>
              “Seeing the transmitter wasn’t proof we had it. Yesterday we made the same mistake with the
              gate. This time I’ll send word from the deck.”
            </p>
            <div className="ntd-delivery">
              <b>Deck transmitter · {s.buffer ? 'Buffer' : 'Stream'}</b>
              <p>
                {s.buffer
                  ? 'The radio can retry a missed transmission. A retry will take time.'
                  : 'Mara will send live. A missed transmission will need another path.'}
              </p>
              <b>{m.spare ? 'Spare recovered · Six relay cells' : 'Cell left behind · Five relay cells'}</b>
              <p>
                {m.spare
                  ? 'The extra power gives Pip another routing option.'
                  : 'Pip will need to build the link with the power on hand.'}
              </p>
              <b>
                {s.trace!.length} orders · {m.charge} Wh left
              </b>
            </div>
            <button className="ntd-action" onClick={() => finish(s)}>
              Hand over transmitter
            </button>
            <button
              className="ntd-link"
              onClick={() => {
                set({ ...s, trace: null });
                moveTop();
              }}
            >
              Try another rig
            </button>
          </div>
        ) : (
          <>
            <div className="ntd-line">
              <small>{m.radio ? 'Return to ship' : 'Find the transmitter'}</small>
              <span>Home · {home} Wh</span>
            </div>
            <div className="ntd-note" data-warn={!!note || m.charge < need} role="status">
              {note || pilotText(m, need, s, input)}
            </div>
            <div className="ntd-helm">
              <div className="ntd-pad" role="group" aria-label="Move Manta">
                {moves.map((k) => (
                  <button key={k} aria-label={'Thrust ' + names[k]} data-way={k} onClick={() => drive(k)}>
                    <Arrow move={k} />
                  </button>
                ))}
                <span>{bearing(m.at)}</span>
              </div>
              <div className="ntd-tools">
                <button onClick={() => drive('B')} aria-label="Brake" aria-pressed={m.brake}>
                  Brake <i>{m.brake ? 'Armed' : '+3'}</i>
                </button>
                <button
                  onClick={() => drive('S')}
                  aria-label="Scan"
                  className={target(m) && !m.fixed && (m.at !== spare || b.reading === 3) ? 'ntd-action' : ''}
                >
                  Scan <i>1 Wh</i>
                </button>
                <button onClick={() => drive('C')} aria-label="Latch" className={m.fixed ? 'ntd-action' : ''}>
                  Latch <i>2 Wh</i>
                </button>
              </div>
            </div>
            <div className="ntd-actions">
              <button disabled={!s.trace} onClick={() => set(undo(s))}>
                Undo
              </button>
              <button
                onClick={() => say(m.charge < need ? pilotText(m, need, s, input) : coordinateHint(input, m))}
              >
                Hint
              </button>
              <button
                onClick={() => {
                  set({ ...s, trace: null });
                  moveTop();
                }}
              >
                Refit
              </button>
            </div>
            <p className="ntd-voice">{advice}</p>
            <details>
              <summary>Controls &amp; power</summary>
              <p>
                Tap an adjacent ring, drag the sub from its dot, or press an arrow key. Every thrust costs 1
                Wh. Once over a target, tap it to scan and again to latch. You can also use Scan and Latch.
                Moving away loses the fix.
              </p>
              <p>
                Blue currents push one step east for free. Arm Brake to stop on a current for 3 extra Wh. It
                releases after one move. Home shows the least charge needed to return from this spot.
              </p>
              <p>
                From here, bringing the transmitter home takes at least {need} Wh.
                {!m.spare &&
                  (b.reading === 3
                    ? ' Bringing both takes ' + both + ' Wh.'
                    : ' This rig cannot read the rock shelf.')}
              </p>
              <p>
                Columns run A to G from the left. Rows run 1 to 5 from the top. Home is A1, the cell is B5 and
                the transmitter is F5. Currents push east at C1 and D4. Blocked squares are {barriers}.
              </p>
              <p>
                Undo backs up one order. Refit returns to the ship and starts a fresh dive with empty cargo.
              </p>
            </details>
          </>
        )}
      </div>
    </section>
  );
}
