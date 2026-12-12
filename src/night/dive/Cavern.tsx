import { memo } from 'react';
import type { PointerEvent } from 'react';
import { useRef } from 'react';
import { Pod, Sub } from '../../catalogue/Cover.tsx';
import {
  blocked,
  currents,
  deckPass,
  gatePass,
  radio,
  spare,
  target,
  vectors,
  moves,
  width,
  height,
} from './model.ts';
import type { Input, Snapshot, Order, State } from './model.ts';

const cells = Array.from({ length: width * height }, (_, i) => i);
const x = (i: number) => 50 + (i % width) * 100;
const y = (i: number) => 126 + Math.floor(i / width) * 100;
const pos = (i: number) => 'translate(' + x(i) + ' ' + y(i) + ')';
const water = (input: Input, i: number) => i >= 0 && i < width * height && !blocked(input, i);
const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Cell() {
  return (
    <g transform="rotate(-12)">
      <path d="M-10-16v-6h20v6" fill="#ecfcff" />
      <rect x="-15" y="-16" width="30" height="36" rx="6" fill="#79e3ed" stroke="#133853" strokeWidth="4" />
      <path d="M1 -12L-8 3H-1L-4 14L9-3H2L5-12Z" fill="#103453" />
    </g>
  );
}

function Pylon({ i }: { i: number }) {
  return (
    <g transform={pos(i)}>
      <g fill="#14263e" stroke="#578098" strokeWidth="3">
        <path d="M-40-44H-21V44H-40ZM21-44H40V44H21Z" />
        <path d="M-37-35L34 28V38L-37-22ZM-37 38L34-25V-38L-37 25Z" />
      </g>
      <path d="M-46-42H46V-28H-46ZM-46 28H46V42H-46Z" fill="#31526b" />
      <path d="M-44-36H44M-44 35H44" stroke="#ffb564" strokeWidth="9" strokeDasharray="11 9" />
    </g>
  );
}
function Rock({ i }: { i: number }) {
  const v = (i * 7) % 11;
  return (
    <g transform={pos(i)}>
      <path
        d={`M-56 -23L-37 -45L${v * 2} -53L41 -40L55 -25V54H-31L-53 29Z`}
        fill="#0b2038"
        stroke="#163e59"
        strokeWidth="3"
      />
      <path d={`M-56 -23L-37 -45L${v * 2} -53L41 -40L55 -25L15 -17L-27 -10Z`} fill="#305575" />
      <path d="M-56-23L-27-10L-39 15L-31 53L-53 29" fill="#183a58" />
      <path d="M-27-10L14-18L39-39L35-4L11 36L-11 19" fill="#162e4a" />
      <path d="M-14 6L24-5L5 15" fill="#20445a" />
      {i === 17 && (
        <g transform="translate(-17 0)" stroke="#d9736d" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M0 11L4-21L14-36M2-4L-13-12L-17-23M4-19L-2-28V-39M1 5L21-8L23-19M8-26L20-25L27-31" />
        </g>
      )}
    </g>
  );
}

