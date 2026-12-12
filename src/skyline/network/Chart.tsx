import { memo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { name, nodes, stops, lines, service } from './model.ts';
import type { Stop, Link, Plan, Run, Contract, Leg } from './model.ts';

const series = (n: number) => Array.from({ length: n }, (_, i) => i);
const rand = (i: number) => ((i * 73 + 1137) % 257) / 257;
const Terrain = memo(function Terrain({ weather }: { weather: number }) {
  const storm = weather === 4;
  const land = [
    'M-30 -22H400L397 31L371 46L384 94L363 141L383 163L339 171L329 211L304 230L329 255L299 284L335 331L330 354L375 402L347 431L370 474L326 525L354 562H-30Z',
    'M567 -14H770V254L724 266L718 239L670 241L633 206L589 194L603 164L575 136L597 78L623 60Z',
    'M744 367L712 372L689 343L657 352L620 312L588 339L606 375L575 421L581 470L616 492L595 528L622 563H770Z',
    'M454 242L485 220L503 234L515 260L545 283L535 307L503 314L480 341L439 310L427 276Z',
    'M410 377L424 348L443 368L464 382L429 401L407 395Z',
    'M505 6L533 35L527 64L502 71L460 34L481 3Z',
    'M394 468L429 465L450 512L469 553H403L416 513Z',
    'M532 451L556 466L530 475L517 461Z',
  ];
  const woods = [
    [27, 62],
    [151, 31],
    [233, 58],
    [313, 47],
    [62, 179],
    [145, 209],
    [219, 181],
    [267, 241],
    [48, 324],
    [175, 361],
    [290, 328],
    [258, 474],
    [122, 489],
    [43, 514],
    [685, 44],
    [714, 176],
    [670, 215],
    [683, 500],
    [646, 370],
    [501, 45],
    [495, 305],
    [430, 383],
  ];
  const towns = [
    [80, 130],
    [275, 134],
    [121, 400],
    [286, 453],
    [635, 129],
    [680, 429],
    [125, 272],
  ];
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id="sn-sea" x2=".12" y2="1">
          <stop stopColor={storm ? '#2f5981' : '#367da3'} />
          <stop offset="1" stopColor="#17466f" />
        </linearGradient>
        <linearGradient id="sn-land" x2=".7" y2=".8">
          <stop stopColor={storm ? '#b5c3c8' : '#f6dfac'} />
          <stop offset=".8" stopColor={storm ? '#879db1' : '#d6bb82'} />
        </linearGradient>
        <g id="sn-tree">
          <path d="M0 0l18 6H4L-4 2" fill="#734e3a" opacity=".24" />
          <path stroke="#795138" strokeWidth="2.6" d="M0 0v-8" />
          <path fill="#2d616a" d="M0-24L-8-9h4l-6 5H10L5-10h3Z" />
          <path fill="#4b857b" d="M0-24L-8-9h4l-6 5H0Z" />
        </g>
        <g id="sn-home">
          <path d="M-10 0L3 7H20L8-5Z" fill="#896545" opacity=".46" />
          <path d="M-10 0v-12H9V0Z" fill="#ffedcb" />
          <path d="M2-12L13-10V0H2" fill="#cb9069" />
          <path d="M-12-11l7-7H8L14-11Z" fill="#ba5037" />
          <path d="M-6-8v4m5-4v4M7-8v8" stroke="#604d47" strokeWidth="3" />
        </g>
        <g id="sn-boat">
          <ellipse rx="17" ry="5" cy="3" fill="#0e3454" opacity=".65" />
          <path fill="#fff3dd" d="M-14 0H14L7 5H-9Z M-10-3H0V-23Z" />
          <path fill="#f88d60" d="M2-20V-3H11Z" />
        </g>
      </defs>
      <rect width="740" height="540" fill="url(#sn-sea)" />
      <g fill="none" stroke="#abdce8" opacity=".24" strokeWidth="1.2">
        {series(8).map((i) => (
          <path key={i} d={'M' + i * 98 + ' 0V540 M0 ' + i * 90 + 'H740'} strokeDasharray="3 9" />
        ))}
        {series(117).map((i) => (
          <path
            key={i}
            d={'M' + (309 + rand(i) * 441) + ' ' + rand(i * i + 3) * 533 + 'h' + (6 + rand(i * 23) * 24)}
            strokeWidth={(i % 3) + 1}
          />
        ))}
      </g>
      {['#60a2b1', '#7cc0bc', '#b9dcce', '#fcdfad', '#ba9366'].map((color, j) => (
        <g
          key={color}
          stroke={color}
          opacity={j === 0 ? 0.63 : 1}
          fill="none"
          strokeWidth={[52, 31, 17, 10, 6][j]}
          strokeLinejoin="round"
        >
          {land.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ))}
      {land.map((d, i) => (
        <path key={i} d={d} fill="url(#sn-land)" />
      ))}
      <path
        d="M-10 90L92 28L226 79L289 30L365 38L382-10H-10Z M-10 339L77 301L209 342L284 313L246 216L158 208L93 167L-10 182Z M607 546L622 491L678 481L751 443V547"
        fill="#6b996f"
        opacity=".38"
      />
      <g fill="none" strokeLinecap="round">
        <path d="M0 203L54 231L94 244L138 283L192 277L238 312L303 283" stroke="#3b95a8" strokeWidth="11" />
        <path d="M-20 196L54 228L94 241L138 280L192 274L238 309L304 280" stroke="#99d6d5" strokeWidth="3" />
        <path
          stroke="#fff0cf"
          strokeWidth="4"
          d="M-30 108L101 74L181 94L250 118L310 86L367 90 M107 169L121 213L194 247L178 301L91 372L129 432L43 549 M-10 519L183 423L235 459L319 418L315 371 M590 117L650 144L729 50 M618 361L651 436L742 446 M164 304L247 313L336 181"
        />
      </g>
      {woods.map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          {series(9).map((j) => (
            <use
              href="#sn-tree"
              key={j}
              transform={
                'translate(' +
                (rand(j + 3 * i) * 59 - 27) +
                ' ' +
                (j * 5.1 - 20) +
                ') scale(' +
                (0.57 + rand(j * 5 + i) * 0.68) +
                ')'
              }
            />
          ))}
        </g>
      ))}
      {towns.map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          {series(8).map((j) => (
            <use
              href="#sn-home"
              key={j}
              transform={
                'translate(' +
                ((j % 4) * 23 - 32) +
                ' ' +
                (Math.floor(j / 4) * 21 - 5 + rand(j + i * 2) * 12) +
                ') scale(' +
                (j % 3 === 2 ? 0.68 : 0.88) +
                ')'
              }
            />
          ))}
        </g>
      ))}
      <g transform="translate(40 385)">
        <path d="M0 13V-9L13-18V-9L25-18V-9L38-18V13Z" fill="#b56341" />
        <path d="M1-2H35" stroke="#ffe2a3" strokeWidth="6" strokeDasharray="6 3" />
        <path d="M4-13V-42M20-14V-34" stroke="#8d473d" strokeWidth="7" />
        <path d="M4-39V-34M20-31V-26" stroke="#ffe4ca" strokeWidth="7" />
      </g>
      <g transform="translate(476 247)">
        <path d="M-10 3L-5-37H6L11 3Z" fill="#fff9d8" />
        <path d="M-7-21H7L8-11H-8ZM-9-36H9V-47H-9Z" fill="#d3523b" />
        <path d="M-10-46L0-54L10-46" fill="#1a354c" />
        <circle cy="-41" r="4" fill="#ffdd7c" />
      </g>
      <g>
        <use href="#sn-boat" x="403" y="253" />
        <use href="#sn-boat" x="545" y="491" />
        <use href="#sn-boat" x="539" y="86" />
      </g>
      <g transform="translate(688 281)" fill="#eafaff" textAnchor="middle">
        <path d="M0-9L-9 16L0 10L9 16Z" />
        <text y="-14" fontSize="17" fontWeight="700">
          N
        </text>
      </g>
      <g
        transform="translate(447 517) rotate(-8)"
        fontSize="18"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        letterSpacing="3"
        fill="#ecfbff"
        textAnchor="middle"
      >
        <text>Asterfall Sound</text>
      </g>
      {storm && (
        <g stroke="#cdf2ff" opacity=".48" strokeWidth="1.6">
          {series(114).map((i) => (
            <path key={i} d={'M' + rand(i) * 740 + ' ' + rand(i * i + 81) * 542 + 'l-7 12'} />
          ))}
        </g>
      )}
    </g>
  );
});

