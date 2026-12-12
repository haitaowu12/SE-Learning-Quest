import { memo } from 'react';
import type { Result } from './model.ts';

const row = (n: number) => Array.from({ length: n }, (_, i) => i);
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function glide(value: number) {
  const v = clamp(value);
  return v * v * (3 - 2 * v);
}
const station = [88, 380, 696, 932];
const Coast = memo(function Coast({ closed }: { closed: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id="ttSky" x2="0" y2="1">
          <stop stopColor="#454d91" />
          <stop offset=".58" stopColor="#e09b95" />
          <stop offset="1" stopColor="#ffe5a5" />
        </linearGradient>
        <linearGradient id="ttSea" x2="0" y2="1">
          <stop stopColor="#5488a2" />
          <stop offset="1" stopColor="#183652" />
        </linearGradient>
        <radialGradient id="ttSun">
          <stop stopColor="#fff6b2" />
          <stop offset="1" stopColor="#fff2b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0H1000V206H0Z" fill="url(#ttSky)" />
      <circle cx="574" cy="89" r="166" fill="url(#ttSun)" />
      <circle cx="574" cy="89" r="40" fill="#fff1bd" />
      <path
        d="M0 111L110 70L175 107L255 57L318 93L331 83L425 128L486 95L612 127L709 80L753 92L802 64L898 105L965 72L1000 87V203H0Z"
        fill="#65567c"
        opacity=".7"
      />
      <path d="M215 82L255 57L307 87L265 72L263 80L246 69ZM760 92L802 64L844 83L799 75" fill="#fbd0aa" />
      <path
        d="M0 97Q135 164 206 126L284 84L386 151L459 114L568 170L707 126L752 98L860 128L921 115L1000 97V200H0Z"
        fill="#504973"
      />
      <rect y="179" width="1000" height="115" fill="url(#ttSea)" />
      {row(63).map((i) => (
        <path
          key={i}
          d={`M${(i * 233) % 980} ${184 + ((i * 13) % 106)}h${5 + (i % 6) * 6}`}
          strokeWidth={(i % 4) + 1}
          stroke={i % 2 ? '#9ee3de' : '#fac9ac'}
          opacity=".33"
        />
      ))}
      {row(20).map((i) => (
        <path
          key={i}
          d={`M${i * 31 + 261} ${74 + ((i * 73) % 53)}l-8 18h4l-7 15h22l-7-15h4Z`}
          fill="#314560"
          opacity={i < 7 || i > 15 ? 0.9 : 0}
        />
      ))}
      <path
        d="M0 149H420L372 209L319 213L281 255L159 235L0 282ZM644 174L661 152H730L788 190L748 216L700 212Z"
        fill="#213651"
      />
      <path d="M0 179L216 206L180 234L0 267ZM250 170L371 185L363 199L304 210Z" fill="#355275" />
      <path d="M0 244L188 278L226 300H0Z" fill="#11233d" />
      {row(17).map((i) => (
        <g key={i} transform={`translate(${i * 15 - 32} ${93 + ((i * 37) % 72)})`}>
          <path
            d="M0-38L-18-5H-9L-25 19H-13L-34 51H34L13 19H25L9-5H18Z"
            fill={i % 2 ? '#242f4a' : '#253d56'}
          />
        </g>
      ))}
      {row(7).map((i) => (
        <g key={i} transform={`translate(${256 + i * 17} ${111 + 12 * Math.cos(i * 5)})`}>
          <rect width="15" height="62" fill="#283d57" />
          <path d="M4 6v19m6-19v19" stroke="#fbd394" strokeWidth="3" strokeDasharray="4 3" />
        </g>
      ))}
      <path d="M413 133L471 68Q540 139 604 68L664 134" fill="none" stroke="#263756" strokeWidth="3" />
      <path d="M471 171V68M604 171V68" stroke="#213554" strokeWidth="10" />
      {row(12).map((i) => (
        <path
          key={i}
          d={`M${477 + i * 11} ${76 + 27 * Math.sin((i / 11) * Math.PI)}V154`}
          stroke="#283955"
          strokeWidth="2"
        />
      ))}
      <path d="M30 151H696" stroke="#12233b" strokeWidth="16" />
      <path d="M30 148H380" stroke="#7edfe6" strokeWidth="6" />
      <path
        d="M380 148H696"
        stroke={closed ? '#f79275' : '#9ce2e5'}
        strokeDasharray={closed ? '12 9' : undefined}
        strokeWidth="6"
      />
      <path d="M380 148C428 300 642 300 696 148" fill="none" stroke="#142e4f" strokeWidth="20" />
      <path
        d="M380 148C428 300 642 300 696 148"
        fill="none"
        stroke="#ffc571"
        strokeWidth="6"
        strokeDasharray="14 5"
      />
      <path d="M696 150L794 219H878" stroke="#1c2c4a" strokeWidth="14" fill="none" />
      <path d="M696 150L794 219H878" stroke="#ffdd96" strokeWidth="4" fill="none" />
      <path
        d="M712 179V216H878M802 217V248M829 217V248M856 217V248"
        stroke="#213853"
        strokeWidth="7"
        fill="none"
      />
      <path d="M705 151V224H729" fill="none" stroke="#68d7e4" strokeWidth="9" />
      {station.slice(0, 3).map((x) => (
        <g key={x} transform={`translate(${x} 145)`}>
          <rect x="-44" y="-32" width="88" height="35" fill="#3c536b" />
          <path d="M-53-37H54L43-48H-46Z" fill="#f5a861" stroke="#142a45" strokeWidth="4" />
          <path d="M-37-28H37" stroke="#ffe4a7" strokeWidth="9" strokeDasharray="13 5" />
        </g>
      ))}
      <g transform="translate(789 139)">
        <path d="M0 45L9-11H30L39 45Z" fill="#ffefd6" />
        <path d="M4 24L7 9H34L36 24Z" fill="#e45d49" />
        <path d="M5-7V-33L19-43L34-33V-7" fill="#1a3454" />
        <rect x="11" y="-29" width="17" height="16" fill="#fff4aa" />
      </g>
      <path d="M814 115L979 69V127Z" fill="#ffffd2" opacity=".16" />
    </g>
  );
});
function Shuttle({ x, y, colour, count }: { x: number; y: number; colour: string; count: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-48" y="-28" width="95" height="29" rx="10" fill="#fff6db" stroke="#17283f" strokeWidth="4" />
      <path d="M-44-8H44" stroke={colour} strokeWidth="8" />
      <path d="M-39-18H40" stroke="#284154" strokeWidth="11" strokeDasharray="11 4" />
      <g transform="translate(0 -45)">
        <circle r="19" stroke="#17283f" strokeWidth="4" fill={colour} />
        <text textAnchor="middle" fontSize="24" fontWeight="800" y="8" fill="#0d263b">
          {count}
        </text>
      </g>
    </g>
  );
}
function point(p: Result['first'], t: number) {
  if (t < p.rail) return [88 + 292 * glide((t - p.leave) / (p.rail - p.leave)), 146];
  if (t < p.depart) return [380, 146];
  if (t < p.pier) {
    const u = glide((t - p.depart) / (p.pier - p.depart)),
      v = 1 - u;
    if (p.route === 'Bridge') return [380 + 316 * u, 146];
    return [380 * v ** 3 + 3 * 428 * u * v * v + 3 * 642 * u * u * v + 696 * u ** 3, 146 + 456 * u * v];
  }
  return [696, 146];
}
export function Bay({ result: r, time: t }: { result: Result; time: number }) {
  const off = r.scenario >= 2 && t >= 240 && t < 480;
  const sameRide = r.first.rail === r.last.rail && r.first.depart === r.last.depart;
  const sailing = glide((t - r.sailing) / 35);
  return (
    <svg className="tt-land" aria-hidden="true" viewBox="0 0 1000 294">
      <Coast closed={off} />
      {off && <path d="M517 124L559 166M559 124L517 166" stroke="#ff8056" strokeWidth="12" />}
      <g transform={`translate(${922 + sailing * 160} 223)`}>
        <path d="M-58-3V-33H32L44-3M-35-33V-53H6L11-33" fill="#fff3df" />
        <path d="M-51-23H26" stroke="#325a76" strokeWidth="8" strokeDasharray="8 4" />
        <path d="M-71-7H75L44 17H-58Z" fill="#ff8153" stroke="#132940" strokeWidth="4" />
        <path d="M-30-52V-70H-14V-52Z" fill="#e5684c" />
      </g>
      {[r.first, r.last].map((p, i) => {
        if (t < p.pier) {
          if (sameRide && i === 1) return null;
          const [x, y] = point(p, t);
          const grouped =
            sameRide || (t < Math.min(r.first.depart, r.last.depart) && r.first.rail === r.last.rail);
          if (grouped && i === 1) return null;
          if (t < p.leave || (i === 1 && t >= p.rail && t < p.depart)) {
            return (
              <g key={i} transform={`translate(${x} 184)`}>
                <circle r="18" stroke="#142b45" strokeWidth="4" fill="#82dee9" />
                <text textAnchor="middle" fontSize="23" fontWeight="800" y="8" fill="#0d263b">
                  4
                </text>
              </g>
            );
          }
          return <Shuttle key={i} x={x} y={y} colour={i ? '#82dee9' : '#ffb55b'} count={grouped ? 8 : 4} />;
        }
        return (
          <g key={i}>
            {row(4).map((j) => {
              const person = r.people[4 * i + j];
              if (person.aboard && t >= person.ready) return null;
              // A single lift's second pair queues for the next cabin.
              const party = r.pier.parties[i ? 1 + Math.floor(j / 2) : 0];
              const u = glide(1 - (person.ready - t) / party.duration);
              const x = i ? 705 + Math.max(0, u - 0.36) * 230 : 696 + u * 160;
              const y = i ? 113 + Math.min(1, u / 0.36) * 69 : 133 + Math.min(1, u / 0.62) * 69;
              return (
                <g
                  key={j}
                  transform={`translate(${x + j * 13 - 22} ${y})`}
                  stroke="#102743"
                  strokeWidth="2.5"
                  fill={i ? '#85e6ed' : '#ffbc53'}
                >
                  <circle cy="-8" r="6" />
                  <rect y="-3" x="-5" width="10" height="14" rx="3" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
