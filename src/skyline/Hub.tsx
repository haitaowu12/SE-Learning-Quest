import { useState } from 'react';
import { progress } from './progress.ts';
import { Cover } from '../catalogue/Cover.tsx';
import '../catalogue/catalogue.css';
import './hub.css';
const stages = [
  [
    'quay',
    'Asterfall Quay',
    'Meet the last ferry',
    'Timetable & access',
    'Move a train, hold a sailing or change the route down to the water. Find a design that works in winter.',
    'Can six people make the connection when both services are on time?',
  ],
  [
    'network',
    'Sound Lines',
    'Build across the sound',
    'Network design',
    'Connect seven stations by rail and ferry. Buy capacity, retime the transfers and try closing every line in turn.',
    'Which neighbourhood loses service when a single link fails?',
  ],
  [
    'control',
    'Bridge Control',
    'Take the dispatcher’s seat',
    'Live operations',
    'Two platforms, one bridge. Choose who boards, when to wait and when to spend a diversion permit.',
    'Can the total look good while one platform misses its target?',
  ],
  [
    'finale',
    'Through Ticket',
    'Get eight riders home',
    'Integrated acceptance',
    'Join the railway, dispatch desk and ferry in a single trip. Bring a design from the Quay or start with the reference plan.',
    'Each local check passed. Where did the connecting passengers lose time?',
  ],
] as const;
export default function Hub() {
  const { completed, totals, finished, total } = progress();
  const first = completed.findIndex((n, i) => n < totals[i]);
  const [spot, set] = useState(first < 0 ? 3 : first);
  const [path, name, title, skill, brief, question] = stages[spot];
  return (
    <main className="sh-home">
      <header>
        <a href="#games">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z" />
          </svg>
          All games
        </a>
        <h1>Skyline</h1>
        <strong>
          {finished} / {total}
          <span> complete</span>
        </strong>
      </header>
      <div className="sh-layout">
        <div className="sh-stage">
          <div className="sh-banner" key={spot}>
            <Cover kind={path} />
          </div>
          <article>
            <small>
              0{spot + 1} &nbsp; / &nbsp; {skill}
            </small>
            <h2>{title}</h2>
            <p>{brief}</p>
            <a className="sh-play" href={'#skyline/' + path}>
              {completed[spot] === totals[spot] ? 'Revisit' : completed[spot] ? 'Continue' : 'Play'} {name}
            </a>
          </article>
        </div>
        <nav aria-label="Skyline campaign">
          <div className="sh-top">
            <h3>Asterfall Sound</h3>
            <p>Choose any chapter. Your plans stay here.</p>
          </div>
          {stages.map(([k, n, , s], i) => (
            <div className="sh-stop" key={k} data-here={spot === i}>
              <button
                aria-label={'Preview ' + n}
                aria-pressed={spot === i}
                onClick={() => {
                  set(i);
                  if (innerWidth < 850) document.querySelector('.sh-home')?.scrollTo({ top: 0 });
                }}
              >
                <span>{completed[i] === totals[i] ? '✓' : '0' + (i + 1)}</span>
                <section>
                  <b>{n}</b>
                  <em>{s}</em>
                </section>
              </button>
              <a href={'#skyline/' + k} aria-label={'Open ' + n}>
                <strong>
                  {completed[i]}/{totals[i]}
                </strong>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M7 3L20 12L7 21Z" fill="currentColor" />
                </svg>
              </a>
            </div>
          ))}
          <aside>
            <small>Before you play</small>
            <p>{question}</p>
          </aside>
        </nav>
      </div>
    </main>
  );
}
