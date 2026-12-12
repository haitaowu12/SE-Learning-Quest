import { boardedAt } from './service.ts';
import { memo } from 'react';
import type { Party, Trial } from './service.ts';

const array = (n: number) => Array.from({ length: n }, (_, i) => i);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const span = (seconds: number, start: number, end: number) => clamp((seconds - start) / (end - start));
const noise = (i: number) => (((Math.sin(i * 73.123) * 8942.05) % 1) + 1) % 1;
const dusk = [
  ['#73b7db', '#ffdcaa', '#ff9868', '#94a8bb', '#597ea2', '#375a7b', '#36899e', '#104363'],
  ['#727abe', '#f3a49c', '#fc855c', '#a97d9d', '#756999', '#414878', '#53669c', '#142954'],
  ['#7ea4b9', '#e0e5e1', '#f6c792', '#8099af', '#607b94', '#37546d', '#418394', '#143552'],
  ['#243464', '#997fbd', '#fcab99', '#706495', '#474779', '#2b3a63', '#394e8c', '#12284d'],
];
function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-1 0v-12l-12 2 9-12-7 2 8-12-5 2 8-18 7 18-4-2 7 12-6-2 9 12-12-2V0Z" />
    </g>
  );
}
function Town() {
  return (
    <g>
      {array(35).map((i) => {
        const x = i * 22 + 85,
          w = 17 + noise(i) * 25,
          h = 18 + noise(i + 1) * 50 + 65 * Math.exp(-(((x - 610) / 86) ** 2));
        return (
          <g key={i} transform={`translate(${x} ${312 - h})`}>
            <path d={`M0 0h${w}v${h}H0Z`} fill={i % 3 ? '#586d88' : '#767e95'} />
            <path d={`M${w * 0.72} 0H${w}v${h}h-${w * 0.28}Z`} fill="#ffc58f" opacity=".57" />
            <rect x={w * 0.3} y="-5" width={w * 0.5} height="5" fill="#6e7690" />
            {array(Math.floor(h / 10)).map((j) => (
              <path
                key={j}
                d={`M4 ${5 + j * 10}h${w * 0.51}`}
                stroke={(i + j) % 5 === 0 ? '#ffd398' : '#97a2b1'}
                strokeWidth="3"
                strokeDasharray="3 2"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
function Bridge() {
  return (
    <g fill="none" stroke="#526384">
      <path d="M696 276 Q770 268 824 190Q907 322 1024 174Q1060 260 1164 272" strokeWidth="3" />
      {array(19).map((i) => (
        <path key={i} d={`M${824 + i * 10} ${190 + 13.25 * i - 0.716 * i * i}V277`} opacity=".65" />
      ))}
      <path d="M825 188V303M1024 171V307" strokeWidth="7" />
      <path d="M670 278H1160" strokeWidth="5" />
      <path d="M670 274H1160" stroke="#ffdaa4" />
      <path d="M827 187V276M1026 171V276" stroke="#ffc091" strokeWidth="2" />
    </g>
  );
}
// The landscape stays in a single layer. Only vehicles and people update with the clock.
const Coast = memo(function Coast({ stage }: { stage: number }) {
  const p = dusk[stage];
  return (
    <>
      <defs>
        <linearGradient id="sky-air" gradientUnits="userSpaceOnUse" x2="0" y1="-72" y2="350">
          <stop stopColor={p[0]} />
          <stop offset=".66" stopColor={p[1]} />
          <stop offset="1" stopColor={p[2]} />
        </linearGradient>
        <linearGradient id="sky-water" x2="0" y2="1">
          <stop stopColor={p[6]} />
          <stop offset="1" stopColor={p[7]} />
        </linearGradient>
        <radialGradient id="sky-glow">
          <stop stopColor="#fff2ab" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffd39a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sky-gold" x2="0" y2="1">
          <stop stopColor="#ffb877" />
          <stop offset="1" stopColor="#ffac62" stopOpacity="0" />
        </linearGradient>
        <pattern id="sky-bricks" width="46" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 0H46M0 13H46M12 0V13M35 13V26" stroke="#405570" fill="none" strokeWidth="1.5" />
        </pattern>
        <pattern id="sky-deck" width="27" height="18" patternUnits="userSpaceOnUse">
          <rect width="25" height="18" fill="#915d4d" />
          <path d="M1 3H24M5 10H19" stroke="#e99a60" strokeWidth="2" />
        </pattern>
      </defs>
      <rect x="-600" y="-1400" width="2400" height="1722" fill="url(#sky-air)" />
      <circle cx="834" cy="123" r="219" fill="url(#sky-glow)" />
      <circle cx="834" cy="123" r="49" fill={stage === 3 ? '#e3faff' : '#fff3c6'} />
      {stage === 3 &&
        array(48).map((i) => (
          <circle
            key={i}
            cx={noise(i) * 1200}
            cy={noise(i + 120) * 150 - 25}
            r={0.4 + (i % 2)}
            fill="#ffefd2"
          />
        ))}
      <g className="sk-clouds" fill={stage === 3 ? '#b9badf' : '#fff1d6'} opacity={stage === 3 ? 0.24 : 0.79}>
        {[
          [453, 85, 0.93],
          [634, 136, 0.57],
          [923, 53, 1.3],
          [1004, 114, 0.46],
          [181, 130, 0.65],
          [-130, 56, 1.3],
        ].map(([x, y, s], i) => (
          <path
            key={i}
            transform={`translate(${x},${y}) scale(${s})`}
            d="M-65 0Q-58-5-27-5Q-23-15-6-13C1-32 39-38 51-17Q79-19 82-5L130 0Q43 4-65 0M0 7H54L40 9H-15Z"
          />
        ))}
      </g>
      <path
        fill={p[3]}
        d="M-530 217L90 124 176 151 228 136 317 172 369 145 405 158 480 103 533 149 550 143 609 176 699 133 722 146 767 118 850 188 928 153 1000 179 1124 112 1153 139 1420 102 1640 309H-530Z"
      />
      <path
        fill="#fff0db"
        opacity=".77"
        d="M416 151L480 103 533 149 493 129 501 143 471 120 468 131 459 127ZM714 153L767 118 813 157 771 133 767 146 755 135Z"
      />
      <path
        fill={p[4]}
        d="M-550 185L23 113 111 144 202 139 412 216 476 179 530 197 593 155 644 178 677 164 720 192 740 183 841 236 963 186 1008 202 1070 164 1105 182 1190 149 1680 166V320H-550Z"
      />
      <path
        fill={p[5]}
        d="M-490 149L33 148 192 174 234 163 427 249 482 225 638 288 759 258 899 286 1142 218 1740 188V317H-490Z"
      />
      <g opacity={stage === 3 ? 0.75 : 0.78}>
        <Bridge />
        <Town />
      </g>
      <rect x="-520" y="304" width="2220" height="260" fill="url(#sky-water)" />
      <rect x="721" y="304" width="225" height="196" fill="url(#sky-gold)" opacity=".47" />
      <g className="sk-ripples" strokeLinecap="round">
        {array(205).map((i) => {
          const x = noise(i) * 1520 - 160,
            y = noise(377 + i) * 190 + 306;
          return (
            <path
              key={i}
              d={`M${x} ${y}h${noise(10 + i) * 47 + 5}`}
              stroke={Math.abs(x - 815) < 96 ? '#ffe6a6' : i % 4 ? '#b8e0e4' : '#132d51'}
              opacity={noise(i + 8) * 0.56 + 0.15}
              strokeWidth={(i % 3) + 1}
            />
          );
        })}
      </g>
      <path fill="#213a53" d="M961 308L997 293 1045 288 1093 295 1160 265 1280 244 1400 311Z" />
      <g fill="#22445a">
        {array(15).map((i) => (
          <Tree key={i} x={1060 + i * 10} y={303 - i * 2} s={0.45 + noise(i) * 1.1} />
        ))}
      </g>
      <g transform="translate(1050 285)">
        <path fill="#ffe2b2" d="M-11 9L-6-47H7L13 9Z" />
        <path fill="#d14c3b" d="M-9-10L-8-24H10L11-10ZM-8-36V-45H8V-36Z" />
        <path fill="#26364c" d="M-10-45V-49H10V-45ZM-10-59L0-67 10-59Z" />
        <rect x="-7" y="-58" width="14" height="9" fill="#ffe080" />
        <circle cx="0" cy="-55" r="23" fill="url(#sky-glow)" />
      </g>
      <g fill="none" stroke={stage > 1 ? '#faf4d6' : '#37526b'} strokeWidth="2.3" className="sk-birds">
        {[
          [621, 69],
          [664, 83],
          [646, 58],
          [905, 148],
          [933, 132],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x - 11} ${y - 4}q7-1 11 5q3-6 12-6`} />
        ))}
      </g>
    </>
  );
});
const Train = memo(function Train({ shift, open }: { shift: number; open: boolean }) {
  return (
    <g transform={`translate(${shift} 0)`}>
      {[-312, -146, 20, 186].map((x, i) => (
        <g key={i} transform={`translate(${x} 0)`}>
          <path d="M0 162H133Q148 162 158 181L165 201V214H0Z" fill="#f4ead2" />
          <rect x="0" y="167" width="143" height="24" fill="#294563" />
          {i === 3 ? (
            <>
              <path d="M133 167H144Q153 170 161 193H133Z" fill="#112943" />
              <path d="M139 170H145L155 188Z" fill="#77b4c9" />
            </>
          ) : (
            <path d="M131 162H165V214H131Z" fill="#dfdfd5" />
          )}
          {array(4).map((j) => (
            <g key={j}>
              <rect x={6 + j * 22} y="170" width="19" height="18" rx="2" fill="#79adc1" />
              <path d={`M${8 + j * 22} 184l13-13h3v4l-10 10Z`} fill="#a9d6d9" />
              <path d={`M${9 + j * 22} 188q-2-6 4-6a3.6 3.6 0 1 1 4 0q5 1 4 6`} fill="#344668" />
            </g>
          ))}
          <path d="M0 196H162V206H0Z" fill="#f25a3d" />
          <path d="M0 206H162L157 216H0Z" fill="#b63e38" />
          <rect x="99" y="165" width="30" height="48" rx="2" fill="#243652" />
          {[0, 1].map((j) => (
            <g key={j} transform={`translate(${99 + j * 15 + (open ? (j ? 13 : -13) : 0)} 0)`}>
              <rect x="0" y="166" width="14" height="46" fill="#ffb54b" />
              <rect x="2" y="170" width="10" height="20" rx="2" fill="#385470" />
            </g>
          ))}
          <path d="M0 214H161V221H0Z M19 158h62v4H19Z" fill="#253854" />
          <rect x="154" y="198" width="10" height="5" rx="2" fill="#fff8bd" />
          {i < 3 && <rect x="160" y="169" width="6" height="47" fill="#262e4a" />}
        </g>
      ))}
    </g>
  );
});
const Ferry = memo(function Ferry({ offset, aboard }: { offset: number; aboard: number }) {
  return (
    <g transform={`translate(${offset} 0)`}>
      <ellipse cx="881" cy="406" rx="169" ry="9" fill="#0f2d50" opacity=".62" />
      <path d="M696 367H991L1062 351Q1030 407 992 407H761Q706 403 696 367" fill="#142e4b" />
      <path d="M701 375H1007L1058 358 1046 373 995 388H709Z" fill="#e75e40" />
      <path d="M710 365V331H963L987 365Z" fill="#fff1cd" />
      <path d="M758 331V303H943L960 331Z" fill="#ffe4ba" />
      <path d="M851 303V272H934L952 303Z" fill="#f7f1dc" />
      <path
        d="M832 272H943V277H832Z M742 300H961V305H742Z M707 329H980V334H707Z M696 362H995L1062 349V354L993 369H696Z"
        fill="#233753"
      />
      <path d="M770 299L766 257H801L808 299Z" fill="#e8603f" />
      <path d="M766 257H801L803 268H767Z" fill="#243854" />
      <path d="M879 272V232M866 253H892M999 360V329" stroke="#223c54" strokeWidth="4" />
      <path d="M879 234l-27 4 27 8ZM999 329l-22 5 22 7Z" fill="#e9593c" />
      {array(5).map((i) => (
        <rect key={i} x={857 + 16 * i} y="281" width="13" height="15" rx="2" fill="#29516b" />
      ))}
      {array(10).map((i) => (
        <rect key={i} x={768 + 18 * i} y="310" width="13" height="14" rx="2" fill="#44718a" />
      ))}
      {array(8).map((i) => (
        <g key={i}>
          <rect
            x={753 + 21 * i}
            y="340"
            width="17"
            height="16"
            rx="3"
            fill={i < aboard ? '#ffb537' : '#305471'}
          />
          {i < aboard && <path d={`M${756 + i * 21} 356q0-6 4-6a3 3 0 1 1 3 0q5 0 5 6Z`} fill="#192e4e" />}
        </g>
      ))}
      <rect x="719" y="337" width="23" height="28" fill="#283e56" />
      <circle cx="939" cy="349" r="10" fill="none" stroke="#e95b3c" strokeWidth="5" />
      <text
        x="841"
        y="385"
        textAnchor="middle"
        fontFamily="system-ui"
        fontSize="12"
        letterSpacing="4"
        fontWeight="bold"
        fill="#fff3dd"
      >
        MISTRAL
      </text>
      <path d="M738 403H996L1029 394" stroke="#98d6d9" strokeWidth="3" fill="none" />
    </g>
  );
});
function pierHouse(x: number, y: number, w: number, color: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0L${w / 2}-31 ${w} 0V80H0Z`} fill={color} />
      <path d={`M-5 3L${w / 2}-32 ${w + 5} 3`} stroke="#193851" strokeWidth="8" fill="none" />
      <path d={`M${w * 0.3} 3h${w * 0.36}v15H${w * 0.3}Z`} fill="#253854" />
      <rect x="14" y="26" width="19" height="36" fill="#f8cd78" />
      <rect x="44" y="26" width="20" height="39" fill="#1c3954" />
    </g>
  );
}
const Pier = memo(function Pier() {
  return (
    <>
      <path d="M-420 226H305V425H-420Z" fill="#263b56" />
      <path d="M-420 244H290V432H-420Z" fill="url(#sky-bricks)" />
      <path d="M-420 226H326V242H-420Z" fill="#1d2d49" />
      <path d="M-420 222H363" stroke="#ffcc7f" strokeWidth="7" />
      {[-57, 47, 151].map((x) => (
        <path
          key={x}
          d={`M${x} 432V305a42 42 0 0 1 84 0V432`}
          fill="#132b46"
          stroke="#4f6476"
          strokeWidth="5"
        />
      ))}
      {pierHouse(98, 284, 91, '#c25040')}
      {pierHouse(184, 285, 74, '#ca8a50')}
      <g fill="#194453">
        {array(8).map((i) => (
          <Tree key={i} x={18 + i * 13} y={403 - i * 3} s={2 + noise(i)} />
        ))}
      </g>
      <path d="M-70 138H370L389 147H-70Z" fill="#2a3d5b" />
      <path d="M-60 136H370" stroke="#f4d597" strokeWidth="4" />
      {[15, 178, 348].map((x) => (
        <path key={x} d={`M${x} 222V146m-18 1 18 19 18-19`} stroke="#29475d" strokeWidth="6" fill="none" />
      ))}
      {array(22).map((i) => (
        <g key={i} transform={`translate(${-71 + i * 35} 0)`}>
          <path d="M1 374l34 43M35 374L1 417" stroke="#1a3550" strokeWidth="5" />
          <rect width="13" height={50 + (i % 3) * 4} y="372" fill="#182d48" />
          <path d="M8 377V415" stroke="#5e5556" strokeWidth="4" />
        </g>
      ))}
      <path d="M-100 363H699V380H-100Z" fill="url(#sky-deck)" />
      <path d="M-100 364H700" stroke="#ffd48e" strokeWidth="5" />
      {[566, 638, 670].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 365V306h15" stroke="#223954" strokeWidth="4" fill="none" />
          <rect x="6" y="308" width="13" height="5" fill="#fff1ae" />
          <circle cx="12" cy="310" r="16" fill="url(#sky-glow)" />
        </g>
      ))}
      <path d="M606 365V326H632V365" fill="#c04939" />
      <rect x="610" y="330" width="18" height="23" fill="#ffe6ae" />
      <path d="M-500 455L-30 390 35 399 96 412 159 416 204 449 350 484H-500Z" fill="#132c44" />
      <g fill="#0f283d">
        {array(8).map((i) => (
          <Tree key={i} x={i * 19 - 36} y={436 + i * 4} s={3.2 - i * 0.29} />
        ))}
      </g>
      <path d="M1090 435L1112 414 1163 405 1530 431V481H984Z" fill="#192e46" />
      <g fill="#152c42">
        {array(10).map((i) => (
          <Tree key={i} x={1094 + i * 12} y={450 - i * 3} s={0.8 + noise(i)} />
        ))}
      </g>
    </>
  );
});
function Access({ t, elapsed }: { t: Trial; elapsed: number }) {
  const route = t.plan.route;
  const ramp = route >= 3,
    lifts = route === 2 ? 2 : route === 3 ? 0 : 1;
  const icy = t.scenario === 'ice' || t.scenario === 'combined',
    off = t.scenario === 'outage' || t.scenario === 'combined';
  return (
    <>
      {ramp && (
        <g>
          <path d="M325 221H566L643 361H497L420 258H325Z" fill="#1d4262" opacity=".83" />
          <path
            d="M325 222H556L620 272H452L581 364H639"
            stroke={icy ? '#d1efff' : '#ffbb47'}
            strokeWidth="9"
            fill="none"
            strokeLinejoin="round"
          />
          <path
            d="M325 211H556L620 261H452L581 353H639"
            stroke="#24435e"
            strokeWidth="2.5"
            fill="none"
            strokeLinejoin="round"
          />
          {icy && <path d="M495 193l32 34m0-34-32 34" stroke="#a53532" strokeWidth="8" />}
        </g>
      )}
      <path d="M343 229L533 364H358L333 318Z" fill="#224360" />
      <path d="M353 222L547 365" stroke="#f7b766" strokeWidth="8" fill="none" />
      {array(18).map((i) => (
        <path
          key={i}
          d={`M${350 + i * 10.8} ${222 + i * 7.9}h12v8`}
          stroke="#ffedbf"
          strokeWidth="3"
          fill="none"
        />
      ))}
      {array(7).map((i) => (
        <path key={i} d={`M${350 + i * 29} ${220 + i * 21.3}v-21`} stroke="#294964" strokeWidth="3" />
      ))}
      <path d="M350 198L549 344" stroke="#213951" strokeWidth="4" />
      {array(lifts).map((i) => {
        const exp = route === 1 || route === 4;
        const base = exp ? 4 : 8;
        const time = elapsed - base;
        const repeat = t.parties.some((g) => g.path === 'lift' && g.trip === 1);
        const y =
          off || time <= 0 || t.parties[1].path !== 'lift'
            ? 0
            : time < 10
              ? smooth(time / 10)
              : !repeat
                ? 1
                : time < 24
                  ? 1 - smooth((time - 13) / 11)
                  : smooth((time - 24) / 10);
        return (
          <g key={i} transform={`translate(${274 - 69 * i} 0)`}>
            <rect x="-7" y="196" width="78" height="168" fill="#1b3755" stroke="#547c93" strokeWidth="4" />
            <path d="M-12 196V187H76V196Z" fill="#193854" />
            <path d="M-10 187H75" stroke="#f5c77a" strokeWidth="4" />
            <path d="M19 187V355M46 187V355" stroke="#638998" strokeWidth="2" />
            <g transform={`translate(0 ${y * 142})`}>
              <rect
                x="0"
                y="191"
                width="64"
                height="35"
                rx="2"
                fill={off ? '#b14941' : exp ? '#e68936' : '#e3bd6c'}
              />
              <rect x="4" y="194" width="56" height="26" fill="#478099" />
              <path d="M8 214L24 197H40L22 214Z" fill="#82b1b8" />
            </g>
            <path d="M-3 227V364M66 227V364" stroke="#8badbc" strokeWidth="5" />
            {off && <path d="M13 270l37 40m0-40-37 40" stroke="#fd7457" strokeWidth="9" />}
          </g>
        );
      })}
    </>
  );
}
function point(g: Party, sec: number, idx: number, trial: Trial) {
  const liftX = trial.plan.route === 2 && idx === 2 ? 235 : 305;
  const start = idx === 0 ? 345 : idx === 1 ? 278 : 237;
  if (g.path === 'closed') return [start, 221];
  if (g.path === 'stairs') {
    if (sec < 5) return [start + (350 - start) * span(sec, 0, 5), 221];
    if (sec < 18) {
      const v = span(sec, 5, 18);
      return [350 + v * 194, 221 + v * 142];
    }
    return [544 + 185 * span(sec, 18, 28), 363];
  }
  if (g.path === 'ramp') {
    const path = [
      [0, start, 221],
      [14, 556, 221],
      [20, 620, 271],
      [30, 452, 271],
      [40, 581, 363],
      [48, 729, 363],
    ];
    const k = Math.max(
      1,
      path.findIndex(([t]) => t >= sec),
    );
    if (sec >= 48) return [729, 363];
    const [t, x, y] = path[k - 1],
      [t1, x1, y1] = path[k],
      v = span(sec, t, t1);
    return [x + (x1 - x) * v, y + (y1 - y) * v];
  }
  const wait = 24 * g.trip + (g.duration === 30 ? 4 : 8);
  if (sec < wait) return [start + (liftX - start) * span(sec, wait - 4, wait), 221];
  if (sec < wait + 10) return [liftX, 221 + 142 * smooth((sec - wait) / 10)];
  return [liftX + (729 - liftX) * span(sec, wait + 10, g.duration + 24 * g.trip), 363];
}
function Person({
  x,
  y,
  tint,
  chair,
  walk,
}: {
  x: number;
  y: number;
  tint: string;
  chair: boolean;
  walk: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinecap="round" stroke="#182f46" strokeWidth="2.4">
      <ellipse cx="0" cy="0" rx="8" ry="1.7" fill="#0b2846" stroke="none" opacity=".5" />
      {chair ? (
        <>
          <circle cx="-2" cy="-7" r="7" fill="#bad0da" />
          <path d="M-4-11H7L10-3h3" fill="none" strokeWidth="4" />
          <circle cx="10" cy="-2" r="2" />
        </>
      ) : (
        <path d={`M0-10L${-2 - 3 * walk} -1M0-10L${2 + 3 * walk} -1`} strokeWidth="4" />
      )}
      <rect x="-5" y="-20" width="10" height="12" rx="3" fill={tint} />
      <path d="M1-17l5 5" stroke={tint} strokeWidth="4" />
      <circle cy="-24" r="5" fill="#ffcc99" />
      <path d="M-5-24q-1-9 11-3" stroke={tint} strokeWidth="4" fill="none" />
    </g>
  );
}
const jackets = ['#ff9050', '#ffcf60', '#fff3d6', '#ec8261'];
export function Quay({ trial: t, time, small }: { trial: Trial; time: number | null; small: boolean }) {
  const seconds = time === null ? t.arrival : time;
  const elapsed = seconds - t.arrival;
  const shift = -400 * (1 - smooth(1 + elapsed / Math.min(10, t.arrival)));
  const offset = 452 * smooth((seconds - t.departure) / 9);
  const boarded = boardedAt(t, seconds);
  return (
    <svg
      viewBox={small ? '163 74 923 378' : '0 0 1120 464'}
      className="sk-world"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <Coast stage={t.stage} />
      <Pier />
      <Train shift={shift} open={elapsed >= 0 && elapsed < 10} />
      <Access t={t} elapsed={elapsed} />
      <Ferry offset={offset} aboard={boarded} />
      <path d={`M680 365l46 ${-41 * smooth((seconds - t.departure) / 2)}`} stroke="#e8ab5b" strokeWidth="7" />
      {elapsed >= 0 &&
        t.parties.map((g, i) => {
          if (g.ready !== null && g.ready <= Math.min(seconds, t.departure)) return null;
          const [x, y] = point(g, elapsed, i, t);
          const missed = g.ready !== null && g.ready > t.departure && y >= 363 && x > 638 - i * 32;
          const stay =
            time === null || missed || g.path === 'closed' || (g.path === 'lift' && y < 363 && elapsed >= 4);
          return (
            <g key={i}>
              {array(g.count).map((j) => {
                // Follow the switchbacks in single file, including the reversal at the landing.
                const lag = (j + (i - 1) * 2) * 0.86;
                const [rx, ry] =
                  g.path === 'ramp' && !missed ? point(g, Math.max(0, elapsed - lag), i, t) : [x, y];
                const px = missed
                  ? 638 - i * 32 - j * 15
                  : g.path === 'ramp'
                    ? rx - j * 15 * (1 - clamp(elapsed / 4))
                    : x - j * 15;
                const py = g.path === 'stairs' ? 221 + 142 * clamp((px - 350) / 194) : ry;
                return (
                  <Person
                    key={j}
                    x={px}
                    y={py}
                    tint={i ? '#77f1f0' : jackets[j]}
                    walk={stay ? 0 : Math.sin(elapsed * 4 + j)}
                    chair={i > 0 && !j}
                  />
                );
              })}
            </g>
          );
        })}
    </svg>
  );
}
