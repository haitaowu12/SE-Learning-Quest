import { Poster } from '../night/Poster.tsx';
import { useState } from 'react';
import { Cover } from './Cover.tsx';
import { load } from '../mbse/record.ts';
import { chapters } from '../mbse/model.ts';
import { progress } from '../skyline/progress.ts';
import './catalogue.css';
const library = [
  [
    'skyline',
    '#skyline',
    'Skyline',
    'Transport strategy',
    'Run an interchange, build new routes and dispatch trains when the bridge closes.',
  ],
  [
    'mbse',
    '#mbse',
    'Deep Signal',
    'Model-based systems engineering',
    'Connect a submersible’s systems and watch your model take a dive.',
  ],
  [
    'breakwater',
    '#breakwater',
    'Breakwater',
    'Radio & interfaces',
    'Sail the harbour or try three untimed radio experiments in the Chart room.',
  ],
  [
    'adventure',
    '#adventure',
    'Asterfall',
    'Illustrated adventure',
    'Investigate a missing keeper. Find out who got a warning and who acted on it.',
  ],
  [
    'coffee',
    '#coffee',
    'Coffee Lab',
    'Service design',
    'Change the morning queue. Who still misses the meeting when the average improves?',
  ],
  [
    'harbour',
    '#harbour',
    'Harbour Line',
    'Project decisions',
    'Take a rail upgrade from early decisions to launch. Replay a decision to see its cost.',
  ],
  [
    'classic',
    '#classic',
    'Asterfall Classic',
    '24-quest RPG',
    'Rebuild the relay network through six regions. Your earlier choices shape the ending.',
  ],
  [
    'signal',
    import.meta.env.DEV ? 'https://asterfall.web.app/signal-floor/' : './signal-floor/',
    'Signal Floor',
    'Group game · 3–18 people',
    'Lead two rooms with different information. Requires a live connection.',
  ],
] as const;
export default function Catalogue() {
  const [filter, choose] = useState('All games');
  const trips = progress(),
    dives = load().log.signed.length;
  return (
    <main className="qe-root">
      <header className="qe-header">
        <img width="38" height="38" src="./quest-mark.svg" alt="" />
        <h1>SE Learning Quest</h1>
        <div aria-label="Filter games" role="group">
          {['All games', 'Solo', 'Group'].map((f) => (
            <button key={f} onClick={() => choose(f)} aria-pressed={filter === f}>
              {f}
            </button>
          ))}
        </div>
      </header>
      {filter !== 'Group' && <Poster />}
      <h2 className="qe-lib-title">{filter === 'Group' ? 'Group play' : 'Free play'}</h2>
      <section className="qe-shelf" aria-label="Games">
        {library.map(([kind, link, title, topic, desc], index) => {
          if (filter !== 'All games' && (filter === 'Group') !== (kind === 'signal')) return null;
          const feature = index < 2 || filter === 'Group';
          const track =
            kind === 'skyline'
              ? trips.finished + ' / ' + trips.total + ' missions'
              : kind === 'mbse'
                ? dives + ' / ' + chapters.length + ' contracts'
                : '';
          return (
            <a className={'qe-game ' + (feature ? 'qe-feature' : '')} key={kind} href={link}>
              <div className="qe-poster">
                <Cover kind={kind} />
                {track && <span>{track}</span>}
                <h2>{title}</h2>
              </div>
              <div className="qe-info">
                <b>{topic}</b>
                <p>{desc}</p>
              </div>
            </a>
          );
        })}
      </section>
      <footer>Single-player progress stays in this browser. Each game has its own save.</footer>
    </main>
  );
}
