import { memo } from 'react';
import { Pod, Sub } from '../catalogue/Cover.tsx';
import type { Design, Dive } from './model.ts';
const pieces = (n: number) => Array.from({ length: n }, (_, i) => i);
const Range = memo(function Range({
  rock,
  murk,
  current,
}: {
  rock: boolean;
  murk: boolean;
  current: boolean;
}) {
  return (
    <>
      <defs>
        <linearGradient id="ds-water" x2="0" y2="1">
          <stop stopColor="#72d4d9" />
          <stop offset=".23" stopColor="#2089a8" />
          <stop offset=".66" stopColor="#104866" />
          <stop offset="1" stopColor="#0a233e" />
        </linearGradient>
        <radialGradient id="ds-light">
          <stop stopColor="#7af9d7" stopOpacity=".46" />
          <stop offset="1" stopColor="#60b8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-900" y="-450" width="3000" height="1200" fill="url(#ds-water)" />
      <rect x="-800" y="0" width="2700" height="430" fill="url(#ds-water)" />
      <g fill="#acfff0" opacity=".115">
        {pieces(15).map((i) => (
          <path key={i} d={`M${i * 128 - 380} 0l-200 350h75L${i * 128 - 360} 0Z`} />
        ))}
      </g>
      <path
        d="M-500 400V100L-30 230L40 150L198 264L310 185L460 304L559 170L642 222L659 196L844 284L956 160L1221 271L1600 164V440H-500Z"
        fill="#164364"
        opacity=".62"
      />
      <g opacity=".7" fill="#082643">
        {pieces(13).map((i) => (
          <path key={i} d={`M${i * 120 - 200} 390l24-${95 + ((i * 237) % 98)}l34-13 27 42 39-9 30 182`} />
        ))}
      </g>
      <g transform="translate(182 33)">
        <path d="M-70 9H95L64 41H-41Z" fill="#1d3452" />
        <path d="M-63 12H90L78 24H-56Z" fill="#fc7b3f" />
        <path d="M-53 8V-12H-14V-32H23V-12H60V8" fill="#f9f1d9" />
        <path d="M-8-22H19M-45-2H55" stroke="#1d4262" strokeWidth="9" strokeDasharray="9 4" />
        <path d="M10-30V-53M16-48H42V-40H16Z" fill="#ed863d" stroke="#213856" strokeWidth="3" />
      </g>
      <path d="M-900 47H1900" stroke="#b8f7e8" opacity=".75" strokeWidth="4" />
      <path
        d="M-700 430V216L-10 210L140 318L202 303L269 337L395 349L534 287L655 341L838 363L1053 302L1114 202L2000 135V450Z"
        fill="#0b243c"
      />
      <g className="ds-school">
        {pieces(14).map((i) => (
          <path
            key={i}
            transform={`translate(${407 + ((i * 37) % 193)} ${116 + ((i * 11) % 63)}) scale(${0.7 + (i % 4) * 0.18})`}
            d="M0 0Q11-9 26 0Q11 9 0 0L-6 5V-5Z"
            fill="#104f6b"
          />
        ))}
      </g>
      {pieces(17).map((i) => (
        <g
          key={i}
          transform={`translate(${80 + ((i * 179) % 1000)} ${380 + (i % 7) * 5}) scale(${0.6 + (i % 5) * 0.3})`}
          stroke={i % 2 ? '#216486' : '#135471'}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M0 0V-39L-4-58M0-24H-14V-41M0-13Q17-15 17-47" />
        </g>
      ))}
      <g className="ds-drift" opacity=".5" fill="#c8fff7">
        {pieces(69).map((i) => (
          <rect
            key={i}
            x={((i * 113) % 1440) - 130}
            y={((i * 163) % 351) + 55}
            width={current ? 34 : 2.5}
            height="2.5"
            rx="1"
          />
        ))}
      </g>
      {rock && (
        <path
          d="M910 385L930 192L981 140L1048 168L1075 244L1080 368"
          fill="#243b57"
          stroke="#345474"
          strokeWidth="9"
        />
      )}
      <ellipse cx="830" cy="325" rx="155" ry="125" fill="url(#ds-light)" />
      {murk && (
        <g className="ds-cloud">
          {pieces(20).map((i) => (
            <ellipse
              key={i}
              cx={740 + ((i * 97) % 257)}
              cy={231 + ((i * 41) % 113)}
              rx="82"
              ry="36"
              fill="#e4b179"
              opacity=".12"
            />
          ))}
        </g>
      )}
      <path d="M-800 406H1800V450H-800Z" fill="#071b2f" />
      <path d="M640 410L683 356L758 347L863 351L912 363L953 410Z" fill="#102b3b" />
    </>
  );
});
const clamp = (a: number) => Math.max(0, Math.min(1, a));
function ease(t: number) {
  const v = clamp(t);
  return v * v * (3 - 2 * v);
}
export function Ocean({ result: r, time, model: d }: { result: Dive; time: number; model: Design }) {
  const f = ease(time / r.leg),
    back = ease((time - r.depart) / (r.at - r.depart));
  const reach = ease((time - r.leg - 6) / Math.max(1, r.depart - r.leg - 6));
  const progress = f - back * (r.docked ? 1 : 0.54);
  const x = 279 + progress * 437 + (r.attempt ? reach * (1 - back) * 76 : 0);
  const y =
    111 + progress * 153 + (r.attempt ? reach * (1 - back) * 4 : 0) - Math.sin(progress * Math.PI) * 39;
  const held = r.attempt && time >= r.depart;
  const offline =
    r.sea === 'shadow' && time >= r.leg + 6 && time < r.at && (!d.loss ? time < r.leg + 51 : true);
  return (
    <svg viewBox="0 0 1120 420" preserveAspectRatio="xMidYMid meet" className="ds-world" aria-hidden="true">
      <Range
        rock={r.sea === 'cliff' || r.sea === 'dark'}
        murk={['dark', 'flow', 'murk'].includes(r.sea)}
        current={r.sea === 'flow'}
      />
      <path
        d={`M183 75Q335 214 ${x} ${y}`}
        fill="none"
        stroke={offline ? '#ff855f' : '#9ff9da'}
        strokeDasharray={offline ? '5 24' : '4 8'}
        strokeWidth="2.7"
        opacity=".8"
      />
      {offline && <path d="M344 137l29 30M373 137l-29 30" stroke="#ff9a75" strokeWidth="8" />}
      <g transform={`translate(${x} ${y}) scale(${back > 0.04 ? -1 : 1} 1)`}>
        {pieces(9).map((i) => (
          <circle
            key={i}
            cx={-111 - i * 14}
            cy={-i * i - 4 * Math.sin(time / 3 + i)}
            r={2 + (i % 4)}
            stroke="#a6ede6"
            fill="none"
            opacity=".65"
          />
        ))}
        <Sub load={held} lit={d.parts.eye !== 1} sonar={d.parts.eye !== 0} />
      </g>
      {!held && (
        <g>
          <circle
            cx="830"
            cy="322"
            r="33"
            fill="none"
            stroke={time >= r.leg + 6 && r.fix ? '#9bffdb' : '#ffdd9a'}
            strokeWidth="2.7"
            strokeDasharray="6 5"
          />
          <Pod x={830} y={333} />
        </g>
      )}
    </svg>
  );
}
