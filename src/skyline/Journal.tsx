import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { conditions, price, routes, shifts, simulate } from './service.ts';
import type { RecordOfShift, Progress, Plan, Trial } from './service.ts';

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="sk-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2 id="sk-modal-title">{title}</h2>
        <button aria-label="Close" onClick={close}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function explain(p: Plan) {
  return [
    p.early ? `${p.early} s early` : 'On time',
    routes[p.route],
    p.hold ? `${p.hold} s hold` : 'No hold',
  ].join(' · ');
}
function reading(t: Trial) {
  const last = t.last === null ? 'no route' : `${t.last} s`;
  return `${conditions[t.scenario].name} · ${t.aboard}/${t.total} aboard. Last rider ${last}, sailing ${t.departure} s.${t.stage ? (t.bus ? ' Bus kept.' : ' Bus missed.') : ''}`;
}
function record(i: number, w: RecordOfShift) {
  return [explain(w.plan), ...w.trials.map((c) => reading(simulate(i, w.plan, c)))];
}
function exportBook(s: Progress) {
  const rows = [
    '# Skyline · Asterfall Quay',
    'Fictional transfer exercise. Times in seconds from each trial start.',
  ];
  s.signed.forEach((w, i) =>
    rows.push('## ' + shifts[i].title, ...record(i, w), shifts[i].lesson, shifts[i].question),
  );
  if (s.joint)
    rows.push(
      '## Combined disruption',
      reading(simulate(3, s.signed[3].plan, 'combined')),
      'The signed plan covers separate disruptions only.',
    );
  if (s.signed.length < shifts.length) {
    const i = s.signed.length;
    rows.push('## Open shift · ' + shifts[i].title);
    if (s.previous) rows.push('Earlier plan', ...record(i, s.previous));
    rows.push('Current plan', ...record(i, s.work));
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([rows.join('\n\n') + '\n'], { type: 'text/markdown;charset=utf-8' }));
  a.download = 'Skyline-shift-log.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export function Journal({ s, storage, reset }: { s: Progress; storage: string; reset: () => void }) {
  const i = s.signed.length;
  return (
    <>
      <p>{storage || 'Your plans and completed trials are saved in this browser.'}</p>
      {s.signed.map((w, j) => (
        <article key={j}>
          <small>
            Shift {j + 1} · {price(w.plan)}/{shifts[j].budget} tickets
          </small>
          <h3>{shifts[j].title}</h3>
          {record(j, w).map((line) => (
            <p key={line}>{line}</p>
          ))}
          <strong>{shifts[j].skill}</strong>
          <p>{shifts[j].lesson}</p>
          <p>
            <em>{shifts[j].question}</em>
          </p>
        </article>
      ))}
      {s.joint && (
        <article>
          <small>Extra trial</small>
          <h3>Combined disruption</h3>
          <p>{reading(simulate(3, s.signed[3].plan, 'combined'))}</p>
          <p>The signed plan covers separate disruptions only.</p>
        </article>
      )}
      {i < shifts.length && (
        <article>
          <small>On duty · Shift {i + 1}</small>
          <h3>{shifts[i].title}</h3>
          {s.previous && (
            <>
              <strong>Earlier plan</strong>
              {record(i, s.previous).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </>
          )}
          <strong>Current plan</strong>
          {record(i, s.work).map((line) => (
            <p key={line}>{line}</p>
          ))}
          {!s.work.trials.length && <p>No completed trials on this plan yet.</p>}
        </article>
      )}
      <div className="sk-actions">
        <button className="sk-primary" onClick={() => exportBook(s)}>
          Download log
        </button>
        <button onClick={reset}>Start over</button>
      </div>
    </>
  );
}

export function Timing({
  trial,
  previous,
  inspect,
}: {
  trial: Trial;
  previous: Trial | null;
  inspect: (second: number) => void;
}) {
  const limit = Math.ceil(Math.max(trial.finish, previous?.finish ?? 0) / 10) * 10;
  function trace(t: Trial, label: string) {
    const margin =
      t.margin === null ? 'Route closed' : t.margin < 0 ? -t.margin + ' s late' : t.margin + ' s spare';
    return (
      <article>
        <small>
          {label} · {t.aboard}/{t.total} aboard
        </small>
        <h3>
          {margin}
          {t.stage > 0 && (t.bus ? ' · Bus kept' : ' · Bus missed')}
        </h3>
        <p>{explain(t.plan)}</p>
        <div className="sk-track-label">
          <span>Train {t.arrival} s</span>
          <span>Ferry {t.departure} s</span>
        </div>
        {t.parties.map((g, index) => {
          const late = g.ready === null || g.ready > t.departure;
          const name = index === 0 ? 'Stairs' : t.parties.length === 2 ? 'Step-free' : 'Pair ' + index;
          return (
            <div className="sk-bar" key={index}>
              <span>{name}</span>
              <div aria-hidden="true">
                {g.ready !== null && (
                  <i
                    style={{
                      left: (100 * t.arrival) / limit + '%',
                      width: (100 * (g.ready - t.arrival)) / limit + '%',
                      background: late ? '#ff9678' : '#88e6e1',
                    }}
                  />
                )}
                <b style={{ left: (100 * t.departure) / limit + '%' }} />
              </div>
              <span>{g.ready === null ? 'Closed' : g.ready + ' s'}</span>
            </div>
          );
        })}
      </article>
    );
  }
  return (
    <>
      <p>
        {conditions[trial.scenario].name} · Bars run from train arrival to the pier. The gold line marks
        sailing. Each pair needs step-free access.
      </p>
      {previous && trace(previous, 'Previous plan')}
      {trace(trial, 'Current plan')}
      <button className="sk-primary" onClick={() => inspect(trial.departure)}>
        Inspect departure at {trial.departure} s
      </button>
    </>
  );
}
