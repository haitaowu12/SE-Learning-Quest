import type { Chapter, Place } from './model.ts';
import { LanternHouse } from './LanternHouse.tsx';
import type { nightWatch } from './night-watch.ts';
import type { Person } from './story.ts';

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg viewBox="0 0 48 48" className={`av-icon ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    {name === 'lamp' ? <><path d="M17 11h14l5 28H12zM16 11l8-8 8 8M18 42h12M24 19v10"/><path d="M21 29q-5 7 3 7t3-7l-3-7z" fill="currentColor" stroke="none"/></>
      : name === 'crystal' ? <><path d="m24 4 12 12-4 21-8 7-8-7-4-21zM24 4l-4 16 4 24 4-24zM12 16l8 4 8 0 8-4"/></>
      : name === 'book' ? <><path d="M5 9q10-4 19 2 9-6 19-2v30q-10-4-19 2-9-6-19-2zM24 11v30M10 17h8M30 17h8M10 24h8M30 24h8"/></>
      : name === 'bell' ? <><path d="M12 32h24l-4-8v-8a8 8 0 0 0-16 0v8zM21 36q3 7 6 0M24 5V2M6 16l-3-3M42 16l3-3"/></>
      : name === 'crew' ? <><circle cx="24" cy="13" r="7"/><path d="M12 40v-8q0-11 12-11t12 11v8M5 40v-7q0-5 5-7M43 40v-7q0-5-5-7"/></>
      : name === 'ferry' ? <><path d="m4 29 6 11h27l7-11zM14 29V17h17v12M19 17V8h9v9M10 44q5-5 10 0t10 0 10 0"/></>
      : name === 'flag' ? <><path d="M12 44V5M12 7q8-5 14 0t12 0v19q-6 5-12 0t-14 0"/><path d="m20 15 4 4 8-9"/></>
      : name === 'eye' ? <><path d="M3 24q21-25 42 0-21 25-42 0z"/><circle cx="24" cy="24" r="7"/></>
      : name === 'talk' ? <path d="M7 6h34v26H21L9 43V32H7zM15 15h18M15 22h12"/>
      : name === 'hand' ? <path d="M13 23V10q0-5 4-2v14-17q4-4 6 0v16-18q4-3 6 1v17-14q4-3 6 2v19q9-13 11-5L33 43H18L5 27q-2-6 3-5l5 5"/>
      : name === 'clock' ? <><circle cx="24" cy="24" r="19"/><path d="M24 12v13l9 5"/></>
      : name === 'arrow' ? <path d="M5 24h36M28 10l14 14-14 14"/>
      : name === 'check' ? <path d="m8 24 11 12L41 9"/>
      : name === 'close' ? <path d="m11 11 26 26M37 11 11 37"/>
      : name === 'settings' ? <><circle cx="24" cy="24" r="9"/><path d="m20 4 8 0 2 8 7 0 5 7-5 6 1 8-7 5-7-3-7 3-7-5 1-8-5-6 5-7h7z"/></>
      : <path d="m24 3 5 15 16 6-16 5-5 16-5-16L3 24l16-6z"/>}
  </svg>;
}

export function Portrait({ person }: { person: Person }) {
  const robot = person === 'pip';
  const skin = person === 'mara' ? '#b97b50' : '#e4b18a';
  return <svg className={`av-portrait av-portrait-${person}`} viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="59" fill={robot ? '#214847' : person === 'mara' ? '#315a64' : '#453f68'}/>
    <path d="M4 120q0-37 31-44h50q31 7 31 44" fill={robot ? '#af8653' : person === 'mara' ? '#39665f' : '#425a89'}/>
    {robot ? <><path d="M38 26V18h44v8" stroke="#ebd6a1" strokeWidth="5"/><path d="M60 17V5" stroke="#b39860" strokeWidth="3"/><circle cx="60" cy="5" r="4" fill="#ecb852"/><rect x="22" y="28" width="76" height="54" rx="17" fill="#d8be85"/><rect x="29" y="37" width="62" height="35" rx="11" fill="#183433"/><ellipse cx="44" cy="52" rx="6" ry="9" fill="#9ee9db"/><ellipse cx="75" cy="52" rx="6" ry="9" fill="#9ee9db"/><path d="M49 65q11 7 22-1" stroke="#9ee9db" fill="none" strokeWidth="2"/><circle cx="60" cy="98" r="11" fill="#314c49"/><path d="m60 88 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#d7bd82"/></>
      : <><path d="M28 74Q8 28 43 19q48-23 56 39l-7 35-25-14z" fill={person === 'sera' ? '#baaa98' : '#322d38'}/><path d="M48 72h24v19H48z" fill={skin}/><path d="M32 44q27 0 47-18 16 19 6 40-10 26-28 21-22-5-25-43" fill={skin}/><path d="M30 51Q42 28 72 21L87 37Q82 13 58 18T30 51" fill={person === 'sera' ? '#d9ccae' : '#483334'}/><path d="M40 52h8M67 50h8" stroke="#3c302b" strokeWidth="3" strokeLinecap="round"/><path d="m59 53-4 12h6M50 73q12 6 18-2" stroke="#925b43" strokeWidth="2" fill="none"/>{person === 'mara' && <><path d="M26 32q14-21 53-13l10 17H29z" fill="#285566"/><path d="M23 34h74q-12 12-45 5z" fill="#193948"/><circle cx="62" cy="28" r="4" fill="#dcb97a"/></>}<path d="m41 83 18 15 20-15 12 13-27 24H50L29 98z" fill={person === 'mara' ? '#d5a558' : '#b45f42'}/><path d="M75 94 91 120" stroke="#c9b780" strokeWidth="6"/></>}
  </svg>;
}

function MountainHarbour({ place, night }: { place: Place; night: boolean }) {
  return <>
    <defs>
      <linearGradient id="av-sky" x2="0" y2="1">
        <stop stopColor={night ? '#181a4a' : '#5fbfe8'}/>
        <stop offset=".4" stopColor={night ? '#62528b' : '#ffdb92'}/>
      </linearGradient>
      <linearGradient id="av-water" x2="0" y2="1"><stop stopColor={night ? '#47467c' : '#6fd5dc'}/><stop offset="1" stopColor="#204479"/></linearGradient>
      <radialGradient id="av-sunlight"><stop stopColor="#ffefab" stopOpacity=".86"/><stop offset="1" stopColor="#ffd78a" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="700" fill="url(#av-sky)"/>
    {night && Array.from({ length: 52 }, (_, i) => <circle key={i} cx={(i*177)%1200} cy={(i*41)%215} r={i%3+1} fill="#fff2c7"/>)}
    <g transform={place === 'workshop' ? 'translate(716 128)' : 'translate(917 94)'}>
      {!night && <circle r="200" fill="url(#av-sunlight)"/>}
      <circle r="56" fill="#fff7c5"/>
      {night && <circle cx="23" cy="-12" r="48" fill="#252452"/>}
    </g>
    <g className="av-clouds" fill="#fff8e4" opacity={night ? .12 : .74}>
      {[30,320,648,1050].map((x,i)=><path key={x} transform={`translate(${x} ${65+i%2*37})`} d="M-38 20h235q4-19-37-18-31-52-99-18Q20-8 16 6Z"/>)}
    </g>
    <g opacity={night ? .4 : 1}>
      <path d="M0 240 118 120 186 197 306 65 447 190 518 142 609 225 753 154 874 230 1003 127 1060 186 1200 83v231H0z" fill="#7396bd"/>
      {[118,306,518,753,1003].map((x,i)=><g key={x} transform={`translate(${x} ${[120,65,142,154,127][i]})`}>
        <path d="M0 0-61 67-24 51-4 59 8 39 42 52Z" fill="#ffeeda"/>
        <path d="M0 0 42 52 8 39-4 59Z" fill="#c6e1e4"/>
      </g>)}
      <path d="M0 289 65 232 143 248 282 198 473 292 589 276 718 223 811 227 946 245 1088 208 1200 235V320H0z" fill="#466584"/>
      <g fill="#304764">{Array.from({length:72},(_,i)=><path key={i} transform={`translate(${i*17} ${261+(i*17)%31})`} d="M0-38-9-17H-5L-15 0H-9L-18 17H18L9 0H15L5-17H9Z"/>)}</g>
    </g>
    <rect y="302" width="1200" height="398" fill="url(#av-water)"/>
    <g stroke="#c8fff2" strokeWidth="3" opacity=".52" fill="none">{Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${(i * 113) % 1150} ${318 + i * 7}q37 5 74 0t85 0`}/>)}</g>
    <g>{[5, 66, 133, 206, 341, 401, 469, 1020, 1090, 1151].map((x, i) => <g key={x} transform={`translate(${x} ${226 + i % 2 * 15})`}>
      <rect width="65" height="80" fill={night ? '#3d3867' : i%2 ? '#f0ac72' : '#f6d394'}/>
      <path d="M-7 0 31-35 72 0z" fill={i%2 ? '#ad5046' : '#344c70'}/>
      <path d="M8 17h12v18H8zM38 17h12v18H38zM26 53h15v28H26z" fill={night ? '#ffcc65' : '#345073'}/>
      <path d="M1 45h63" stroke="#ad7459" strokeWidth="3"/>
    </g>)}</g>
    <g transform="translate(742 259)"><path d="m0 39 74-7-13 22H14z" fill="#304f58"/><path d="M31 32V-54L65 18H31" fill="#f2ddb2" stroke="#7c7756" strokeWidth="2"/></g>
    <path d="M490 110q12-8 24 1 11-15 23-12M539 137q8-7 15 1 6-10 18-8" stroke="#3f4d61" strokeWidth="4" strokeLinecap="round" fill="none"/>
  </>;
}

