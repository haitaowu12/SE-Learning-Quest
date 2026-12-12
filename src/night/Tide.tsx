import { memo, useId } from 'react';
import './tide.css';
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function House({ x, y, i, s }: { x: number; y: number; i: number; s: number }) {
  const wall = ['#454773', '#773e59', '#70475a', '#ab6162', '#504461'][i % 5];
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M-21 0V-31L-4-51L16-30V0Z" fill={wall} />
      <path d="M16 0V-31H45V0" fill="#2a3353" />
      <path d="M-27-27L-5-56H28L51-27H14L-5-50L-21-27Z" fill="#202b50" />
      <path d="M-27-27L-5-56H28" stroke="#f7a068" fill="none" strokeWidth="2" />
      <path d="M-12-20h6v10h-6m12-10h7v10H0" fill={i % 3 ? '#ffca7b' : '#fa8860'} />
      <path d="M26-14H39" stroke="#f59d63" strokeWidth="8" strokeDasharray="5 4" />
    </g>
  );
}
export function Lamp({
  x,
  y,
  scale = 1,
  lit = true,
}: {
  x: number;
  y: number;
  scale?: number;
  lit?: boolean;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
      {lit && <circle r="19" fill="#ffb550" opacity=".13" />}
      <path
        d="M0-15L9-10L11 1L7 12H-7L-11 1L-9-10Z"
        fill={lit ? '#ff9a51' : '#3c5272'}
        stroke={lit ? '#ffe4a4' : '#889dbb'}
        strokeWidth="1"
      />
      <path d="M-4-13L-6-3L-3 11H3L6-3L4-13Z" fill={lit ? '#ffeb9e' : '#607ea5'} />
      <path d="M-6-14H6M-6 12H6M0 14V21" fill="none" stroke="#622f43" strokeWidth="3" />
    </g>
  );
}
function Bay({ id, lit, phase }: { id: string; lit: boolean; phase: number }) {
  const url = (k: string) => 'url(#' + id + k + ')';
  const night = phase >= 3;
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#0a1b43" />
          <stop offset=".35" stopColor={night ? '#23456b' : '#534a84'} />
          <stop offset=".78" stopColor={night ? '#95628b' : '#fd8975'} />
          <stop offset="1" stopColor={night ? '#ec9d8a' : '#ffdb91'} />
        </linearGradient>
        <linearGradient id={id + 'sea'} x2=".04" y2="1">
          <stop stopColor="#586491" />
          <stop offset=".36" stopColor="#22436a" />
          <stop offset="1" stopColor="#091830" />
        </linearGradient>
        <linearGradient id={id + 'cliff'} x2=".4" y2=".82">
          <stop stopColor="#6d4560" />
          <stop offset=".36" stopColor="#2d3258" />
          <stop offset="1" stopColor="#0b1b36" />
        </linearGradient>
        <radialGradient id={id + 'halo'}>
          <stop stopColor="#fff5a6" stopOpacity=".94" />
          <stop offset=".35" stopColor="#ffac5a" stopOpacity=".54" />
          <stop offset="1" stopColor="#ff8550" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'fan'} x2="1" y2="0">
          <stop stopColor="#fffbc8" stopOpacity="0" />
          <stop offset="1" stopColor="#fffbc8" stopOpacity=".54" />
        </linearGradient>
        <linearGradient id={id + 'shore'} x2="0" y2="1">
          <stop stopColor="#112944" />
          <stop offset="1" stopColor="#071226" />
        </linearGradient>
      </defs>
      <rect width="1600" height="464" fill={url('sky')} />
      {seq(88).map((i) => (
        <circle
          key={i}
          cx={(i * 671) % 1600}
          cy={(i * 43) % 273}
          r={0.55 + (i % 4) * 0.33}
          fill="#ffe5b4"
          opacity={i % 2 ? 0.95 : 0.65}
        />
      ))}
      <g fill="none" stroke="#ffe8cb" strokeWidth="2" opacity=".7">
        {[320, 847, 962, 1098, 1395].map((x, i) => (
          <path key={x} d={'M' + x + ' ' + (65 + ((i * 89) % 130)) + 'v17m-7 -8h14'} />
        ))}
      </g>
      <circle cx="967" cy="278" r="223" fill={url('halo')} opacity=".55" />
      <circle cx="967" cy="278" r="93" fill={night ? '#ffe9c2' : '#ffefa4'} />
      <g className="nt-haze" fill={night ? '#9787ad' : '#ffbaa3'} opacity=".62">
        {[
          [-140, 92, 1.8],
          [562, 178, 1],
          [825, 327, 1.12],
          [1312, 167, 1.1],
          [976, 255, 0.48],
          [100, 246, 1.5],
          [1078, 202, 0.7],
        ].map(([x, y, k], i) => (
          <path
            key={i}
            transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
            d="M-92 20L-8 11Q14-7 50-4Q70-20 90-19Q126-59 193-23Q222-32 244-10L271-6L315 5H126L89 12H166L204 19Z"
          />
        ))}
      </g>
      <path
        d="M0 260L214 194L358 331L572 239L663 322L766 302L871 369L928 367L1036 325L1162 346L1336 228L1372 256L1533 140L1600 196V478H0Z"
        fill="#875879"
      />
      <path
        d="M567 239L660 316L599 281L612 310L566 268L520 289ZM1455 197L1533 140L1600 196L1535 163L1512 191L1511 172Z"
        fill="#ffb197"
      />
      <path
        d="M0 331L107 281L249 355L412 244L579 341L661 331L781 385L838 377L951 422L1066 399L1144 364L1328 365L1456 279L1600 217V464H0Z"
        fill="#3b416b"
      />
      {seq(41).map((i) => (
        <House key={i} x={(i * 73) % 1600} y={459 - ((i * 457) % 22)} i={i} s={0.28 + (i % 3) * 0.13} />
      ))}
      <rect y="456" width="1600" height="344" fill={url('sea')} />
      {seq(145).map((i) => {
        const y = (i * 137) % 335;
        return (
          <path
            key={i}
            d={'M' + ((i * 693) % 1560) + ' ' + (457 + y) + 'h' + (12 + (i % 7) * 9)}
            stroke={i % 7 ? '#7ab5c7' : '#ed9686'}
            opacity={0.08 + (i % 5) * 0.049}
            strokeWidth={(i % 3) + 1}
          />
        );
      })}
      <g className="nt-shimmer">
        {seq(53).map((i) => (
          <rect
            key={i}
            x={854 + ((i * 267) % 168) - i / 3}
            y={459 + i * 5.8}
            height={2 + (i % 3)}
            width={20 + ((i * 53) % 92)}
            rx="2"
            fill={i % 3 ? '#ffca84' : '#ff9f70'}
            opacity={0.57 - i * 0.009}
          />
        ))}
      </g>
      <path d="M-15 445L301 332L584 377L618 428L778 444L793 477H0Z" fill="#192c4c" />
      <g className="nt-bridge">
        <path
          d="M0 366H812V465H759V443A51 49 0 0 0 657 443V466H625V443A54 49 0 0 0 517 443V460H461V443A52 49 0 0 0 357 443V470H0Z"
          fill="#172843"
        />
        <g className="nt-rail">
          {seq(3).map((i) => (
            <g key={i} transform={'translate(' + (209 + i * 104) + ' 334)'}>
              <path d="M0 31V3H77Q97 3 103 31Z" fill="#f2b075" />
              <path d="M7 14H86" stroke="#fff7c5" strokeWidth="10" strokeDasharray="11 4" />
              <path d="M0 28H100" stroke="#b4524a" strokeWidth="5" />
            </g>
          ))}
        </g>
        <path d="M0 367H817" stroke="#bd775a" strokeWidth="5" />
      </g>
      <path
        d="M1600 266L1482 320L1437 300L1336 354L1293 319L1230 338L1173 375L1154 446L1080 462L1047 507L995 533L1062 559L1600 587Z"
        fill={url('cliff')}
      />
      <path
        d="M1170 380L1154 446L1080 462L1047 507L995 533L1062 559L1160 542L1166 478L1200 439L1193 392Z"
        fill="#503851"
      />
      <path
        d="M1000 536L1059 528L1123 483L1198 467L1254 408"
        stroke="#ec9e67"
        fill="none"
        strokeWidth="4"
        strokeDasharray="8 3"
      />
      {seq(31).map((i) => {
        const x = 1197 + ((i * 229) % 433);
        return (
          <House
            key={i}
            x={x}
            y={341 + Math.floor(i / 7) * 40 + ((i * 313) % 18) - Math.max(0, x - 1380) * 0.28}
            s={0.6 + (i % 4) * 0.14}
            i={i}
          />
        );
      })}
      {seq(19).map((i) => (
        <path
          key={i}
          d="M0 0L-21 53H-11L-30 93H-19L-39 129H35L18 93H26L9 53H18Z"
          transform={
            'translate(' +
            (1338 + ((i * 113) % 284)) +
            ' ' +
            (426 - ((i * 29) % 111)) +
            ') scale(' +
            (0.52 + (i % 4) * 0.28) +
            ')'
          }
          fill={i % 2 ? '#14243e' : '#0d203b'}
        />
      ))}
      <g transform="translate(1242 169)">
        <path d="M-37 182L-21 17H22L38 182Z" fill="#f6c685" />
        <path d="M6 16H24L39 182H14Z" fill="#996164" />
        <path d="M-34 147L33 109L30 76L-30 111ZM-26 70L26 43L22 18L-22 28Z" fill="#af4848" />
        <path d="M-35 184L-47 206H47L36 184Z" fill="#112441" />
        <path d="M-46 7H46L28 25H-26Z" fill="#18233f" />
        <path d="M-31 5V-43H31V5Z" fill={lit ? '#fff6ba' : '#483f60'} />
        <path
          d="M-32 7V-41H32V7M-10-42V6M11-42V6M-45 8V-14H45V8"
          fill="none"
          stroke="#1b2a41"
          strokeWidth="4"
        />
        <path d="M-45-42L0-76L44-42Z" fill="#152340" />
        <path d="M-45-42L0-76L-12-42Z" fill="#c3564b" />
        <path d="M0-73V-103L34-95L0-85" stroke="#1c2b4a" strokeWidth="3" fill="#ffb45e" />
        <path d="M-4 73V56A5 5 0 0 1 6 56V73M-5 145V126A6 6 0 0 1 7 126V145" fill="#273452" />
        {lit && (
          <>
            <circle cy="-20" r="110" fill={url('halo')} />
            <path className="nt-ray" d="M0-20L-940-126V82Z" fill={url('fan')} />
          </>
        )}
      </g>
      <g className="nt-bob">
        <g transform="translate(887 551)">
          <path d="M-143 2H144L111 44H-104Z" fill="#101f3e" />
          <path d="M-136 11H137L126 25H-121Z" fill="#fb895d" />
          <path d="M-112 0V-39H-64V-73H72V-40H111V0Z" fill="#ffd494" />
          <path d="M-102-18H100M-55-56H65" stroke="#283656" strokeWidth="18" strokeDasharray="21 6" />
          <path d="M-73-75H84M-118-40H117" stroke="#11223c" strokeWidth="8" />
          <path d="M-7-77V-118L27-108L-6-100" fill="#e9764a" stroke="#293252" strokeWidth="5" />
          <path d="M-130 47H142M-72 61H93" stroke="#8aafbb" strokeWidth="3" opacity=".52" />
          <circle cx="105" cy="-43" r="18" fill={url('halo')} />
        </g>
      </g>
      <path
        d="M1600 464L1489 475L1393 525L1342 594L1162 631L1182 666L962 718L1026 800H1600Z"
        fill={url('shore')}
      />
      <path d="M0 393L103 423L200 518L442 534L517 628L722 690L839 800H0Z" fill={url('shore')} />
      <path d="M0 20Q337 196 778-26M1273-22Q1436 101 1600 120" stroke="#142340" strokeWidth="5" fill="none" />
      {[26, 130, 256, 387, 503, 617, 698, 1406, 1518].map((x, i) => {
        const t = x < 1000 ? x / 740 : (x - 1273) / 327;
        const y = x < 1000 ? 20 + 352 * t - 398 * t * t : -22 + 246 * t - 104 * t * t;
        return (
          <g key={x}>
            <path d={'M' + x + ' ' + (y - 6) + 'v40'} stroke="#19243f" strokeWidth="2" />
            <g
              className="nt-sway"
              style={{ animationDelay: -i * 0.7 + 's', transformOrigin: x + 'px ' + y + 'px' }}
            >
              <Lamp x={x} y={y + 42} scale={1.3 + (i % 3) * 0.27} />
            </g>
          </g>
        );
      })}
      <g className="nt-haze" fill="none" stroke="#24314e" strokeWidth="4" strokeLinecap="round">
        {seq(5).map((i) => (
          <path
            key={i}
            transform={'translate(' + (679 + i * 43) + ' ' + (236 - ((i * 31) % 74)) + ')'}
            d="M-16-5Q-1-3 2 4Q7-5 17-7"
          />
        ))}
      </g>
    </>
  );
}
export const Tide = memo(function Tide({ phase = 0, lit = false }: { phase?: number; lit?: boolean }) {
  const id = 'tl' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="nt-tide">
      <Bay id={id} phase={phase} lit={lit} />
    </svg>
  );
});
