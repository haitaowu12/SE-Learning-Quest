import { useId } from 'react';
import type { SVGProps } from 'react';

export type Speaker = 'Mara' | 'Iona' | 'Pip' | 'Kit' | 'Lio' | 'Sera' | 'Neri';
type Human = Exclude<Speaker, 'Pip'>;
const ink = '#171933',
  gold = '#ffbf59',
  glint = '#fff1aa',
  sea = '#9aeef6';
const skin = {
  Iona: ['#ffdf9d', '#f6a773', '#ae5060', '#613044'],
  Mara: ['#eeaa5e', '#bd6147', '#823748', '#441f32'],
  Sera: ['#ffd492', '#db845a', '#9b4853', '#612d42'],
  Neri: ['#ffdb9d', '#e89368', '#965264', '#68374a'],
  Kit: ['#ffc583', '#e27e53', '#9c3f50', '#592640'],
  Lio: ['#ffc583', '#e27e53', '#9c3f50', '#592640'],
};
const iris = {
  Iona: '#439aa9',
  Mara: '#d38d42',
  Kit: '#77aaa2',
  Lio: '#77aaa2',
  Sera: '#577575',
  Neri: '#997049',
};
const shine = 'M0-10 2.7-3 9 0 2.7 2 0 10-2 2-9 0-2-2Z';
const face = {
  Iona: 'M81 83Q71 98 78 131L76 151Q81 184 108 207 Q126 225 145 219Q192 202 207 166L227 134Q231 27 148 45Z',
  Mara: 'M77 91L75 126Q70 149 80 166L92 200Q116 232 155 218L190 195Q205 180 212 162L225 94L180 50L96 65Z',
  Lio: 'M78 90Q72 105 78 133L74 148Q77 183 113 210Q130 224 148 218Q187 205 205 164L224 111L193 51L122 54Z',
  Kit: 'M78 90Q72 105 78 133L74 148Q77 183 113 210Q130 224 148 218Q187 205 205 164L224 111L193 51L122 54Z',
  Sera: 'M76 91Q71 110 78 133L77 152Q88 196 110 213Q121 225 146 219Q190 206 212 163L225 145L220 64L130 44Z',
  Neri: 'M78 79L79 123L77 147Q89 194 111 215Q128 229 153 220Q198 195 209 160L221 112L194 45L108 52Z',
};
function Eye({ x, y, scale, who }: { x: number; y: number; scale: number; who: Human }) {
  const far = x < 125;
  const tall = { Iona: 1, Mara: 0.84, Kit: 1, Lio: 0.87, Sera: 0.74, Neri: 0.69 }[who];
  const tilt = { Iona: 1, Mara: 4, Kit: 12, Lio: -2, Sera: 7, Neri: 8 }[who];
  const pupil = { Iona: -1, Mara: -1, Kit: 0, Lio: 0, Sera: 0, Neri: -2 }[who];
  return (
    <g transform={`translate(${x} ${y}) rotate(${(far ? 7 : -7) + tilt}) scale(${scale} ${tall})`}>
      <path d="M-20-4Q-3-24 22-10L13-2Z" fill="#773144" opacity=".36" />
      <path d="M-18 1Q-8-14 17-6Q11 12-9 8Z" fill="#fff3cd" />
      <g transform={`translate(${pupil} 0)`}>
        <ellipse cx="-3" rx="10" ry="10.6" fill={ink} />
        <path d="M-10 0Q-3 6 5 0Q3 12-5 8Q-10 7-10 0Z" fill={iris[who]} />
        <circle cx="-5" cy="-2" r="5.6" fill="#151732" />
        <circle cx="-8" cy="-4" r="3.1" fill="#fffbe5" />
        <circle cx="1" cy="5" r="1.45" fill={glint} />
      </g>
      <path
        d={
          far
            ? 'M-18 3L-24-9L-17-7Q-1-20 17 0Q-3-14-18 3Z'
            : 'M-19 2Q-12-13 12-12L23-16L18-11L25-12Q20-4 12-2L15-7Q-3-13-19 2Z'
        }
        fill={ink}
      />
      <path d="M-7 10Q4 13 12 6" stroke="#81333c" strokeWidth="1.7" fill="none" />
    </g>
  );
}
function Face({ who, id }: { who: Human; id: string }) {
  const [light, , shadow, dark] = skin[who];
  const older = who === 'Sera' || who === 'Neri';
  const sisters = who === 'Kit' || who === 'Lio';
  const raised = who === 'Kit' || who === 'Sera';
  const firm = who === 'Mara' || who === 'Iona';
  return (
    <>
      <defs>
        <linearGradient id={id + 'skin'} x1="0" x2=".84" y1=".25" y2=".62">
          {skin[who].slice(0, 3).map((s, i) => (
            <stop key={s} stopColor={s} offset={[0, 0.72, 1][i]} />
          ))}
        </linearGradient>
        <radialGradient id={id + 'rouge'}>
          <stop stopColor="#e94338" stopOpacity=".56" />
          <stop offset="1" stopColor="#d83d36" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + 'crop'}>
          <path d={face[who]} />
        </clipPath>
      </defs>
      <path d={face[who]} fill={`url(#${id}skin)`} stroke={ink} strokeWidth="4" />
      <g clipPath={`url(#${id}crop)`}>
        <path
          d="M66 103L168 78Q192 92 201 131L192 157L202 156Q187 200 138 220L240 218L243 38L62 37Z"
          fill={shadow}
          opacity=".6"
        />
        <path
          d="M71 83Q74 95 83 110Q78 124 83 132L80 152Q85 175 114 212L67 197Z"
          fill={glint}
          opacity=".65"
        />
        <path d="M94 152L102 139L118 140L107 143Z" fill="#fff4b9" opacity=".34" />
        <path d="M152 151L169 141L187 138L165 151Z" fill="#ffdb9d" opacity=".32" />
        <ellipse cx="165" cy="154" rx="31" ry="15" fill={`url(#${id}rouge)`} />
        <ellipse cx="91" cy="153" rx="20" ry="14" fill={`url(#${id}rouge)`} />
        <g
          transform={
            who === 'Mara'
              ? 'translate(-13 -8) scale(1.09 1.06)'
              : who === 'Neri'
                ? 'translate(-25 -26) scale(1.17 1.19)'
                : undefined
          }
        >
          <path
            d="M118 135L127 127Q129 146 118 155L123 159L134 160L133 164L124 166L113 159Z"
            fill={shadow}
            opacity=".68"
          />
          <path d="M126 143L113 157L120 158Z" fill={light} />
          <path
            d="M127 162Q133 158 135 162M116 156L113 158L120 164"
            fill="none"
            stroke={dark}
            strokeWidth="2.1"
          />
        </g>
        <path
          d={
            who === 'Kit'
              ? 'M81 108Q103 106 116 98L119 102Q111 112 81 108M142 94Q154 92 184 105Q151 99 144 101Z'
              : firm
                ? 'M84 109Q91 100 99 104L118 113Q117 117 111 117L96 110Z M141 111L169 96Q179 93 188 103Q179 100 174 102L148 114Q142 115 141 111'
                : 'M83 110Q94 94 118 106L117 110Q95 103 83 110 M141 104Q162 89 180 97L189 104Q168 95 146 110Z'
          }
          transform={raised ? 'translate(1 -1)' : who === 'Neri' ? 'rotate(7 127 101)' : undefined}
          fill={older ? '#544054' : ink}
        />
        <Eye
          x={who === 'Mara' ? 97 : 101}
          y={who === 'Neri' ? 125 : 130}
          scale={who === 'Neri' ? 0.74 : 0.79}
          who={who}
        />
        <Eye x={who === 'Neri' ? 166 : 163} y={127} scale={who === 'Neri' ? 0.91 : 1.05} who={who} />
        {older && (
          <path
            d="M88 142l-5 4M92 144q8 6 15 1M151 141q14 7 25-3M181 133l10 4M179 137l8 6M141 166Q150 166 156 179M113 172L109 179M132 90l31-5"
            stroke={dark}
            strokeWidth="1.7"
            opacity=".6"
            fill="none"
          />
        )}
        {sisters &&
          [
            [87, 149],
            [95, 155],
            [99, 150],
            [105, 153],
            [150, 153],
            [157, 158],
            [160, 151],
            [167, 156],
            [174, 150],
            [176, 159],
            [130, 148],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.2 + (i % 3) * 0.33} fill={dark} opacity=".66" />
          ))}
        {who === 'Mara' && <path d="M175 147L190 134L182 146L191 139L189 144" fill="#e49074" />}
        {who === 'Neri' && (
          <path
            d="M191 138L198 154L205 138L201 186Q185 216 136 229L103 219L99 193Q112 210 135 206Q165 197 181 175Z"
            fill="#e7c7a7"
            opacity=".48"
          />
        )}
        {who === 'Lio' ? (
          <>
            <path d="M112 181Q138 182 158 172Q151 203 127 194Q119 192 112 181Z" fill={dark} />
            <path d="M117 183Q134 183 154 176L150 181Q128 191 117 183" fill="#fff5da" />
            <path d="M124 194Q136 188 144 192Q136 197 124 194Z" fill="#ff8f7d" />
          </>
        ) : who === 'Kit' ? (
          <>
            <path d="M112 185Q124 178 129 180Q140 176 153 187Q133 194 112 185Z" fill="#a9323c" />
            <path d="M114 185Q131 181 151 186L132 186Z" fill="#651e35" />
          </>
        ) : (
          <>
            <path
              d={
                who === 'Mara'
                  ? 'M110 184L123 180L129 181L136 179L155 183Q134 204 110 184'
                  : 'M113 182Q124 180 130 182Q142 181 154 176Q139 197 113 182'
              }
              fill={shadow}
            />
            <path
              d={who === 'Mara' ? 'M110 184Q132 182 155 183' : 'M113 182Q134 188 154 176'}
              stroke={dark}
              strokeWidth="2.8"
              fill="none"
            />
            <path d="M124 188Q131 190 136 187" stroke={light} strokeWidth="2.2" fill="none" />
          </>
        )}
        <path d="M122 197L130 200L145 195L133 200Z" fill={dark} opacity=".6" />
      </g>
      <path d="M201 138C213 118 236 133 225 152Q213 174 198 165" stroke={ink} strokeWidth="3" fill={shadow} />
      <path d="M205 154Q206 136 219 139L215 147L208 147" fill="none" stroke={dark} strokeWidth="3" />
      <path d="M207 137Q222 123 226 139" stroke={light} strokeWidth="2.8" fill="none" />
      {sisters ? (
        <g transform="translate(210 179)">
          <path d="M0-15V-6" stroke={gold} strokeWidth="3" />
          <path d={shine} fill={glint} stroke="#a85434" strokeWidth="1.4" />
          <circle r="3" fill={gold} />
        </g>
      ) : (
        who !== 'Neri' && <circle cx="209" cy="164" r="4.5" fill={glint} stroke="#b54c23" strokeWidth="2" />
      )}
    </>
  );
}