function PersonFigure({ x, y, color = '#c96437', earmuffs = false, raised = false, captain = false, scale = 1.35 }: {
  x: number; y: number; color?: string; earmuffs?: boolean; raised?: boolean; captain?: boolean; scale?: number;
}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#293148" strokeWidth="2.6" strokeLinejoin="round">
    <ellipse cy="83" rx="34" ry="7" fill="#392940" stroke="none" opacity=".35"/>
    <path d="m-14 44-4 36h14l6-29 7 29h14l-8-36z" fill="#354a55"/>
    <path d="M-7 0h13v15h-13z" fill="#c58460"/>
    <path d="M-21 11-6 5 0 15 7 5 21 11 27 49h-54z" fill={color}/>
    <path d="M-17 16v27M17 16v27M-21 36h42" stroke="#fbe2a1" strokeWidth="4"/>
    <path d={raised ? 'M-19 19-36-11M20 20l23-32' : 'M-19 21-34 45M20 20l15 27'} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round"/>
    <g fill={captain ? '#bb7d57' : '#edb27e'}>
      <circle cx={raised ? -36 : -34} cy={raised ? -14 : 47} r="6"/>
      <circle cx={raised ? 44 : 36} cy={raised ? -14 : 48} r="6"/>
      <ellipse cy="-13" rx="19" ry="21"/>
    </g>
    <path d="M-20-17q2-25 19-23 20-2 21 23l-16-8z" fill="#45323e"/>
    <path d="M-11-13v3M2-13v3M-8-3l6 1" strokeLinecap="round"/>
    {earmuffs && <g fill="#f2b952"><path d="M-18-8v-12q17-29 37 0v12" fill="none"/><rect x="-24" y="-18" width="9" height="17" rx="3"/><rect x="14" y="-18" width="10" height="17" rx="3"/></g>}
    {captain && <g><path d="M-19-26Q-33-41-3-47T19-24Z" fill="#244b67"/><path d="M-23-26H18Q-8-13-23-26" fill="#d79f54"/><circle cy="-35" r="5" fill="#ffcf64"/></g>}
  </g>;
}

