import { useEffect, useReducer, useRef, useState } from 'react';
import { CoastChart } from './CoastChart.ts';
import type { HarbourView } from './CoastChart.ts';
import { Harbour } from './harbour.ts';
import { Watch, crossings, distance, hornRange, probeLink, replySeconds, tower } from './watch.ts';
import type { Point } from './watch.ts';
import { ChartRoom } from './ChartRoom.tsx';
import { WatchReport } from './WatchReport.tsx';
import { DepotDrill } from './DepotDrill.tsx';
import type { DrillControls } from './DepotDrill.tsx';
import './game.css';

declare global {
  interface Window {
    render_game_to_text?: () => string;
    advanceTime?: (ms: number) => void;
  }
}
const logKey = 'breakwater.watches.v1:' + window.location.pathname.replace(/\/$/, '');
function readLog(): number[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(logKey) || '[]');
    if (
      Array.isArray(data) &&
      data.length <= crossings.length &&
      data.every((n) => typeof n === 'number' && n > 0 && Number.isFinite(n))
    )
      return data;
  } catch {
    /* This watch can still be played without storage. */
  }
  return [];
}
function minutes(seconds: number) {
  const n = Math.ceil(seconds);
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}
export default function Breakwater() {
  const canvas = useRef<HTMLCanvasElement>(null),
    screen = useRef<HTMLElement>(null);
  const [log, setLog] = useState(readLog),
    [sound, setSound] = useState(true),
    [flat, setFlat] = useState(false),
    [error, setError] = useState(''),
    [drillOpen, setDrillOpen] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const studying = useRef(false);
  const chartTrigger = useRef<HTMLButtonElement>(null);
  function practice(open: boolean) {
    studying.current = open;
    setChartOpen(open);
    if (!open) requestAnimationFrame(() => chartTrigger.current?.focus());
  }
  const drill = useRef<DrillControls>(null);
  const watch = useRef(new Watch()),
    view = useRef<HarbourView | null>(null),
    keys = useRef(new Set<string>()),
    waypoint = useRef<Point | null>(null);
  const audio = useRef<AudioContext | null>(null),
    audioOn = useRef(sound);
  const [, refresh] = useReducer((x: number) => x + 1, 0);
  function tone(frequency: number, duration: number, wave: OscillatorType = 'sine') {
    if (!audioOn.current) return;
    try {
      const ac = (audio.current ??= new AudioContext());
      void ac.resume().catch(() => {});
      const osc = ac.createOscillator(),
        gain = ac.createGain();
      osc.type = wave;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.065, ac.currentTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + duration + 0.01);
    } catch {
      /* Audio is optional on browsers without Web Audio. */
    }
  }
  function start(index: number) {
    watch.current = new Watch(index);
    watch.current.start();
    waypoint.current = null;
    keys.current.clear();
    tone(294, 0.22);
    canvas.current?.focus();
    refresh();
  }
  function buoy() {
    watch.current.buoy();
    tone(watch.current.nearestBuoy >= 0 ? 660 : 392, 0.14);
    refresh();
  }
  function horn() {
    if (watch.current.horn()) {
      tone(123, 0.9, 'triangle');
      tone(185, 0.92, 'triangle');
    }
    refresh();
  }
  function pause() {
    const s = watch.current;
    if (s.mode === 'playing') s.mode = 'paused';
    else if (s.mode === 'paused') s.mode = 'playing';
    keys.current.clear();
    waypoint.current = null;
    refresh();
  }
  function title() {
    setDrillOpen(false);
    watch.current = new Watch();
    waypoint.current = null;
    keys.current.clear();
    refresh();
  }
  function full() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void screen.current?.requestFullscreen?.().catch(() => {});
  }
  useEffect(() => {
    const pad = canvas.current,
      host = screen.current;
    if (!pad || !host) return;
    let h: HarbourView;
    try {
      h = flat ? new CoastChart(pad) : new Harbour(pad);
    } catch {
      // A failed 3D setup may already own the canvas. Remount a fresh one for 2D.
      if (!flat) setFlat(true);
      else setError('Canvas graphics are unavailable. Play all three route challenges in the chart room.');
      return;
    }
    view.current = h;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const resize = () => {
      h.resize(host.clientWidth, host.clientHeight);
      refresh();
    };
    const obs = new ResizeObserver(resize);
    obs.observe(host);
    resize();
    let frame = 0,
      gameTime = 0,
      paintTime = 0,
      lastStamp = 0;
    const update = (dt: number) => {
      if (studying.current) return;
      if (drill.current) {
        drill.current.step(dt);
        return;
      }
      const s = watch.current,
        before = s.mode,
        held = keys.current;
      let dx =
        Number(held.has('arrowright') || held.has('d')) - Number(held.has('arrowleft') || held.has('a'));
      let dz =
        Number(held.has('arrowdown') || held.has('s')) - Number(held.has('arrowup') || held.has('w'));
      let direction = h.steer(dx, dz);
      if (dx || dz) waypoint.current = null;
      else if (waypoint.current) {
        dx = waypoint.current.x - s.boat.x;
        dz = waypoint.current.z - s.boat.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.45) waypoint.current = null;
        else direction = { x: dx / Math.max(1.6, d), z: dz / Math.max(1.6, d) };
      }
      s.step(dt, direction);
      if (s.mode !== 'paused' && s.mode !== 'lost' && s.mode !== 'won') gameTime += dt;
      if (before !== 'returning' && s.mode === 'returning') {
        tone(659, 0.35);
        tone(880, 0.45);
        waypoint.current = null;
      }
      if (before !== 'won' && s.mode === 'won') {
        setLog((current) => {
          const next = [...current];
          next[s.level] = Math.min(next[s.level] ?? Infinity, Math.max(0.01, s.elapsed));
          try {
            localStorage.setItem(logKey, JSON.stringify(next));
          } catch {}
          return next;
        });
      }
    };
    const draw = () => h.draw(watch.current, reduced.matches ? 0 : gameTime, reduced.matches);
    const frameLoop = (stamp: number) => {
      const dt = lastStamp ? Math.min(0.08, (stamp - lastStamp) / 1000) : 0;
      lastStamp = stamp;
      if (studying.current) {
        frame = requestAnimationFrame(frameLoop);
        return;
      }
      for (let i = 0, n = Math.max(1, Math.ceil(dt * 60)); i < n; i++) update(dt / n);
      draw();
      paintTime += dt;
      if (paintTime > 0.085) {
        paintTime = 0;
        refresh();
      }
      frame = requestAnimationFrame(frameLoop);
    };
    frame = requestAnimationFrame(frameLoop);
    window.advanceTime = (ms: number) => {
      for (let i = 0, n = Math.max(1, Math.ceil(ms / 16.6667)); i < n; i++) update(ms / 1000 / n);
      draw();
      refresh();
    };
    window.render_game_to_text = () => {
      if (studying.current) return JSON.stringify({ mode: 'chartRoom' });
      if (drill.current) return JSON.stringify(drill.current.state());
      const s = watch.current;
      return JSON.stringify({
        mode: s.mode,
        view: flat ? 'chart' : 'harbour',
        watch: s.level + 1,
        coordinates: 'x east, z south, origin in mid-channel',
        cutter: s.boat,
        velocity: s.velocity,
        lighthouse: tower,
        ferry: s.ferry,
        reefs: s.chart.reefs,
        coaster: s.traffic,
        buoys: s.buoys,
        remaining: s.chart.inventory - s.buoys.length,
        range: s.chart.range,
        connected: s.signal.received,
        crewOnWatch: s.crewReady,
        confirmation: s.confirmation,
        time: s.timeLeft,
        bumps: s.bumps,
      });
    };
    const down = (e: KeyboardEvent) => {
      if (studying.current || e.defaultPrevented) return;
      const k = e.key.toLowerCase(),
        mode = watch.current.mode;
      if (k === 'f' && !e.repeat) {
        full();
        return;
      }
      if ((k === 'escape' || k === 'p') && !e.repeat && (mode === 'playing' || mode === 'paused')) {
        e.preventDefault();
        pause();
        return;
      }
      if (mode !== 'playing' || e.altKey || e.metaKey || e.ctrlKey) return;
      if (k === ' ' && e.target instanceof HTMLButtonElement) return;
      if (
        ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', ' ', 'h'].includes(k)
      ) {
        e.preventDefault();
        keys.current.add(k);
        if (!e.repeat && k === ' ') buoy();
        if (!e.repeat && k === 'h') horn();
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current.delete(e.key.toLowerCase());
    };
    const lostFocus = () => {
      keys.current.clear();
      waypoint.current = null;
      if (watch.current.mode === 'playing') pause();
    };
    const visibility = () => {
      if (document.hidden) lostFocus();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', lostFocus);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      obs.disconnect();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', lostFocus);
      document.removeEventListener('visibilitychange', visibility);
      delete window.advanceTime;
      delete window.render_game_to_text;
      view.current = null;
      h.dispose();
      void audio.current?.close().catch(() => {});
    };
  }, [flat]);
  const s = watch.current,
    chart = s.chart,
    currentIndex = Math.min(log.length, crossings.length - 1);
  const underway = s.mode === 'playing' || s.mode === 'returning',
    end = s.mode === 'won' || s.mode === 'lost';
  const signal = s.signal;
  const available = chart.inventory - s.buoys.length;
  const probe = probeLink(signal, s.boat, chart, s.traffic);
  const relay = probe.n ? 'Buoy ' + probe.n : 'West Light';
  const inEarshot = distance(s.boat, s.ferry) <= hornRange;
  function readout() {
    if (s.mode === 'returning') return 'Reply confirmed';
    if (signal.received) {
      if (!s.crewReady) return inEarshot ? 'Crew aft · Sound horn' : 'Crew aft · Come alongside';
      return 'Reply · ' + (Math.floor(s.confirmation * 10) / 10).toFixed(1) + ' / ' + replySeconds + ' s';
    }
    if (!available || s.nearestBuoy >= 0)
      return (signal.reached.size - 1) + ' of ' + s.buoys.length + ' buoys on air';
    const cause = { clear: 'Clear', range: 'Out of range', coaster: 'Coaster', reef: 'Reef' }[probe.condition];
    return relay + ' · ' + cause + ' · ' + probe.gap.toFixed(1) + '/' + chart.range;
  }
  function guidance() {
    if (s.mode === 'returning') return 'Ferry turning for shelter';
    if (signal.received)
      return s.crewReady
        ? 'Hold the signal for two seconds.'
        : 'Radio lit. Call the crew with your horn alongside the ferry.';
    if (s.messageUntil > s.elapsed) return s.message;
    if (!available) return 'No spare buoys. Sail back to lift and reposition one.';
    if (s.nearestBuoy >= 0) return 'Sail on to extend the chain or lift this buoy.';
    if (probe.condition === 'range') return 'Move closer to ' + relay + ' before laying a buoy.';
    if (probe.condition === 'reef') return 'A reef cuts this hop. Sail around it.';
    if (probe.condition === 'coaster') return 'The coaster is in the way. Wait or move the route.';
    return s.buoys.length
      ? 'Lay the next buoy inside the circle toward the ferry.'
      : 'Tap water toward the ferry. Lay a buoy inside the range circle.';
  }
  const chartButton = (
    <button className="bw-practice" ref={chartTrigger} onClick={() => practice(true)}>
      Chart room
    </button>
  );
  const soundButton = (
    <button
      className="bw-tool"
      aria-label={sound ? 'Mute sound' : 'Enable sound'}
      aria-pressed={sound}
      onClick={() => {
        audioOn.current = !sound;
        setSound(!sound);
        if (!sound) tone(370, 0.18);
      }}
    >
      {sound ? 'Sound on' : 'Sound off'}
    </button>
  );
  const label = (p: Point, y: number, txt: string, kind: string) => {
    const v = view.current?.project(p, y);
    if (!v) return null;
    return (
      <span className={'bw-pin ' + kind} style={{ left: v.x, top: v.y }}>
        {txt}
      </span>
    );
  };
  function aim(e: React.PointerEvent<HTMLCanvasElement>) {
    if (s.mode !== 'playing' || !view.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    waypoint.current = view.current.hit(
      (e.clientX - box.left) / box.width,
      (e.clientY - box.top) / box.height,
    );
    e.currentTarget.focus({ preventScroll: true });
  }
  return (
    <main className={'breakwater bw-' + s.mode} ref={screen} aria-label="Breakwater harbour game">
      <canvas
        key={flat ? "chart" : "harbour"}
        ref={canvas}
        onPointerDown={aim}
        onPointerMove={(e) => {
          if (e.buttons === 1) aim(e);
        }}
        tabIndex={underway ? 0 : -1}
        aria-label="Harbour. Steer with the arrow keys, WASD, or tap open water. Space lays or lifts a buoy. H sounds your horn. P pauses."
      />
      {chartOpen && <ChartRoom initial={s.level} onExit={() => practice(false)} />}
      {s.mode === 'title' && !drillOpen && !chartOpen && (
        <>
          <div className="bw-shade" />
          <header className="bw-mast">
            <span className="bw-mark">≈</span> ASTERFALL <span className="bw-separator">/</span> COAST
            RADIO
            <a className="bw-skyline" href="#skyline">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="5" y="2.5" width="14" height="15" rx="4" />
                <path d="M5 10H19M12 3V10M8 17L5 22M16 17L19 22M7 20H17M8 14h2m4 0h2" />
              </svg>
              Skyline
            </a>
          </header>
          <section className="bw-cover">
            <div className="bw-rule" />
            <h1>Breakwater</h1>
            <p>
              The ferry is sailing into a squall. Take your cutter around the reefs and relay the warning
              before the crossing closes.
            </p>
            {flat && !error && <div className="bw-fallback">3D unavailable · Sailing in 2D chart view</div>}
            <div className="bw-start">
              {error ? (
                <p role="alert">{error}</p>
              ) : (
                <button className="bw-launch" disabled={!view.current} onClick={() => start(currentIndex)}>
                  {log.length === 0
                    ? 'Cast off'
                    : log.length === crossings.length
                      ? 'Sail the night watch'
                      : 'Sail the next watch'}{' '}
                  <span aria-hidden="true">→</span>
                </button>
              )}
              {chartButton}
            </div>
            {!error && log.length > 0 && (
              <div className="bw-replays">
                {log.map((_, i) => (
                  <button key={i} onClick={() => start(i)}>
                    Replay {crossings[i].name.toLowerCase()}
                  </button>
                ))}
                {log.length === crossings.length && (
                  <button onClick={() => setDrillOpen(true)}>Floodgate drill</button>
                )}
              </div>
            )}
          </section>
          <footer className="bw-footer">
            <nav aria-label="Other games">
              <a href="https://asterfall.web.app/signal-floor/">Signal Floor</a>
              <a href="#classic">Classic</a>
              <a href="#adventure">Illustrated story</a>
              <a href="#episodes">Learning labs</a>
            </nav>
            <a href="https://tony-wu-home.web.app/">Tony Wu</a>
          </footer>
        </>
      )}
      {underway && (
        <>
          <header className="bw-hud">
            <div>
              <small>WATCH {String(s.level + 1).padStart(2, '0')} / 03</small>
              <h1>{chart.name}</h1>
              <p className="bw-mission">{chart.mission}</p>
            </div>
            <div className="bw-clock">
              <small>Squall in</small>
              <strong>{minutes(s.timeLeft)}</strong>
            </div>
          </header>
          <div className="bw-markers" aria-hidden="true">
            {label(tower, 7.7, 'West Light', 'tower')}
            {label(
              s.ferry,
              2.85,
              s.mode === 'returning'
                ? 'Returning'
                : signal.received
                  ? 'Ferry · radio received'
                  : 'Ferry · no signal',
              'ferry',
            )}
            {label(s.boat, inEarshot ? -2.35 : 2.75, 'You', 'cutter')}
            {s.mode === 'playing' && !signal.received && available > 0 && s.nearestBuoy < 0 && (probe.gap > 8 || probe.condition !== 'clear') && (
              label({ x: (s.boat.x + probe.source.x) / 2, z: (s.boat.z + probe.source.z) / 2 }, 0.1,
                probe.condition === 'clear' ? '✓' : '×', 'probe ' + probe.condition)
            )}
            {s.buoys.map((buoy, i) =>
              <span key={i}>{label(buoy, -1.2, signal.reached.has(i + 1) ? '' + (i + 1) : (i + 1) + ' · Offline',
                signal.reached.has(i + 1) ? 'relay' : 'offline')}</span>,
            )}
            {waypoint.current && label(waypoint.current, 0.08, '＋', 'waypoint')}
          </div>
          <div className="bw-sonde">{readout()}</div>
          <section className="bw-instruments" aria-label="Cutter controls">
            <div className="bw-radio" role="status">{guidance()}</div>
            <div className="bw-command">
              <div className="bw-rack">
                <small>Buoys<span> aboard</span></small>
                <strong>
                  {chart.inventory - s.buoys.length} <i>/ {chart.inventory}</i>
                </strong>
              </div>
              <button
                onClick={() => {
                  buoy();
                  canvas.current?.focus();
                }}
                disabled={s.mode !== 'playing'}
              >
                {s.nearestBuoy >= 0 ? 'Lift buoy' : 'Lay buoy'} <kbd>Space</kbd>
              </button>
              {(chart.needsLookout || inEarshot) && (
                <button
                  onClick={() => {
                    horn();
                    canvas.current?.focus();
                  }}
                  disabled={s.mode !== 'playing'}
                >
                  Horn <kbd>H</kbd>
                </button>
              )}
              <button onClick={pause} disabled={s.mode !== 'playing'} aria-label="Pause watch">
                Ⅱ
              </button>
            </div>
          </section>
          <div className="bw-helm">
            WASD / arrows to steer <span>·</span> Click or tap water to sail
          </div>
        </>
      )}
      {drillOpen && <DepotDrill ref={drill} onExit={title} />}
      {(s.mode === 'paused' || end) && !drillOpen && !chartOpen && (
        <div className={'bw-modal' + (end ? ' bw-after-watch' : '')}>
          <article>
            <small>
              WATCH {s.level + 1} · {chart.name}
            </small>
            <h1>
              {s.mode === 'paused'
                ? 'On standby'
                : s.mode === 'lost'
                  ? 'Squall closed in'
                  : s.level === 2
                    ? 'All ferries home'
                    : 'Ferry in harbour'}
            </h1>
            {s.mode === 'paused' ? <p>{chart.briefing}</p> : <WatchReport watch={s} />}
            {s.mode === 'won' && (
              <p className="bw-result">
                {minutes(s.elapsed)} on watch · {s.buoys.length} buoys deployed · {s.bumps} groundings
              </p>
            )}
            <button
              autoFocus
              className="bw-launch"
              onClick={() => {
                if (s.mode === 'paused') {
                  pause();
                  canvas.current?.focus();
                } else if (s.mode === 'won' && s.level < 2) start(s.level + 1);
                else if (s.mode === 'lost') start(s.level);
                else setDrillOpen(true);
              }}
            >
              {s.mode === 'paused'
                ? 'Resume watch'
                : s.mode === 'lost'
                  ? 'Try this crossing'
                  : s.level === 2
                    ? 'Floodgate drill'
                    : 'Sail the next watch'}{' '}
              →
            </button>
            <div className="bw-secondary">
              {s.mode === 'paused' && <button onClick={() => start(s.level)}>Restart watch</button>}
              {s.mode === 'won' && s.level === 1 && <button onClick={() => start(s.level)}>Replay this watch</button>}
              <button onClick={title}>{s.mode === 'won' && s.level === 2 ? 'Return to port' : 'Title screen'}</button>
              {chartButton}
              {soundButton}
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