function Compass({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cy="3" r="18" fill={ink} />
      <circle r="17" fill={gold} stroke="#814126" strokeWidth="2" />
      <path d="M-17 0A17 17 0 0 1 17 0L9 4L0-4L-9 4Z" fill={glint} />
      <circle r="12.5" fill="#173851" />
      <path d="M0-12L3-3L10 0L3 3L0 12L-3 3L-10 0L-3-3Z" fill={glint} />
      <circle r="2" fill="#f87935" />
    </g>
  );
}
function Back({ who }: { who: Human }) {
  if (who === 'Iona')
    return (
      <>
        <path
          d="M166 73Q230-51 288 97Q268 74 250 81C294 104 246 169 309 197Q271 212 245 185Q240 205 260 217Q174 202 195 98"
          fill="#3e2037"
          stroke={ink}
          strokeWidth="4"
        />
        <path d="M214 30Q266 10 288 97C267 60 255 73 225 67Q270 67 266 137Q265 90 235 91" fill="#8c3541" />
        <path d="M242 99Q226 176 298 193Q263 196 239 164" fill="#712938" />
        <path
          d="M222 63Q261 69 270 117Q257 94 240 98M266 145Q277 184 306 196"
          stroke="#f9a366"
          strokeWidth="2.7"
          fill="none"
        />
        <path d="M192 31Q220 36 231 77L200 85Z" fill="#fdba48" stroke={ink} strokeWidth="4" />
        <path
          d="M69 149Q17 38 126 31Q214 6 238 93L223 145Q245 186 214 208L195 181L90 193Z"
          fill="#391d36"
          stroke={ink}
          strokeWidth="4"
        />
      </>
    );
  if (who === 'Mara')
    return (
      <path
        d="M71 87Q57 127 78 178L65 170Q78 210 119 223L190 258Q248 245 258 200Q235 219 236 182Q266 140 229 60Z"
        fill="#26172a"
        stroke={ink}
        strokeWidth="4"
      />
    );
  if (who === 'Neri')
    return (
      <path
        d="M65 69L69 131L88 159L175 199L232 163L250 75L190 40Z"
        fill="#6c5b74"
        stroke={ink}
        strokeWidth="4"
      />
    );
  if (who === 'Sera')
    return (
      <>
        <path
          d="M76 159Q19 91 76 53Q86 13 146 18Q203 1 233 70Q281 73 271 125Q273 160 243 174L227 215L162 191L84 194Z"
          fill="#303351"
          stroke={ink}
          strokeWidth="4"
        />
        <path d="M226 82Q262 84 264 114Q251 88 223 97M248 70Q271 107 242 138" fill="#918a95" />
      </>
    );
  return (
    <path
      d={
        who === 'Lio'
          ? 'M93 191Q71 196 65 168Q30 161 50 119Q14 80 56 63Q48 21 99 30Q106 3 137 13Q181-6 205 24Q236 17 241 52Q283 58 259 98Q282 131 248 150Q262 178 227 183L202 208Z'
          : 'M58 183Q61 156 52 147Q23 128 43 94Q33 55 79 37Q103 15 159 22C260-1 216 67 250 74Q279 102 256 134Q285 172 265 194Q307 208 266 257L134 279Q31 289 48 242Q12 196 58 183Z'
      }
      fill="#502034"
      stroke={ink}
      strokeWidth="4"
    />
  );
}

