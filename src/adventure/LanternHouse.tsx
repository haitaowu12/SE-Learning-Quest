import type { Clue } from './model.ts';

function Books() {
  return <g transform="translate(18 49)" stroke="#291e30" strokeWidth="3">
    {[124, 243, 357].map((y, shelf) => <g key={y}>
      <rect y={y} width="236" height="19" rx="3" fill="#804738"/>
      <path d={`M0 ${y + 2}h235`} stroke="#d58d51"/>
      {Array.from({length: 8}, (_, j) => {
        const h = 58 + (j * 17 + shelf * 23) % 37;
        return <g key={j} transform={`translate(${5 + j * 27} ${y-h}) rotate(${j === 7 ? 12 : 0} 0 ${h})`}>
          <rect width="26" height={h} rx="4" fill={['#89413d','#605275','#3c6976','#c08447','#4d3444'][(j+shelf)%5]}/>
          <path d={`M5 11h15M5 16h15M5 ${h-9}h15`} stroke="#edb961" strokeWidth="2"/>
          <circle cx="13" cy="32" r="5" fill="#dd9e53"/>
        </g>;
      })}
    </g>)}
  </g>;
}

function Pip() {
  return <g transform="translate(386 357) rotate(-8)" stroke="#41293b" strokeWidth="4" strokeLinejoin="round">
    <ellipse cy="60" rx="55" ry="12" fill="#381e34" opacity=".55" stroke="none"/>
    <path d="M-30 25L-58 10M31 25L59 3M0-30V-60" fill="none" stroke="#f1ae55" strokeWidth="9" strokeLinecap="round"/>
    <circle cy="-63" r="9" fill="#ffdb72"/>
    <rect x="-36" y="8" width="72" height="48" rx="14" fill="url(#house-brass)"/>
    <rect x="-44" y="-40" width="88" height="60" rx="20" fill="url(#house-brass)"/>
    <rect x="-35" y="-30" width="70" height="39" rx="12" fill="#173348"/>
    <g fill="#a3ffff" stroke="none" className="av-pip-eyes">
      <ellipse cx="-16" cy="-13" rx="6" ry="10"/><ellipse cx="16" cy="-13" rx="6" ry="10"/>
      <path d="M-8 0q8 6 16 0" fill="none" stroke="#affff6" strokeWidth="3"/>
    </g>
    <circle cy="37" r="12" fill="#34526b"/><path d="M-17 58h-16M17 58h16" strokeWidth="12" strokeLinecap="round"/>
  </g>;
}

function HouseLamp({ read }: {read: boolean}) {
  return <g transform="translate(232 362)" stroke="#452637" strokeWidth="5" strokeLinejoin="round">
    <ellipse cy="140" rx="125" ry="25" fill="#2b1835" opacity=".4" stroke="none"/>
    <circle r="248" className="av-lantern-glow" fill="url(#house-halo)" stroke="none"/>
    <path d="M-42-108Q-55-195 0-195T42-108" fill="none" stroke="#eac280" strokeWidth="12"/>
    <path d="M-46-105Q-56-176 0-176T46-105" fill="none" stroke="#573937" strokeWidth="3"/>
    <path d="M-71-83Q-159 64-65 102M71-83Q159 64 65 102" fill="none" stroke="#77453e" strokeWidth="17"/>
    <path d="M-71-83Q-159 64-65 102M71-83Q159 64 65 102" fill="none" stroke="#ffd075" strokeWidth="7"/>
    <path d="M-57-80Q-83 13-64 92H64Q83 13 57-80Z" fill="url(#house-glass)"/>
    <path d="M-34-64Q-52-12-46 47M36-66Q51-26 50 28" fill="none" stroke="#e0ffda" opacity=".85" strokeWidth="10" strokeLinecap="round"/>
    <g fill="url(#house-brass)">
      <path d="M-43-116h86l39 32v9H-82v-9zM-45-139h90v21h-90zM-69 86H69l25 34v20H-94v-20z"/>
      <path d="M-84 116H84M-71-87H71" stroke="#854633" strokeWidth="4"/>
    </g>
    <path d="M-19 50Q-48 16 0-44Q47 17 19 50Q2 68-19 50" fill="#ffffd0" stroke="#9affca" strokeWidth="6"/>
    <path d="m0 0 9 20-9 14-9-14z" fill="#62e6bb" stroke="none"/>
    <circle cy="109" r="14" fill={read ? '#b4ffeb' : '#414065'}/>
  </g>;
}

