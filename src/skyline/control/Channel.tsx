import { memo } from 'react';
import type { Ride, Route, Shift, State } from './model.ts';
import { exclusive, journey, onSide, sum, routeBlock } from './model.ts';

const list = (count: number) => Array.from({ length: count }, (_, i) => i);
const rnd = (i: number) => Math.abs((Math.sin((i + 11) * 427.1) * 221.233) % 1);
const palette = [
  ['#80c3e4', '#ffd9a0', '#85a6b9', '#53768c', '#2987a3', '#174b6b', '#ffdf83'],
  ['#58aecd', '#ffe9b8', '#78aec4', '#346d8a', '#16859c', '#155374', '#fff093'],
  ['#829eb8', '#d4e0dd', '#788da0', '#465d72', '#386f82', '#183c57', '#f5ebcc'],
  ['#8289c5', '#ffb079', '#927391', '#5d567c', '#515f88', '#273a68', '#ffde80'],
  ['#263869', '#aa83a4', '#655880', '#373b66', '#294978', '#162744', '#fff8d9'],
];
type Point = [number, number];
function layout(small: boolean) {
  const w = small ? 960 : 1200,
    h = small ? 490 : 400;
  const y = small ? 260 : 212,
    dy = small ? 106 : 78;
  const a = small ? 110 : 125,
    b = w - a,
    j = small ? 241 : 312,
    d = w - j,
    bottom = h - 56;
  return { w, h, y, dy, a, b, j, d, bottom };
}
function routeLine(small: boolean, route: Route): Point[] {
  const { y, w, j, d, bottom } = layout(small);
  if (route === 'Bridge')
    return [
      [j, y],
      [d, y],
    ];
  return [
    [j, y],
    [j + 30, y + 8],
    [w * 0.395, bottom - 9],
    [w * 0.417, bottom],
    [w * 0.583, bottom],
    [w * 0.605, bottom - 9],
    [d - 30, y + 8],
    [d, y],
  ];
}
function path(p: Point[]) {
  return 'M' + p.map((v) => v.join(' ')).join('L');
}
function position(points: Point[], progress: number) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let remaining = progress * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    const [x, y] = points[i],
      dx = points[i + 1][0] - x,
      dy = points[i + 1][1] - y;
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const f = Math.max(0, Math.min(1, remaining / lengths[i]));
      return { x: x + f * dx, y: y + f * dy, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
    }
    remaining -= lengths[i];
  }
  throw Error('Empty line');
}