function Crown({ who }: { who: Human }) {
  if (who === 'Iona')
    return (
      <>
        <path
          d="M173 63C143 121 95 98 65 133L61 108Q16 107 16 68Q44 98 62 56C96 2 212 1 230 74Q251 110 211 135L207 159Q183 139 192 95L173 75Q150 124 126 119Q149 104 173 63Z"
          fill="#4d2033"
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M27 92Q39 91 69 53C113 0 167 12 193 37Q124 33 108 72Q106 57 125 46Q86 88 27 92Z"
          fill="#98433d"
        />
        <path d="M64 64Q80 20 141 21Q109 29 85 53L92 51L71 69L78 65Q44 98 28 84Z" fill="#ec8050" />
        <path d="M74 108Q95 84 115 83Q153 78 171 54Q155 93 109 93Z" fill="#783036" />
        <path d="M125 73Q129 55 157 44L150 61L143 59L129 80Z" fill="#bd5741" />
        <path
          d="M50 94Q34 119 42 148Q46 156 57 160Q47 126 78 109M66 115Q84 167 109 172Q72 179 59 146"
          fill="#7e2b36"
        />
        <path
          d="M70 117Q43 139 66 171Q54 152 74 116M172 57Q177 82 198 90L202 106L225 78Q193 74 182 38Z"
          fill="#8d3341"
        />
        <path d="M204 64Q233 66 223 98L216 106L217 95L206 101L208 90L199 83Z" fill="#e17e49" />
        <path
          d="M56 64Q113-18 198 36M109 97Q60 103 54 139M218 60Q237 76 234 98"
          stroke={glint}
          strokeWidth="2.8"
          fill="none"
        />
        <path
          d="M264 160Q276 183 293 184M138 28Q166 23 175 46M67 110Q66 145 94 165M101 45L87 66M219 40L249 46"
          stroke="#ffba64"
          strokeWidth="2"
          fill="none"
        />
        <path d="M211 162Q226 175 217 195Q239 178 230 157" fill="#632532" stroke={ink} strokeWidth="3" />
      </>
    );
  if (who === 'Mara')
    return (
      <>
        <path
          d="M186 83Q186 117 207 148L219 132L230 74L194 61M209 176Q226 198 220 212L246 202Q229 185 239 153L230 157Q214 183 209 176Z"
          fill="#56213b"
        />
        <path
          d="M216 115L211 142L214 145M226 187Q233 202 247 191M223 205L209 192"
          fill="none"
          stroke="#bb5543"
          strokeWidth="3"
        />
        <path
          d="M63 97L38 72C21 48 85 11 169 13C226 11 271 34 266 69Q262 86 234 108L228 126L198 105Z"
          fill="#20475b"
          stroke={ink}
          strokeWidth="5"
        />
        <path d="M46 61Q76 20 160 16Q198 11 229 29Q181 36 185 57L76 75Z" fill="#307488" />
        <path d="M70 58Q87 37 138 27L119 36L141 34L81 57L98 42Z" fill="#70b4ac" />
        <path
          d="M40 65Q62 21 165 14Q223 12 248 31M257 85L235 104"
          stroke={glint}
          strokeWidth="4"
          fill="none"
        />
        <path d="M62 72Q142 46 232 74L231 108Q172 79 58 102Z" fill="#182b45" stroke={ink} strokeWidth="4" />
        <path d="M61 74Q145 48 230 76" stroke="#60a3ad" strokeWidth="3.5" fill="none" />
        <path
          d="M38 90Q112 66 203 86L218 99Q157 90 98 114Q51 126 24 109L18 95Z"
          fill={ink}
          stroke={ink}
          strokeWidth="4"
        />
        <path d="M28 95Q94 66 188 82Q91 87 57 111L35 104Z" fill="#356381" />
        <path d="M19 96Q34 132 108 107Q183 82 222 99" stroke="#cc7750" strokeWidth="4" fill="none" />
        <path d="M19 94Q40 127 96 109M60 75Q123 53 224 77" stroke={glint} strokeWidth="3" fill="none" />
        <path d="M61 75Q145 99 219 82" fill="none" stroke={gold} strokeWidth="6" />
        <circle cx="219" cy="82" r="7" fill="#b96a3e" stroke={glint} strokeWidth="2" />
        <path d="M94 43L124 33L145 42Q146 71 121 78Q92 69 94 43Z" fill={gold} stroke={ink} strokeWidth="3" />
        <path d="M101 47L124 39L139 45Q138 64 121 72Q103 65 101 47Z" fill="#17405a" />
        <path d="M122 51V65M115 55H129M110 57Q122 77 133 56" stroke={glint} strokeWidth="2.8" fill="none" />
        <circle cx="122" cy="48" r="3" fill="none" stroke={glint} strokeWidth="2" />
      </>
    );
  if (who === 'Sera')
    return (
      <>
        <path
          d="M70 134C40 78 81 19 135 23Q178 4 206 42Q265 71 227 129L212 140Q174 133 151 65Q115 99 62 112Z"
          fill="#545a71"
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M61 104Q59 42 119 26Q160 2 192 30C143 26 119 73 108 77Q114 84 139 63Q122 89 82 100Q97 93 102 73Q93 91 61 104Z"
          fill="#ebd6a9"
        />
        <path d="M64 76Q90 43 140 36L103 55Q114 49 128 51Q97 54 70 92Z" fill="#fff5c8" />
        <path
          d="M124 71Q145 25 180 32Q133 49 148 71L128 87L138 69L115 84M169 43Q183 101 213 109Q202 78 212 66Q186 65 169 43Z"
          fill="#aaa0a6"
        />
        <path d="M155 55Q155 126 203 140L185 124Q204 139 209 134Q172 117 155 55Z" fill="#39304b" />
        <path
          d="M58 91C42 36 126 11 169 21M189 106Q169 92 161 55M187 56Q227 47 237 109"
          fill="none"
          stroke={glint}
          strokeWidth="2.8"
        />
        <path d="M216 92L240 72M220 101L244 82" stroke={gold} strokeWidth="4" />
        <path
          d="M212 130L184 117Q160 112 140 117Q138 150 151 151H173Q191 150 187 119M140 127Q132 121 122 126L119 145Q118 153 91 151Q75 149 79 119Q96 116 122 120L122 132"
          stroke="#193549"
          fill="none"
          strokeWidth="4.2"
        />
        <path d="M82 120L96 119L85 133ZM146 118H162L148 135" fill="#ffeba9" opacity=".42" />
        <path d="M148 115L170 115M80 119L108 118" stroke={glint} strokeWidth="1.7" />
      </>
    );
  if (who === 'Neri')
    return (
      <>
        <path
          d="M63 90Q35 58 72 39Q81 11 141 20Q230-8 250 60L243 59Q265 88 226 133L212 137L203 145L199 113L158 69Q138 91 83 97L82 118Z"
          fill="#a99894"
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M153 51C137 94 88 103 47 79Q73 75 78 52L96 48L106 41Q94 48 81 43Q103 13 146 22L129 30Q148 18 189 19Q214 20 230 33Q195 27 153 51Z"
          fill="#f0dbb4"
        />
        <path
          d="M50 76Q79 110 143 64Q131 83 114 88L98 84Q62 99 50 76M170 42L186 53L215 62L211 68Q233 100 226 132L247 92L233 88L237 71L209 43Z"
          fill="#6b6378"
        />
        <path
          d="M45 81Q67 86 109 63M75 70Q98 32 142 50M109 38Q151 6 206 22M167 51L181 60L207 79Q212 106 212 130"
          fill="none"
          stroke={glint}
          strokeWidth="4"
        />
        <path d="M153 177L174 170M196 95L206 136" stroke="#ae7c70" strokeWidth="3.5" fill="none" />
      </>
    );
  if (who === 'Lio')
    return (
      <>
        <path
          d="M64 124Q28 123 49 79Q47 39 103 34Q145 5 178 22Q213 18 229 52Q260 50 250 79Q261 113 228 136L205 134L198 147Q178 136 185 104Q163 106 151 86Q124 112 100 90Q75 111 73 141Z"
          fill="#692434"
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M43 105Q29 82 66 68Q61 36 94 45Q93 8 119 11Q148 1 157 19Q203 1 207 32Q235 25 240 64L203 84L79 74Z"
          fill="#813038"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M57 97Q57 45 99 57Q103 17 142 17Q121 17 118 34Q147 22 151 50Q172 30 189 46Q165 40 157 65L102 69Q78 59 57 97"
          fill="#d55437"
        />
        <path
          d="M76 91Q95 60 138 68Q158 66 200 88L199 101Q180 86 168 95Q136 67 116 89L124 79Q102 77 95 94Z"
          fill="#b54736"
        />
        <path
          d="M68 120C28 66 177 6 246 86L230 119Q187 41 93 83Q62 98 68 120"
          fill="#f25544"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M77 80Q136 26 220 73Q149 39 77 87M116 26Q90 36 100 52M151 23Q180 4 205 25M191 88Q213 99 207 116"
          stroke={glint}
          strokeWidth="3"
          fill="none"
        />
        <path d="M73 86Q52 46 38 71Q44 93 71 87L51 100L67 111Z" fill="#f17149" stroke={ink} strokeWidth="3" />
        <circle cx="71" cy="86" r="7" fill={gold} />
        <path d="M199 56L219 73L208 91L191 73Z" stroke={gold} strokeWidth="2.8" fill="none" />
        <path
          d="M64 68Q59 29 100 35M167 12Q198 11 212 34M227 37Q260 46 255 77"
          stroke="#ffb568"
          strokeWidth="3"
          fill="none"
        />
        <path d="M235 110Q218 108 220 95Q222 81 240 97Q232 93 231 101Q230 107 235 110" fill="#dc6747" />
        <path
          d="M234 128Q259 111 254 152Q252 163 237 162Q246 154 235 146Q242 156 228 153Q247 144 234 128"
          fill="#873138"
        />
      </>
    );
  return (
    <>
      <path
        d="M64 140Q39 123 56 87C46 61 115 17 137 32Q186-12 229 49C274 81 223 118 265 150Q243 170 218 135Q207 147 208 158Q182 143 198 114Q168 116 149 60C140 81 104 89 99 85Q115 75 114 62Q87 95 83 105Q67 138 96 185Q41 183 64 140Z"
        fill="#762639"
        stroke={ink}
        strokeWidth="4"
      />
      <path
        d="M61 108Q62 72 108 61Q76 72 64 87Q86 37 141 34Q136 47 100 75L102 67Q91 88 61 108Z"
        fill="#e26544"
      />
      <path
        d="M139 38Q174 0 208 32C137 28 182 85 204 93Q164 90 150 48L157 38Q150 34 139 38M240 135Q229 105 236 75Q221 42 190 45Q232 54 215 107Q209 130 240 135Z"
        fill="#a83f3d"
      />
      <path
        d="M70 163Q59 113 95 87M69 90Q67 52 122 39M154 29Q182 10 213 36M171 61Q191 74 199 77"
        stroke={glint}
        strokeWidth="3"
        fill="none"
      />
      <path d="M207 72L246 40L253 45L207 81Z" fill={gold} stroke={ink} strokeWidth="2.6" />
      <path d={shine} transform="translate(227 66) scale(1.5)" fill={glint} />
      <path
        d="M70 145Q104 171 85 183Q49 193 68 213M221 142Q243 159 231 171Q219 194 239 199"
        fill="none"
        stroke="#ce573c"
        strokeWidth="3"
      />
    </>
  );
}
const uniform = {
  Iona: ['#3b5390', '#192b54', '#7b9cd2'],
  Mara: ['#24647a', '#142c4c', '#70acac'],
  Sera: ['#387681', '#163355', '#7bc6bf'],
  Neri: ['#565783', '#262945', '#9993be'],
  Kit: ['#6c407e', '#301d50', '#bf6d9e'],
  Lio: ['#db6035', '#7f2840', '#ffb354'],
};

