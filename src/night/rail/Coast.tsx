import { memo } from 'react';
import type { Desk, Report, Trip } from './model.ts';
import { leg, readyAt, pairs } from './model.ts';

const pieces = (n: number) => Array.from({ length: n }, (_, i) => i);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const linear = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
function ease(t: number) {
  return t * t * (3 - 2 * t);
}
const trainGold = '#ffc760',
  trainBlue = '#76e3ee';
const pineX = 84,
  quayX = 320,
  pierX = 672,
  lineY = 246;
const route = (u: number) => [quayX + (pierX - quayX) * u, lineY + 420 * u * (1 - u)];
const Back = memo(function Back() {
  return (
    <g>
      <defs>
        <linearGradient id="nrail-sky" x2="0" y2="1">
          <stop stopColor="#101b48" />
          <stop offset=".41" stopColor="#4c4b91" />
          <stop offset=".8" stopColor="#d98392" />
          <stop offset="1" stopColor="#fdb772" />
        </linearGradient>
        <linearGradient id="nrail-sea" x2="0" y2="1">
          <stop stopColor="#375082" />
          <stop offset="1" stopColor="#0d2142" />
        </linearGradient>
        <radialGradient id="nrail-glow">
          <stop stopColor="#fff8b5" stopOpacity=".86" />
          <stop offset="1" stopColor="#ffb471" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nrail-land" x2="0" y2="1">
          <stop stopColor="#213456" />
          <stop offset="1" stopColor="#0c1631" />
        </linearGradient>
        <g id="nrail-fir">
          <path d="M0-66L-12-31L-6-33L-18-12L-10-17L-24 4L-5 1V17H4V0L22 6L12-17L20-12L7-35L12-32Z" />
          <path d="M0-66L-12-31L-6-33L-18-12L-10-17L-24 4L-7 1Z" opacity=".17" fill="#b5cfff" />
        </g>
        <g id="nrail-station">
          <path d="M-42-2V-58H42V-2Z" fill="#2d355b" stroke="#111d3b" strokeWidth="5" />
          <path d="M-45-51H45M-29-50V-4M29-50V-4" stroke="#d77365" strokeWidth="6" />
          <path d="M-22-16V-44H22V-16" fill="#fcbb6a" />
          <path d="M-12-45V-9M0-45V-9M12-45V-9M-22-32H24" strokeWidth="4" stroke="#7a4755" />
          <path d="M-56-56L-37-76H37L56-56Z" fill="#e9855f" stroke="#24274b" strokeWidth="6" />
          <path d="M-50-60L-35-74H35L49-60Z" fill="#ffb46f" />
          <circle cy="-74" r="14" fill="#fff2c4" stroke="#3c3050" strokeWidth="4" />
          <path d="M0-83V-74L6-72" stroke="#342f51" strokeWidth="3" />
        </g>
      </defs>
      <rect width="948" height="319" fill="url(#nrail-sky)" />
      {pieces(59).map((i) => (
        <circle
          key={i}
          cx={(i * 2371) % 944}
          cy={(i * 37) % 150}
          r={0.8 + (i % 5) * 0.25}
          fill="#fff9c7"
          opacity={0.35 + (i % 5) * 0.12}
        />
      ))}
      <circle cx="800" cy="110" r="127" fill="url(#nrail-glow)" opacity=".6" />
      <circle cx="800" cy="110" r="43" fill="#fff0c3" />
      <path
        d="M-10 158H195L168 142H114L89 132H41ZM658 139H874L848 131H824L788 127H724ZM195 104H377L361 95H312L286 85H250Z"
        fill="#fbb4ad"
        opacity=".32"
      />
      <path
        d="M-5 182L64 127L111 170L208 94L299 169L352 124L407 173L508 98L569 150L584 140L670 195L744 143L777 177L819 144L905 197L947 133V268H-5Z"
        fill="#535380"
      />
      <path
        d="M160 132L208 94L259 136L223 118L231 131L201 112L178 132L184 117ZM449 142L508 98L569 150L519 121L503 125L501 114Z"
        fill="#f2b8ad"
      />
      <path
        d="M0 140L48 163L98 144L176 187L249 146L324 192L399 157L491 209L549 172L588 188L625 154L755 210L897 145L947 179V272H0Z"
        fill="#343760"
      />
      {pieces(69).map((i) => (
        <g key={i} transform={`translate(${i * 14} ${171 + Math.sin(i * 0.7) * 13 + (i % 5) * 5})`}>
          <rect width={9 + (i % 3) * 5} height="65" fill={i % 2 ? '#22294d' : '#2b335d'} />
          <path
            d="M5 4V32 M11 7V47"
            strokeWidth="3"
            strokeDasharray="5 5"
            stroke={i % 2 ? '#fdb977' : '#ffcaa1'}
            opacity={0.32 + (i % 4) * 0.16}
          />
        </g>
      ))}
      <rect y="241" width="948" height="264" fill="url(#nrail-sea)" />
      <g className="nrail-ripple">
        {pieces(130).map((i) => (
          <path
            key={i}
            d={`M${(i * 107) % 936} ${249 + ((i * 37) % 245)}h${4 + (i % 8) * 5}`}
            strokeWidth={(i % 4) + 1}
            stroke={((i * 107) % 936 > 748 && (i * 107) % 936 < 861) || i % 6 === 0 ? '#f2ad74' : '#8cb1eb'}
            opacity=".38"
          />
        ))}
      </g>
      <path
        d="M0 202Q235 178 358 225L369 302L296 329L280 354L97 421L0 408ZM602 257L650 199L735 200L752 233L802 239L822 266L754 315L686 344L598 296Z"
        fill="url(#nrail-land)"
      />
      <path d="M-5 404L181 379L225 338L345 298L293 357L302 381L94 475H0Z" fill="#1c294b" />
      {pieces(23).map((i) => (
        <use
          key={i}
          href="#nrail-fir"
          transform={`translate(${i * 19 - 44} ${180 + ((i * 29) % 68)}) scale(${0.7 + (i % 4) * 0.23})`}
          fill="#152342"
        />
      ))}
      {pieces(17).map((i) => (
        <use
          key={i}
          href="#nrail-fir"
          transform={`translate(${i * 24 - 30} ${343 + ((i * 47) % 80) - i * 4}) scale(${0.7 + (i % 3) * 0.25})`}
          fill="#12213c"
        />
      ))}
      <path
        d="M320 246Q390 58 496 217Q587 61 672 246"
        stroke="#1d2240"
        strokeWidth="6"
        fill="none"
        opacity=".4"
      />
      <path d="M322 246L396 117Q496 203 596 117L672 246" fill="none" stroke="#292843" strokeWidth="7" />
      <path d="M396 282V116M596 282V116" stroke="#202549" strokeWidth="16" />
      <path d="M391 273V116M591 273V116" stroke="#a85866" strokeWidth="4" />
      <path d="M392 108h8m192 0h8" stroke="#ff9d6b" strokeLinecap="round" strokeWidth="6" />
      {pieces(11).map((i) => (
        <g key={i}>
          <path
            d={`M${406 + i * 18} 240V${160 - 43 * ((i - 5) / 5.56) ** 2}`}
            fill="none"
            stroke="#2a2a50"
            strokeWidth="4"
          />
          <circle cx={406 + i * 18} cy={160 - 43 * ((i - 5) / 5.56) ** 2} r="3.5" fill="#ffd795" />
        </g>
      ))}
      {pieces(5).map((i) => (
        <path key={i} d={`M${99 + i * 48} 234v112`} stroke="#0b1937" strokeWidth="15" />
      ))}
      <path d="M34 247H750" stroke="#0c1737" strokeWidth="19" />
      <path d="M34 244H748" stroke="#7386ac" strokeWidth="5" strokeDasharray="6 6" />
      <path d="M34 239H319" stroke="#f7cc76" strokeWidth="4" />
      <path d="M17 275H329" stroke="#142443" strokeWidth="13" />
      <path d="M17 271H315" stroke="#75d9f0" strokeWidth="4" />
      <path d="M32 247h100m133 0h103m250 0h99" stroke="#f0bd7a" strokeWidth="8" />
      {[pineX, quayX, pierX].map((x) => (
        <use href="#nrail-station" key={x} x={x} y={239} />
      ))}
      <path
        d="M650 266L749 334L750 378L625 384L531 426L395 420L333 381L325 340L373 339L411 349L545 356L628 311Z"
        fill="#18294c"
      />
      <path d="M664 252L749 334L705 344L696 302Z" fill="#233757" />
      {pieces(9).map((i) => (
        <use
          key={i}
          href="#nrail-fir"
          transform={`translate(${357 + i * 34} ${394 + ((i * 31) % 38)}) scale(${0.54 + (i % 4) * 0.14})`}
          fill="#0f1c37"
        />
      ))}
      <path d="M320 246Q496 456 672 246" stroke="#091831" strokeWidth="22" fill="none" />
      <path
        d="M320 246Q496 456 672 246"
        stroke="#e99955"
        strokeWidth="6"
        strokeDasharray="17 8"
        fill="none"
      />
      <path
        d="M672 246H749L820 342H900M721 252V342H847"
        stroke="#101935"
        strokeWidth="16"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M672 246H749L820 342H900" stroke="#fcd588" strokeWidth="5" strokeDasharray="9 4" fill="none" />
      <path d="M708 246V340H820M734 246V340" stroke="#a7bdd8" strokeWidth="3" fill="none" />
      <path d="M719 347v37m45-37v37m45-37v37" stroke="#151936" strokeWidth="10" />
      <path d="M852 245L872 167H900L918 245Z" fill="#ffe2b6" />
      <path d="M859 217L866 191H906L911 217Z" fill="#d96060" />
      <path d="M861 169v-26L885 127L911 143V169Z" fill="#23284c" />
      <path d="M871 150H902" stroke="#f7c769" strokeWidth="14" />
      <circle cx="886" cy="150" r="47" fill="url(#nrail-glow)" />
      <path d="M863 150L673 123V173Z" opacity=".14" fill="#ffe883" />
      <path d="M0 428L193 386L308 436L328 472L410 501H0Z" fill="#0b1832" />
      {pieces(8).map((i) => (
        <use
          href="#nrail-fir"
          key={i}
          transform={`translate(${i * 31} ${443 + (i % 4) * 7}) scale(${1 + (i % 3) * 0.42})`}
          fill="#0a162d"
        />
      ))}
    </g>
  );
});
function Train({ x, y, tint, lit }: { x: number; y: number; tint: string; lit: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-43-25Q-44-34-35-34H26Q34-34 41-17L45-10Q45-5 36-5H-35Q-43-5-43-12Z"
        fill="#fff4d6"
        stroke="#14213e"
        strokeWidth="4"
      />
      <path d="M-40-12H40" stroke={tint} strokeWidth="7" />
      <path d="M-37-23H20" stroke="#17284c" strokeWidth="10" />
      {pieces(8).map((i) => (
        <path d={`M${i * 7 - 35} -23h5`} key={i} stroke={i < lit ? tint : '#46678c'} strokeWidth="7" />
      ))}
      <path d="M25-29H32L38-19H25Z" fill="#102644" />
      <circle cx="-23" cy="-4" r="5" fill="#07162b" />
      <circle cx="23" cy="-4" r="5" fill="#07162b" />
      <path d="M41-15L86-9L85 0L41-11Z" fill="#fff0ab" opacity=".33" />
    </g>
  );
}
function Boat({ t, departure }: { t: number; departure: number }) {
  return (
    <g transform={`translate(${876 + ease(linear(t, departure, departure + 20)) * 128} 351)`}>
      <path d="M-59-14H65L43 15H-43Z" fill="#fd7c5d" stroke="#17233f" strokeWidth="5" />
      <path d="M-48-16V-42H-20V-60H15V-42H45V-16Z" fill="#fff0c8" stroke="#132246" strokeWidth="4" />
      <path d="M-42-31H41M-12-51H11" stroke="#2b3b5f" strokeDasharray="11 5" strokeWidth="11" />
      <path d="M-2-60V-85H19L12-79L19-73H-2" stroke="#122348" strokeWidth="3" fill="#fac56e" />
    </g>
  );
}
function Foot({ group: g, t, i }: { group: Trip; t: number; i: number }) {
  if (t < g.land || (t >= g.ready && g.aboard)) return null;
  const walk = linear(t, g.land, g.gate);
  const path = linear(t, g.start, g.ready);
  const pathX =
    path < 0.7 ? (g.lift ? 0 : path * 110) : ((path - 0.7) / 0.3) * (g.lift ? 119 : 42) + (g.lift ? 0 : 77);
  const x = pierX + walk * 49 + pathX;
  const y = lineY + (path < 0.7 ? path / 0.7 : 1) * 92;
  return (
    <g transform={`translate(${x - (i % 2) * 12} ${y - 13 - (i % 2) * 19})`}>
      {g.lift && t >= g.start && path < 0.7 && (
        <rect
          width="31"
          height="29"
          rx="5"
          x="-9"
          y="-20"
          fill="#244168"
          stroke={trainBlue}
          strokeWidth="3"
        />
      )}
      {[0, 11].map((n) => (
        <g key={n} transform={`translate(${n} 0)`}>
          <path d="M0-6V4" strokeWidth="7" stroke={g.lift ? trainBlue : trainGold} />
          <circle r="4.4" cy="-13" fill="#ffe6ad" />
        </g>
      ))}
    </g>
  );
}
export function Coast({ d, t, r }: { d: Desk; t: number; r?: Report }) {
  const shut = t >= 240 && t < 360;
  const progress = linear(t, 240, 360);
  const departure = r?.departure ?? 600 + d.hold;
  return (
    <svg className="nrail-art" viewBox="0 0 948 500" aria-hidden="true">
      <Back />
      <path
        d="M372 238H611"
        stroke={shut ? '#ff8f72' : trainBlue}
        strokeWidth="5"
        strokeDasharray={shut ? '10 6' : undefined}
      />
      {shut && (
        <g transform={`translate(${420 + progress * 153} ${287 + progress * 23})`}>
          <path d="M-57 0H55L36 19H-41Z" fill="#cc7566" stroke="#122349" strokeWidth="4" />
          <path d="M-4 0V-78L-48-10H-4L3-67L42-10H1" fill="#fff0ca" stroke="#412a46" strokeWidth="2" />
          <path d="M-4-78h28l-9 11h-19Z" fill="#f78155" />
        </g>
      )}
      {d.phase === 'pine' ? (
        <>
          <Train x={pineX} y={242} tint={trainGold} lit={d.first.length * 2} />
          <Train x={pineX} y={279} tint={trainBlue} lit={d.first.length === 2 ? 4 : 0} />
        </>
      ) : (
        [0, 1].map((i) => {
          const start = i * 60,
            arrive = start + leg,
            ride = d.fleet.rides[i];
          const tint = i ? trainBlue : trainGold;
          if (t < arrive)
            return (
              <Train
                key={i}
                tint={tint}
                lit={4}
                x={pineX + ease(linear(t, start, arrive)) * (quayX - pineX)}
                y={242 + i * 31}
              />
            );
          if (!ride || t < ride.depart * 60)
            return (
              <g key={i}>
                {pieces(4).map((n) => (
                  <g
                    key={n}
                    transform={`translate(${quayX - 32 + 18 * n} ${(i === 0 ? 205 : 258) - 12 * linear(t, arrive, readyAt[i])})`}
                  >
                    <circle r="7" fill={tint} stroke="#0e1834" strokeWidth="3" />
                    <circle cy="-12" r="5" fill="#fff0c9" />
                  </g>
                ))}
              </g>
            );
          if (t >= ride.arrive * 60) return null;
          const movement = ease(linear(t, ride.depart * 60, ride.arrive * 60));
          const [x, y] = route(movement);
          return (
            <Train
              key={i}
              tint={tint}
              lit={Math.min(ride.count, 8)}
              x={x}
              y={ride.route === 'Loop' ? y : lineY}
            />
          );
        })
      )}
      <Boat t={t} departure={departure} />
      {r?.groups.map((g, i) => (
        <Foot key={g.id} group={g} i={i} t={t} />
      ))}
      <g transform="translate(23 466)">
        {pairs.map((p, i) => (
          <g key={p} transform={`translate(${i * 44} 0)`}>
            {[0, 18].map((n) => (
              <g transform={`translate(${n} 0)`} key={n}>
                <path
                  d="M-7-10H7L9 0L6 9H-6L-9 1Z"
                  fill={r?.groups[i].aboard && r.groups[i].ready <= t ? '#ffca65' : '#293c63'}
                  stroke="#ffe2b0"
                  strokeWidth="2"
                />
                <path d="M-5-13H5M0 10V15" stroke="#ffd790" strokeWidth="3" />
              </g>
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
