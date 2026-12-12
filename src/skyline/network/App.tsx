import { useEffect, useMemo, useRef, useState } from 'react';
import {
  built,
  clock,
  contracts,
  critical,
  diagnosis,
  lines,
  name,
  service,
  simulate,
  spend,
  testPlan,
} from './model.ts';
import type { Journey, Link, Plan, Run } from './model.ts';
import { approve, edit, identical, load, persist } from './progress.ts';
import type { Book, Job } from './progress.ts';
import { MapView } from './Chart.tsx';
import { Dialog, Manifest, TrialLog, compare, exportLog, Timetable, Transfer } from './Log.tsx';
import './network.css';

type Panel =
  | 'Contracts'
  | 'Field guide'
  | 'Engineering note'
  | 'Compare plans'
  | 'Rider log'
  | 'Probe a failure'
  | 'Start again?';
const slowMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowest = (runs: Run[]) => runs.findIndex((r) => r.onTime === Math.min(...runs.map((a) => a.onTime)));
export default function SoundLines() {
  const [store, write] = useState(load);
  const { book, notice } = store;
  const i = book.index,
    c = contracts[i],
    job = book.jobs[i],
    plan = job.plan;
  const total = book.jobs.filter((j) => j.signed).length;
  const cost = spend(plan),
    money = c.budget - cost;
  const [panel, show] = useState<Panel | null>(null);
  const [history, setHistory] = useState<Plan[]>([]);
  const [selected, select] = useState<Link | null>(null);
  const [note, tell] = useState('');
  const [caseIndex, setIndex] = useState<number | null>(null);
  const [probe, stress] = useState<Link | null>(null);
  const [track, setTrack] = useState<Journey | null>(null);
  const [now, seek] = useState<number | null>(null);
  const [playing, play] = useState(false);
  const [recording, record] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const [guide, hint] = useState(false);
  const [reduced, reduce] = useState(slowMotion);
  const main = useRef<HTMLElement>(null);
  const runs = useMemo(() => testPlan(c, plan), [c, plan]);
  const previous = useMemo(() => (job.previous ? testPlan(c, job.previous) : null), [c, job.previous]);
  const challenges = useMemo(
    () =>
      built(plan).map((k) => ({
        k,
        r: simulate(plan, { ...runs[0].scenario, name: lines[k].name + ' out', blocked: [k] }),
      })),
    [runs, plan],
  );
  const activeIndex = caseIndex ?? lowest(runs);
  const run = challenges.find((a) => a.k === probe)?.r ?? runs[activeIndex];
  const focus = track ?? critical(run);
  const live = now !== null;
  const end = live && now >= run.end;
  const qualified = runs.every((r) => r.passed);
  const approved = job.signed && identical(job.signed, plan);
  const level = selected ? plan[selected] : null;
  const spec = selected && level ? service(selected, level) : null;
  const completed = runs.filter((r) => r.passed).length;
  const onSite = run.journeys.filter((j) => j.arrival !== null && j.arrival <= (now ?? 0)).length;

  function save(b: Book) {
    write(persist(b, store.raw, store.notice));
  }
  function replace(j: Job) {
    save({ ...book, jobs: book.jobs.map((x, k) => (k === i ? j : x)) });
  }
  function dismiss(p: Panel) {
    play(false);
    show(p);
  }
  function clear() {
    seek(null);
    play(false);
    record(false);
    setIndex(null);
    stress(null);
    setTrack(null);
    tell('');
    select(null);
    setMapKey((x) => x + 1);
  }
  function go(k: number) {
    clear();
    hint(false);
    save({ ...book, index: k });
    show(null);
    setHistory([]);
    main.current?.scrollTo(0, 0);
  }
  function update(next: Plan, description: string, remember = true) {
    const changed = edit(job, next, c);
    if (identical(next, plan)) {
      tell('This is already the current timetable.');
      return;
    }
    if (changed === job) {
      tell(
        'Short by ' +
          Math.max(1, spend(next) - c.budget) +
          ' credits. Remove a line or downgrade an express.',
      );
      return;
    }
    if (remember) setHistory((h) => [...h.slice(-39), plan]);
    replace(changed);
    tell(description + (job.tested ? ' Run all tests again.' : ''));
  }
  function build(k: Link) {
    if (live) return;
    if (plan[k]) {
      select(k);
      tell('');
      return;
    }
    select(null);
    if (lines[k].cost > money) {
      tell(lines[k].name + ' needs ' + lines[k].cost + ' credits. Select a built line to refund it.');
      return;
    }
    update({ ...plan, [k]: { express: false, phase: lines[k].phase } }, lines[k].name + ' built.');
    select(k);
  }
  function shift(amount: number) {
    if (!level || !selected || !spec) return;
    const phase = (level.phase + amount + spec.every) % spec.every;
    update(
      { ...plan, [selected]: { ...level, phase } },
      spec.name + ' departs first at ' + clock(phase) + '.',
    );
  }
  function upgrade() {
    if (!selected || !level || !spec) return;
    const express = !level.express;
    update(
      { ...plan, [selected]: { express, phase: level.phase % (express ? 4 : 6) } },
      express ? 'Express service funded. Check departure times.' : 'Standard service restored.',
    );
  }
  function undo() {
    const before = history.at(-1);
    if (!before) return;
    update(before, 'Change undone.', false);
    select(null);
    setHistory(history.slice(0, -1));
    setMapKey((x) => x + 1);
  }
  function remove() {
    if (!selected || !spec) return;
    const next = { ...plan };
    delete next[selected];
    update(next, spec.name + ' removed. ' + spec.cost + ' credits returned.');
    select(null);
  }
  function finish() {
    seek(run.end);
    play(false);
    if (recording) {
      replace({ ...job, tested: true });
      record(false);
    }
  }
  function start(k: number | null = null, fault: Link | null = null, newRun = true) {
    if (newRun && window.innerWidth < 816)
      main.current?.scrollTo(0, main.current.querySelector<HTMLElement>('.sn-chart')!.offsetTop - 8);
    show(null);
    setIndex(k);
    stress(fault);
    setTrack(null);
    select(null);
    tell('');
    setMapKey((x) => x + 1);
    const r = challenges.find((a) => a.k === fault)?.r ?? runs[k ?? lowest(runs)];
    const instant = reduced || !newRun;
    seek(instant ? r.end : 0);
    play(!instant);
    record(!!newRun && !instant && !fault && !job.tested);
    if (instant && newRun && !fault && !job.tested) replace({ ...job, tested: true });
  }
  function replay() {
    if (playing) {
      play(false);
      return;
    }
    if (end) seek(0);
    play(true);
  }
  function release() {
    if (!job.tested || !qualified || probe) return;
    replace(approve(job, c));
    dismiss('Engineering note');
  }
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => reduce(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const anchor = performance.now();
    const tick = (stamp: number) => {
      const elapsed = Math.max(0, stamp - anchor) / 1000;
      const t = (now ?? 0) + elapsed * Math.max(2.5, run.end / 8);
      if (reduced || t >= run.end) {
        finish();
        return;
      }
      seek(t);
      frame = requestAnimationFrame(tick);
    };
    function away() {
      if (document.hidden) play(false);
    }
    document.addEventListener('visibilitychange', away);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', away);
    };
  }, [playing, reduced, run]);
  const nextOpen = book.jobs.findIndex((j) => !j.signed);
  const next = i + 1 < contracts.length ? i + 1 : nextOpen;
  const groups = c.tests[0].demand;
  const testTitle = runs.length === 1 ? 'Run service' : 'Run all ' + runs.length + ' tests';
  return (
    <main ref={main} className="sn-game" aria-label="Sound Lines">
      <header className="sn-top">
        <a className="sn-home" href="#skyline">
          <svg width="34" height="27" viewBox="0 0 48 36" aria-hidden="true">
            <path fill="#ffb759" d="M0 26L16 3l7 10L32 0l16 26H36L31 14l-3 6 4 6H20l-5-9-6 9Z" />
            <path stroke="#93dfe4" strokeWidth="3" d="M3 30h41M12 35h26" />
          </svg>
          Skyline
        </a>
        <a href="#games">Games</a>
        <span />
        <button onClick={() => dismiss('Contracts')}>Contracts {total}/6</button>
        <button aria-label="Field guide" onClick={() => dismiss('Field guide')}>
          ?
        </button>
      </header>
      <div className="sn-shell">
        <div className="sn-title">
          <div>
            <button className="sn-title-button" onClick={() => dismiss('Contracts')}>
              Sound Lines · 0{i + 1} / 06 ▾
            </button>
            <h1>{c.title}</h1>
          </div>
          <div className="sn-wallet">
            <small>Credits left</small>
            <strong>
              {money} <span>/ {c.budget}</span>
            </strong>
          </div>
        </div>
        <div className="sn-play">
          <section className="sn-chart" aria-label="Network map">
            <MapView
              key={mapKey}
              jobIndex={i}
              c={c}
              plan={plan}
              focus={selected}
              run={run}
              live={live}
              time={now ?? 0}
              locked={playing}
              choose={build}
              connect={build}
              route={focus.legs.map((l) => l.key)}
              note={tell}
            />
            {live ? (
              <div className="sn-timeline">
                <strong>{clock(now)}</strong>
                <input
                  aria-label="Service clock"
                  type="range"
                  min={0}
                  max={run.end}
                  step={0.1}
                  value={now}
                  onChange={(e) => {
                    play(false);
                    seek(+e.target.value);
                  }}
                />
                {!reduced && (
                  <button onClick={replay}>{playing ? 'Pause' : end ? 'Replay' : 'Resume'}</button>
                )}
                {(!end || recording) && <button onClick={finish}>End</button>}
              </div>
            ) : (
              <div className="sn-key">
                <span>
                  <i /> Rail
                </span>
                <span>
                  <i /> Ferry
                </span>
                <span>+ Cost</span>
                <span>● Seats</span>
                <button disabled={!history.length} onClick={undo}>
                  Undo
                </button>
              </div>
            )}
          </section>
          <section className="sn-desk" aria-label="Design desk">
            <div className="sn-demands" aria-label="Passenger requests">
              {groups.map((d, g) => (
                <div key={g}>
                  <strong>{d.count}</strong>
                  <b>
                    {name(d.from)} → {name(d.to)}
                  </b>
                  <span>by {clock(d.by)}</span>
                </div>
              ))}
            </div>
            {live ? (
              <div className="sn-review">
                <small>
                  {probe
                    ? 'Practice outage'
                    : job.tested
                      ? completed + ' of ' + runs.length + ' tests passed'
                      : 'In service'}
                </small>
                <h2>{run.scenario.name}</h2>
                <p role="status">
                  {end
                    ? diagnosis(run)
                    : onSite +
                      ' / ' +
                      run.total +
                      ' arrived · Following ' +
                      name(focus.start.from) +
                      ' to ' +
                      name(focus.start.to)}
                </p>
                {end && job.tested && runs.length < 5 && (
                  <Transfer j={focus} inspect={() => dismiss('Rider log')} />
                )}
                {(end || job.tested) && (
                  <div className="sn-switch">
                    {runs.map((r, k) => (
                      <button
                        key={r.scenario.name}
                        aria-pressed={!probe && activeIndex === k}
                        onClick={() => start(k, null, false)}
                      >
                        {r.passed ? '✓' : '×'} {r.scenario.name} · {r.onTime}/{r.total}
                      </button>
                    ))}
                  </div>
                )}
                {job.tested && (
                  <>
                    <div className="sn-actions">
                      {(qualified || probe) && (
                        <button onClick={() => dismiss('Rider log')}>Rider log</button>
                      )}
                      {built(plan).length > 0 && (
                        <button onClick={() => dismiss('Probe a failure')}>Probe a failure</button>
                      )}
                    </div>
                    {previous && (
                      <button className="sn-text" onClick={() => dismiss('Compare plans')}>
                        {compare(runs, previous)} · Compare
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <>
                {selected && level && spec ? (
                  <article className="sn-inspector">
                    <div>
                      <small>
                        {spec.mode} · {spec.cost} credits
                      </small>
                      <button
                        aria-label="Close line editor"
                        onClick={() => {
                          select(null);
                          tell('');
                        }}
                      >
                        ×
                      </button>
                    </div>
                    <h2>{spec.name}</h2>
                    <p>
                      {spec.duration} min trip · Every {spec.every} min · {spec.seats} seats
                    </p>
                    <div className="sn-phase">
                      <span>First out</span>
                      <button onClick={() => shift(-1)} aria-label="Earlier departure">
                        −
                      </button>
                      <b>{clock(spec.phase)}</b>
                      <button onClick={() => shift(1)} aria-label="Later departure">
                        +
                      </button>
                    </div>
                    <div className="sn-actions">
                      <button disabled={!level.express && money < 2} onClick={upgrade}>
                        {level.express ? 'Local · Refund 2' : 'Express · Cost 2'}
                      </button>
                      <button onClick={remove}>Remove</button>
                    </div>
                    <p className="sn-secondary">
                      {level.express
                        ? 'Local restores a 6 min interval and 4 seats.'
                        : 'Express · ' + (spec.mode === 'Rail' ? 8 : 6) + ' seats every 4 min. Saves 1 min.'}
                    </p>
                  </article>
                ) : (
                  <article className="sn-brief">
                    <small>{c.skill}</small>
                    <p>{c.brief}</p>
                    <p className="sn-secondary">
                      {i === 0
                        ? 'A filled circle shows seats per departure. Select it to change the timetable.'
                        : 'Tap + to build. Select a line’s seat count to retime, upgrade or remove it.'}
                    </p>
                    <div className="sn-actions">
                      <button onClick={() => hint(!guide)}>{guide ? 'Hide hint' : 'Get a hint'}</button>
                      <button onClick={() => dismiss('Start again?')}>Reset</button>
                      {job.signed && !approved && (
                        <button onClick={() => update(job.signed!, 'Released timetable restored.')}>
                          Restore
                        </button>
                      )}
                    </div>
                    {guide && <p className="sn-secondary">{c.tip}</p>}
                    {built(plan).length > 0 && !guide && <Timetable plan={plan} choose={build} />}
                  </article>
                )}
                <div className="sn-message" role="status">
                  {note ||
                    (approved
                      ? 'Released plan · Ready for another contract.'
                      : job.tested
                        ? completed + ' of ' + runs.length + ' tests passed.'
                        : job.previous
                          ? 'New revision · Retest required.'
                          : '')}
                </div>
              </>
            )}
            <div className="sn-submit">
              {live && (!end || recording) ? (
                <button className="sn-go" onClick={finish}>
                  See results
                </button>
              ) : live ? (
                <>
                  <button className={qualified && !probe ? '' : 'sn-go'} onClick={clear}>
                    Edit plan
                  </button>
                  {probe ? (
                    <button onClick={() => start(null, null, false)}>Return to tests</button>
                  ) : qualified ? (
                    <button className="sn-go" onClick={release}>
                      {approved ? 'Review release' : 'Release plan'}
                    </button>
                  ) : (
                    <button onClick={() => dismiss('Rider log')}>Trace trip</button>
                  )}
                </>
              ) : (
                <>
                  <button className="sn-go" onClick={() => start(null, null, !job.tested)}>
                    {job.tested ? 'View results' : testTitle}
                  </button>
                  {approved && <button onClick={() => dismiss('Engineering note')}>Next</button>}
                </>
              )}
            </div>
            {notice && <p className="sn-warning">{notice}</p>}
          </section>
        </div>
        <footer>
          <a href="#skyline">Skyline hub</a>
          <span>Asterfall Sound</span>
          <a href="#skyline/control">Bridge Control</a>
        </footer>
      </div>
      {panel && (
        <Dialog key={panel} title={panel} close={() => show(null)}>
          {panel === 'Contracts' && (
            <>
              <p>Pick any contract. Each keeps its latest draft and last released service.</p>
              {contracts.map((v, k) => (
                <button className="sn-list" key={k} onClick={() => go(k)} aria-pressed={k === i}>
                  <b>
                    {book.jobs[k].signed ? '✓ ' : '0' + (k + 1) + ' · '}
                    {v.title}
                  </b>
                  <span>{v.skill}</span>
                </button>
              ))}
              {total > 0 && (
                <button className="sn-go" onClick={() => exportLog(book)}>
                  Export {total} released {total === 1 ? 'plan' : 'plans'}
                </button>
              )}
            </>
          )}
          {panel === 'Engineering note' && (
            <>
              <small>{total} / 6 released</small>
              <h3>{c.skill}</h3>
              <p>{c.lesson}</p>
              <p>{c.prompt}</p>
              <TrialLog plan={plan} runs={runs} heading="Released service" />
              {total === 6 ? (
                <a className="sn-go" href="#skyline/control">
                  Play Bridge Control
                </a>
              ) : (
                <button className="sn-go" onClick={() => go(next)}>
                  Next · {contracts[next].title}
                </button>
              )}
              <div className="sn-actions">
                <button onClick={() => exportLog(book)}>Download log</button>
                <a href="#skyline">Skyline hub</a>
                {total !== 6 && <a href="#skyline/control">Bridge Control</a>}
              </div>
            </>
          )}
          {panel === 'Compare plans' && previous && job.previous && (
            <>
              <p>
                {compare(runs, previous)}. Check the changes to the lines and departure minutes. The last
                contract tests each design’s own links.
              </p>
              <TrialLog plan={job.previous} runs={previous} heading="Previous" />
              <TrialLog plan={plan} runs={runs} heading="Current" />
            </>
          )}
          {panel === 'Rider log' && (
            <Manifest
              run={run}
              focus={focus}
              inspect={(j, t) => {
                show(null);
                setTrack(j);
                seek(t);
                main.current?.querySelector('.sn-chart')?.scrollIntoView({ block: 'nearest' });
              }}
            />
          )}
          {panel === 'Probe a failure' && (
            <>
              <p>
                Remove one line from the normal timetable. These extra tests leave your plan and its release
                unchanged. Select a row to replay the outage.
              </p>
              {challenges.map(({ k, r }) => (
                <button className="sn-list" key={k} onClick={() => start(null, k)}>
                  <b>{r.scenario.name}</b>
                  <span>
                    {r.onTime}/{r.total} on time · {r.last === null ? 'Disconnected' : clock(r.last)}
                  </span>
                </button>
              ))}
            </>
          )}
          {panel === 'Start again?' && (
            <>
              <p>Return to the initial network for this contract. The latest release stays in your log.</p>
              <button
                className="sn-go"
                onClick={() => {
                  show(null);
                  clear();
                  update(c.start, 'Starting design restored.');
                }}
              >
                Restore starting lines
              </button>
            </>
          )}
          {panel === 'Field guide' && (
            <>
              <h3>Follow the passengers</h3>
              <p>
                Everyone starts at 08:00. Yellow badges count riders waiting. Flags mark destinations. A tick
                shows arrivals so far are on time. An exclamation mark means at least one rider arrived late.
                Watch the vehicles, then open the rider log to follow any transfer. The highlighted path
                belongs to the selected group.
              </p>
              <h3>Build or revise</h3>
              <p>
                Drag between adjacent stations, tap them in sequence, or press + on a corridor. Its number is
                the cost. Tap a seat count to change the first departure in both directions, add express
                service or recover the full cost. Express repeats every four minutes. Its starting minute
                wraps to that cycle.
              </p>
              <h3>How seats work</h3>
              <p>
                Each direction has its own vehicles. Passengers book the earliest available arrival in the
                order listed. A full departure means waiting or taking another route. Transfers take one
                minute. Arrival on the stated minute counts.
              </p>
              <h3>Test a claim</h3>
              <p>
                All required trials run together. The weakest result plays first. Use the clock and rider log
                to find a missed connection. Probe a failure tests a single additional outage from normal
                service. Any design change requires fresh results.
              </p>
              <p>
                This fictional model omits variable dwell, fleet circulation and platform limits. Your
                released plans stay in this browser. Download your log from Contracts.
              </p>
            </>
          )}
        </Dialog>
      )}
    </main>
  );
}
