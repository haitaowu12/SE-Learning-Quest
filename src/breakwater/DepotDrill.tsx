import { GamesLink } from '../app/GamesLink.tsx';
import { useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import { DepotView } from './DepotView.tsx';

type Route = 'desk' | 'radio';
type Recorder = 'panel' | 'gate';
type Verdict = 'Met' | 'Missed' | 'Unknown';
interface Trial {
  route: Route;
  recorder: Recorder;
}

const deadline = 30;
const panelTime = 2;
const gateTime = 23;
const progress = (elapsed: number, start: number, stop: number) =>
  Math.max(0, Math.min(1, (elapsed - start) / (stop - start)));
function observation(trial: Trial, clock: number) {
  if (trial.recorder === 'panel') {
    const detected = clock >= panelTime;
    return {
      detected,
      reading: detected ? '2 s · Panel logged alarm' : 'Waiting for panel',
      verdict: 'Unknown' as Verdict,
    };
  }
  // The operator carries the radio. Both alarm routes are recorded at the desk.
  const closureAt = trial.route === 'radio' ? gateTime : Infinity;
  const detected = clock >= closureAt;
  return {
    detected,
    reading: detected
      ? closureAt + ' s · Gate shut'
      : clock === deadline
        ? 'No closure by 30 s'
        : 'Awaiting gate closure',
    verdict: (detected ? 'Met' : 'Missed') as Verdict,
  };
}
export interface DrillControls {
  step(dt: number): void;
  state(): object;
}

const reasons: Record<Verdict, string> = {
  Unknown:
    'The panel logged delivery. Your recorder never measured gate position. Try the gate switch on the same alarm route.',
  Missed:
    'The gate stayed open through the deadline. The duty operator was in the yard. Try reaching them there.',
  Met: 'The gate switch recorded closure seven seconds before the deadline. The trial included the operator on their night round.',
};
const routeNames = { desk: 'Desk bell', radio: 'Portable radio' };
const recorderNames = { panel: 'Panel log', gate: 'Gate switch' };

function choices<T extends string>(
  name: string,
  options: Record<T, string>,
  value: T,
  select: (v: T) => void,
  disabled: boolean,
) {
  return (
    <fieldset disabled={disabled} className="bw-drill-choices">
      <legend>{name}</legend>
      {(Object.keys(options) as T[]).map((id) => (
        <label key={id}>
          <input type="radio" name={name} checked={value === id} onChange={() => select(id)} /> {options[id]}
        </label>
      ))}
    </fieldset>
  );
}

export function DepotDrill({ ref, onExit }: { ref: Ref<DrillControls>; onExit: () => void }) {
  const [route, setRoute] = useState<Route>('desk');
  const [recorder, setRecorder] = useState<Recorder>('panel');
  const [trial, setTrial] = useState<Trial | null>(null);
  const [clock, setClock] = useState(0);
  const [answer, setAnswer] = useState<Verdict | null>(null);
  const [previous, setPrevious] = useState<string>('');
  const elapsed = useRef(0);
  const running = trial !== null && clock < deadline;
  const measured = trial ? observation(trial, clock) : null;

  useImperativeHandle(ref, () => ({
    step(dt) {
      if (!trial || elapsed.current >= deadline) return;
      const before = Math.floor(elapsed.current);
      elapsed.current = Math.min(deadline, elapsed.current + 10 * dt);
      const after = Math.floor(elapsed.current);
      if (before !== after) setClock(after);
    },
    state() {
      return { mode: 'depotDrill', route, recorder, trial, clock, reading: measured?.reading, answer };
    },
  }));

  function run() {
    if (trial && measured)
      setPrevious(routeNames[trial.route] + ' / ' + recorderNames[trial.recorder] + ' · ' + measured.reading);
    elapsed.current = 0;
    setClock(0);
    setAnswer(null);
    setTrial({ route, recorder });
  }

  const changed = trial !== null && (trial.recorder !== recorder || trial.route !== route);
  const gateFeed = trial?.recorder === 'gate';
  return (
    <div className="bw-modal bw-drill">
      <DepotView
        panelLit={trial !== null && clock >= panelTime}
        walk={trial?.route === 'radio' ? progress(clock, 5, 15) : 0}
        closure={trial?.route === 'radio' ? progress(clock, 15, gateTime) : 0}
      />
      <article aria-label="Floodgate drill">
        <small>Depot · Night shift</small>
        <h1>Floodgate drill</h1>
        <p>
          The duty operator is out inspecting the yard. The depot gate must close within 30 seconds of a flood
          alarm. Set up a trial that can show whether it does.
        </p>
        {choices('Send the alarm to', routeNames, route, setRoute, running)}
        {choices('Connect the recorder to', recorderNames, recorder, setRecorder, running)}
        <div className="bw-readout" aria-label="Recorded evidence">
          <div>
            <small>{trial ? recorderNames[trial.recorder] : 'Recorder'}</small>
            <strong>{measured?.reading ?? 'Recorder ready'}</strong>
          </div>
          {gateFeed ? (
            <div aria-hidden="true" className={'bw-gate' + (measured?.detected ? ' shut' : '')}>
              <i />
              <i />
            </div>
          ) : (
            <span aria-hidden="true" className={'bw-lamp' + (measured?.detected ? ' lit' : '')} />
          )}
          <time>{clock} / 30 s</time>
          <progress aria-label="Trial time" max={30} value={clock} />
        </div>
        {!trial || changed || running || answer !== null ? (
          <button className="bw-launch" onClick={run} disabled={running}>
            {running ? 'Drill running…' : trial ? 'Run again' : 'Run the drill'}
          </button>
        ) : null}
        {trial && !running && !changed && measured && (
          <div className="bw-verdict">
            <p>What can the next shift conclude from your recording?</p>
            <div role="group" aria-label="Judge the evidence">
              {(['Met', 'Missed', 'Unknown'] as Verdict[]).map((v) => (
                <button aria-pressed={v === answer} key={v} onClick={() => setAnswer(v)}>
                  {v === 'Unknown' ? 'Cannot tell' : v === 'Met' ? 'Met deadline' : 'Missed deadline'}
                </button>
              ))}
            </div>
            {answer && (
              <p role="status">
                {answer === measured.verdict
                  ? reasons[measured.verdict]
                  : measured.verdict === 'Unknown'
                    ? 'You recorded a message at the panel. Can those data establish when the gate shut?'
                    : 'Read the gate switch at the end of the trial and compare it with the 30-second limit.'}
              </p>
            )}
          </div>
        )}
        {previous && <p className="bw-previous">Previous run · {previous}</p>}
        <div className="bw-secondary">
          <button onClick={onExit}>Return to port</button>
          <GamesLink />
        </div>
      </article>
    </div>
  );
}
