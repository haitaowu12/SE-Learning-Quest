import { memo } from 'react';
import type { Sensor } from './model.ts';
import { first, last, start, sailing, gate, frame, stamp } from './model.ts';

const row = (n: number) => Array.from({ length: n }, (_, i) => i);
const ramp = (t: number, start: number, end: number) => Math.max(0, Math.min(1, (t - start) / (end - start)));
const mix = (a: number, b: number, q: number) => a + (b - a) * q;
const palette = ['#55d5da', '#eb815e', '#fac04b', '#71acde', '#ee784c', '#ab9bf1', '#58cfc6', '#ffd056'];
function Cabin({ x, y, scale = 1, tint = 0 }: { x: number; y: number; scale?: number; tint?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-25" y="-40" width="62" height="42" fill={['#784b65', '#4c4864', '#ac665e'][tint % 3]} />
      <path d="M-27-40L-3-63H20L40-40Z" fill="#303355" />
      <path d="M-25 0V-40L-4-62L16-40V0Z" fill="#e6a170" />
      <path d="M-29-40L-4-64L20-40" stroke="#573451" strokeWidth="6" fill="none" />
      <path d="M-18-23V-34M-6-23V-34M6-23V-34M25-25V-33M25-8V-16" stroke="#ffeab0" strokeWidth="6" />
      <rect x="-10" y="-17" width="11" height="17" fill="#81495a" />
    </g>
  );
}
const Sky = memo(function Sky() {
  return (
    <>
      <defs>
        <linearGradient id="nc-sunset" x2="0" y2="1">
          <stop stopColor="#152555" />
          <stop offset=".34" stopColor="#61467e" />
          <stop offset=".68" stopColor="#e57977" />
          <stop offset="1" stopColor="#ffbf75" />
        </linearGradient>
        <linearGradient id="nc-sea" x2="0" y2="1">
          <stop stopColor="#a86d84" />
          <stop offset=".28" stopColor="#455582" />
          <stop offset=".67" stopColor="#1d3f65" />
          <stop offset="1" stopColor="#0a233e" />
        </linearGradient>
        <linearGradient id="nc-cliff" x2=".5" y2="1">
          <stop stopColor="#472f53" />
          <stop offset="1" stopColor="#171d39" />
        </linearGradient>
        <radialGradient id="nc-moon">
          <stop stopColor="#ffdb92" stopOpacity=".82" />
          <stop offset="1" stopColor="#f79a78" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nc-fire">
          <stop stopColor="#fff6ae" />
          <stop offset=".33" stopColor="#ffd460" stopOpacity=".6" />
          <stop offset="1" stopColor="#ff9f45" stopOpacity="0" />
        </radialGradient>
        <g id="nc-lamp">
          <circle r="30" fill="url(#nc-fire)" />
          <path d="M-5-11H5V11H-5Z" fill="#401f44" />
          <rect x="-7" y="-8" width="14" height="16" rx="5" fill="#ff8b51" />
          <path d="M-3-7V7M3-7V7" stroke="#ffe48b" strokeWidth="3" />
        </g>
        <g id="nc-tree">
          <path d="M0-62L-14-32L-7-34L-19-14L-10-16L-23 0H21L12-14L20-12L8-33L15-31Z" fill="#1f284c" />
        </g>
      </defs>
      <rect width="1000" height="260" fill="url(#nc-sunset)" />
      {row(66).map((i) => (
        <circle
          key={i}
          cx={(i * 283) % 1000}
          cy={(i * 113) % 118}
          r={0.7 + (i % 3) * 0.5}
          fill="#ffefda"
          opacity={0.45 + (i % 6) * 0.09}
        />
      ))}
      <circle cx="655" cy="121" r="208" fill="url(#nc-moon)" />
      <circle cx="655" cy="121" r="48" fill="#fff0bf" />
      <g fill="#ffc7a6" opacity=".53">
        <path d="M445 109L505 106L532 98L575 99L601 105L663 108Z" />
        <path d="M641 146L705 142L728 135L792 142L852 147Z" />
        <path d="M73 98L149 90L187 83L217 89L282 96Z" />
      </g>
      <path
        d="M0 245V114L126 153L290 78L421 158L511 124L581 159L611 147L696 202L812 123L885 174L963 124L1000 155V250Z"
        fill="#805481"
      />
      <path
        d="M195 121L290 78L364 123L310 107L291 113L305 98L280 104L267 101Z M771 152L812 123L850 149L811 137L810 145L791 145Z"
        fill="#ed9b94"
      />
      <path
        d="M0 240V181L88 101L142 151L173 142L251 172L315 131L374 164L410 148L570 228L659 202L727 232L864 180L1000 183V245Z"
        fill="#4f4270"
      />
      <g fill="none" stroke="#33284d" strokeWidth="3" strokeLinecap="round">
        <path d="M704 59q8-4 13 4q5-10 14-8M587 79q7-3 11 4q2-8 9-6M747 72q3-2 7 2q4-5 8-5" />
      </g>
      <rect y="238" width="1000" height="232" fill="url(#nc-sea)" />
      {row(130).map((i) => (
        <path
          key={i}
          d={`M${(i * 277) % 1010} ${242 + ((i * 141) % 217)}h${6 + (i % 8) * 5}`}
          stroke={i % 3 ? '#c1edff' : '#ffd4b0'}
          strokeWidth={1 + (i % 3)}
          opacity=".26"
        />
      ))}
      <g className="nc-sparkle">
        {row(19).map((i) => (
          <rect
            key={i}
            x={629 + ((i * 123) % 51) - (i % 4) * 12}
            y={239 + i * 4.5}
            width={(i % 5) * 12 + 13}
            height={1 + (i % 3)}
            fill="#fedb99"
            opacity=".55"
          />
        ))}
      </g>
      <path d="M680 247L749 218L820 220L867 194L922 205L1000 151V249Z" fill="#323056" />
      {row(7).map((i) => (
        <use
          key={i}
          href="#nc-tree"
          transform={`translate(${923 + i * 14} ${219 - i * 4}) scale(${0.53 + 0.15 * (i % 3)})`}
        />
      ))}
      {row(6).map((i) => (
        <Cabin key={i} x={770 + i * 32} y={235 - (i % 3) * 6} scale={0.51} tint={i} />
      ))}
      <path d="M718 250L763 225L879 222L945 207L1020 204V253Z" fill="#17284c" />
      <g transform="translate(880 164)">
        <path d="M-22 62L-12-15H14L22 62Z" fill="#ebad83" />
        <path d="M-17 27L17 20L19 36L-19 44Z" fill="#994559" />
        <path d="M4-15H14L22 62H7Z" fill="#6b3d5f" opacity=".65" />
        <path d="M-24-18H24V-10H-24ZM-18-47H18V-17H-18Z" fill="#1e2349" />
        <path d="M-23-45L0-67L23-45Z" fill="#5a284b" />
        <path d="M0-65V-79H15" fill="none" stroke="#21254c" strokeWidth="4" />
        <path d="M-6 6H1" stroke="#7b4155" strokeWidth="9" />
      </g>
      <path
        d="M-10 191V94L67 114L134 78L191 128L235 99L333 174L398 165L467 176L525 237L475 378L352 421L104 473H0Z"
        fill="url(#nc-cliff)"
      />
      {row(11).map((i) => (
        <use
          href="#nc-tree"
          key={i}
          transform={`translate(${-15 + 31 * i} ${124 + i * 4}) scale(${0.8 + (i % 3) * 0.15})`}
        />
      ))}
      <Cabin x={25} y={163} scale={1.6} />
      <Cabin x={86} y={149} scale={1.12} tint={2} />
      <Cabin x={230} y={163} scale={1.13} />
      <path d="M0 125V225L40 245L115 238L192 287L250 262V191L189 119Z" fill="#452d4d" />
      <rect x="188" y="181" width="72" height="245" fill="#252843" />
      <path d="M230 216H250V422H230Z" fill="#795369" />
      <path d="M235 248V403M210 236V360" strokeWidth="3" stroke="#976079" strokeDasharray="16 14" />
      <path d="M167 179V76M447 202V82M119 98V55" stroke="#1c254d" strokeWidth="6" />
      <path
        d="M-5 16Q78 106 168 62Q295 173 447 83Q590 246 799 210"
        stroke="#182146"
        fill="none"
        strokeWidth="3"
      />
      {[
        [28, 46],
        [78, 70],
        [130, 76],
        [199, 86],
        [248, 110],
        [302, 122],
        [361, 122],
        [409, 105],
        [493, 128],
        [552, 168],
        [630, 197],
        [712, 211],
        [775, 211],
      ].map(([x, y]) => (
        <use href="#nc-lamp" key={x} transform={`translate(${x} ${y + 9}) scale(${x > 450 ? 0.75 : 1})`} />
      ))}
      <rect width="460" height="23" y="195" fill="#151b37" />
      <rect width="460" height="6" y="195" fill="#ffbd75" />
      <rect width="460" height="4" y="202" fill="#b06a62" />
      <path d="M147 195V132H183V195" stroke="#1b1d3a" strokeWidth="11" fill="none" />
      <path d="M134 133L143 114H187L197 133Z" fill="#b65a57" />
      <path d="M144 118H186" stroke="#fdab64" strokeWidth="5" />
      <rect x="259" y="124" width="134" height="244" rx="7" fill="#162741" stroke="#675c79" strokeWidth="5" />
      <rect x="264" y="130" width="124" height="230" fill="#324160" />
      <path d="M282 128V355M326 128V355M370 128V355" stroke="#101a36" strokeWidth="6" />
      <path d="M263 121H390" stroke="#ffcb82" strokeWidth="7" />
      <path d="M401 218H449L628 375H448L401 343Z" fill="#181f3d" />
      <path d="M264 148V358M387 148V358M434 223V354" stroke="#99747c" strokeWidth="5" />
      <path d="M443 202L626 363H615L430 202Z" fill="#26264a" />
      {row(15).map((i) => (
        <path
          key={i}
          d={`M${434 + i * 12} ${195 + i * 11.33}h18v11.33`}
          stroke="#f2ba79"
          strokeWidth="5"
          fill="none"
        />
      ))}
      <path d="M440 195V156L623 327V370" stroke="#493252" strokeWidth="5" fill="none" />
      {row(6).map((i) => (
        <path key={i} d={`M${469 + i * 27} ${185 + i * 25}v32`} stroke="#493252" strokeWidth="4" />
      ))}
      {row(7).map((i) => (
        <g key={i} transform={`translate(${262 + i * 60} 380)`}>
          <path d="M-8 0V52H7V0" fill="#122442" />
          <path d="M-22 0L17 35" fill="none" stroke="#101834" strokeWidth="7" />
        </g>
      ))}
      <path d="M213 365H658V385H200Z" fill="#1d203e" />
      <path d="M213 365H656" stroke="#ffce8b" strokeWidth="7" />
      <path d="M650 383L637 403L643 420" stroke="#1b2240" strokeWidth="4" fill="none" />
      <path d="M0 212L83 237L117 216L191 247L200 287L243 320L236 420L310 460L0 470Z" fill="#182242" />
      <path d="M0 239L30 288L63 299L103 380L167 390L206 420L336 462H0Z" fill="#0d1932" />
      {row(7).map((i) => (
        <use
          key={i}
          href="#nc-tree"
          transform={`translate(${14 + i * 23} ${340 + i * 12}) scale(${1.7 - i * 0.09})`}
        />
      ))}
      <g transform="translate(159 286)">
        <path d="M-60-28H64L61 26H-60Z" fill="#ac583e" stroke="#171e3b" strokeWidth="5" />
        <path d="M-57-24H60L58 20H-57Z" fill="#202848" />
        <text
          y="8"
          textAnchor="middle"
          fill="#ffe2a6"
          fontFamily="Georgia,serif"
          fontWeight="bold"
          fontSize="27"
        >
          Pier 9
        </text>
      </g>
    </>
  );
});
function Ferry({ distance }: { distance: number }) {
  return (
    <g transform={`translate(${distance} 0)`}>
      <path d="M667 366H975L932 408H697Z" fill="#18203d" />
      <path d="M668 363H977L949 389H684Z" fill="#d05342" />
      <path d="M659 361H974L962 371H662Z" fill="#ffe4a4" />
      <path d="M673 405Q704 418 786 411T944 410" stroke="#b0efff" strokeWidth="4" fill="none" />
      <path d="M694 417H913M719 425H778M889 422H942" stroke="#da825b" strokeWidth="5" opacity=".55" />
      <path d="M790 361V302H911L939 360Z" fill="#ffd29b" stroke="#192442" strokeWidth="5" />
      <path d="M783 302V289H929V302Z" fill="#cc6050" />
      {row(5).map((i) => (
        <rect key={i} x={801 + i * 23} y="312" width="17" height="22" rx="3" fill="#203755" />
      ))}
      <path d="M827 286V258H879L897 286Z" fill="#263653" stroke="#ffe0a3" strokeWidth="6" />
      <path d="M844 256V217M828 248H890" stroke="#252440" strokeWidth="5" />
      <path d="M844 217L883 224L844 234Z" fill="#ff7448" />
      <circle cx="849" cy="242" r="4" fill="#ffe794" />
      <path d="M773 297V271H808V297" fill="#1c284b" />
      <path d="M773 276H808" stroke="#ef774e" strokeWidth="7" />
      <path d="M675 360V336M956 360V336M675 341H956" strokeWidth="3" stroke="#222846" />
      <circle cx="906" cy="350" r="10" stroke="#e76844" fill="none" strokeWidth="5" />
      {distance > 0 && <path d="M665 409L630 404L655 413L584 421H694Z" fill="#aeddec" opacity=".8" />}
    </g>
  );
}
function Person({ id, x, y, walk }: { id: number; x: number; y: number; walk: number }) {
  const lio = id === 7,
    colour = palette[id];
  return (
    <g transform={`translate(${x} ${y})`}>
      {lio ? (
        <g>
          <path d="M-14-28L-10-10H12V-1H21" stroke="#0d172c" fill="none" strokeWidth="5" />
          <circle cx="-6" cy="-10" r="10" fill="#182143" stroke="#aaf2ed" strokeWidth="3" />
          <circle cx="14" cy="-3" r="3" fill="#72bee2" />
          <circle cx="-6" cy="-10" r="3" fill="#e2f2ec" />
        </g>
      ) : (
        <path
          d={`M-4-14L${-5 - walk} 0M4-14L${5 + walk} 0`}
          stroke="#181c36"
          strokeLinecap="round"
          strokeWidth="5"
        />
      )}
      <g transform={lio ? 'translate(-3 -5) scale(.93 .8)' : 'translate(0 ' + -Math.abs(walk) * 0.35 + ')'}>
        <path d="M-9-12L-6-29Q0-34 6-29L10-12Z" fill={colour} stroke="#1d1e3e" strokeWidth="2" />
        <circle cy="-36" r="7" fill={id % 2 ? '#f7bd89' : '#c37d54'} stroke="#3c2745" strokeWidth="2" />
        <path d="M-8-34Q-11-48 6-43L10-38L-2-38Z" fill="#30203b" />
        <path d="M-9-39H7L5-44Q-8-49-9-39" fill={colour} />
        <path d="M0-25L8-21L15-24" stroke="#272142" fill="none" strokeWidth="4" />
        <use href="#nc-lamp" transform="translate(15 -18) scale(.5)" />
      </g>
    </g>
  );
}
export function Pier({ time, move, wire }: { time: number; move: number; wire: Sensor }) {
  const t = Math.floor(time),
    f = frame(t, move, wire);
  const offset = time + move;
  const down = ramp(offset, first.doors + 4, first.doors + 29);
  const ferry = ramp(time, sailing, endTime) * 194;
  const step = offset <= first.doors + 29 && offset >= first.doors + 4;
  const people = row(8).map((i) => {
    const j = i % 4,
      lift = i > 3;
    const when = lift ? last.ready : first.ready;
    const dest = lift ? 277 + j * 30 : 382 + j * 18;
    const source = lift ? 24 + j * 15 : 90 + j * 15;
    let x = mix(source, source + 46, ramp(time, start, gate - move)),
      y = 195;
    let still = false;
    if (offset >= gate) x = mix(source + 46, dest, ramp(offset, gate, first.doors));
    if (offset >= first.doors) {
      if (lift) {
        y = 195 + down * 170;
        x = mix(dest, 534 + j * 34, ramp(offset, first.doors + 29, when));
        still = step;
      } else {
        const fraction = ramp(offset, first.doors, when);
        x = mix(dest, 625 + j * 8, fraction);
        y = 195 + 170 * ramp(x, 438, 617);
      }
    }
    if (when - move <= sailing && offset >= when) {
      x = 678 + (lift ? 60 : 0) + j * 15 + ferry;
      y = 361;
      still = true;
    }
    if (offset >= when) still = true;
    return <Person id={i} x={x} y={y} walk={still ? 0 : 4 * Math.sin(time * 3 + j)} key={i} />;
  });
  return (
    <div className="nc-paint">
      <svg aria-hidden="true" viewBox="0 0 1000 462" preserveAspectRatio="xMidYMid meet">
        <Sky />
        <g transform="translate(880 132)">
          {f.lit && (
            <>
              <path d="M-280-51L-2-9V9L-280 28Z" fill="#fae696" opacity=".31" />
              <circle className="nc-shimmer" r="91" fill="url(#nc-fire)" />
            </>
          )}
          <rect x="-13" y="-10" width="26" height="20" rx="4" fill={f.lit ? '#ffed94' : '#483c59'} />
        </g>
        <rect x="157" y="136" width="15" height="9" fill={f.card ? '#ffe37f' : '#7897a7'} />
        <g transform={`translate(0 ${down * 170})`}>
          <rect x="264" y="142" width="123" height="54" fill="#455d73" stroke="#76b2cf" strokeWidth="3" />
          <rect x="268" y="142" width="116" height="5" fill="#ffe4ac" />
          <path d="M326 144V195M264 192H387" stroke="#172846" strokeWidth="5" />
        </g>
        <Ferry distance={ferry} />
        {time > sailing &&
          time < sailing + 5 &&
          row(3).map((i) => (
            <path
              key={i}
              d={`M${780 + ferry - 14 * i} ${251 - 11 * i}q-16 11 0 23`}
              fill="none"
              stroke="#ffeebf"
              strokeWidth="4"
            />
          ))}
        {people}
        <path d="M0 457L158 413L226 440L354 429L428 462H0Z" fill="#0c1831" />
      </svg>
      <div className="nc-time">{stamp(t)}</div>
      <div className="nc-drift" data-on={f.lit}>
        Drift {f.lit ? '✦' : '○'}
      </div>
    </div>
  );
}
const endTime = sailing + 14;
