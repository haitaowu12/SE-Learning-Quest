import { useEffect, useMemo, useState } from 'react';
import { chapters, parts, inputs, outputs, seas, rules, dive, channels } from './model.ts';
import type { Design, Part, Sea, Dive } from './model.ts';
import { amend, certified, end, file, fresh, load, report, store, testCase } from './record.ts';
import type { Log } from './record.ts';
import { Review } from './Review.tsx';
import { Board } from './Board.tsx';
import { Ocean } from './Ocean.tsx';
import { Modal } from '../skyline/Journal.tsx';
import './deep.css';

function download(log: Log, proposal?: unknown) {
  const href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...report(log), proposal }, null, 2)], { type: 'application/json' }),
  );
  const a = document.createElement('a');
  a.href = href;
  a.download = proposal ? 'Deep-Signal-offer.json' : 'Deep-Signal-model.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1500);
}
function Evidence({
  r,
  review,
  tested,
  inspectEvent,
}: {
  r: Dive;
  review: (p: Part) => void;
  tested: boolean;
  inspectEvent: (i: number) => void;
}) {
  return (
    <div className="ds-evidence">
      {r.checks.map((c) => (
        <div key={c.id}>
          <b data-pass={tested ? c.pass : undefined}>
            {!tested ? '○' : c.pass ? '✓' : '×'} {c.id}
          </b>
          <div>
            {c.need}
            {tested && <strong>{c.observed}</strong>}
            <div>
              {c.via.map((p) => (
                <button key={p} onClick={() => review(p)}>
                  {parts[p].verb} → {parts[p].name}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
      {tested && (
        <details>
          <summary>Event log · {r.steps.length} observations</summary>
          {r.steps.map((s, i) => (
            <button key={s.phase} className="ds-event" onClick={() => inspectEvent(i)}>
              {s.at} s · {s.phase} · {s.message}
            </button>
          ))}
        </details>
      )}
    </div>
  );
}
function partsForChange(old: Design, current: Design) {
  const changes: string[] = [];
  for (const id of Object.keys(parts) as Part[]) {
    const p = parts[id];
    if (old.parts[id] !== current.parts[id])
      changes.push(p.name + ' · ' + p.options[old.parts[id]] + ' → ' + p.options[current.parts[id]]);
    const get = (d: Design) => d.wires.find((w) => w.to === id)?.from;
    const from = get(old),
      to = get(current);
    if (from !== to)
      changes.push(
        p.name + ' input · ' + (from ? outputs[from] : 'Open') + ' → ' + (to ? outputs[to] : 'Open'),
      );
  }
  for (const k of ['loss', 'blind', 'speed'] as const) {
    if (old[k] !== current[k]) changes.push(rules[k].values[old[k]] + ' → ' + rules[k].values[current[k]]);
  }
  return changes.join(' / ') || 'Prior design restored. Retest to qualify this revision.';
}
const suggestions = [
  'Wire the tracker to the pilot.',
  'Change the event that the recorder observes.',
  'Inspect the survey hardware and tracker.',
  'Inspect the pilot, loss rule and recorder.',
  'Check time and energy together.',
  'Try a different no-fix transition.',
];
const tabs = ['Build', 'Logic', 'Evidence'] as const;
type Tab = (typeof tabs)[number];
type Sheet =
  | 'Design review'
  | 'Mission log'
  | 'Model guide'
  | 'Contract met'
  | 'New expedition?'
  | 'Configuration'
  | 'Dive complete';
export default function App() {
  const [book, setBook] = useState(load);
  const { log, warning } = book,
    done = end(log),
    l = Math.min(log.signed.length, chapters.length - 1),
    chapter = chapters[l];
  const set = done ? log.signed[l] : log.live,
    d = set.model;
  const [caseId, choose] = useState<Sea>(() => set.tested.at(-1) ?? chapter.seas[0]);
  const [tab, switchTo] = useState<Tab>('Build');
  const [source, pick] = useState<Part | null>(null);
  const [part, select] = useState<Part>('eye');
  const [sheet, show] = useState<Sheet | null>(done ? 'Dive complete' : null);
  const [note, tell] = useState('');
  const [hint, reveal] = useState(false);
  const [run, start] = useState(false);
  const [clock, tick] = useState<number | null>(null);
  const r = useMemo(() => dive(l, d, caseId), [d, l, caseId]);
  const tested = set.tested.includes(caseId);
  const old = !done && log.old?.tested.includes(caseId) ? dive(l, log.old.model, caseId) : null;
  const complete = certified(l, set);
  const time = clock ?? (tested ? r.at : 0);
  const [marked, mark] = useState<number | null>(null);
  const reviewing = tested && clock !== null && !run;
  const step = reviewing && marked !== null ? r.steps[marked] : r.steps.findLast((s) => s.at <= time)!;
  function seeDive() {
    document.querySelector('.ds-shell')?.scrollTo(0, 0);
  }
  function inspectEvent(i: number) {
    mark(i);
    tick(r.steps[i].at);
    tell('');
    seeDive();
  }

  const next = chapter.seas.find((c) => !set.tested.includes(c) || !dive(l, d, c).pass);
  const hasMotion = matchMedia('(prefers-reduced-motion: reduce)').matches === false;
  function save(n: Log) {
    setBook(store(book, n));
  }
  function edit(model: Design) {
    if (done || run) return;
    const n = amend(log, model);
    if (n === log) return;
    save(n);
    pick(null);
    tick(null);
    tell(
      set.tested.length
        ? 'Model revised. Prior results kept for comparison. Retest this revision.'
        : 'Revision ' + n.live.revision + ' ready for a dive.',
    );
  }
  function inspect(p: Part) {
    select(p);
    show('Configuration');
    pick(null);
  }
  function changeCase(c: Sea) {
    choose(c);
    pick(null);
    tell('');
    tick(null);
  }
  function finish() {
    start(false);
    tick(null);
    save(testCase(log, caseId));
  }
  function launch() {
    if (run) {
      finish();
      return;
    }
    tell('');
    pick(null);
    mark(null);
    seeDive();
    if (!hasMotion) {
      finish();
      return;
    }
    tick(0);
    start(true);
  }
  useEffect(() => {
    if (!run) return;
    const anchor = performance.now();
    let id = 0;
    function frame(stamp: number) {
      const n = Math.max(0, stamp - anchor) * 0.019;
      if (n >= r.at) finish();
      else {
        tick(n);
        id = requestAnimationFrame(frame);
      }
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [run]);
  function fileNext() {
    const n = file(log);
    save(n);
    pick(null);
    tick(null);
    tell('');
    reveal(false);
    switchTo('Build');
    choose(chapters[n.signed.length]?.seas[0] ?? caseId);
    show(end(n) ? 'Dive complete' : null);
    document.querySelector('.ds-shell')?.scrollTo(0, 0);
  }
  function reset() {
    save(fresh());
    choose('clear');
    pick(null);
    tick(null);
    tell('');
    reveal(false);
    switchTo('Build');
    show(null);
  }
  const status = run
    ? step.message
    : reviewing
      ? step.at + ' s · ' + step.message
      : note ||
        (tested
          ? r.pass
            ? 'Test passed. ' +
              (caseId === 'dark' ? 'Manta surfaced empty.' : 'Pod delivered.') +
              ' ' +
              (r.limit - r.at) +
              ' s and ' +
              (r.budget - r.wh) +
              ' Wh spare.'
            : r.issue
          : suggestions[l]);
  const action = run
    ? 'Skip replay'
    : done
      ? 'Review expedition'
      : complete
        ? 'Sign contract'
        : tested && r.pass
          ? 'Next test'
          : tested
            ? 'Dive again'
            : 'Run dive';
  const call = () => {
    if (run) finish();
    else if (done) show('Dive complete');
    else if (complete) show('Contract met');
    else if (tested && r.pass && next) changeCase(next);
    else launch();
  };
  const partData = parts[part];
  const adjustable = chapter.tools.includes(part) && !done;
  const link = d.wires.find((w) => w.to === part);
  const rulesNow = (['loss', 'blind', 'speed'] as const).filter(
    (k) => l >= { loss: 3, blind: 5, speed: 4 }[k],
  );

  return (
    <main className="ds-shell">
      <header className="ds-head">
        <a href="#games" aria-label="All games">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z" />
          </svg>
          <span>Games</span>
        </a>
        <strong>
          Deep Signal <span className="ds-sub">MBSE</span>
        </strong>
        <button disabled={run} onClick={() => show('Mission log')}>
          Log {log.signed.length}/6
        </button>
        <button
          className="ds-guide"
          disabled={run}
          aria-label="Model guide"
          onClick={() => show('Model guide')}
        >
          ?
        </button>
      </header>
      <div className="ds-body">
        <div className="ds-ocean">
          <Ocean time={time} model={d} result={r} />
          <div className="ds-tag">
            <span>ROV &nbsp; MANTA</span>
            <b>{seas[caseId][0]}</b>
          </div>
          <div className="ds-meters">
            <span>
              {Math.floor(time)} / {r.limit} s
            </span>
            <span>
              {step.charge} / {r.budget} Wh
            </span>
          </div>
        </div>
        {tested && !run && (
          <div className="ds-history">
            <b>{step.phase}</b>
            <input
              type="range"
              aria-label="Dive time"
              min={0}
              max={r.at}
              value={time}
              onChange={(e) => {
                mark(null);
                tick(e.currentTarget.valueAsNumber);
                tell('');
              }}
            />
            <span>{time} s</span>
          </div>
        )}
        <div className="ds-work">
          <section className="ds-brief">
            <small>
              Contract 0{l + 1} &nbsp; / &nbsp; {chapter.topic}
            </small>
            <h1>{chapter.name}</h1>
            <p>{chapter.request}</p>
            <div className="ds-cases" aria-label="Test conditions">
              {chapter.seas.map((c) => (
                <button disabled={run} key={c} aria-pressed={c === caseId} onClick={() => changeCase(c)}>
                  {set.tested.includes(c) ? (dive(l, d, c).pass ? '✓ ' : '× ') : ''}
                  {seas[c][0]}
                </button>
              ))}
            </div>
            <p className="ds-environment">{seas[caseId][1]}</p>
            <button className="ds-text" onClick={() => reveal(!hint)} aria-expanded={hint}>
              {hint ? 'Hide hint' : 'Need a hint?'}
            </button>
            {hint && <p className="ds-hint">{chapter.hint}</p>}
          </section>
          <section className="ds-bench" aria-label="Manta model">
            <nav>
              {tabs.map((t) => (
                <button
                  key={t}
                  aria-pressed={t === tab}
                  disabled={run}
                  onClick={() => {
                    switchTo(t);
                    pick(null);
                    tell('');
                  }}
                >
                  {t}
                </button>
              ))}
              <span>Rev {set.revision}</span>
            </nav>
            {tab === 'Build' && (
              <>
                <Board
                  d={d}
                  edit={edit}
                  select={inspect}
                  active={
                    run || reviewing
                      ? step.part
                      : tested && r.owner !== 'logic'
                        ? (r.owner ?? undefined)
                        : undefined
                  }
                  source={source}
                  pick={pick}
                  note={tell}
                  locked={done || run}
                  inspectOnly={done && !run}
                />
                <div className="ds-instruction">
                  {source
                    ? outputs[source] + ' selected. Tap an input to connect.'
                    : l === 0 && !tested
                      ? 'Tap the solid dot on Tracker, then the ring on Pilot. You can also drag.'
                      : 'Tap a part to inspect it. Link a solid output to an input ring to replace a cable.'}
                </div>
              </>
            )}
            {tab === 'Logic' && (
              <div className="ds-logic">
                <div className="ds-sequence">
                  {['Survey', 'Locate', 'Guide', 'Recover', 'Return'].map((s) => (
                    <b key={s} data-now={(run || reviewing) && step.phase === s}>
                      {s}
                    </b>
                  ))}
                </div>
                {!rulesNow.length && (
                  <p>
                    With a fix, Manta moves to the pod and attempts collection. Without a fix, she searches
                    again for 50 seconds. You can change the behaviour from contract four.
                  </p>
                )}
                {rulesNow.map((k) => (
                  <section key={k}>
                    <strong>{rules[k].title}</strong>
                    <div>
                      {rules[k].values.map((v, j) => (
                        <button
                          key={v}
                          disabled={run || done}
                          aria-pressed={d[k] === j}
                          onClick={() => edit({ ...d, [k]: j })}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    <p>{rules[k].helps[d[k]]}</p>
                  </section>
                ))}
                <details>
                  <summary>Timing and energy model</summary>
                  <p>
                    Each leg uses the selected cruise setting. Survey and tracking take 3 s each. Waiting for
                    radio adds 45 s and 9 Wh. A repeated search adds 50 s and 12 Wh. Current adds 12 s and 8
                    Wh on return.
                  </p>
                  {Object.entries(parts).map(([id, v]) => (
                    <p key={id}>
                      {v.name} · {v.desc[d.parts[id as Part]]}
                    </p>
                  ))}
                </details>
              </div>
            )}
            {tab === 'Evidence' && (
              <div className="ds-log">
                <h3>
                  {seas[caseId][0]} · {tested ? 'Observed' : 'To verify'} · Rev {set.revision}
                </h3>
                <p>
                  Follow each requirement to its functions and assigned parts.{' '}
                  {tested
                    ? 'Select an event in the log to inspect the dive.'
                    : 'Run this condition to collect evidence.'}
                </p>
                <Evidence r={r} review={inspect} tested={tested} inspectEvent={inspectEvent} />
                {old && (
                  <div className="ds-older">
                    <strong>
                      Earlier revision {log.old!.revision} · {old.pass ? 'passed' : 'failed'}
                    </strong>
                    <p>{partsForChange(log.old!.model, d)}</p>
                    <p>
                      {old.at} s planned · {old.wh} Wh · {old.issue || 'Superseded by a model change.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
        {warning && <p className="ds-alert">{warning}</p>}
      </div>
      <footer className="ds-foot">
        <div>
          <small>
            {run || reviewing ? step.phase : tested ? (r.pass ? 'Passed' : 'Investigate') : 'Model desk'}{' '}
            &nbsp;·&nbsp; {set.tested.length}/{chapter.seas.length} tested
          </small>
          <p role="status">{status}</p>
        </div>
        <div className="ds-actions">
          {tested &&
            !run &&
            (reviewing ? (
              <button
                onClick={() => {
                  mark(null);
                  tick(null);
                }}
              >
                Result
              </button>
            ) : hasMotion ? (
              <button onClick={launch} aria-label="Replay dive">
                Replay
              </button>
            ) : (
              <button onClick={() => inspectEvent(0)}>Rewind</button>
            ))}
          <button className="ds-primary" onClick={call}>
            {action}
          </button>
        </div>
      </footer>
      {sheet && (
        <Modal key={sheet} title={sheet === 'Configuration' ? partData.name : sheet} close={() => show(null)}>
          {sheet === 'Configuration' && (
            <>
              <small>
                {partData.verb} · {inputs[part]} in · {outputs[part]} out
              </small>
              <p>
                {partData.name} is assigned to {partData.verb.toLowerCase()}.{' '}
                {part === 'eye'
                  ? 'It samples the environment.'
                  : link
                    ? 'Input from ' + parts[link.from].name + ' · ' + outputs[link.from] + '.'
                    : 'Its input is open.'}
              </p>
              {part === 'log' && (
                <p>A fix records where the pod is. A receipt records when the collector closed.</p>
              )}
              {(part === 'eye' || part === 'filter') && !channels(d) && (
                <p className="ds-alert">The sensor and tracker share no usable format.</p>
              )}
              {partData.options.map((v, i) => (
                <button
                  className="ds-choice"
                  key={v}
                  aria-pressed={d.parts[part] === i}
                  disabled={!adjustable}
                  onClick={() => {
                    edit({ ...d, parts: { ...d.parts, [part]: i } });
                    show(null);
                  }}
                >
                  <b>{v}</b>
                  <span>{partData.desc[i]}</span>
                </button>
              ))}
              {!adjustable && !done && (
                <p>The hardware is fixed for this contract. You can still change the wiring.</p>
              )}
              {link && !done && (
                <button
                  onClick={() => {
                    edit({ ...d, wires: d.wires.filter((w) => w.to !== part) });
                    show(null);
                    switchTo('Build');
                  }}
                >
                  Remove input cable
                </button>
              )}
            </>
          )}
          {sheet === 'Model guide' && (
            <>
              <h3>One model, three views</h3>
              <p>
                On this expedition you practise model-based systems engineering (MBSE). A contract describes
                the crew’s need. Your model decides what the vehicle can do. Run it to gather evidence.
              </p>
              <h3>Build</h3>
              <p>
                Tap a part to inspect its assigned function and implementation. Join a solid output dot to a
                hollow input ring. One output can feed multiple parts. A new cable replaces the previous
                input.
              </p>
              <h3>Logic</h3>
              <p>
                Pick the vehicle’s response to a lost link or a missing fix. Later contracts let you choose
                cruise speed and spend the battery on new equipment.
              </p>
              <h3>Evidence</h3>
              <p>
                Every run tests one condition. Follow a requirement back to its parts. Editing one view
                changes the same model everywhere. A prior revision cannot qualify the new one.
              </p>
              <p>
                This fictional vehicle uses a simplified deterministic model. The JSON export records your
                work. It uses a game-specific format.
              </p>
            </>
          )}
          {sheet === 'Contract met' && (
            <>
              <small>
                {chapter.topic} · Rev {set.revision}
              </small>
              <h3>{chapter.name}</h3>
              <p>{chapter.learn}</p>
              {chapter.seas.map((c) => {
                const t = dive(l, d, c);
                return (
                  <p key={c}>
                    ✓ {seas[c][0]} · {t.at} s · {t.wh} Wh
                  </p>
                );
              })}
              <button className="ds-primary" onClick={fileNext}>
                {l === 5 ? 'Finish expedition' : 'Accept contract ' + (l + 2)}
              </button>
            </>
          )}
          {sheet === 'Dive complete' && (
            <>
              <h3>Six contracts closed</h3>
              <p>
                Your vehicle recovered the pod in four final environments and returned empty when both sensors
                were blind. Which fault would invalidate that evidence on a different vehicle?
              </p>
              <button className="ds-primary" onClick={() => show('Design review')}>
                Negotiate a change
              </button>
              <button onClick={() => show('Mission log')}>Review model</button>
              <a href="#skyline/finale">Apply it to a passenger journey</a>
            </>
          )}
          {sheet === 'Design review' && (
            <Review model={d} revision={set.revision} send={(proposal) => download(log, proposal)} />
          )}
          {sheet === 'Mission log' && (
            <>
              <p>
                One model advances through six contracts. The export includes functions, parts, interfaces,
                transition rules, observations and requirement links.
              </p>
              <button className="ds-primary" onClick={() => download(log)}>
                Export model
              </button>
              {chapters.map((c, i) => (
                <article key={i}>
                  <h3>
                    {i + 1}. {c.name}
                  </h3>
                  <p>
                    {c.topic} ·{' '}
                    {i < log.signed.length
                      ? 'Signed · Rev ' + log.signed[i].revision
                      : i === l
                        ? 'In progress'
                        : 'Ahead'}
                  </p>
                  {log.signed[i] && (
                    <details>
                      <summary>Review evidence</summary>
                      <p>{c.learn}</p>
                      {c.seas.map((s) => {
                        const z = dive(i, log.signed[i].model, s);
                        return (
                          <p key={s}>
                            {seas[s][0]} · {z.at} s · {z.wh} Wh ·{' '}
                            {z.collected ? 'Pod delivered' : 'Empty return'}
                          </p>
                        );
                      })}
                    </details>
                  )}
                </article>
              ))}
              <button onClick={() => show('New expedition?')}>Start again</button>
            </>
          )}
          {sheet === 'New expedition?' && (
            <>
              <p>
                Replace this expedition’s designs and test results? Export the model first if you need the
                record.
              </p>
              <button onClick={() => show('Mission log')}>Keep expedition</button>
              <button onClick={reset}>Reset Deep Signal</button>
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
