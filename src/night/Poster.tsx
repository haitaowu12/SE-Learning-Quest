import { load, titles } from './book.ts';
import { Tide } from './Tide.tsx';
import './poster.css';
export function Poster() {
  const {
    book: { now: r },
  } = load();
  return (
    <section className="nt-cover" aria-label="Story mode">
      <div className="nt-cover-art">
        <Tide phase={r.act} lit={r.act === 5} />
      </div>
      <div className="nt-caption">
        <div className="nt-capline">
          <i /> ASTERFALL &nbsp; / &nbsp; STORY MODE
        </div>
        <h2>
          The Ninth <em>Light</em>
        </h2>
        <p>
          {r.act === 5
            ? 'Your crossing is on file. Return to Drift or change a decision and see who it reaches.'
            : r.playing || r.act
              ? 'Night is falling on Asterfall Sound. Pick up your watch at “' + titles[r.act] + '”.'
              : 'Eight names on the ferry log. Four people still on the pier. You have until Lantern Night to find out why.'}
        </p>
        <div className="nt-caption-row">
          <a href="#night">
            {r.act === 5 ? 'Revisit the ending' : r.act || r.playing ? 'Continue story' : 'Begin story'}
          </a>
          <span>{r.act || r.playing ? r.act + ' of 5 acts complete' : 'Five acts · Saves as you play'}</span>
        </div>
      </div>
    </section>
  );
}
