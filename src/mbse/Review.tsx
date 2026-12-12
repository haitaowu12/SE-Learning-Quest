import { useState } from 'react';
import { parts, seas, negotiate } from './model.ts';
import type { Design } from './model.ts';

export function Review({
  model,
  revision,
  send,
}: {
  model: Design;
  revision: number;
  send: (proposal: unknown) => void;
}) {
  const [claw, fit] = useState(model.parts.claw);
  const [wh, capacity] = useState(81);
  const [sec, windowSize] = useState(80);
  const proposal = negotiate(model, claw, wh, sec);
  const { runs, cost, feasible } = proposal;
  const worst = runs.reduce((a, b) => (a.wh > b.wh ? a : b));
  const time = runs.reduce((a, b) => (a.at > b.at ? a : b));
  const spare = wh - worst.wh,
    wait = sec - time.at;
  return (
    <section className="ds-review">
      <small>Change request · After rev {revision}</small>
      <h3>One more voyage</h3>
      <p>
        The ship will wait 80 s. A rental battery supplies 81 Wh. You can swap collectors for free. Each extra
        second or watt-hour costs one credit. You have four.
      </p>
      <p>Keep all five tests, including the 65 s blackout return. Find a deal the crew can accept.</p>
      <div className="ds-alternatives">
        {parts.claw.options.map((c, i) => (
          <button key={c} aria-pressed={i === claw} onClick={() => fit(i)}>
            {c}
          </button>
        ))}
      </div>
      <label>
        Battery <strong>{wh} Wh</strong>
        <input
          aria-label="Proposed battery"
          type="range"
          min="81"
          max="85"
          value={wh}
          onChange={(e) => capacity(e.target.valueAsNumber)}
        />
      </label>
      <label>
        Pickup <strong>{sec} s</strong>
        <input
          aria-label="Proposed pickup"
          type="range"
          min="80"
          max="84"
          value={sec}
          onChange={(e) => windowSize(e.target.valueAsNumber)}
        />
      </label>
      <div className="ds-review-result" data-pass={feasible} role="status">
        <strong>
          {cost} / 4 credits · {feasible ? 'Crew accepts' : cost > 4 ? 'Over budget' : 'Revise the offer'}
        </strong>
        <p>
          {spare < 0 ? 'Short by ' + -spare + ' Wh.' : spare + ' Wh spare.'}{' '}
          {wait < 0 ? 'The ship leaves ' + -wait + ' s too soon.' : wait + ' s spare.'}
        </p>
      </div>
      <table>
        <caption>Predicted demand · All five conditions</caption>
        <thead>
          <tr>
            <th>Test</th>
            <th>Time</th>
            <th>Charge</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.sea}>
              <td>
                {r.pass ? '✓' : '×'} {seas[r.sea][0]}
              </td>
              <td>{r.at} s</td>
              <td>{r.wh} Wh</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {feasible
          ? 'Try the other collector. Which single change costs fewer credits?'
          : 'Watch the rip current. Can changing only the collector meet both limits?'}
      </p>
      <button className="ds-primary" disabled={!feasible} onClick={() => send(proposal)}>
        Export offer
      </button>
      <p>The signed design stays on file. This offer and its new test results are a separate experiment.</p>
    </section>
  );
}
