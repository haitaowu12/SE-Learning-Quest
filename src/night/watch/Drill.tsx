import { useState } from 'react';
import { bell, contacts, makers, stamp, type Inputs, type State } from './model.ts';
import { boundary, stress } from './margin.ts';
export function Drill({
  input,
  state,
  back,
  log,
}: {
  input: Inputs;
  state: State;
  back: () => void;
  log: () => void;
}) {
  const [delay, shift] = useState(0),
    [route, choose] = useState(state.contact),
    [claim, show] = useState(false);
  const source = contacts(input);
  const selected = { ...state, contact: route };
  const run = stress(input, selected, delay);
  const max = boundary(input, selected),
    boat = input.service.departure;
  const cap = boat - input.service.times[7] + 3;
  const targets = Object.values(source).filter((c) => c.enabled && c.deck);
  const response = run.missed
    ? run.missed + ' people miss the sailing. No set of messages can repair that.'
    : run.late
      ? 'All eight board. Kit still lacks ' +
        run.late +
        ' receipt' +
        (run.late === 1 ? '' : 's') +
        ' at the bell.'
      : 'All eight board. Kit has every receipt by the bell.';
  return (
    <div className="nw-watch nw-drill">
      <header>
        <div className="nt-kicker">The morning after · Optional experiment</div>
        <h1>How much time did we have?</h1>
        <p>
          Mara wants to use your plan again. Rain slows the last stretch from the lift for all four makers.
          Keep the same departure. Find the largest whole-second delay that still gets eight aboard and eight
          receipts to Kit by the bell.
        </p>
      </header>
      <div className="nw-pair">
        <section>
          <h2>Hold everything else fixed</h2>
          <p>
            Lio’s original message still goes missing. Ask for a replacement the moment she boards. Try each
            deck source you earned.
          </p>
          <div className="nw-parts">
            {(Object.keys(source) as (keyof typeof source)[]).map(
              (k) =>
                source[k].deck &&
                source[k].enabled && (
                  <button
                    key={k}
                    aria-pressed={k === route}
                    onClick={() => {
                      choose(k);
                      show(false);
                    }}
                  >
                    {source[k].name} · {source[k].delay} s
                  </button>
                ),
            )}
          </div>
          <label>
            Lift group delay <strong>+{delay} s</strong>
            <input
              aria-label="Lift group delay"
              type="range"
              min="0"
              max={cap}
              value={delay}
              onChange={(e) => {
                shift(+e.target.value);
                show(false);
              }}
            />
          </label>
          <div className="nw-adjust">
            <button
              disabled={!delay}
              onClick={() => {
                shift(delay - 1);
                show(false);
              }}
            >
              −1 s
            </button>
            <button className="nt-primary" onClick={() => show(true)}>
              Check limit
            </button>
            <button
              disabled={delay === cap}
              onClick={() => {
                shift(delay + 1);
                show(false);
              }}
            >
              +1 s
            </button>
          </div>
          <p aria-live="polite">
            {!claim
              ? response
              : max < 0
                ? 'Even at zero delay this source misses the bell. ' +
                  (targets.length === 1
                    ? 'Revisit your witness, buffer or relay choices in the log.'
                    : 'Try another source and compare.')
                : delay > max
                  ? response + ' Try a smaller delay.'
                  : delay < max
                    ? 'That works. Now go one second further.'
                    : 'Limit found. At +' +
                      (max + 1) +
                      ' s, ' +
                      (stress(input, selected, max + 1).missed
                        ? 'someone misses the ferry.'
                        : 'all eight board but Kit lacks proof at the bell.')}
          </p>
        </section>
        <section>
          <h2>Two deadlines</h2>
          <p>
            Each row follows a person to the deck, then their message to Drift. A dash means the boat left
            without them.
          </p>
          <table>
            <thead>
              <tr>
                <th>Maker</th>
                <th>
                  Deck by
                  <br />
                  {stamp(boat)}
                </th>
                <th>
                  Proof by
                  <br />
                  {stamp(bell)}
                </th>
              </tr>
            </thead>
            <tbody>
              {makers.map((m, i) => (
                <tr key={m}>
                  <th scope="row">{m}</th>
                  <td data-late={run.times[i] > boat}>
                    {stamp(run.times[i])}
                    {run.times[i] > boat ? ' ×' : ''}
                  </td>
                  <td data-late={run.times[i] > boat || run.proofs[i] > bell}>
                    {run.times[i] > boat ? '—' : stamp(run.proofs[i]) + (run.proofs[i] > bell ? ' ×' : '')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <div className="nt-tools">
        <button onClick={back}>Return to Drift</button>
        <button onClick={log}>Compare crossings</button>
      </div>
    </div>
  );
}
