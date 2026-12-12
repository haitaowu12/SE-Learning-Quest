import { useRef, useLayoutEffect, useState } from 'react';
import {
  derive,
  load,
  save,
  report,
  dossier,
  fork,
  swap,
  titles,
  update,
  type Book,
  type Chapters,
} from './book.ts';
import { roles, actions, scene } from './scenes.ts';
import { Cast } from './Cast.tsx';
import { Tide } from './Tide.tsx';
import Case from './case/App.tsx';
import Dive from './dive/App.tsx';
import Radio from './radio/App.tsx';
import Rail from './rail/App.tsx';
import { Drill } from './watch/Drill.tsx';
import Watch from './watch/App.tsx';
import type { Inputs } from './watch/model.ts';
import './night.css';

function download(book: Book) {
  const link = document.createElement('a');
  link.download = 'Ninth-Light-log.md';
  link.href = URL.createObjectURL(new Blob([report(book)], { type: 'text/markdown;charset=utf-8' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
function chime(final = false) {
  try {
    const ctx = new AudioContext();
    const notes = final ? [294, 440, 587, 659, 880, 1175] : [294, 440, 659];
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * (final ? 0.19 : 0.095),
        v = ctx.createGain(),
        wave = ctx.createOscillator();
      wave.frequency.value = freq;
      wave.connect(v);
      v.connect(ctx.destination);
      v.gain.setValueAtTime(0, t);
      v.gain.linearRampToValueAtTime(0.054, t + 0.012);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      wave.start(t);
      wave.stop(t + 1.4);
    });
    setTimeout(() => void ctx.close(), 3200);
  } catch {
    /* Sound is decorative */
  }
}
const practice = ['#skyline/finale', '#mbse', '#breakwater', '#skyline/control', '#adventure/archive'];
const deep = [
  'Follow another passenger',
  'Model a different dive',
  'Run the coast radio',
  'Keep the bridge moving',
  'Investigate a count',
];
function Log({ book, replace, close }: { book: Book; replace: (b: Book) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rewind, select] = useState<number | null>(null);
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const { now, other } = book;
  const here = dossier(now),
    there = other ? dossier(other) : [];
  return (
    <dialog className="nt-log" aria-labelledby="nt-logtitle" ref={dialog} onCancel={close}>
      <header>
        <h2 id="nt-logtitle">Keeper’s log</h2>
        <button onClick={close}>Close</button>
      </header>
      {rewind !== null ? (
        <section>
          <h3>Replay {titles[rewind]}?</h3>
          <p>
            This crossing moves to the second slot.{' '}
            {other ? 'It will replace your other crossing at “' + titles[other.act] + '”. ' : ''}Earlier
            decisions stay in place. You can switch back in the log.
          </p>
          <button onClick={() => select(null)}>Cancel</button>{' '}
          <button className="nt-primary" onClick={() => replace(fork(book, rewind))}>
            Start replay
          </button>
        </section>
      ) : (
        <>
          <section>
            <p>
              {other
                ? 'This crossing is at “' +
                  titles[now.act] +
                  '”. Switch to “' +
                  titles[other.act] +
                  '” to continue the other one.'
                : 'Change one decision and see how it reaches Kit. Replaying an act keeps this crossing for comparison.'}
            </p>
            <div className="nt-tools">
              {other && (
                <button className="nt-primary" onClick={() => replace(swap(book))}>
                  Switch crossings
                </button>
              )}
              <button onClick={() => download(book)}>Export log</button>
            </div>
          </section>
          {titles.slice(0, 5).map((t, i) => (
            <section key={t}>
              <h3>
                {i + 1} · {t}
              </h3>
              {here[i] ? (
                <>
                  <strong>
                    {here[i][0]} · {here[i][1]}
                  </strong>
                  <p>{here[i][2]}</p>
                </>
              ) : (
                <p>{now.act === i ? 'Current watch' : 'Ahead'}</p>
              )}
              {there[i] && (
                <aside>
                  Other crossing · {there[i][1]}
                  <br />
                  {there[i][2]}
                </aside>
              )}
              {i <= now.act && (
                <div className="nt-tools">
                  <button onClick={() => select(i)}>Replay act {i + 1}</button>
                  <a href={practice[i]}>{deep[i]} ↗</a>
                </div>
              )}
            </section>
          ))}
          {now.act === 5 && (
            <section>
              <h3>What would you count?</h3>
              <p>
                A clinic counts invitations as appointments kept. Which event would you trust? Design one test
                that could fool it. How would you find the last person if the link went down?
              </p>
              <a href="#coffee">Try another service in Coffee Lab ↗</a>
            </section>
          )}
        </>
      )}
    </dialog>
  );
}
function Interlude({ book, go, log }: { book: Book; go: () => void; log: () => void }) {
  const [drill, startDrill] = useState(false);
  const [v, talk] = useState(0),
    { act } = book.now,
    o = derive(book.now);
  const { where, frame, voices } = scene(act, o),
    [who, line] = voices[v];
  function enter(value: boolean) {
    startDrill(value);
    document.querySelector('.nt-shell')?.scrollTo(0, 0);
  }
  if (drill)
    return <Drill input={o as Inputs} state={book.now.states[4]!} log={log} back={() => enter(false)} />;
  return (
    <section className="nt-scene">
      <div className="nt-view">
        <Tide phase={act} lit={act === 5} />
        <Cast key={who} who={who} className="nt-face" aria-hidden="true" />
      </div>
      <div className="nt-lines">
        <div className="nt-kicker">{where}</div>
        <h1>{act === 5 ? (o.ending!.onTime ? 'Nine lights on Drift' : 'After the bell') : titles[act]}</h1>
        <p>{frame}</p>
        <div className="nt-speaking" aria-live="polite">
          <strong>{who}</strong> · {roles[who]}
          <blockquote>“{line}”</blockquote>
        </div>
        <div className="nt-options">
          {voices.map(([name], i) => (
            <button key={name} aria-pressed={i === v} onClick={() => talk(i)}>
              <Cast who={name} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
        {act === 5 ? (
          <div className="nt-tools">
            <button className="nt-primary" onClick={() => enter(true)}>
              Find the limit
            </button>
            <button onClick={log}>Compare crossings</button>
          </div>
        ) : (
          <button className="nt-primary" onClick={go}>
            {actions[act]} <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </section>
  );
}
export default function App() {
  const [record, set] = useState(load),
    latest = useRef(record),
    [opened, open] = useState(false);
  const root = useRef<HTMLElement>(null),
    [rev, revision] = useState(0);
  const { book: b, warning } = record,
    r = b.now,
    o = derive(r),
    n = r.act;
  function commit(book: Book) {
    latest.current = save(latest.current, book);
    set(latest.current);
  }
  function replace(book: Book) {
    open(false);
    commit(book);
    revision(rev + 1);
  }
  function episode<K extends keyof Chapters & number>(i: K) {
    function apply(s: Chapters[K], finish: boolean) {
      if (latest.current.book.now.act !== i) return;
      const after = update(latest.current.book, s, finish);
      if (after.now.act !== i && after.sound) chime(i === 4);
      commit(after);
    }
    return {
      state: r.states[i] as Chapters[K],
      save: (s: Chapters[K]) => apply(s, false),
      finish: (s: Chapters[K]) => apply(s, true),
    };
  }
  useLayoutEffect(() => {
    const el = root.current!;
    el.scrollTop = 0;
    el.focus({ preventScroll: true });
  }, [n, r.playing, rev]);
  return (
    <main className="nt-shell" ref={root} tabIndex={-1} aria-label={'The Ninth Light · ' + titles[n]}>
      <nav className="nt-head" aria-label="Story">
        <a href="#games" aria-label="All games">
          ‹ Games
        </a>
        <div>
          <b>The Ninth Light</b>
          <span>{n === 5 ? 'Epilogue' : 'Act ' + (n + 1) + ' of 5'}</span>
        </div>
        <button
          aria-pressed={b.sound}
          aria-label="Sound"
          onClick={() => {
            if (!b.sound) chime();
            commit({ ...b, sound: !b.sound });
          }}
        >
          <svg
            width="19"
            height="20"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 9h4l6-5v16l-6-5H2z" />
            <path d={b.sound ? 'M15 8q4 4 0 8m3-11q7 7 0 14' : 'M16 9l6 6m-6 0 6-6'} />
          </svg>
        </button>
        <button onClick={() => open(true)} aria-label="Keeper’s log">
          Log
        </button>
      </nav>
      {warning && (
        <div className="nt-warning" role="status">
          {warning}
        </div>
      )}
      <div key={rev + ':' + n} className="nt-frame">
        {!r.playing ? (
          <Interlude
            book={b}
            log={() => open(true)}
            go={() => commit({ ...b, now: { ...r, playing: true } })}
          />
        ) : n === 0 ? (
          <Case input={null} {...episode(0)} />
        ) : n === 1 ? (
          <Dive input={o.finding!} {...episode(1)} />
        ) : n === 2 ? (
          <Radio input={o.salvage!} {...episode(2)} />
        ) : n === 3 ? (
          <Rail input={o.relay!} {...episode(3)} />
        ) : (
          <Watch input={o as Inputs} {...episode(4)} />
        )}
      </div>
      {opened && <Log book={b} replace={replace} close={() => open(false)} />}
    </main>
  );
}