function Jacket({ who }: { who: Human }) {
  const [cloth, fold, light] = uniform[who];
  const wheel = who === 'Lio';
  const [, , shade, dark] = skin[who];
  const roll = who === 'Iona' || who === 'Sera' || who === 'Kit' || wheel;
  return (
    <>
      {wheel && (
        <g>
          <path
            d="M35 327L34 235Q31 216 56 214H239Q268 211 267 231V315"
            fill="#193451"
            stroke={ink}
            strokeWidth="7"
          />
          <rect x="231" y="192" width="54" height="19" rx="8" fill={ink} />
          <path d="M257 313V221Q257 202 274 202H302" fill="none" stroke={ink} strokeWidth="18" />
          <path d="M257 303V227Q257 205 272 205H300" fill="none" stroke="#a4cedb" strokeWidth="8" />
          <path d="M259 289V225" stroke="#4b74a2" strokeWidth="3" />
          <rect x="271" y="192" width="38" height="23" rx="6" fill="#284a67" stroke={ink} strokeWidth="4" />
          <path d="M275 196h24" stroke="#fff292" strokeWidth="3" />
          <path d="M41 255V231Q41 220 65 220H195" stroke="#6fabc5" strokeWidth="4" fill="none" />
        </g>
      )}
      {roll && (
        <path d="M46 288Q28 199 116 192Q169 154 222 200L259 288Z" fill={fold} stroke={ink} strokeWidth="5" />
      )}
      <path
        d="M10 364L26 293Q31 263 86 246L121 225L134 195L194 173L200 216L224 233C290 243 298 288 311 365Z"
        fill={cloth}
        stroke={ink}
        strokeWidth="5"
      />
      <path d="M23 360L37 288L65 276L60 310L54 286L62 342L81 357Z" fill={light} />
      <path
        d="M182 263L237 235Q271 244 290 285Q269 269 256 307L243 337L267 315L257 332L275 330L264 365L150 365Z"
        fill={fold}
      />
      <path d="M236 364L265 296L281 285L300 364Z" fill={fold} />
      <path d="M22 365Q35 283 49 272L60 271L36 353L57 330L50 365Z" fill={light} />
      <path d="M14 355L31 286Q40 260 95 243" stroke={glint} strokeWidth="4" fill="none" />
      <path d="M296 323Q286 257 233 238" stroke={sea} strokeWidth="2.7" fill="none" />
      <path
        d="M86 250L124 224L119 197L192 159L192 218L222 238L136 320Z"
        stroke={ink}
        strokeWidth="5"
        fill={shade}
      />
      <path d="M106 241Q154 243 183 186L125 192L122 222Z" fill={dark} />
      <path d="M155 259Q174 232 179 217L179 238L163 265Z" fill={skin[who][1]} />
      <path d="M11 365L19 332L48 286L32 345L36 329L26 365Z" fill={gold} opacity=".38" />
      <path d="M66 360L59 302L83 338L72 325L87 360Z" fill={fold} />
      {who === 'Mara' ? (
        <>
          <path
            d="M61 251L70 194Q91 197 111 215L139 257L189 219L209 180L246 193L230 246L197 298L144 335L97 279Z"
            fill="#db8330"
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M64 241L77 209L90 243L112 267L121 308L86 284Z" fill={gold} />
          <path d="M145 264L196 234L205 203L188 244L142 299L163 287L147 320L127 319Z" fill="#984135" />
          <path
            d="M86 245L94 268M92 258L104 266M130 273L131 296M218 206L208 234L199 241M219 215L208 240"
            stroke="#ffe295"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M110 364L60 288L76 275L52 259L57 214L89 245L127 323L144 364H164L215 250L253 209L246 269L215 286L227 305L173 364Z"
            fill={fold}
            stroke={ink}
            strokeWidth="4"
          />
          <path
            d="M101 321L58 240L77 256L115 324L139 360H129L71 291L85 279ZM161 344L209 263L242 229L232 262L188 291L216 298L187 311Z"
            fill="#347b88"
          />
          <path
            d="M60 222L91 258L115 309M172 340L205 278L242 218M61 291L81 316"
            stroke={light}
            strokeWidth="3"
            fill="none"
          />
          <path d="M235 246L271 252L281 269L237 266Z" fill="#283854" stroke={ink} strokeWidth="3" />
          <path d="M242 250V262M252 251V264M262 252V264" stroke={gold} strokeWidth="5" />
          <Compass x={152} y={316} k={0.78} />
          <path d="M91 337L106 357M203 348L242 348" stroke="#4f82a4" strokeWidth="3" />
          <circle cx="93" cy="344" r="6" fill={gold} />
          <circle cx="223" cy="325" r="6" fill={gold} />
        </>
      ) : who === 'Iona' ? (
        <>
          <path
            d="M42 258Q22 228 59 211C99 190 61 219 132 258L203 210L222 188L262 215L237 254L164 326L87 300Z"
            fill={cloth}
            stroke={ink}
            strokeWidth="4.6"
          />
          <path d="M41 251L43 227L114 304L80 280Z" fill={light} />
          <path d="M233 246L208 264L215 233L261 215L247 225L226 253" fill="#7ca3df" />
          <path
            d="M25 358Q68 303 111 282L145 304L94 351L104 365Z"
            fill="#972b39"
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M31 357Q55 325 116 294L72 337L64 352L74 362Z" fill="#f75d3d" />
          <path
            d="M83 199L122 231Q164 242 208 196L221 223L212 240L218 251Q212 272 164 300L136 318L111 310L111 304L77 278L69 248L76 236Z"
            stroke={ink}
            strokeWidth="4"
            fill="#cf3e31"
          />
          <path
            d="M83 207L105 229L88 222Q132 266 210 213Q202 244 147 264L165 265L128 280L77 252L89 266L76 264L75 245Z"
            fill="#ff7644"
          />
          <path
            d="M83 213L94 227L85 225L105 246L80 232M126 252L165 240L141 253L159 252L125 262M121 275L155 289L132 291L98 269"
            fill="#ffa854"
          />
          <path d="M87 276L133 296L206 248L158 289L174 284L140 313Z" fill="#892537" />
          <path
            d="M83 209L124 242L107 239M215 224L198 238L212 232"
            fill="none"
            stroke="#ffdf75"
            strokeWidth="3"
          />
          <path d="M227 236L252 249L194 368L159 367Z" fill="#6c393e" stroke={ink} strokeWidth="4" />
          <path d="M233 241L170 363M238 243L179 365" stroke="#cc8051" strokeWidth="3" />
          <path d="M206 278L230 291L217 318L192 305Z" fill="none" stroke={gold} strokeWidth="6" />
          <Compass x={122} y={301} />
          <path d="M121 323V360M255 307L273 289" fill="none" stroke={ink} strokeWidth="3" />
          <path d="M118 328V360" stroke="#9d87af" strokeWidth="2" />
        </>
      ) : wheel ? (
        <>
          <path
            d="M89 225L111 240L135 270L199 213L227 226L183 296L115 314Z"
            fill="#762a40"
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M78 258L138 298L217 231L194 287L90 316Z" fill="#f7ba76" />
          <path
            d="M62 258L89 242L103 295H187L212 227L237 240L213 314L216 364H76L81 300Z"
            fill="#296484"
            stroke={ink}
            strokeWidth="4.5"
          />
          <path
            d="M69 257L88 301L108 297L78 291L78 250M200 286L215 242L217 260L196 318Z"
            fill={sea}
            opacity=".56"
          />
          <path
            d="M85 302L202 302M95 344H161L165 360M239 257L217 317"
            stroke="#7294cc"
            strokeWidth="2.4"
            fill="none"
            strokeDasharray="6 4"
          />
          <circle cx="93" cy="292" r="6" fill={gold} stroke={ink} strokeWidth="2" />
          <circle cx="199" cy="292" r="6" fill={gold} stroke={ink} strokeWidth="2" />
          <path d="M113 314H148L153 341H105Z" fill="#204667" stroke={ink} strokeWidth="2.6" />
          <path d={shine} transform="translate(129 329)" fill={gold} />
          <path
            d="M188 356L203 301L215 283L217 291L198 350M170 344L164 323L169 303L177 315L178 347Z"
            stroke={ink}
            strokeWidth="3"
            fill="#f2bb60"
          />
          <path d="M152 340L214 340L215 362H146Z" fill="#214467" stroke={ink} strokeWidth="2.4" />
          <path
            d="M58 318L28 346M60 329L42 334L29 354M254 259L262 294"
            fill="none"
            stroke="#f5b36e"
            strokeWidth="3"
          />
          <g transform="rotate(9 269 386)">
            <path
              d="M125 405A125 104 0 0 1 326 311L324 333A108 84 0 0 0 144 406Z"
              fill="#856966"
              stroke={ink}
              strokeWidth="6"
            />
            <path
              d="M133 410A117 98 0 0 1 324 323M151 407A101 80 0 0 1 323 346"
              stroke="#d8ebed"
              strokeWidth="6"
              fill="none"
            />
            <path d="M192 323L226 390M244 310L250 384M296 311L275 392" stroke="#a7c8cc" strokeWidth="3.5" />
          </g>
        </>
      ) : who === 'Kit' ? (
        <>
          <path
            d="M66 237Q47 183 105 205L139 253L186 210L233 178Q263 178 255 215Q285 258 242 301L163 362L91 316Z"
            fill="#452254"
            stroke={ink}
            strokeWidth="4"
          />
          <path
            d="M72 218Q117 257 155 242L177 220L194 218L232 195L229 231L154 303L82 257Z"
            fill="#e35e46"
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M106 251Q157 252 226 201L212 222L229 222Q184 271 124 275Z" fill="#ff9b53" />
          <path
            d="M66 212Q109 254 168 263L201 327L100 303L56 255Z"
            fill={cloth}
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M64 223L60 248L78 269L128 285L115 266L149 283Z" fill={light} />
          <path
            d="M85 363L147 294C175 272 228 244 237 206L261 220L246 279L211 313L130 364Z"
            fill={cloth}
            stroke={ink}
            strokeWidth="4"
          />
          <path d="M102 354L150 303L204 257L170 300L222 270L155 315Z" fill={light} />
          <path d="M117 348Q201 276 221 253M65 220L149 276" stroke="#ffa762" strokeWidth="4" fill="none" />
          <g fill={gold}>
            {[
              [141, 300],
              [170, 296],
              [196, 273],
              [219, 241],
            ].map(([x, y], i) => (
              <path key={i} d={shine} transform={`translate(${x} ${y}) scale(.63)`} />
            ))}
          </g>
          <Compass x={165} y={309} k={0.97} />
          <path d="M152 331Q184 342 217 319L208 327L175 342L142 343" fill="#e88362" />
          <path d="M247 318L275 277L269 299L283 288L266 320Z" fill="#914572" />
        </>
      ) : who === 'Sera' ? (
        <>
          <path
            d="M45 248L70 208L104 206L133 243L183 211L209 180L242 197L253 238L184 309L123 333Z"
            fill={fold}
            stroke={ink}
            strokeWidth="4"
          />
          <path
            d="M112 250L128 231L146 238L195 201L200 253L129 315Z"
            fill="#efdca3"
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M127 235L130 276L146 289L160 244L148 254L138 251L143 239" fill="#ad734e" />
          <path
            d="M100 362L51 280L77 266L65 203L92 201L130 279L210 190L249 232L197 264L218 266L155 363"
            fill={cloth}
            stroke={ink}
            strokeWidth="4.3"
          />
          <path d="M82 203L133 277L203 205L220 217L153 290L129 317L87 262Z" fill="#e5a64c" />
          <path
            d="M88 210L133 282L204 210M82 216L96 256L111 267"
            stroke={glint}
            strokeWidth="4"
            fill="none"
          />
          <path d="M146 357L215 251L165 292L208 245L151 302M107 350L77 310L94 336L87 319" fill={fold} />
          <Compass x={132} y={299} k={1.12} />
          <path
            d="M134 324L152 359M122 326L119 358M192 308L244 236"
            stroke={glint}
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M66 236Q91 298 124 296M142 299Q222 325 246 235"
            stroke={gold}
            strokeWidth="3.5"
            fill="none"
            strokeDasharray="3 5"
          />
        </>
      ) : (
        <>
          <path
            d="M88 239L101 213L133 244L202 190L220 226L182 343L103 346Z"
            fill="#f3dbad"
            stroke={ink}
            strokeWidth="4"
          />
          <path
            d="M109 241L133 249L202 205L177 246L155 254L130 276L135 308L167 275L175 309L108 311L117 259"
            fill="#b57f73"
          />
          <path
            d="M106 285L140 247L175 273L153 285L169 353H108L119 293Z"
            fill="#ffe8b9"
            stroke={ink}
            strokeWidth="3.5"
          />
          <path
            d="M113 285L146 280L152 311L131 296L114 321L116 294M112 335L146 319L122 323L143 301"
            fill="#c89b86"
          />
          <path
            d="M101 364L49 282L77 255L68 237L90 203L105 264L132 343L216 184L232 223L216 248L245 266L156 365"
            fill={fold}
            stroke={ink}
            strokeWidth="4.3"
          />
          <path d="M86 217L110 303L78 249L84 242M174 301L208 219L214 216L211 249L197 248" fill={light} />
          <path d="M82 216L107 298M218 202L147 328" fill="none" stroke={gold} strokeWidth="3.3" />
          <Compass x={135} y={268} k={0.89} />
          <path d="M101 320L87 315L81 329H107M141 356L192 304" stroke={light} strokeWidth="3" fill="none" />
          <path d="M220 307L249 232L248 265L233 303Z" fill={gold} stroke={ink} strokeWidth="3" />
          <path
            d="M242 240Q240 262 227 285L240 271L250 275L270 246L263 247L276 222Q248 217 242 240Z"
            fill="#93bfcf"
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M223 295L267 229" stroke="#fff5bb" strokeWidth="2.5" />
          <path d="M203 294L273 306L270 320L200 307Z" fill="#51384f" stroke={ink} strokeWidth="3" />
          <path d="M205 298L267 309" stroke={gold} strokeWidth="2.5" />
        </>
      )}
    </>
  );
}