function VoiceCrystal({ read }: {read: boolean}) {
  return <g transform="translate(595 398)">
    <ellipse cy="116" rx="119" ry="28" fill="#291931" opacity=".42"/>
    <ellipse cy="92" rx="98" ry="30" fill="#53304a" stroke="#301f35" strokeWidth="6"/>
    <ellipse cy="78" rx="103" ry="30" fill="url(#house-brass)" stroke="#301f35" strokeWidth="5"/>
    <ellipse cy="73" rx="75" ry="19" fill="#33476a" stroke="#794631" strokeWidth="4"/>
    <ellipse cy="71" rx="60" ry="12" fill="#67d6ff"/>
    <circle cy="-42" r="200" fill="url(#house-blue)"/>
    {read && [88,112,136].map((r,i) => <ellipse key={r} cy="-42" rx={r} ry={r/3} transform="rotate(-14)" fill="none" stroke="#d1f9ff" strokeWidth="4" strokeDasharray="28 9" opacity={.88-.17*i} className="av-recording"/>)}
    <g className="av-floating">
      <path d="M0-170 63-86 44 0 0 58-44 0-63-86z" fill="#65ceed" stroke="#333157" strokeWidth="8"/>
      <path d="M0-170-63-86-23-82z" fill="#c0edff"/>
      <path d="M0-170 63-86 22-53zM-63-86-23-82 0 58-44 0z" fill="#4f76d1"/>
      <path d="M0-170-23-82 0 58 22-53z" fill="#89fffc"/>
      <path d="M0-170 63-86 44 0 0 58-44 0-63-86zM-63-86-23-82 22-53 63-86M0-170-23-82 0 58 22-53z" fill="none" stroke="#e4feff" strokeWidth="3.5"/>
      <path d="m-41-124 5 23 20 6-20 5-5 22-5-22-21-5 21-6z" fill="#fff"/>
    </g>
  </g>;
}

function Ledger({ read }: {read: boolean}) {
  return <g transform="translate(957 425) rotate(5)" strokeLinejoin="round">
    <ellipse cy="96" rx="193" ry="35" fill="#341b30" opacity=".42"/>
    <path d="M-112-80H120L185 88Q91 82 0 113Q-95 85-188 96z" fill="#a64031" stroke="#4e2630" strokeWidth="9"/>
    <path d="M-116-78L-176 72V84Q-94 76 0 101Q91 72 174 72V60L122-83Z" fill="#ce8350" stroke="#79443c" strokeWidth="4"/>
    <path d="M0-70Q-48-95-114-91L-172 65Q-94 55 0 88Q92 56 171 56L114-92Q42-93 0-70Z" fill="#ffe9b0" stroke="#85553f" strokeWidth="5"/>
    <path d="M0-69Q-15 0 0 87Q16 3 6-69" fill="#c2844f" opacity=".5"/>
    <path d="M-76-56l-17 59M-54-53l-15 63M-91-43l66 12M-99-17l61 11M-121 13l74 14M-126 33l76 12M25-46l67-8M27-27l76-9M29-8l85-6M31 14l86-8M35 34l81-7" fill="none" stroke="#986244" strokeWidth="5"/>
    <path d="M18-20 116-4M18-4 118-28" stroke="#a52f21" strokeWidth="7"/>
    <path d="M53 57l13 62 11-16 17 9-21-60" fill="#b33d2c"/>
    {read && <g transform="translate(125 47)"><circle r="24" fill="#a6382d" stroke="#791c2d" strokeWidth="5"/><path d="m-10 0 8 9 14-20" fill="none" stroke="#ffdc91" strokeWidth="5"/></g>}
    <path d="M101-63Q114-182 167-194L146-151 162-158Q143-87 101-63" fill="#dfcda7" stroke="#9e6942" strokeWidth="3"/>
    <path d="M84-28Q117-114 155-172" stroke="#603b42" fill="none" strokeWidth="5"/>
  </g>;
}