const spot = (x: number, y: number): CSSProperties => ({
  left: (x / 740) * 100 + '%',
  top: (y / 540) * 100 + '%',
});
function midpoint(k: Link, f = 0.5) {
  const l = lines[k],
    a = stops[l.a],
    b = stops[l.b];
  return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f] as const;
}
function Track({
  k,
  level,
  focus,
  closed,
  dim,
}: {
  k: Link;
  level?: Plan[Link];
  focus: boolean;
  closed: boolean;
  dim: boolean;
}) {
  const l = lines[k],
    a = stops[l.a],
    b = stops[l.b];
  const d = 'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y,
    water = l.mode === 'Ferry';
  const tint = closed ? '#f97766' : water ? '#7af1ec' : '#ffb645';
  return (
    <g opacity={dim ? 0.5 : 1} fill="none">
      {focus && <path d={d} stroke="#fffdda" strokeWidth="29" opacity=".79" />}
      {level ? (
        <>
          <path d={d} stroke="#112f48" strokeWidth={level.express ? 20 : 15} />
          <path
            d={d}
            stroke={tint}
            strokeWidth={level.express ? 13 : 8}
            strokeDasharray={water ? '12 6' : undefined}
          />
          {!water && (
            <path
              d={d}
              stroke="#26384b"
              strokeWidth="2"
              strokeDasharray={level.express ? undefined : '3 7'}
            />
          )}
        </>
      ) : (
        <>
          <path d={d} stroke="#f8ead2" strokeWidth="7" opacity=".88" />
          <path d={d} stroke="#354c5d" strokeWidth="4" strokeDasharray="7 7" />
        </>
      )}
    </g>
  );
}