function Surface() {
  return (
    <>
      <defs>
        <linearGradient id="ntd-sky" x2="0" y2="1">
          <stop stopColor="#454d93" />
          <stop stopColor="#df8b80" offset=".7" />
          <stop offset="1" stopColor="#ffd07c" />
        </linearGradient>
        <linearGradient id="ntd-water" x2="0" y2="1">
          <stop stopColor="#329bb0" />
          <stop offset=".24" stopColor="#176789" />
          <stop offset=".66" stopColor="#114367" />
          <stop offset="1" stopColor="#092444" />
        </linearGradient>
        <radialGradient id="ntd-glare">
          <stop stopColor="#ffce91" stopOpacity=".83" />
          <stop offset="1" stopColor="#ffe28b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ntd-glow">
          <stop stopColor="#8fffea" stopOpacity=".55" />
          <stop offset="1" stopColor="#51defd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0H700V79H0Z" fill="url(#ntd-sky)" />
      <circle cx="403" cy="55" r="87" fill="url(#ntd-glare)" />
      <circle cx="403" cy="55" r="27" fill="#ffedb4" />
      <path
        d="M0 54L144 18L191 41L224 26L318 70L356 56L423 63L516 19L581 42L643 14L700 37V78H0Z"
        fill="#554879"
      />
      <path d="M109 65L136 43L178 65L217 44L302 71L452 67L525 42L578 58L640 26L700 45V79H0Z" fill="#303e66" />
      <path
        d="M219 17Q230 12 234 20Q240 10 254 12M261 29Q268 26 271 33Q277 28 286 27"
        stroke="#273355"
        strokeWidth="2.5"
        fill="none"
      />
      {repeat(11).map((i) => (
        <g key={i} transform={`translate(${i * 22 + 448} ${63 - ((i * 7) % 17)})`}>
          <path d="M0 5V0L9-7L18 0V28H0Z" fill="#152641" />
          <path d="M4 3H15" stroke="#ffcf8a" strokeWidth="5" strokeDasharray="4 3" />
        </g>
      ))}
      <path d="M0 77H700V580H0Z" fill="url(#ntd-water)" />
      {repeat(9).map((i) => (
        <path
          key={i}
          d={`M${-10 + i * 91} 77l-131 320h${32 + i * 5}L${i * 91 + 12} 77Z`}
          fill="#a0fff0"
          opacity=".068"
        />
      ))}
      <path d="M0 215L136 340L259 247L374 339L465 271L586 319L700 186V580H0Z" fill="#0b3252" opacity=".43" />
      <path d="M0 342L108 405L273 399L320 432L416 410L553 485L700 367V580H0Z" fill="#0b2b45" />
      <g className="ntd-school">
        {repeat(14).map((i) => (
          <path
            key={i}
            transform={`translate(${426 + ((i * 43) % 201)} ${121 + ((i * 21) % 51)}) scale(${0.6 + (i % 4) * 0.21})`}
            d="M0 0q10-9 22 0q-11 10-22 0l-7 6v-12Z"
            fill="#113d60"
            opacity=".76"
          />
        ))}
      </g>
      <g className="ntd-foam">
        {repeat(69).map((i) => (
          <circle
            key={i}
            cx={(i * 83) % 712}
            cy={107 + ((i * 76) % 469)}
            r={1 + (i % 3) * 0.44}
            opacity=".32"
            fill="#a4eaf6"
          />
        ))}
      </g>
      <path d="M0 78H700" stroke="#a8f7eb" strokeWidth="3" />
      <path d="M9 54H129L105 83H29Z" fill="#142743" />
      <path d="M13 58H121L110 70H23Z" fill="#ed784d" />
      <path d="M26 54V39H48V21H76L79 39H98V54" fill="#f6dfba" />
      <path d="M54 29H74M31 46H94" stroke="#235270" strokeWidth="7" strokeDasharray="7 3" />
      <path d="M54 21V5M54 7H74" stroke="#ffce79" strokeWidth="3" />
      <path d="M96 52V17L127 45V60M96 33L113 32" stroke="#1b2842" strokeWidth="4" fill="none" />
      {repeat(9).map((i) => (
        <path
          key={i}
          d={`M${143 + i * 66} ${83 + ((i * 7) % 19)}h${12 + ((i * 17) % 22)}`}
          stroke="#ffdbac"
          opacity=".46"
          strokeWidth="2"
        />
      ))}
    </>
  );
}

const Seabed = memo(function Seabed({ proof }: { proof: FindingProof }) {
  const input = { proof, late: 5 };
  return (
    <>
      <Surface />
      {cells.map((i) =>
        blocked(input, i) ? (
          i === deckPass || i === gatePass ? (
            <Pylon key={i} i={i} />
          ) : (
            <Rock i={i} key={i} />
          )
        ) : null,
      )}
      <path
        d="M-6 575L37 552L109 567L191 551L246 564L394 530L492 561L585 570L681 544L704 550V600H-5Z"
        fill="#07172f"
      />
      {repeat(18).map((i) => (
        <g
          key={i}
          transform={`translate(${(i * 131) % 701} ${574 + (i % 3) * 4}) scale(${0.34 + (i % 4) * 0.16})`}
          stroke={i % 3 === 1 ? '#28718b' : '#164662'}
          strokeLinecap="round"
          strokeWidth="9"
          fill="none"
        >
          <path d="M0 0L-4-45L0-70M-2-25L-19-41L-16-55M-3-39L17-46L23-74" />
        </g>
      ))}
      <g
        stroke="#a1e0de"
        opacity=".5"
        strokeWidth="3"
        strokeDasharray="2 9"
        strokeLinecap="round"
        fill="none"
      >
        {cells.map(
          (i) =>
            water(input, i) && (
              <g key={i}>
                {i % width !== width - 1 && water(input, i + 1) && <path d={`M${x(i)} ${y(i)}h100`} />}
                {water(input, i + width) && <path d={`M${x(i)} ${y(i)}v100`} />}
              </g>
            ),
        )}
      </g>
      <g fill="#083657" stroke="#97cedc" strokeWidth="2">
        {cells.map((i) => water(input, i) && <circle key={i} cx={x(i)} cy={y(i)} r="5.5" />)}
      </g>
      <g transform={pos(proof === 'gate' ? gatePass : deckPass)}>
        <circle r="21" fill="none" stroke="#ffd783" strokeWidth="2" strokeDasharray="8 4" />
        <path d="M-20-19H-29V19H-20M20-19H29V19H20" stroke="#ffd783" strokeWidth="4" fill="none" />
      </g>
      <g transform={pos(0)}>
        <circle r="35" fill="#0c3750" stroke="#e4f7e8" strokeWidth="3" strokeDasharray="9 4" />
        <path d="M-15 2L0-12L15 2V15H6V5H-5V15H-15Z" fill="#e9f7ef" />
      </g>
      <g>
        {currents.map((i) => (
          <g key={i} transform={pos(i)}>
            <rect
              x="-42"
              y="-21"
              width="84"
              height="42"
              rx="21"
              fill="#0d4266"
              stroke="#61deeb"
              strokeWidth="2"
            />
            <g
              className="ntd-flow"
              stroke="#7cedf9"
              strokeWidth="6"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d="M-28-11L-16 0L-28 11M-6-11L6 0L-6 11M16-11L28 0L16 11" />
            </g>
          </g>
        ))}
      </g>
      <g transform={pos(radio)} className="ntd-cloud">
        {repeat(16).map((i) => (
          <ellipse
            key={i}
            cx={((i * 29) % 94) - 46}
            cy={((i * 13) % 54) - 26}
            rx="37"
            ry="19"
            fill="#ffbd80"
            opacity=".115"
          />
        ))}
      </g>
    </>
  );
});