export function LanternHouse({ clues }: { clues: Clue[] }) {
  return <>
    <defs>
      <linearGradient id="house-brass" x2="1" y2=".3"><stop stopColor="#8a4c3a"/><stop offset=".25" stopColor="#ffce6b"/><stop offset=".48" stopColor="#fff3b1"/><stop offset=".62" stopColor="#e5a049"/><stop offset="1" stopColor="#9b5034"/></linearGradient>
      <linearGradient id="house-glass" x2="0" y2="1"><stop stopColor="#128e86"/><stop offset=".45" stopColor="#5bffbe"/><stop offset="1" stopColor="#119474"/></linearGradient>
      <radialGradient id="house-halo"><stop stopColor="#6bffb7"/><stop offset="1" stopColor="#75fbbc" stopOpacity="0"/></radialGradient>
      <radialGradient id="house-blue"><stop stopColor="#58e7ff" stopOpacity=".78"/><stop offset="1" stopColor="#3b92eb" stopOpacity="0"/></radialGradient>
      <linearGradient id="house-desk" x2=".04" y2="1"><stop stopColor="#945034"/><stop offset=".52" stopColor="#d68a48"/><stop offset="1" stopColor="#964636"/></linearGradient>
      <linearGradient id="house-beam" x2=".8" y2=".38"><stop stopColor="#fff2a3" stopOpacity=".55"/><stop offset="1" stopColor="#ffdf82" stopOpacity="0"/></linearGradient>
    </defs>
    <path fill="#352839" fillRule="evenodd" d="M0 0H1200V700H0z M307 420V185Q595-130 891 185v235z"/>
    <Books/>
    <path d="M293 417V182Q595-152 905 182v235H293M597 25v393M300 231h605" fill="none" stroke="#815044" strokeWidth="33"/>
    <path d="M301 421V186Q595-137 899 186v235M606 30v382M306 243h582M298 109V36h139M761 36h137v84" fill="none" stroke="#e7a65f" strokeWidth="5"/>
    <path d="M293 359h613v66H293z" fill="#512c36"/>
    <path d="M291 360h612" stroke="#dd9b5c" strokeWidth="9"/>
    <g transform="translate(1050 199)" stroke="#ac7350" fill="none">
      {[120,107,73,52].map(r => <circle key={r} r={r} strokeWidth="5"/>)}
      {Array.from({length:32},(_,i)=><path key={i} transform={`rotate(${i*11.25})`} d={i%4 === 0 ? 'M0-110v24':'M0-110v9'} strokeWidth="4"/>)}
      <path d="M0-97 20-22 98 0 20 19 0 97-20 20-98 0-20-19Z" fill="#db9a54" stroke="#ffc86a" strokeWidth="4"/>
      <path d="M0-97 0 97-20 20 20-22ZM-98 0H98L20 19-20-19Z" fill="#784038" stroke="none"/>
      <circle r="15" fill="#fcd280"/>
    </g>
    <g fill="#8e5139" stroke="#522e38" strokeWidth="6">
      <path d="M-3 0h298v42H-3zM904 0h300v42H904zM251 0h37v410h-37zM910 0h27v405h-27z"/>
      <path d="M-8 394h1216v319H-8z" fill="url(#house-desk)"/>
      {[444,509,588,673].map(y=><path key={y} d={`M0 ${y}h1200`} strokeWidth="4"/>)}
    </g>
    <path d="M312 190Q426 36 598 34L1100 458H592ZM313 236h264l211 183H458Z" fill="url(#house-beam)"/>
    <g fill="#fff3b6">{Array.from({length:42},(_,i)=><circle key={i} cx={307+(i*223)%653} cy={72+(i*43)%326} r={1.2+(i%3)} opacity={.4+i%4*.13}/>)}</g>
    <Pip/>
    <HouseLamp read={clues.includes('lamp')}/>
    <VoiceCrystal read={clues.includes('crystal')}/>
    <Ledger read={clues.includes('ledger')}/>
  </>;
}
