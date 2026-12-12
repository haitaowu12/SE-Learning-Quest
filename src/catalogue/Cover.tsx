import { useId } from 'react';
export type Art =
  | 'skyline'
  | 'mbse'
  | 'coffee'
  | 'harbour'
  | 'breakwater'
  | 'adventure'
  | 'classic'
  | 'signal'
  | 'network'
  | 'control'
  | 'quay'
  | 'finale';
const series = (count: number) => Array.from({ length: count }, (_, i) => i);
const palettes: Record<Art, string[]> = {
  skyline: ['#4291bc', '#ffdc9b', '#214a66', '#196b88'],
  quay: ['#80bee1', '#ffe6b5', '#265976', '#176580'],
  network: ['#e6755d', '#ffd67e', '#70415e', '#375477'],
  control: ['#524e9a', '#df9d90', '#332e62', '#28395b'],
  finale: ['#192e59', '#787b9f', '#162643', '#223b5b'],
  mbse: ['#269db4', '#045575', '#073352', '#041a36'],
  coffee: ['#df8b57', '#f8c488', '#a14736', '#864139'],
  harbour: ['#746caa', '#ffb28e', '#473660', '#322b4b'],
  adventure: ['#35548b', '#e9906e', '#512d52', '#242345'],
  classic: ['#b88169', '#fbd481', '#763f43', '#4c2840'],
  breakwater: ['#5074af', '#f2a675', '#42375b', '#24407e'],
  signal: ['#4854aa', '#9886d9', '#3c375a', '#25234e'],
};
export function Sub({
  lit = true,
  sonar = true,
  load = false,
  arm = true,
}: {
  lit?: boolean;
  sonar?: boolean;
  load?: boolean;
  arm?: boolean;
}) {
  return (
    <g strokeLinejoin="round">
      {lit && <path d="M62 -8L243 -42V95L62 8Z" fill="#c3ffff" opacity=".19" />}
      {sonar &&
        [1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${84 + i * 13} ${-i * 17}q${15 * i} ${17 * i} 0 ${34 * i}`}
            stroke="#96f5dc"
            strokeWidth="2"
            fill="none"
            opacity={0.8 - i * 0.15}
          />
        ))}
      <path
        d="M-54-18L-88-46H-99L-92-12V17L-102 38H-83L-52 14"
        fill="#ff8948"
        stroke="#102842"
        strokeWidth="4"
      />
      <path
        d="M-10-27L-5-49H13L21-27M-18 22L-57 40H-15L5 23"
        fill="#93c9d1"
        stroke="#09223c"
        strokeWidth="5"
      />
      <path
        d="M-76-25Q-1-42 43-26Q66-21 73 0Q62 45-74 22Q-89 0-76-25Z"
        fill="#fdbc51"
        stroke="#102842"
        strokeWidth="5"
      />
      <path d="M-77 5Q-18 18 67 4L59 16Q24 36-77 19" fill="#f28139" />
      <path d="M-79-15Q-16-31 27-23" stroke="#ffe997" strokeWidth="5" fill="none" />
      <path d="M-53-30L-53 27M-39-31V27" stroke="#203550" strokeWidth="5" />
      <circle cx="39" cy="-4" r="24" fill="#133551" />
      <circle cx="40" cy="-5" r="17" fill="#3886a4" />
      <path d="M29-10Q33-20 49-16L30 3Z" fill="#7ad5dd" />
      <rect x="-92" y="-24" width="19" height="46" rx="6" fill="#142a48" />
      <path d="M-91-13h14m-14 13h14m-14 13h14" stroke="#8bb4bd" strokeWidth="4" />
      <path d="M-33 -8H4M-33 1H-8" stroke="#643d32" strokeWidth="4" />
      <path d="M68-8L71-1" stroke="#fff8ad" strokeWidth="11" strokeLinecap="round" />
      {arm && (
        <g fill="none" strokeWidth="7" strokeLinecap="round">
          <path d="M19 29V40L39 53" stroke="#193350" />
          <path d="M38 53L26 62L29 71M38 53L51 62L48 71" stroke="#ffc966" strokeWidth="4" />
        </g>
      )}
      {load && <Pod x={38} y={74} />}
    </g>
  );
}
export function Pod({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-20V-8" stroke="white" strokeWidth="3" />
      <circle cy="-19" r="4" fill="#ff9261" />
      <rect x="-14" y="-8" width="28" height="22" rx="4" fill="#ff7245" stroke="#301932" strokeWidth="3" />
      <path d="M-12 0h24" stroke="#fff7e3" strokeWidth="5" />
    </g>
  );
}
export function trainDraw(color = '#dc5121') {
  return (
    <g strokeLinejoin="round">
      {series(3).map((i) => (
        <g key={i} transform={`translate(${-124 * i} 0)`}>
          <path d="M-118-35H-24Q0-34 5-5V0H-118Z" fill="#fff3d7" stroke="#14324a" strokeWidth="3" />
          <path d="M-118-13H2L4-5H-118" fill={color} />
          <path d="M-103-24H-21" stroke="#244157" strokeWidth="12" strokeDasharray="17 4" />
          <path d="M-110 0h99" stroke="#132640" strokeWidth="8" />
          <path d="M-116-36h90" stroke="#b4dce2" strokeWidth="4" />
          <path d="M-14-32l10 17h-14v-17" fill="#244157" />
        </g>
      ))}
    </g>
  );
}
export function Cover({ kind }: { kind: Art }) {
  const id = 'c' + useId().replace(/[^\w]/g, '');
  const [zenith, sun, hill, water] = palettes[kind];
  const train = ['skyline', 'quay', 'control', 'network', 'harbour', 'finale'].includes(kind);
  const land = train || kind === 'adventure' || kind === 'classic' || kind === 'breakwater';
  return (
    <svg aria-hidden="true" className="qe-art" viewBox="0 0 600 350" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={zenith} />
          <stop offset=".63" stopColor={sun} />
          <stop offset=".64" stopColor={water} />
          <stop offset="1" stopColor={hill} />
        </linearGradient>
        <radialGradient id={id + 'sun'}>
          <stop stopColor="#fff8ce" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="350" fill={`url(#${id})`} />
      {land && (
        <>
          <circle cx="420" cy="112" r="190" fill={`url(#${id}sun)`} />
          <circle cx="420" cy="112" r="51" fill="#fff3ca" />
          <path
            fill="#fff"
            opacity=".3"
            d="M-50 63H80q45-32 90-7q40-9 67 8h50l-42 5H0ZM307 92h50q15-16 41-4q18-4 30 6h150q-5-20 35-12v16H337Z"
          />
          <path
            d="M0 182L118 109L145 130L253 66L298 111L319 100L421 176L477 122L508 135L589 78L640 100V233H0Z"
            fill={hill}
            opacity=".49"
          />
          <path
            d="M175 112L253 66L298 111L255 89L268 107L239 91L202 112L226 91ZM542 111L589 78L619 100L593 94L583 105L581 96"
            fill="#ffedda"
            opacity=".84"
          />
          <path d="M0 145L119 177L187 135L309 192L371 164L483 205L600 118V225H0Z" fill={hill} opacity=".78" />
          {series(24).map((i) => (
            <g key={i} transform={`translate(${342 + i * 11} ${185 + 18 * Math.cos(i * 94)})`}>
              <path d="M0 55V0H14V55" fill={hill} />
              <path d="M4 6V38M10 6V29" stroke="#ffdc88" opacity=".7" strokeDasharray="2 4" strokeWidth="3" />
            </g>
          ))}
          <rect y="223" width="600" height="140" fill={water} />
          {series(60).map((i) => (
            <path
              key={i}
              d={`M${(i * 163) % 600} ${228 + i * 2}h${5 + (i % 5) * 7}`}
              stroke={i % 2 ? '#c9f2e9' : '#ffcf88'}
              opacity=".4"
              strokeWidth="2"
            />
          ))}
          <path
            d="M315 54q7-4 12 3q2-8 12-8M347 66q6-4 10 2q4-8 11-7"
            fill="none"
            stroke={hill}
            strokeWidth="2"
          />
        </>
      )}
      {train && (
        <>
          <path
            d="M0 255V177H600V200H580Q505 203 500 259H483Q478 184 404 205Q340 211 337 268H315Q308 195 222 204Q164 208 157 279H135Q110 197 0 221"
            fill="#142942"
          />
          <path d="M0 181H600M0 191H600" stroke="#70859a" strokeWidth="3" />
          <g transform="translate(361 173)">
            <g className="qe-train">{trainDraw()}</g>
          </g>
          {kind !== 'harbour' && (
            <g transform="translate(460 258)">
              <path d="M-52 -6V-27H34L42-5M-29-26V-40H7V-26" fill="#ffedd5" />
              <path d="M-43-18H24" stroke="#365774" strokeDasharray="8 3" strokeWidth="8" />
              <path d="M-68-9H64L42 12H-53Z" fill="#ef7542" />
              <path d="M-53 12H42L34 18H-47Z" fill="#0b2137" />
            </g>
          )}
          <path d="M0 130L134 255L273 350H0Z" fill="#102844" />
          {series(11).map((i) => (
            <path
              key={i}
              d={`M${i * 18} ${80 + i * 17 + (i % 3) * 9}l-21 58h11l-24 46h68l-24 -46h11Z`}
              fill="#193550"
            />
          ))}
          {kind === 'network' && (
            <g stroke="#fff9ca" strokeWidth="5">
              <path d="M73 105L193 150L352 88L519 144" fill="none" />
              {[
                [73, 105],
                [193, 150],
                [352, 88],
                [519, 144],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="10" fill="#cb5931" />
              ))}
            </g>
          )}
          {kind === 'control' && (
            <g transform="translate(167 65)">
              <path d="M0 28V166" stroke="#1a2d45" strokeWidth="14" />
              <rect width="53" x="-26" height="99" rx="19" fill="#162737" stroke="#f0d7b1" strokeWidth="4" />
              <circle cy="27" r="16" fill="#ff6935" />
              <circle cy="70" r="16" fill="#39506c" />
            </g>
          )}
        </>
      )}
      {kind === 'mbse' && (
        <>
          {series(7).map((i) => (
            <path key={i} d={`M${i * 90} 0l-170 300h49L${i * 90 + 19} 0Z`} fill="#89f2ed" opacity=".09" />
          ))}
          <path d="M0 300V100L86 137L112 199L236 283L371 271L455 245L510 158L600 103V355H0Z" fill="#0c3553" />
          {series(27).map((i) => (
            <circle
              key={i}
              cx={12 + i * 21}
              cy={31 + ((i * 73) % 206)}
              r={(i % 5) + 1}
              fill="none"
              stroke="#afe9e6"
              opacity=".52"
            />
          ))}
          <g transform="translate(274 148) scale(1.65)">
            <g className="qe-sub">
              <Sub />
            </g>
          </g>
          <g transform="translate(502 220) scale(1.5)">
            <Pod x={0} y={0} />
          </g>
        </>
      )}
      {(kind === 'adventure' || kind === 'classic') && (
        <>
          <path d="M0 252L163 224L206 170L294 145L390 208L600 244V350H0Z" fill="#231f40" />
          <path d="M187 200L261 143L333 201V268H187Z" fill="#713945" />
          <path d="M166 204L261 135L351 205" fill="none" stroke="#231832" strokeWidth="15" />
          <path d="M316 186L334 69H384L409 223H316" fill="#ffe2ae" />
          <path d="M323 130l67-17 5 24-74 18Z" fill="#d6563f" />
          <path d="M316 86V44L358 13L402 44V86Z" fill="#25213d" />
          <path d="M326 50H394V75H326ZM238 206H278V239H238Z" fill="#ffd85c" />
          <path d="M337 50L24 0V119L337 71" fill="#ffe680" opacity=".34" />
          <path d="M308 85H412" stroke="#1b1832" strokeWidth="9" />
          {kind === 'classic' && (
            <g transform="translate(198 130)">
              <path d="M0 0L-43 106H56L20 0" fill="#4586a7" />
              <circle cy="-9" r="35" fill="#372642" />
              <ellipse cy="-4" rx="26" ry="19" fill="#ffca80" />
              <path d="M-9-7v12M11-7v12" stroke="#241b33" strokeWidth="6" />
            </g>
          )}
        </>
      )}
      {kind === 'breakwater' && (
        <g transform="translate(284 186) rotate(-7)">
          <path d="M-145-7H133L85 54H-126Z" fill="#ff834d" />
          <path d="M-145 0H123L117 12H-143Z" fill="#fff3da" />
          <path d="M-86-8V-54H-39V-87H14L45-8" fill="#fff4dc" />
          <path d="M-29-58H16L5-77H-29Z" fill="#233449" />
          <path d="M-10-87V-135M-28-125H6" stroke="#233449" strokeWidth="6" />
          <path
            d="M15-107q25-18 0-36M28-96q43-29 0-59M40-81q62-44 0-90"
            fill="none"
            stroke="#fff2ae"
            strokeWidth="6"
          />
        </g>
      )}
      {kind === 'coffee' && (
        <g transform="translate(278 131)">
          <ellipse cy="112" rx="170" ry="27" fill="#502138" />
          <path d="M70 14Q193 3 130 74Q106 92 78 85" fill="none" stroke="#fff9e4" strokeWidth="24" />
          <path d="M-112 0Q-106 120 0 119Q106 119 112 0Z" fill="#ffefc5" />
          <ellipse rx="112" ry="26" fill="#faf3cd" />
          <ellipse rx="95" ry="18" fill="#532532" />
          <path
            d="M-39-35C-97-70 3-69-44-109M20-29C-33-65 72-78 25-114"
            fill="none"
            stroke="#fff3c6"
            strokeWidth="12"
            strokeLinecap="round"
            opacity=".73"
          />
        </g>
      )}
      {kind === 'signal' && (
        <g transform="translate(280 155) rotate(-23) skewX(14)">
          {series(24).map((i) => (
            <rect
              key={i}
              x={(i % 6) * 53 - 145}
              y={Math.floor(i / 6) * 56 - 112}
              width="50"
              height="53"
              rx="5"
              fill={(i + Math.floor(i / 6)) % 2 ? '#ffac6a' : '#233160'}
            />
          ))}
          {[
            [-72, 8],
            [92, -41],
            [12, 80],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="29" fill="#633356" />
              <circle cy="-9" r="29" fill="#fff1ce" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