type FindingProof = Input['proof'];
type Props = { s: State; input: Input; m: Snapshot; drive: (k: Order) => void; busy: boolean };
export function Cavern({ s, input, m, drive, busy }: Props) {
  const drag = useRef<{ x: number; y: number; id: number; tap: boolean } | null>(null);
  function begin(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || busy) return;
    const box = e.currentTarget.getBoundingClientRect();
    const col = Math.floor(((e.clientX - box.x) * 700) / box.width / 100),
      row = Math.floor((((e.clientY - box.y) * 576) / box.height - 76) / 100);
    const a = col + row * width;
    if (row < 0) return;
    if (a === m.at) {
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, tap: true };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const key = moves.find((k) => m.at + vectors[k] === a && Math.abs((a % width) - (m.at % width)) <= 1);
    if (key) drive(key);
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const p = drag.current;
    if (!p || busy || p.id !== e.pointerId) return;
    const unit = e.currentTarget.getBoundingClientRect().width / 7;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < unit * 0.63) return;
    drag.current = { x: e.clientX, y: e.clientY, id: p.id, tap: false };
    drive(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : dy < 0 ? 'U' : 'D');
  }
  function end(e: PointerEvent<SVGSVGElement>) {
    const p = drag.current;
    if (!p || p.id !== e.pointerId) return;
    drag.current = null;
    if (!busy && p.tap && target(m)) drive(m.fixed ? 'C' : 'S');
  }
  const facing = m.path.reduce(
    (f, a, i) => (!i || a % width === m.path[i - 1] % width ? f : a % width < m.path[i - 1] % width ? -1 : 1),
    1,
  );
  return (
    <svg
      viewBox="0 0 700 576"
      role="img"
      aria-label="Pier 9 dive chart. Home at A1. Spare cell at B5 on rock. Transmitter at F5 in silt. Streams at C1 and D4 push east."
      className="ntd-cavern"
      data-play={!busy}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={() => (drag.current = null)}
    >
      <Seabed proof={input.proof} />
      <polyline
        points={m.path.map((i) => x(i) + ',' + y(i)).join(' ')}
        fill="none"
        stroke="#f9ce8a"
        strokeWidth="4"
        opacity=".69"
        strokeLinejoin="round"
      />
      {!busy &&
        moves.map((k) => {
          const t = m.at + vectors[k];
          return (
            water(input, t) &&
            Math.abs((t % width) - (m.at % width)) <= 1 && (
              <circle
                className="ntd-ring"
                key={k}
                cx={x(t)}
                cy={y(t)}
                r={currents.includes(t) ? 44 : 31}
                fill="#86fbfc"
                fillOpacity=".09"
                stroke="#a4f6f9"
                strokeWidth="3"
              />
            )
          );
        })}
      {[spare, radio].map(
        (i) =>
          (i === spare ? !m.spare : !m.radio) && (
            <g key={i} transform={pos(i)}>
              <circle r="63" fill={i === radio ? 'url(#ntd-glare)' : 'url(#ntd-glow)'} />
              <circle
                r="32"
                fill="#112c49"
                stroke={i === radio ? '#ffca74' : '#88e5eb'}
                strokeWidth="3"
                strokeDasharray={m.at === i && m.fixed ? '' : '4 5'}
              />
              {i === radio ? <Pod x={0} y={0} /> : <Cell />}
            </g>
          ),
      )}
      <g className="ntd-sub" style={{ transform: 'translate(' + x(m.at) + 'px,' + y(m.at) + 'px)' }}>
        {m.fixed && <circle r="40" className="ntd-ping" fill="none" stroke="#abffff" strokeWidth="3" />}
        <g
          transform={`translate(0 ${m.at === radio || m.at === spare ? -39 : -5}) scale(${facing * 0.49} .49)`}
        >
          <Sub load={m.radio} lit={s.eye !== 1} sonar={s.eye !== 0} />
          {m.spare && (
            <g transform="translate(-36 52) scale(1.1)">
              <Cell />
            </g>
          )}
          {repeat(4).map((i) => (
            <circle
              key={i}
              cx={-110 - i * 14}
              cy={3 - i * i * 3}
              r={i % 2 ? 4 : 6}
              fill="none"
              stroke="#d0ffff"
              opacity=".7"
              strokeWidth="2"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