function Vehicle({ leg, count, time }: { leg: Leg; count: number; time: number }) {
  const a = stops[leg.from],
    b = stops[leg.to],
    f = (time - leg.depart) / (leg.arrive - leg.depart);
  const ferry = lines[leg.key].mode === 'Ferry';
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <g transform={'translate(' + (a.x + (b.x - a.x) * f) + ' ' + (a.y + (b.y - a.y) * f) + ')'}>
      <g transform={'rotate(' + angle + ') translate(0 -9)'}>
        {ferry ? (
          <>
            <path d="M-14-6L-36-13M-14 6L-36 13" stroke="#fff" strokeWidth="3" />
            <path d="M-19-9H4L22 0L4 9H-19Z" fill="#b3fff9" stroke="#11374b" strokeWidth="3" />
          </>
        ) : (
          <>
            <rect
              x="-29"
              y="-10"
              width="59"
              height="20"
              rx="7"
              fill="#fff7dc"
              stroke="#142f47"
              strokeWidth="3"
            />
            <path d="M-9-9H12V9H-9ZM16-7H22V7H16Z" fill="#e6613d" />
          </>
        )}
        {series(count).map((i) => (
          <circle key={i} cx={-13 + (i % 4) * 7} cy={i < 4 ? -3 : 4} r="2.9" fill="#1c3552" />
        ))}
      </g>
    </g>
  );
}
export function MapView({
  jobIndex,
  c,
  plan,
  focus,
  run,
  time,
  live,
  locked,
  choose,
  connect,
  route,
  note,
}: {
  jobIndex: number;
  c: Contract;
  plan: Plan;
  focus: Link | null;
  run: Run;
  time: number;
  live: boolean;
  locked: boolean;
  choose: (k: Link) => void;
  connect: (k: Link) => void;
  route: Link[];
  note: (s: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [source, pick] = useState<Stop | null>(null);
  const [drag, aim] = useState<[number, number] | null>(null);
  const gesture = useRef<{ id: Stop; x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const active = nodes.filter((n) => c.available.some((k) => lines[k].a === n || lines[k].b === n));
  const vehicles = new Map<string, { leg: Leg; count: number }>();
  const waiting = new Map<Stop, number>();
  const arrived = new Map<Stop, number>();
  const late = new Set<Stop>();
  for (const rider of run.journeys) {
    const leg = rider.legs.find((l) => l.arrive > time);
    if (leg && time >= leg.depart) {
      const id = leg.from + leg.to + leg.depart;
      vehicles.set(id, { leg, count: (vehicles.get(id)?.count ?? 0) + 1 });
    } else if (rider.arrival !== null && time >= rider.arrival) {
      arrived.set(rider.start.to, (arrived.get(rider.start.to) ?? 0) + 1);
      if (!rider.ok) late.add(rider.start.to);
    } else if (time >= rider.start.at) {
      const pos = leg ? leg.from : rider.start.from;
      waiting.set(pos, (waiting.get(pos) ?? 0) + 1);
    }
  }
  function join(a: Stop, b: Stop) {
    const k = c.available.find(
      (k) => (lines[k].a === a && lines[k].b === b) || (lines[k].a === b && lines[k].b === a),
    );
    if (k) connect(k);
    else note('No corridor here. Follow a dashed line from a station.');
    pick(null);
    aim(null);
  }
  function down(e: PointerEvent<HTMLButtonElement>, id: Stop) {
    if (!e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { x: e.clientX, y: e.clientY, id, moved: false };
    ignoreClick.current = false;
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || !e.isPrimary) return;
    if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7) return;
    g.moved = true;
    const r = box.current!.getBoundingClientRect();
    pick(g.id);
    aim([((e.clientX - r.left) * 740) / r.width, ((e.clientY - r.top) * 540) / r.height]);
  }
  function up(e: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    gesture.current = null;
    if (g?.moved) {
      ignoreClick.current = true;
      const rect = box.current!.getBoundingClientRect();
      const dest = active.find(
        (id) =>
          Math.hypot(
            e.clientX - rect.left - (rect.width * stops[id].x) / 740,
            e.clientY - rect.top - (rect.height * stops[id].y) / 540,
          ) < Math.max(28, rect.width * 0.06),
      );
      if (dest && dest !== g.id) join(g.id, dest);
      else {
        pick(null);
        aim(null);
        note('Drag to another marked station.');
      }
    }
  }
  const blocked = live ? run.scenario.blocked : [];
  return (
    <div className="sn-map" ref={box}>
      <svg viewBox="0 0 740 540" preserveAspectRatio="none" aria-hidden="true">
        <Terrain weather={jobIndex} />
        {c.available.map((k) => (
          <Track
            key={k}
            k={k}
            level={plan[k]}
            closed={blocked.includes(k)}
            focus={live ? route.includes(k) : focus === k}
            dim={live && !route.includes(k) && !blocked.includes(k) && route.length > 0}
          />
        ))}
        {source && drag && (
          <path
            d={'M' + stops[source].x + ' ' + stops[source].y + 'L' + drag[0] + ' ' + drag[1]}
            stroke="#fff"
            strokeWidth="6"
            strokeDasharray="11 6"
          />
        )}
        {live &&
          [...vehicles.entries()].map(([id, vehicle]) => <Vehicle key={id} {...vehicle} time={time} />)}
      </svg>
      {c.available.map((k) => {
        const [x, y] = midpoint(k);
        const line = lines[k],
          level = plan[k],
          closed = blocked.includes(k);
        if (live)
          return closed && level ? (
            <span key={k} className="sn-cut" style={spot(x, y)}>
              ×
            </span>
          ) : null;
        return (
          <button
            key={k}
            type="button"
            className={
              'sn-edge ' +
              (level ? 'sn-built ' : '') +
              (focus === k ? 'sn-focus ' : '') +
              (line.mode === 'Ferry' ? 'sn-ship' : '')
            }
            style={spot(x, y)}
            aria-label={level ? 'Edit ' + line.name : 'Build ' + line.name + ' for ' + line.cost}
            title={line.name + ' · ' + line.mode}
            disabled={locked}
            onClick={() => {
              pick(null);
              choose(k);
            }}
          >
            <span>
              {level ? (
                <>
                  {level.express ? 'E' : '●'} {service(k, level).seats}
                </>
              ) : (
                <>+{line.cost}</>
              )}
            </span>
          </button>
        );
      })}
      {active.map((id) => {
        const n = stops[id];
        const pickup = run.scenario.demand.filter((d) => d.from === id).reduce((a, d) => a + d.count, 0);
        const target = run.scenario.demand.some((d) => d.to === id);
        const count = live ? (waiting.get(id) ?? 0) : pickup;
        const selected = source === id;
        const bottom = id === 'dock' || id === 'mill' || id === 'isle' || id === 'reef';
        return (
          <button
            key={id}
            className={
              'sn-station ' +
              (selected ? 'sn-selected ' : '') +
              (bottom ? 'sn-under ' : '') +
              (target ? 'sn-dest ' : '')
            }
            aria-label={'Station ' + name(id)}
            aria-pressed={selected}
            disabled={locked || live}
            style={spot(n.x, n.y)}
            onPointerDown={(e) => down(e, id)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => {
              gesture.current = null;
              aim(null);
              pick(null);
            }}
            onClick={(e) => {
              if (ignoreClick.current && e.detail) {
                ignoreClick.current = false;
                return;
              }
              if (!source || selected) {
                pick(selected ? null : id);
                note(selected ? '' : 'Choose a second station along a corridor.');
              } else join(source, id);
            }}
          >
            <i />
            <strong>
              {name(id)}
              {target && !live ? ' ⚑' : ''}
            </strong>
            {count > 0 && <b>{count}</b>}
            {live && arrived.has(id) && (
              <em className={late.has(id) ? 'sn-late' : ''}>
                {late.has(id) ? '!' : '✓'}
                {arrived.get(id)}
              </em>
            )}
          </button>
        );
      })}
    </div>
  );
}