function Lantern({ x, y, lit = true, scale = 1, green = false }: { x: number; y: number; lit?: boolean; scale?: number; green?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-21-31q0-44 42 0" stroke="#a78b55" strokeWidth="5" fill="none"/>{lit && <circle r="85" fill={green ? '#90e8ac' : '#ffcf6a'} opacity=".12" className="av-lantern-glow"/>}<path d="m-27-31-9 73h72l-9-73z" fill="#c59d5c"/><path d="m-20-22-7 53h54l-7-53z" fill={lit ? green ? '#8ad899' : '#ffda88' : '#47645d'}/><path d="M-29-32h58M-37 43h74M-24-25v56M23-25v56" stroke="#605848" strokeWidth="7"/><path d="m0 30-10-9L0-9l11 30z" fill={lit ? green ? '#d7ffcc' : '#fff2c2' : '#748979'}/></g>;
}
function Ferry({ held, complete }: { held: boolean; complete: boolean }) {
  return <g className={complete ? 'av-ferry-leaving' : ''} transform="translate(740 402)">
    <ellipse cx="85" cy="186" rx="239" ry="29" fill="#2b6870" opacity=".38"/>
    <path d="m-166 55 423-15-47 114q-47 54-302 10z" fill="#315b61" stroke="#234950" strokeWidth="5"/>
    <path d="m-164 58 420-15-11 34-393 20z" fill="#d2ac6e"/>
    <path d="m-128 105 353-16-13 28-325 12z" fill="#406e70"/>
    <path d="M-34 40V-98h150l35 138z" fill="#e8d6aa"/>
    <path d="M-42-96h166l19-18H-46z" fill="#9f634b"/>
    <path d="M-16-76h40v52h-40zM48-76h42v52H48zM93-9h27v49H93z" fill="#496c6b"/>
    <path d="M21-116v-56" stroke="#58615a" strokeWidth="7"/>
    <path d="m23-172 76 14-76 16" fill={held ? '#bd653e' : '#e6c990'}/>
    {[-92, -4, 91, 170].map(x => <circle key={x} cx={x} cy="111" r="12" fill="#26484f" stroke="#9d9166" strokeWidth="5"/>)}
    <path d="m-135 48 21-51h70" fill="none" stroke="#7d7d61" strokeWidth="4"/>
  </g>;
}
function Winch({ working }: { working: boolean }) {
  return <g transform="translate(335 447)">
    <rect x="-52" y="-12" width="114" height="53" rx="5" fill="#52627b" stroke="#302c45" strokeWidth="6"/>
    <g transform="translate(-22 -13)">
      <g className={working ? 'av-spin' : ''}>
        <circle r="41" fill="#7e91a7" stroke="#283549" strokeWidth="8"/>
        <path d="M0-39v78M-39 0H39M-27-27l54 54M-27 27l54-54" stroke="#485775" strokeWidth="6"/>
        <circle r="14" fill="#eac077" stroke="#29394a" strokeWidth="5"/>
      </g>
    </g>
    <path d="M49 0 81-75" stroke="#202e53" strokeWidth="8"/>
    <circle cx="81" cy="-75" r="11" fill="#b74231" stroke="#412d33" strokeWidth="4"/>
  </g>;
}

type Night = ReturnType<typeof nightWatch>;

function Bench({ state, night, running }: { state: Chapter; night: Night | null; running: boolean }) {
  const report = night ?? state.trial;
  const held = !!report?.acted;
  const called = !!report?.noticed;
  const lit = state.device === 'beacon';
  const lightBlocked = night && lit && !night.clear;
  return <>
    <path d="M0 355H531L680 589H0Z" fill="url(#av-wood)" stroke="#ffcf84" strokeWidth="9"/>
    <path d="M0 591H685V638H0Z" fill="#763e35"/>
    <path d="M0 429H578M0 521H629M223 358l-19 235" fill="none" stroke="#a15035" strokeWidth="4"/>
    <g transform="translate(150 281)">
      <ellipse cy="144" rx="117" ry="22" fill="#4d2e44" opacity=".4"/>
      <path d="M-26 90-37 141M26 90l11 51M57 28Q210 186 285 68" stroke="#503a45" strokeWidth="12" fill="none"/>
      <rect x="-78" y="-106" width="156" height="205" rx="12" fill="#32547a" stroke="#e5af66" strokeWidth="8"/>
      <circle cy="-46" r="37" fill={report ? '#8fffc2' : '#52617a'} stroke="#f2cf87" strokeWidth="5"/>
      {report && <path d="m-17-44 10 12 23-26" stroke="#185450" strokeWidth="7" fill="none" strokeLinecap="round"/>}
      <path d="M-43 10h86M-43 33h86M-43 56h86" stroke="#191f36" strokeWidth="11" strokeLinecap="round"/>
    </g>
    {lit ? <Lantern x={411} y={335} scale={2} lit={!!report}/>
      : state.device === 'bell' ? <g transform="translate(412 345)"><path d="M-75 68V-107H80V68M-89-107H95" fill="none" stroke="#663e30" strokeWidth="17"/><path d="M-19-91h44l23 109h-90z" fill="#ecae4f"/><path d="M-50 20h108" stroke="#ffce6d" strokeWidth="13"/>{report && <path d="M-94-64q-27 36 0 60M102-64q27 36 0 60" stroke="#fff7a1" strokeWidth="7" fill="none" className="av-sound-waves"/>}</g>
        : !night && <PersonFigure x={410} y={318} color="#e79b43" raised={called}/>}
    <g className={night && !night.clear ? 'av-stack' : 'av-stack av-stack-moved'} opacity={night ? 1 : 0}>
      {[0,1].map(i=><g key={i} transform={`translate(530 ${246+i*125})`} stroke="#63384d" strokeWidth="6">
        <path d="M0 0h140v125H0Z" fill="#b6653f"/>
        <path d="M10 9h120v106H10ZM10 9l120 106M10 115 130 9" stroke="#eeba69" fill="none" strokeWidth="9"/>
      </g>)}
    </g>
    {night?.staffed && <PersonFigure x={lit ? 299 : 739} y={lit ? 332 : 405} color="#e79b43" raised={called}/>}
    {report && (called || lightBlocked) && <path className="av-ray" d={lightBlocked ? 'M477 335L530 338' : night && !lit ? 'M772 341L831 367' : 'M477 301L831 367'} stroke="#ffef81" strokeWidth="8" strokeDasharray="22 14" fill="none"/>}
    {night && !lit && !night.staffed && <path d="M322 430l31-91 49-25q-53-98 6-103 57 7 10 103l55 25 29 91Z" stroke="#fff6e1" fill="#3e4567" fillOpacity=".6" strokeWidth="6" strokeDasharray="9 9"/>}
    <PersonFigure x={862} y={403} earmuffs raised={held}/>
    <PersonFigure x={990} y={387} color="#456c91" earmuffs raised={held}/>
    <PersonFigure x={1117} y={432} color="#2b647e" captain raised={held}/>
    {report && <ResponseMark held={held} noticed={called}/>}
    {running && <g className="av-message-sparks" fill="#fff8b4"><circle cx="238" cy="245" r="9"/><circle cx="275" cy="274" r="7"/><circle cx="314" cy="307" r="6"/></g>}
  </>;
}

function ResponseMark({ held, noticed }: { held: boolean; noticed: boolean }) {
  return <g transform="translate(908 241)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-57-46H57Q74-46 74-24V28Q74 46 57 46H10L-19 78V46H-57Q-74 46-74 28V-24Q-74-46-57-46" fill="#fff9dc" stroke="#382e49"/>
    {held ? <path d="m-27 0 17 21 37-43" fill="none" stroke="#354986" strokeWidth="12"/>
      : noticed ? <g stroke="#89412f" fill="none"><path d="M-47 0Q-18-35 10 0-18 35-47 0"/><circle cx="-19" r="7"/><path d="M26-14q8-18 20-4t-9 20v6M37 24v1"/></g>
        : <path d="M-24-24l48 48M-24 24l48-48" stroke="#98292b" strokeWidth="11"/>}
  </g>;
}

export function SceneArt({ state, running, night = null }: { state: Chapter; running: boolean; night?: Night | null }) {
  const p = state.place;
  return <svg className={`av-scene-art ${running ? 'av-is-running' : ''}`} viewBox="0 0 1200 700" aria-hidden="true">
    <defs>
      <linearGradient id="av-wood" x2="0" y2="1"><stop stopColor="#edb86b"/><stop offset="1" stopColor="#ad5945"/></linearGradient>
      <linearGradient id="av-deck" x2="0" y2="1"><stop stopColor={night ? '#4c4668' : '#ce8a59'}/><stop offset="1" stopColor={night ? '#2b2544' : '#84514a'}/></linearGradient>
    </defs>
    <MountainHarbour place={p} night={!!night}/>
    {p === 'workshop' ? <LanternHouse clues={state.clues}/> : <>
      <g transform="translate(-20 -20) scale(1 .77)">
        <Ferry held={p === 'bench' && !!(night ?? state.trial)?.acted} complete={state.complete}/>
      </g>
      <path d="M0 363 1200 439V700H0Z" fill="url(#av-deck)" stroke="#f4cb86" strokeWidth="10"/>
      <path d="M0 418 1200 501M0 511 1200 574M0 612 1200 673M154 378 52 700M530 402 519 700M878 422 962 700M1116 432 1212 661" stroke="#582b40" strokeWidth="4" opacity=".68"/>
      {p === 'quay' ? <>
        <g transform="translate(158 284)">
          <path d="M-89 143V-54h173v197M-103-54H97" fill="none" stroke="#633d36" strokeWidth="19"/>
          <path d="M-26-46h51l25 93h-98z" fill="#f6bd48" stroke="#8d5028" strokeWidth="5"/>
          <path d="M-48 45H50" stroke="#ffdb79" strokeWidth="14"/>
          <circle cy="108" r="24" fill={state.observed ? '#87ffc0' : '#566578'} stroke="#f7d698" strokeWidth="8"/>
          {state.observed && <path d="M-71-20q-24 33 0 65M70-20q24 33 0 65M-112-39q-41 49 0 105M106-39q41 49 0 105" stroke="#fff694" strokeWidth="7" fill="none" className="av-sound-waves"/>}
        </g>
        <Winch working={running}/>
        <g className={running ? 'av-working' : ''}><PersonFigure x={479} y={375} earmuffs/><PersonFigure x={604} y={350} color="#485f88" earmuffs/></g>
        <PersonFigure x={932} y={372} color="#235a74" captain scale={1.85}/>
      </> : <Bench state={state} night={night} running={running}/>}
    </>}
  </svg>;
}
