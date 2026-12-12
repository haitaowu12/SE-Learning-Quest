import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { built, clock, contracts, critical, diagnosis, name, service, spend, testPlan } from './model.ts';
import type { Journey, Link, Plan, Run } from './model.ts';
import type { Book } from './progress.ts';

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="sn-dialog-title"
    >
      <header>
        <h2 id="sn-dialog-title">{title}</h2>
        <button aria-label="Close" onClick={close}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
const label = (j: Journey) => name(j.start.from) + ' → ' + name(j.start.to);
export function routesByGroup(run: Run) {
  const groups = new Map<string, { j: Journey; count: number }>();
  for (const j of run.journeys) {
    const key = j.group + JSON.stringify(j.legs);
    groups.set(key, { j, count: (groups.get(key)?.count ?? 0) + 1 });
  }
  return [...groups.values()];
}
function receipt(r: Run) {
  return (
    r.scenario.name +
    ' · ' +
    r.onTime +
    '/' +
    r.total +
    ' on time · ' +
    (r.last === null ? 'Disconnected' : 'Last arrival ' + clock(r.last))
  );
}
export function compare(runs: Run[], before: Run[]) {
  const low = (x: Run[]) => Math.min(...x.map((r) => r.onTime));
  const change = low(runs) - low(before);
  return (
    'Worst test · ' +
    low(before) +
    ' → ' +
    low(runs) +
    ' on time' +
    (change === 0 ? '' : ' (' + (change > 0 ? '+' : '') + change + ')')
  );
}
export function TrialLog({ runs, plan, heading }: { runs: Run[]; plan: Plan; heading: string }) {
  return (
    <article>
      <h3>
        {heading} · {spend(plan)} credits
      </h3>
      {built(plan).map((k) => {
        const s = service(k, plan[k]!);
        return (
          <div className="sn-ledger" key={k}>
            <b>{s.name}</b>
            <span>
              {clock(s.phase)} · {s.every} min · {s.seats} seats
            </span>
          </div>
        );
      })}
      {runs.map((r) => (
        <p key={r.scenario.name}>
          {r.passed ? '✓' : '×'} {receipt(r)}
        </p>
      ))}
    </article>
  );
}
export function exportLog(book: Book) {
  const out = [
    '# Sound Lines · Asterfall Sound',
    'Fictional network. All departures repeat in both directions. Transfer time is one minute. Reservations are allocated in request order.',
  ];
  book.jobs.forEach((j, i) => {
    if (!j.signed) return;
    const c = contracts[i];
    out.push(
      '## ' + (i + 1) + ' · ' + c.title + ' · ' + spend(j.signed) + '/' + c.budget + ' credits',
      '### Released timetable',
    );
    for (const k of built(j.signed)) {
      const l = service(k, j.signed[k]!);
      out.push(
        '- ' +
          l.name +
          ' · ' +
          l.mode +
          ' · ' +
          clock(l.phase) +
          ' every ' +
          l.every +
          ' min · ' +
          l.seats +
          ' seats · ' +
          l.duration +
          ' min travel',
      );
    }
    for (const run of testPlan(c, j.signed)) {
      out.push('### ' + receipt(run));
      for (const { j: r, count } of routesByGroup(run)) {
        out.push(
          '- ' +
            count +
            ' × ' +
            label(r) +
            ' due ' +
            clock(r.start.by) +
            ' · ' +
            r.legs
              .map((l) => name(l.from) + ' ' + clock(l.depart) + ' to ' + name(l.to) + ' ' + clock(l.arrive))
              .join(', '),
        );
      }
    }
    out.push('### ' + c.skill, c.lesson, c.prompt);
  });
  out.push(
    'Practice outages are excluded. The results cover only listed conditions, demand and model assumptions.',
  );
  const u = URL.createObjectURL(new Blob([out.join('\n\n') + '\n'], { type: 'text/markdown;charset=utf-8' }));
  const a = document.createElement('a');
  a.download = 'Sound-Lines-evidence.md';
  a.href = u;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
}
export function Manifest({
  run,
  focus,
  inspect,
}: {
  run: Run;
  focus: Journey;
  inspect: (j: Journey, t: number) => void;
}) {
  const late = critical(run);
  return (
    <>
      <p>
        {receipt(run)}. {diagnosis(run)} Select a departure or arrival to track that group on the map.
      </p>
      {routesByGroup(run).map(({ j, count }, idx) => (
        <article key={idx}>
          <small>
            {j === late ? 'Limiting trip · ' : j === focus ? 'Selected · ' : ''}
            {count} riders · Due {clock(j.start.by)}
          </small>
          <h3>
            {label(j)} · {j.arrival === null ? 'No route' : clock(j.arrival)}
          </h3>
          {j.legs.map((l, i) => (
            <div key={l.key} className="sn-legs">
              <div>
                <b>
                  {name(l.from)} → {name(l.to)}
                </b>
                <span>
                  {i > 0 ? '1 min transfer + ' : ''}
                  {l.depart - l.ready} min wait{l.denied ? ' · ' + l.denied + ' full' : ''}
                </span>
              </div>
              <div>
                <button onClick={() => inspect(j, l.depart)}>Out {clock(l.depart)}</button>
                <button onClick={() => inspect(j, l.arrive)}>In {clock(l.arrive)}</button>
              </div>
            </div>
          ))}
        </article>
      ))}
    </>
  );
}

export function Timetable({ plan, choose }: { plan: Plan; choose: (k: Link) => void }) {
  return (
    <div className="sn-schedule">
      <small>First departures · Both directions</small>
      <div>
        {built(plan).map((k) => {
          const line = service(k, plan[k]!);
          return (
            <button key={k} onClick={() => choose(k)} aria-label={'Open ' + line.name + ' timetable'}>
              <b>{line.name}</b>
              {[0, 1, 2].map((j) => (
                <span key={j}>{clock(line.phase + j * line.every)}</span>
              ))}
            </button>
          );
        })}
      </div>
      <p>Allow one minute between services.</p>
    </div>
  );
}
export function Transfer({ j, inspect }: { j: Journey; inspect: () => void }) {
  if (j.arrival === null) return null;
  const limit = Math.max(j.arrival, j.start.by);
  return (
    <button className="sn-trace" onClick={inspect}>
      <small>
        {label(j)} · Due {clock(j.start.by)}
      </small>
      <span className="sn-bar">
        {j.legs.map((l) => (
          <i
            key={l.key}
            style={{
              left: (100 * l.depart) / limit + '%',
              width: (100 * (l.arrive - l.depart)) / limit + '%',
            }}
          />
        ))}
        <b style={{ left: (100 * j.start.by) / limit + '%' }} />
      </span>
      <span>Blue · travel &nbsp; Grey · gaps &nbsp; Arrived {clock(j.arrival)}</span>
    </button>
  );
}
