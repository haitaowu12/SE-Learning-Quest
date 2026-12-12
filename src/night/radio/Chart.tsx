import { memo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { describe, pos, rocks, sites, stations, stop } from './model.ts';
import type { State, Target, Site, Point, Input, Trace } from './model.ts';

const many = (n: number) => Array.from({ length: n }, (_, k) => k);
const wave = (v: number) => Math.sin(v * 45.7294) * 0.5 + 0.5;
const coastlines = [
  'M-20 -14H129L127 33L146 64L103 96L117 139L76 169L92 209L59 247L84 293L78 333L41 382L-15 398Z',
  'M1021 -15H898L914 29L891 53L911 106L895 158L927 191L909 219L948 258L913 301L937 369L972 412L1027 383Z',
  'M-14 437L66 466L80 500L149 518L175 551L167 581L218 596L229 651L246 715H-15Z',
  'M1031 460L955 446L922 473L920 521L843 540L824 585L787 601L802 626L753 673L767 701H1031Z',
  'M207 79L252 94L259 127L228 170L191 171L174 146L170 111Z',
  'M475 41L506 38L538 67L544 102L500 117L462 98L450 62Z',
  'M754 107L778 70L804 94L834 97L841 133L816 177L769 168L742 142Z',
  'M292 534L337 511L368 520L409 560L392 593L350 617L292 595Z',
  'M593 531L635 507L683 535L710 575L685 609L626 619L600 580Z',
  'M298 202L331 160L371 178L406 238L382 256L343 275L298 248Z',
  'M598 208L645 157L664 170L703 199L701 240L645 274L607 251Z',
];
const woodlots = [
  [35, 40],
  [58, 128],
  [24, 203],
  [41, 278],
  [978, 59],
  [954, 147],
  [987, 266],
  [39, 510],
  [112, 554],
  [32, 604],
  [130, 660],
  [188, 649],
  [960, 518],
  [901, 581],
  [965, 663],
  [849, 655],
  [899, 654],
];
const Cove = memo(function Cove() {
  return (
    <g>
      <defs>
        <linearGradient id="nr-sea" x1="0" x2=".28" y2="1">
          <stop stopColor="#25436f" />
          <stop offset=".5" stopColor="#1a5176" />
          <stop offset="1" stopColor="#112d53" />
        </linearGradient>
        <linearGradient id="nr-cliff" x2=".25" y2="1">
          <stop stopColor="#9c7691" />
          <stop offset=".22" stopColor="#6b6488" />
          <stop offset="1" stopColor="#263958" />
        </linearGradient>
        <linearGradient id="nr-coast" x2="0" y2="1">
          <stop stopColor="#6788a0" />
          <stop offset="1" stopColor="#315979" />
        </linearGradient>
        <radialGradient id="nr-glow">
          <stop stopColor="#ffcf88" stopOpacity=".55" />
          <stop stopColor="#ffc369" stopOpacity="0" offset="1" />
        </radialGradient>
        <pattern id="nr-grid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path
            d="M0 0V80H80"
            fill="none"
            stroke="#a2d7ef"
            opacity=".15"
            strokeWidth="1.8"
            strokeDasharray="4 8"
          />
        </pattern>
        <g id="nr-pine">
          <path fill="#172f54" d="M0 -29L-7 -17H-5L-10 -8H-6L-12 1H12L6 -8H10L5 -17H7Z" />
          <path fill="#487891" d="M0 -29L-7 -17H-5L-10 -8H-6L-12 1H0Z" />
        </g>
        <g id="nr-cottage">
          <circle cy="-7" r="28" fill="url(#nr-glow)" />
          <path d="M-10 0v-13L0 -21L10 -13V0Z" fill="#bac4bf" />
          <path d="M-15 -11L0 -23L15 -11H10L0 -18L-11 -11Z" fill="#ee795c" />
          <path fill="#6d556c" d="M4 -1v-9H-8v9Z" />
          <path fill="#ffe68b" d="M-5 -3v-6h7v6Z" />
        </g>
        <g id="nr-buoy">
          <ellipse rx="24" ry="8" fill="none" stroke="#97daf1" opacity=".8" strokeWidth="2" />
          <path d="M-15 -13H15L10 -2H-10Z" fill="#ff925f" />
          <path stroke="#152a47" strokeWidth="5" d="M0 -13V-28" />
          <circle cy="-28" r="6" fill="#ffe693" />
        </g>
      </defs>
      <rect width="1000" height="690" fill="url(#nr-sea)" />
      <rect width="1000" height="690" fill="url(#nr-grid)" />
      <g fill="none" stroke="#bceffe" opacity=".26" strokeWidth="1.8" className="nr-wave">
        {many(175).map((n) => (
          <path key={n} d={`M${wave(n) * 990} ${(n * 117.3) % 690}q${5 + (n % 5)} 3 ${10 + 2 * (n % 5)} 0`} />
        ))}
      </g>
      {coastlines.map((d, k) => (
        <g key={k}>
          <path d={d} fill="#29718a" stroke="#5398b2" strokeWidth="30" opacity=".22" />
          <path d={d} stroke="#285675" strokeWidth="14" fill="#133455" transform="translate(0 7)" />
          <path d={d} strokeWidth="5" stroke="#8bc1c4" fill="url(#nr-coast)" />
          <path d={d} strokeWidth="2" stroke="#fcedbc" fill="none" strokeDasharray="35 50" />
        </g>
      ))}
      {woodlots.map(([x, y]) => (
        <g transform={`translate(${x} ${y})`} key={x + '-' + y}>
          {many(7).map((j) => (
            <use
              key={j}
              href="#nr-pine"
              transform={`translate(${((23 * j) % 72) - 35} ${j * 6}) scale(${0.7 + (j % 3) * 0.15})`}
            />
          ))}
        </g>
      ))}
      <path d="M-10 361L40 326H121M879 326H963L1019 364" strokeWidth="16" stroke="#8c7165" fill="none" />
      <path
        d="M-10 361L40 326H121M879 326H963L1019 364"
        strokeWidth="13"
        stroke="#fdd68c"
        strokeDasharray="5 3"
        fill="none"
      />
      {[
        [22, 302],
        [54, 228],
        [129, 590],
        [91, 620],
        [968, 234],
        [958, 328],
        [981, 362],
        [885, 623],
        [913, 599],
        [937, 574],
      ].map(([x, y]) => (
        <use key={x} x={x} y={y} href="#nr-cottage" />
      ))}
      {rocks.map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${r / 100})`}>
          <circle r="102" fill="#22738b" stroke="#67b7c6" strokeWidth="2" />
          <path
            d="M-97 9L-79 -44L-28 -88L29 -87L73 -57L96 9L74 62L43 78L11 96L-39 86L-82 50Z"
            fill="#132947"
            stroke="#6b90a1"
            strokeWidth="6"
          />
          <path
            d="M-95 8L-62 -58L-35 -42L7 -96L41 -46L57 -62L91 4L65 49L31 59L20 87L-42 60Z"
            fill="url(#nr-cliff)"
          />
          <path
            fill="#c99086"
            d="M-95 8L-61 -58L-68 0L-47 42ZM7 -96L-5 -24L-35 15L-11 -24L-41 -4ZM57 -62L62 -5L35 -28Z"
          />
          <path
            fill="#2b3459"
            d="M7 -96L41 -46L61 17L39 0L21 38L15 -24L-5 -24ZM-61 -58L-35 -42L-42 28L-68 0Z"
          />
        </g>
      ))}
      {(['F', 'G', 'J'] as Site[]).map((id) => (
        <use key={id} href="#nr-buoy" x={pos(id)[0]} y={pos(id)[1] + 15} />
      ))}
      <g transform="translate(937,207)">
        <path d="M-14 0L-6 -67H6L14 0Z" fill="#fce0ac" />
        <path fill="#db6a56" d="M-9 -28L9 -40L12 -24L-11 -11Z" />
        <path d="M-12 -68V-88H12V-68Z" fill="#152a48" />
        <path d="M-15 -89L0 -105L15 -89Z" fill="#e49067" />
        <circle cy="-77" r="62" fill="url(#nr-glow)" />
        <path d="M-8 -84H8V-70H-8Z" fill="#ffdc83" />
        <path d="M-8 -82L-198 -124L-180 -71L-8 -73Z" fill="#ffe59c" opacity=".19" />
      </g>
      <g transform="translate(83,414)">
        <g className="nr-bob">
          <path d="M-42 -7H47L26 8H-27Z" fill="#ff946d" />
          <path d="M-32 -7V-25H21L34 -7Z" fill="#ffe6bd" />
          <path d="M-23 -17H20" stroke="#143052" strokeDasharray="7 4" strokeWidth="7" />
          <path d="M-4 -25V-44L12 -39H-4" stroke="#ffe195" strokeWidth="3" fill="#ef8551" />
        </g>
      </g>
      <g fill="#9ed1e5" fontFamily="Georgia,serif" opacity=".72" fontStyle="italic" textAnchor="middle">
        <text x="500" y="653" fontSize="26" letterSpacing="5">
          Asterfall Sound
        </text>
      </g>
    </g>
  );
});
const lineColor = ['#ffcc75', '#85f4f2'];
function Pulse({ report, time, k }: { report: Trace; time: number; k: number }) {
  const h = report.hops.find((hop) => hop.end >= time) ?? report.hops.at(-1);
  if (!h) return null;
  const [x, y] = pos(h.from),
    [x1, y1] = pos(h.to);
  const t = Math.max(0, Math.min(1, (time - h.send) / (h.end - h.send)));
  const waiting = time < h.send;
  const lost = report.failed && time >= h.end && report.failed === h.to;
  if (report.lag !== null && time >= report.lag)
    return (
      <circle
        cx={x1}
        cy={y1}
        r={54 + k * 8}
        fill="none"
        opacity=".85"
        stroke={lineColor[k]}
        strokeWidth="5"
      />
    );
  return (
    <g transform={`translate(${x + (x1 - x) * t} ${y + (y1 - y) * t})`}>
      <circle r="45" fill={lost ? '#ff725d' : lineColor[k]} opacity=".26" />
      <circle r="18" fill={lost ? '#ff8d7c' : lineColor[k]} stroke="#142744" strokeWidth="4" />
      {lost ? (
        <path d="M-7 -7L7 7M7 -7L-7 7" stroke="#15294b" strokeWidth="5" />
      ) : waiting ? (
        <path d="M0 -11V0L8 3" stroke="#142744" strokeWidth="3" fill="none" />
      ) : (
        <circle r="7" fill="#fff" />
      )}
    </g>
  );
}
export default function Chart({
  state: s,
  input,
  channel,
  place,
  inspect,
  locked,
  time,
  reports,
  cut,
  storm,
}: {
  state: State;
  input: Input;
  channel: 0 | 1;
  place: (id: Target) => void;
  inspect: () => void;
  locked: boolean;
  time: number;
  reports?: Trace[];
  cut?: Site;
  storm: boolean;
}) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const ignore = useRef(false);
  const [cursor, move] = useState<number[] | null>(null);
  const start = s.lines[channel].at(-1) ?? 'Pier';
  const [x, y] = pos(start);
  function begin(e: PointerEvent<HTMLButtonElement>) {
    if (locked || e.button !== 0) return;
    ignore.current = false;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function moving(e: PointerEvent) {
    const a = drag.current;
    if (!a || a.id !== e.pointerId || !board.current || Math.hypot(a.x - e.clientX, a.y - e.clientY) < 6)
      return;
    const rect = board.current.getBoundingClientRect();
    move([((e.clientX - rect.left) / rect.width) * 1000, ((e.clientY - rect.top) / rect.height) * 690]);
  }
  function release(e: PointerEvent) {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const b = drag.current;
    drag.current = null;
    move(null);
    if (Math.hypot(b.x - e.clientX, b.y - e.clientY) < 6) return;
    ignore.current = true;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-nr-target]')
      ?.dataset.nrTarget as Target | undefined;
    if (target) place(target);
  }
  const candidates: Target[] = [...sites, 'Drift'];
  const available = (id: Target) => !locked && start !== 'Drift' && !stop(s, input, channel, id);
  return (
    <div
      className="nr-map"
      ref={board}
      onPointerMove={moving}
      onPointerUp={release}
      onPointerCancel={() => {
        drag.current = null;
        move(null);
      }}
    >
      <svg viewBox="0 0 1000 690" aria-hidden="true">
        <Cove />
        {storm && (
          <g className="nr-rain">
            {many(107).map((k) => (
              <path
                d={`M${(k * 147) % 1030} ${376 + wave(k) * 125}l-8 20`}
                stroke="#91c4e3"
                strokeWidth="3"
                opacity=".5"
              />
            ))}
          </g>
        )}
        {candidates.filter(available).map((id) => (
          <line
            key={id}
            x1={x}
            y1={y}
            x2={pos(id)[0]}
            y2={pos(id)[1]}
            stroke="#efffff"
            strokeDasharray="3 13"
            strokeLinecap="round"
            strokeWidth="5"
            opacity=".84"
          />
        ))}
        {s.lines.map((line, k) =>
          line.length ? (
            <g key={k}>
              {[12, 6].map((w) => (
                <polyline
                  key={w}
                  points={['Pier' as const, ...line].map((z) => pos(z).join(',')).join(' ')}
                  fill="none"
                  stroke={w > 6 ? '#0a182e' : lineColor[k]}
                  opacity={w > 6 ? 0.78 : 1}
                  strokeWidth={w}
                  strokeLinejoin="round"
                />
              ))}
            </g>
          ) : null,
        )}
        {cursor && (
          <line
            x1={x}
            y1={y}
            x2={cursor[0]}
            y2={cursor[1]}
            stroke={lineColor[channel]}
            strokeWidth="6"
            strokeDasharray="14 8"
          />
        )}
      </svg>
      {(['Pier', ...candidates] as Point[]).map((id) => {
        const [left, top] = pos(id);
        const endpoint = id === 'Pier' || id === 'Drift';
        const owned = id === 'Pier' ? -1 : s.lines.findIndex((l) => l.includes(id));
        const color = owned === -1 ? '#e7f4ff' : lineColor[owned];
        const active = start === id && start !== 'Drift' && !locked;
        const lit = id !== 'Pier' && available(id);
        const kind = endpoint ? 'port' : stations[id][2];
        return (
          <button
            key={id}
            style={{ left: left / 10 + '%', top: top / 6.9 + '%', color }}
            className={'nr-point nr-' + kind}
            aria-label={id === 'Pier' ? 'Pier 9' : id === 'Drift' ? 'Drift' : 'Relay ' + id}
            aria-description={
              endpoint
                ? undefined
                : describe(id).name +
                  ', ' +
                  describe(id).cost +
                  ' cells, ' +
                  describe(id).delay +
                  ' seconds. ' +
                  (lit ? 'In reach' : owned >= 0 ? 'Used' : 'Out of reach')
            }
            data-nr-target={id === 'Pier' ? undefined : id}
            data-active={active}
            data-lit={lit}
            data-owned={owned >= 0}
            data-off={id === cut}
            disabled={locked}
            onPointerDown={
              active
                ? begin
                : () => {
                    ignore.current = false;
                  }
            }
            onClick={(e) => {
              if (ignore.current && e.detail) {
                ignore.current = false;
                return;
              }
              if (id !== 'Pier') place(id);
              else inspect();
            }}
          >
            <b>{id === 'Pier' ? 'Pier 9' : id}</b>
          </button>
        );
      })}
      {reports && (
        <svg className="nr-pulses" viewBox="0 0 1000 690" aria-hidden="true">
          {reports.map((r, k) => (
            <Pulse key={k} report={r} k={k} time={time} />
          ))}
        </svg>
      )}
    </div>
  );
}