const Backdrop = memo(function Backdrop({ i, small }: { i: number; small: boolean }) {
  const { w, y, h, a, b, dy, d, j, bottom } = layout(small);
  const [sky, haze, back, front, water, deep, sun] = palette[i];
  return (
    <g>
      <defs>
        <linearGradient id="bc-sky" x2="0%" y2="100%">
          <stop stopColor={sky} />
          <stop offset="100%" stopColor={haze} />
        </linearGradient>
        <linearGradient id="bc-water" x2="0%" y2="100%">
          <stop stopColor={water} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <radialGradient id="bc-sun">
          <stop stopColor={sun} stopOpacity=".78" />
          <stop offset="100%" stopColor={sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-2600" width={w + 5200} height={y} fill="url(#bc-sky)" />
      {i === 4 &&
        list(61).map((k) => (
          <circle
            key={k}
            cx={rnd(k) * w}
            cy={rnd(k + 30) * 116}
            r={1 + rnd(k + 20)}
            fill="#edebcf"
            opacity={rnd(k + 6)}
          />
        ))}
      <circle cx={w * 0.707} cy={68} r="141" fill="url(#bc-sun)" />
      <circle cx={w * 0.707} cy={68} r={i === 4 ? 26 : 41} fill={sun} />
      {i === 4 && <circle cx={w * 0.707 - 11} cy={57} r="24" fill="#5b548a" />}
      <g className="bc-cloud" fill={i === 4 ? '#6d6b98' : '#feffff'} opacity={i === 4 ? 0.3 : 0.5}>
        {list(9).map((k) => (
          <path
            key={k}
            transform={`translate(${rnd(k + 6) * w - 128} ${24 + rnd(k) * 70}) scale(${0.48 + rnd(k + 10) * 0.82})`}
            d="M0 0Q5-9 36-8Q65-39 99-13Q134-19 151-7Q176-9 192 0Z"
          />
        ))}
      </g>
      <g stroke={i === 4 ? '#ffdf9b' : '#1e4968'} strokeWidth="2.3" fill="none">
        {list(4).map((k) => (
          <path
            key={k}
            transform={`translate(${w * 0.26 + k * 23} ${39 + 15 * Math.sin(k * 2)})`}
            d="M0 0q8-3 11 5q4-8 11-6"
          />
        ))}
      </g>
      <g transform={`translate(0 ${y - 20}) scale(${w / 1200} 1)`}>
        <path
          d="M-1000 -74L-45-60L96-93L188-74L353-159L459-82L508-121L634-49L758-136L904-66L987-112L1211-50L2200-98V12H-1000Z"
          fill={back}
        />
        <path
          d="M287-125L353-159L412-116L371-130L367-120L340-143Z M713-104L758-136L805-114L770-118L760-112L749-122Z"
          fill="#eff7fc"
          opacity=".63"
        />
        <path
          d="M-1000-13L-31-34L58-64L167-31L236-51L342-28L508-75L704-24L840-57L957-33L1060-88L1217-31L2200-25V16H-1000Z"
          fill={front}
        />
      </g>
      {list(37).map((k) => {
        const height = 15 + Math.round(30 * rnd(k) * rnd(k + 1)) + 32 * Math.exp(-(((k - 14) / 4) ** 2));
        return (
          <g key={k} transform={`translate(${25 + (k * (w - 60)) / 37} ${y - 23 - height})`}>
            <rect width="29" height={height + 10} fill={k % 3 === 0 ? back : front} />
            <path d={`M0 0h9V${height + 7}H0Z`} fill="#e4c5a5" opacity=".54" />
            {list(Math.floor(height / 9)).map((k2) => (
              <path
                key={k2}
                d={`M3 ${k2 * 9 + 5}h23`}
                stroke={(k2 + k) % 3 ? '#f9e2ac' : '#abe2eb'}
                strokeWidth="4"
                strokeDasharray="4 3"
                opacity={i === 4 ? 0.87 : 0.53}
              />
            ))}
          </g>
        );
      })}
      <rect x="-2600" y={y - 19} width={w + 5200} height={h - y + 24} fill="url(#bc-water)" />
      <g className="bc-wave">
        {list(81).map((k) => (
          <path
            key={k}
            d={`M${rnd(k) * w} ${y + 8 + rnd(k + 40) * (h - y - 16)}h${3 + rnd(k + 22) * 33}`}
            stroke="#b9eaff"
            opacity={rnd(k) * 0.37}
            strokeLinecap="round"
            strokeWidth="2"
          />
        ))}
      </g>
      <g opacity=".4">
        {list(29).map((k) => (
          <path
            key={k}
            d={`M${w * 0.707 - rnd(k) * 44} ${y + 4 + k * 7}h${(29 - k) * rnd(k + 5) * 2.8}`}
            stroke="#ffd487"
            strokeWidth="4"
          />
        ))}
      </g>
      <g transform={`translate(0 ${y - 12})`}>
        <path
          d={`M-1300 -10H${j - 8}L${j + 51} 59L${j - 10} 88L${j + 77} 169L${j - 17} 256H-1300Z`}
          fill={front}
        />
        <path
          d={`M-1300 -8H${j - 48}L${j + 33} 45L${j - 31} 97L${j + 44} 176L${j - 38} 270H-1300Z`}
          fill={back}
        />
        <path
          d={`M${w + 1400} -8H${d + 51}L${d - 25} 38L${d + 14} 57L${d - 23} 122L${d + 31} 167L${d - 40} 287H${w + 1400}Z`}
          fill={front}
        />
        <path
          d={`M${w + 1400} -14H${d + 82}L${d - 4} 35L${d + 31} 54L${d - 1} 124L${d + 60} 161L${d} 287H${w + 1400}Z`}
          fill={back}
        />
      </g>
      {list(26).map((k) => {
        const x = (k % 2 ? 0 : d + 26) + rnd(k) * (j - 30),
          base = y + 40 + rnd(k + 18) * (h - y - 45);
        return (
          <g key={k} transform={`translate(${x} ${base}) scale(${0.42 + rnd(k + 19)})`}>
            <path d="M0 0V-19" stroke="#4e4141" strokeWidth="5" />
            <path d="M-14-6L-6-18H-11L0-44L11-18H6L14-6Z" fill={k % 3 === 0 ? '#28526a' : '#193e5d'} />
          </g>
        );
      })}
      <g transform={`translate(${w - 48} ${y + 117})`}>
        <path d="M-12 0L-8-57H8L12 0Z" fill="#ffefd4" />
        <path d="M-11-16L-10-32H10L11-16ZM-10-58v-6h20v6ZM-10-76L0-86L10-76Z" fill="#f27652" />
        <path d="M-10-75H10V-65H-10Z" fill="#ffe779" />
        <circle cy="-71" r="21" fill="url(#bc-sun)" />
      </g>
      <g transform={`translate(${w * 0.32} ${bottom + 36})`}>
        <path d="M-35-15H44L28 0H-24Z" fill="#14304c" />
        <path d="M-24-15V-32H3V-42H18V-30H29V-15Z" fill="#fff2c2" />
        <path d="M-19-23H24" strokeWidth="5" stroke="#316582" strokeDasharray="5 3" />
        <path d="M-18-32V-46H-10V-32Z" fill="#ee6e52" />
      </g>
      <path d={`M0 ${y - dy}H${a}M0 ${y + dy}H${a}M${b} ${y}H${w}`} stroke="#314b5c" strokeWidth="9" />
      {[a, b].map((x, k) =>
        (k ? [y] : [y + dy, y - dy]).map((top) => (
          <g key={top} transform={`translate(${x} ${top})`}>
            <path d="M-71 0H71V17H-71Z" fill="#b99267" />
            <path d="M-66 0V-30H65V0" fill="#244863" />
            <path d="M-76-31L-56-47H55L76-31V-26H-76Z" fill="#183449" />
            <path d="M-75-27H75" stroke="#ffca78" strokeWidth="4" />
            <path d="M-55-12H55" stroke="#ffe4ad" strokeWidth="13" strokeDasharray="12 6" />
          </g>
        )),
      )}
    </g>
  );
});

const Railway = memo(function Railway({
  small,
  closed,
  route,
  loop,
}: {
  small: boolean;
  closed: boolean;
  route: Route;
  loop: boolean;
}) {
  const { y, dy, a, b, j, d, w } = layout(small);
  const span = d - j - 155;
  return (
    <>
      {loop && (
        <path
          d={path(routeLine(small, 'Loop'))}
          stroke="#1e3a52"
          strokeWidth="22"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      {loop && (
        <path
          d={path(routeLine(small, 'Loop'))}
          stroke="#d6b58d"
          strokeWidth="28"
          strokeDasharray="6 28"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      <g transform={`translate(${j + 78} ${y})`}>
        <path
          d={`M-89 0L0-114Q${span / 2} 69 ${span}-114L${span + 89} 0`}
          stroke="#b54934"
          strokeWidth="4"
          fill="none"
        />
        {list(18).map((k) => {
          const t = (k + 1) / 19;
          return (
            <path
              key={k}
              d={`M${span * t} ${-114 + 366 * t * (1 - t)}V0`}
              stroke="#d95138"
              strokeWidth="2.4"
            />
          );
        })}
        {[0, span].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect x="-12" y="-121" width="24" height="154" rx="2" fill="#bd503c" />
            <rect x="-12" y="-121" width="7" height="154" fill="#ff9161" />
            <path d="M-16-119H16V-126H-16ZM-19 22H19V39H-19Z" fill="#293c58" />
            <path d="M-11-79h21M-11-62h21" strokeWidth="7" stroke="#fb7751" />
            <circle cx="0" cy="-132" r="4" fill="#fff3ad" />
          </g>
        ))}
      </g>
      {[
        path([
          [a, y - dy],
          [a + 47, y - dy],
          [j - 32, y],
          [j, y],
        ]),
        path([
          [a, y + dy],
          [a + 47, y + dy],
          [j - 32, y],
          [j, y],
        ]),
        path([
          [d, y],
          [b, y],
        ]),
        ...(loop ? [path(routeLine(small, 'Loop'))] : []),
        path(routeLine(small, 'Bridge')),
      ].map((p, k) => {
        const line = k === 3 && loop ? 'Loop' : 'Bridge';
        return (
          <g key={k} fill="none" strokeLinejoin="round">
            <path d={p} stroke="#18334c" strokeWidth={k >= 3 ? 19 : 16} />
            <path
              d={p}
              stroke={
                k === 0
                  ? '#91f3f4'
                  : k === 1
                    ? '#ffba63'
                    : k < 3
                      ? '#fff0c9'
                      : line === 'Bridge' && closed
                        ? '#f27257'
                        : route === line
                          ? '#84f1f8'
                          : '#8298ad'
              }
              strokeWidth="8"
              strokeDasharray={k >= 3 && line === 'Bridge' && closed ? '11 8' : undefined}
            />
            <path d={p} stroke="#1d405e" strokeWidth="2" />
          </g>
        );
      })}
      {[j, d].map((x) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="13" fill="#112e47" stroke="#fff1cc" strokeWidth="3" />
          <circle r="6" fill={closed ? '#ff7a5d' : '#aff6fa'} />
        </g>
      ))}
      {closed && (
        <g transform={`translate(${w / 2} ${y})`}>
          <circle r="19" fill="#ab382e" stroke="#fff4d1" strokeWidth="3" />
          <path d="M-8-8L8 8M-8 8L8-8" stroke="#fff4d1" strokeWidth="5" />
        </g>
      )}
    </>
  );
});

function Train({ ride, time, small }: { ride: Ride; time: number; small: boolean }) {
  const { a, b, y, dy } = layout(small);
  const start = y + (ride.side === 'North' ? -dy : dy);
  const line = routeLine(small, ride.route);
  // Clear the span, including the rear of the train, before its slot is released.
  // The final approach to the pier is outside the bridge work zone.
  const release = exclusive[ride.route];
  const clear: Point = [line.at(-1)![0] + 55, y];
  const u = time - ride.depart;
  const {
    x,
    y: trackY,
    angle,
  } = u < 0.5
    ? position([[a, start], [a + 47, start], [line[0][0] - 32, y], line[0]], u * 2)
    : u < release
      ? position([...line, clear], (u - 0.5) / (release - 0.5))
      : position([clear, [b, y]], (u - release) / (journey[ride.route] - release));
  const fill = ride.side === 'North' ? '#61e7ef' : '#ffb852';
  return (
    <g transform={`translate(${x} ${trackY}) scale(${small ? 1.03 : 1})`}>
      <g transform={`rotate(${angle})`}>
        <path d="M-44-15H31Q41-15 45 6L44 11H-44Z" fill={fill} strokeWidth="3" stroke="#102338" />
        <path d="M-37-8H20" stroke="#1c3d5d" strokeWidth="10" strokeDasharray="10 4" />
        <path d="M27-10H34L41 1H27Z" fill="#153550" />
        <circle cx="39" cy="7" r="3" fill="#fffbe4" />
      </g>
      <g transform={ride.route === 'Loop' ? 'translate(0 29)' : 'translate(0 -32)'}>
        <rect x="-23" y="-12" width="46" height="25" rx="8" fill="#10223c" />
        <text textAnchor="middle" y="8" fill="#fff" fontWeight="800" fontSize="22">
          {ride.count}
        </text>
      </g>
    </g>
  );
}

type Props = {
  i: number;
  m: Shift;
  state: State;
  route: Route;
  change: (r: Route) => void;
  small: boolean;
  time: number;
  total: number;
  manifest: () => void;
};
export default function Channel({ i, m, state, route, change, small, time, total, manifest }: Props) {
  const { w, h, y, dy, a, b, bottom } = layout(small);
  const place = (x: number, top: number) => ({ left: (x / w) * 100 + '%', top: (top / h) * 100 + '%' });
  const closed = Boolean(m.closed && time >= m.closed[0] && time < m.closed[1]);
  return (
    <div className="bc-coast" style={{ background: palette[i][0] }}>
      <div className="bc-art" style={{ aspectRatio: w + '/' + h }}>
        <svg
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label="North and South share a bridge to Pier 9. Moving train labels show riders aboard."
        >
          <Backdrop i={i} small={small} />
          <Railway small={small} route={route} loop={m.permits > 0} closed={closed} />
          {state.rides
            .filter((r) => r.depart <= time && r.arrive > time)
            .map((r) => (
              <Train key={r.depart} time={time} ride={r} small={small} />
            ))}
        </svg>
        {(['North', 'South'] as const).map((side, k) => (
          <button
            key={side}
            className={'bc-tag bc-' + side}
            style={place(a, y + (k === 0 ? -dy : dy) - (small ? 81 : 80))}
            onClick={manifest}
            aria-label={'See ' + side + ' passenger waves'}
          >
            {side}
            <b>{sum(onSide(state.queue, side))} waiting</b>
          </button>
        ))}
        <div className="bc-tag bc-target" style={place(b, y - (small ? 105 : 83))}>
          Pier 9<b>{total} on time</b>
        </div>
        {(['Bridge', 'Loop'] as const).map((r) => {
          if (r === 'Loop' && !m.permits) return null;
          const block = routeBlock(m, state, r);
          return (
            <button
              key={r}
              className="bc-route"
              style={place(w / 2, r === 'Bridge' ? y - (small ? 143 : 114) : bottom - (small ? 86 : 64))}
              onClick={() => change(r)}
              aria-pressed={route === r}
              aria-label={'Select ' + r}
              aria-describedby={'bc-state-' + r}
            >
              <b>
                {r} · {journey[r]} min
              </b>
              <span id={'bc-state-' + r}>
                {block ??
                  (r === 'Bridge' ? 'Open' : state.permits + ' permit' + (state.permits === 1 ? '' : 's'))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