function HomeLamp({ id }: { id: string }) {
  return (
    <g transform="translate(57 280) rotate(-10)">
      <defs>
        <radialGradient id={id + 'lamp'}>
          <stop stopColor="#fff8a6" />
          <stop offset="1" stopColor="#ffbc3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M-10 0C-47-53 43-53 10 0" fill="none" stroke={ink} strokeWidth="9" />
      <path d="M-10-2C-47-53 43-53 10-2" fill="none" stroke={gold} strokeWidth="3.6" />
      <path d="M-16 0H15L43 26L34 82H-35L-43 26Z" fill="#ec7625" stroke={ink} strokeWidth="5.6" />
      <path d="M-29 24H25L21 76H-24Z" fill="#ffd552" stroke="#8a4237" strokeWidth="5" />
      <path d="M-14-1H14L43 25H-43Z" fill="#244161" stroke={ink} strokeWidth="4" />
      <path d="M-11-1H9V9H-11L-30 23H-40ZM15 2L32 23H12Z" fill="#b9704b" />
      <path d="M-26 12H24M-35 27H36" stroke={gold} strokeWidth="4" />
      <circle r="9" fill={gold} stroke={ink} strokeWidth="4" />
      <circle cy="48" r="106" fill={`url(#${id}lamp)`} opacity=".39" />
      <path d={shine} fill="#fffed4" transform="translate(-2 52) scale(2.35)" />
    </g>
  );
}
function Clockwork({ id }: { id: string }) {
  return (
    <g transform="rotate(-5 160 195)">
      <defs>
        <linearGradient id={id + 'brass'} x1="0" x2=".9" y1=".3" y2=".65">
          <stop stopColor="#ffeca2" />
          <stop offset=".45" stopColor="#ffba46" />
          <stop offset=".72" stopColor="#da6b33" />
          <stop offset="1" stopColor="#8d4043" />
        </linearGradient>
        <linearGradient id={id + 'screen'} x1="0" x2=".7" y1="0" y2=".83">
          <stop stopColor="#407e9c" />
          <stop offset="1" stopColor="#10203c" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id}brass)`} stroke={ink} strokeWidth="5">
        <path d="M136 76V32H150V77Z" />
        <circle cx="143" cy="28" r="16" />
        <rect x="94" y="63" width="110" height="26" rx="8" />
        <rect x="73" y="209" width="173" height="174" rx="45" />
        <path d="M12 368L33 295Q47 264 83 277L82 323L51 366Z" />
        <path d="M237 326Q279 283 299 316L321 369L252 379Z" />
        <path d="M222 298Q276 267 289 300L306 334L253 351L226 337Z" fill="#294262" />
        <path d="M246 298L249 346M258 291L264 340M273 289L279 338" stroke="#6389a2" strokeWidth="7" />
        <circle cx="227" cy="317" r="39" />
        <rect x="22" y="131" width="47" height="77" rx="16" />
        <rect x="39" y="79" width="239" height="169" rx="48" />
        <rect x="248" y="134" width="47" height="75" rx="20" />
        <rect x="54" y="99" width="181" height="126" rx="33" fill={`url(#${id}screen)`} />
      </g>
      <circle cx="138" cy="24" r="7" fill={glint} />
      <path d="M176 81Q236 93 238 130M177 220H141M135 254H161" fill="none" stroke="#fff3b9" strokeWidth="3" />
      <path
        d="M107 72H153M72 237H154M46 148Q35 76 118 85H217M105 305V359"
        fill="none"
        stroke={glint}
        strokeWidth="4"
      />
      <path
        d="M234 90Q265 128 247 140L251 138Q267 108 234 90M275 145Q249 155 265 196L276 179ZM247 219Q224 251 155 245L136 240L214 228Z"
        fill="#904142"
      />
      <path d="M73 153Q69 124 102 114L157 112L115 142L126 126L85 152L93 142L80 153Z" fill="#6299b5" />
      <path d="M212 113L222 133M217 197L181 210" fill="none" stroke={sea} strokeWidth="3" />
      <g fill={sea}>
        {[102, 178].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="161" rx="21" ry="28" opacity=".17" />
            <ellipse cx={x - 3} cy="163" rx="13" ry="19" />
            <circle cx={x - 7} cy="155" r="5" fill="#fffbd1" />
          </g>
        ))}
        <path d="M121 190Q138 208 155 190" fill="none" stroke={sea} strokeWidth="5.6" />
        <circle cx="267" cy="162" r="4" />
      </g>
      <path d="M66 184H83M196 184H213" stroke="#f58047" strokeWidth="5" />
      <path d="M98 250Q133 271 209 244L192 267Q145 300 95 266Z" fill="#914246" />
      <path
        d="M105 256Q138 281 190 256M223 289Q246 282 257 313"
        fill="none"
        stroke="#ffcb83"
        strokeWidth="3.5"
      />
      <Compass x={139} y={319} k={1.94} />
      <circle cx="226" cy="318" r="19" fill="#1f3546" stroke={ink} strokeWidth="3" />
      <circle cx="226" cy="318" r="12" fill="#cb713e" />
      <path d="M218 318H233M268 174V189" stroke={ink} strokeWidth="4" />
      <path
        d="M49 296L13 275L13 235L38 222L55 242L41 254L42 262L51 263L66 236L89 248L84 273Z"
        fill={`url(#${id}brass)`}
        stroke={ink}
        strokeWidth="6"
      />
      <path d="M16 251L15 236L36 223M55 267L67 240L77 244" fill="none" stroke={glint} strokeWidth="4" />
      <circle cx="48" cy="286" r="16" fill="#3d6582" stroke={ink} strokeWidth="5" />
      <circle cx="48" cy="286" r="8" fill="#84d0e2" />
      {[277, 294, 311].map((y) => (
        <path key={y} d={`M29 ${y + 20}L57 ${y + 35}`} stroke={ink} strokeWidth="3" />
      ))}
    </g>
  );
}

export function Cast({ who, ...props }: { who: Speaker } & SVGProps<SVGSVGElement>) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const head = `rotate(${{ Pip: 0, Iona: -3, Mara: -1.5, Lio: -4, Kit: 3.5, Sera: 3, Neri: -3 }[who]} 145 210)`;
  return (
    <svg
      viewBox="0 0 320 360"
      aria-hidden="true"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      {...props}
    >
      {who === 'Pip' ? (
        <Clockwork id={id} />
      ) : (
        <>
          <g transform={head}>
            <Back who={who} />
          </g>
          <Jacket who={who} />
          <g transform={head}>
            <Face who={who} id={id} />
            <Crown who={who} />
          </g>
          {who === 'Kit' && <HomeLamp id={id} />}
        </>
      )}
    </svg>
  );
}
