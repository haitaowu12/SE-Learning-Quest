import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { canFinish, canLeaveWorkshop, canRepair, dispatch, freshSave, objective, parseChapterSave, replay, saveKey } from './model.ts';
import type { Action, Chapter, ChapterSave, Claim, Clue, Device, Meaning, Place } from './model.ts';
import { equipment, evidence, people, places } from './story.ts';
import type { Person } from './story.ts';
import { Icon, Portrait, SceneArt } from './Art.tsx';
import { prepareCrossing } from './crossing.ts';
import { recallInTab, rememberInTab } from './tab-memory.ts';
import { nightWatch } from './night-watch.ts';
import type { NightChange } from './night-watch.ts';
import { SignalTrace } from './SignalTrace.tsx';
import './adventure.css';
import './opening.css';

type Speech = { person: Person; title: string; text: string };
const intro: Speech = {
  person: 'pip', title: 'Where did Sera go?',
  text: '“Iona, your mentor left two clues. Her lamp is still green and there’s a message in the crystal.”',
};
const hotspots: Record<Place, { clue: Clue; name: string; x: number }[]> = {
  workshop: [
    { clue: 'lamp', name: 'Inspect lamp', x: 19 },
    { clue: 'crystal', name: 'Play crystal', x: 50 },
    { clue: 'ledger', name: 'Read ledger', x: 80 },
  ],
  quay: [
    { clue: 'receiver', name: 'Receiver', x: 15 },
    { clue: 'crew', name: 'Observe crew', x: 46 },
    { clue: 'mara', name: 'Talk to Mara', x: 78 },
  ],
  bench: [],
};
function restoredSpeech(saved: ChapterSave): Speech {
  const state = replay(saved);
  if (state.complete) return { person: 'mara', title: 'Welcome back, keeper', text: objective(state) };
  const last = saved.actions.at(-1);
  if (last?.type === 'inspect') return evidence[last.clue];
  if (state.place === 'workshop') return intro;
  return { person: 'mara', title: 'Your watch awaits', text: objective(state) };
}
function download(raw: string, name: string): void {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function load(): { save: ChapterSave; raw: string | null; notice: string; blocked: boolean } {
  let raw: string | null = null;
  const remembered = recallInTab<ChapterSave>(saveKey(location.pathname));
  try {
    raw = localStorage.getItem(saveKey(location.pathname));
    if (remembered) return remembered.raw === raw ? remembered : { ...remembered, blocked: true, notice: 'Another tab changed this chapter while you were away. Export this tab or load the stored chapter before saving again.' };
    return { save: raw !== null ? parseChapterSave(raw) : freshSave(), raw, notice: '', blocked: false };
  }
  catch (error) { return { save: remembered?.save ?? freshSave(), raw: remembered?.raw ?? raw, notice: raw === null ? 'Storage is unavailable. You can play here and export your journey before reloading or closing this tab.' : `Your saved chapter is preserved but could not be read. ${error instanceof Error ? error.message : ''} Open Save & settings to recover it.`, blocked: true }; }
}

export default function AdventureApp() {
  const [initial] = useState(load);
  const [save, setSave] = useState(initial.save);
  const [notice, setNotice] = useState(initial.notice);
  const raw = useRef(initial.raw);
  const blocked = useRef(initial.blocked);
  const key = useRef(saveKey(location.pathname));
  const [speech, setSpeech] = useState<Speech>(() => restoredSpeech(initial.save));
  const [practice, setPractice] = useState<NightChange | null>(null);
  const practiceRef = useRef<HTMLButtonElement>(null);
  const ledgerRef = useRef<HTMLHeadingElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const [modal, setModal] = useState<'journal' | 'settings' | null>(null);
  const [pending, setPending] = useState<ChapterSave | null>(null);
  const [resetting, setResetting] = useState(false);
  const [selected, setSelected] = useState<Clue | null>(null);
  const [running, setRunning] = useState(false);
  const speechRef = useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const state = replay(save);
  const chapter = places[state.place];
  const night = practice !== null && state.place === 'bench' && state.trial?.acted
    ? nightWatch(state.trial, practice) : null;
  const report = night ?? (state.place === 'bench' ? state.trial : null);
  const progress = state.complete ? 3 : canRepair(state) ? 2 : canLeaveWorkshop(state) ? 1 : 0;
  const isReduced = () => save.settings.lessMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => { rememberInTab(key.current, { save, raw: raw.current, blocked: blocked.current, notice }); }, [save, notice]);

  useEffect(() => {
    const listener = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && (event.key === key.current || event.key === null) && event.newValue !== raw.current) {
        blocked.current = true;
        setNotice('Another tab changed this chapter. Saving is paused. Export this tab or load the stored chapter in Save & settings.');
      }
    };
    window.addEventListener('storage', listener);
    return () => { window.removeEventListener('storage', listener); if (timer.current) clearTimeout(timer.current); };
  }, []);

  function update(next: ChapterSave, replace = false): void {
    setSave(next);
    try {
      if (replace) { raw.current = localStorage.getItem(key.current); blocked.current = false; }
      if (blocked.current) return;
      if (localStorage.getItem(key.current) !== raw.current) {
        blocked.current = true; setNotice('Another tab changed this chapter. Export this tab or load the stored chapter in Save & settings.'); return;
      }
      const text = JSON.stringify(next); localStorage.setItem(key.current, text); raw.current = text; setNotice('');
    } catch { blocked.current = true; setNotice('This journey is in memory. Export it before closing the tab; browser storage could not save it.'); }
  }
  function say(next: Speech, focus = true): void {
    setSpeech(next);
    if (focus) requestAnimationFrame(() => speechRef.current?.focus({ preventScroll: false }));
  }
  function act(action: Action): boolean {
    try { update(dispatch(save, action)); return true; }
    catch (error) { say({ person: 'pip', title: 'Take another look', text: error instanceof Error ? error.message : 'That action is not available here.' }); return false; }
  }
  function inspect(clue: Clue): void { if (act({ type: 'inspect', clue })) { const found = evidence[clue]; say({ person: found.person, title: found.title, text: found.text }); } }
  function travel(place: Place): void {
    if (!act({ type: 'travel', place })) return;
    setSelected(null);
    say(place === 'quay' ? { person: 'mara', title: 'You came from Sera’s?', text: '“Then come look at our warning station. My crew were still loading when the storm hit.”' } : place === 'bench' ? { person: 'mara', title: 'Help us hold the ferry', text: '“Give us a cue we can notice. What should we do when it arrives?”' } : intro, false);
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    requestAnimationFrame(() => {
      stageRef.current?.focus({ preventScroll: true });
      stageRef.current?.closest('.adventure')?.scrollTo(0, 0);
    });
  }
  function animate(): void {
    if (timer.current) clearTimeout(timer.current);
    if (isReduced()) { setRunning(false); return; }
    setRunning(true); timer.current = setTimeout(() => setRunning(false), 950);
  }
  function revealScene() {
    requestAnimationFrame(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      const bounds = scene.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > window.innerHeight)
        scene.scrollIntoView({ block: 'start' });
    });
  }
  function test(): void {
    // Replaying the same run is a visual replay. Changing a tool or a
    // briefing already invalidates both the observation and its pins.
    if ((state.place === 'quay' || !state.trial) && !act({ type: state.place === 'quay' ? 'observe' : 'test' })) return;
    animate();
    setSelected(null);
    let next: Speech;
    if (state.place === 'quay') next = { person: 'mara', title: 'The lamp lit. The crew kept loading.', text: '“The bell rang. Why didn’t anyone stop? Look at where they work.”' };
    else if (state.device === 'bell') next = { person: 'mara', title: 'The lamp lit. The crew kept loading.', text: '“They can’t hear the bell over the winch with those ear defenders on.”' };
    else if (state.meaning !== 'hold') next = { person: 'mara', title: 'They noticed. They did not hold the ferry.', text: '“They saw the signal. Did we agree what it meant?”' };
    else next = { person: 'mara', title: 'The ferry is held.', text: state.device === 'beacon' ? '“They saw the lantern and stopped loading. Can they still see it after dark?”' : '“The lookout got through. Who covers that post when the shift ends?”' };
    say(next, false);
    revealScene();
  }
  function equip(device: Device): void {
    if (!act({ type: 'equip', device })) return;
    setSelected(null);
    say({ person: 'pip', title: equipment[device].name, text: equipment[device].detail }, false);
  }
  function brief(meaning: Meaning): void {
    if (!act({ type: 'brief', meaning })) return;
    setSelected(null);
    say({ person: 'mara', title: meaning === 'hold' ? 'Hold departures' : 'Await instructions', text: meaning === 'hold' ? '“Stop loading and hold the ferry when you notice the signal.”' : '“When you notice the signal, wait for another order.”' }, false);
  }
  function changeShift(change: NightChange | null) {
    setPractice(change);
    setSelected(null);
    if (change === null || practice === null)
      requestAnimationFrame(() => practiceRef.current?.focus({ preventScroll: true }));
    revealScene();
  }
  function replaceChapter(next: ChapterSave) {
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    setPractice(null);
    setPending(null);
    setResetting(false);
    setSelected(null);
    setModal(null);
    update(next, true);
    say(restoredSpeech(next), false);
    requestAnimationFrame(() => stageRef.current?.focus());
  }
  function pin(claim: Claim): void {
    if (!selected) { say({ person: 'pip', title: 'Choose a record first', text: 'Select the Tower log or Quay rehearsal card below the scene. Then place it beside the claim it supports.' }); return; }
    if (act({ type: 'pin', claim, clue: selected })) { setSelected(null); say({ person: 'pip', title: 'A record with a clear purpose', text: claim === 'sent' ? 'The tower log records transmission. It does not show how people responded.' : 'The quay rehearsal records what this crew did with this setup. Other quays and storm conditions remain untested.' }, false); }
  }
  function importFile(file?: File): void {
    if (!file) return;
    if (file.size > 250_000) { setNotice('This file exceeds the 250 KB limit.'); return; }
    file.text().then(text => setPending(parseChapterSave(text))).catch(error => setNotice(error instanceof Error ? error.message : 'The save could not be read.'));
  }

  return <div className={`adventure av-opening ${save.settings.lessMotion ? 'av-less-motion' : ''} ${save.settings.largeText ? 'av-large-text' : ''}`}>
    <a className="av-skip" href="#adventure" onClick={e => { e.preventDefault(); stageRef.current?.focus(); }}>Skip to the scene</a>
    <header className="av-header"><a className="av-brand" href="#adventure"><Icon name="star"/><span>ASTERFALL<small>THE LAST RELAY</small></span></a><span className="av-preview">Chapter one · The missing keeper</span><nav aria-label="Journey tools"><button aria-label="Journal" onClick={() => setModal('journal')}><Icon name="book"/><span>Journal</span></button><button aria-label="Save & settings" onClick={() => setModal('settings')}><Icon name="settings"/><span>Save & settings</span></button><a href="#classic">Classic</a></nav></header>
    {notice && <div className="av-notice" role="alert"><span>{notice}</span><button onClick={() => setModal('settings')}>Save & recovery</button></div>}
    <main className="av-main">
      <div className="av-title-row">
        <div><h1 ref={stageRef} tabIndex={-1}>{chapter.name}</h1><p className="av-intro">{chapter.intro}</p></div>
        <div className="av-party" aria-label="Your party">
          <Portrait person="iona"/><Portrait person="pip"/>{state.clues.includes('mara') && <Portrait person="mara"/>}
          <span><strong>Iona &amp; {state.clues.includes('mara') ? 'crew' : 'Pip'}</strong>{progress} / 3 story steps</span>
        </div>
      </div>
      <div className="av-spread">
        <section className="av-scene" ref={sceneRef} aria-label={`${chapter.name} interactive scene`}>
          <div className="av-scene-canvas" key={state.place}>
            <SceneArt state={state} running={running} night={night}/>
            {hotspots[state.place].map(h => <button key={h.clue} data-clue={h.clue}
              className="av-target" style={{ '--x': `${h.x}%` } as CSSProperties}
              aria-label={h.name} aria-description={state.clues.includes(h.clue) ? 'In your satchel' : undefined}
              onClick={() => inspect(h.clue)}>
              <span>{state.clues.includes(h.clue) && <Icon name="check"/>}{h.name}</span>
            </button>)}
            {night && <div role="group" aria-label="Change one condition" className="av-night-actions">
              <button ref={practiceRef} className="av-target" aria-pressed={practice === 'relief'} onClick={() => changeShift('relief')}>
                <span>Send relief</span>
              </button>
              <button className="av-target" aria-pressed={practice === 'move'} onClick={() => changeShift('move')}>
                <span>Move crates</span>
              </button>
            </div>}
            {state.place === 'bench' && <span className={night ? 'av-shift av-at-night' : 'av-shift'}>{night ? 'Night practice' : 'Day rehearsal'} · {state.device === 'beacon' ? 'Lantern' : state.device === 'bell' ? 'Bell' : 'Lookout'}</span>}
          </div>
          {report && <section aria-label={night ? 'Practice observations' : 'Rehearsal observations'} className={running ? 'av-result av-tracing' : 'av-result'} aria-live="polite">
            <SignalTrace opening reading={{ received: true, noticed: report.noticed, acted: report.acted }}/>
          </section>}
          {state.place === 'quay' && <div className="av-bell">
            <button className="av-button" onClick={test} disabled={running}><Icon name="bell"/>{state.observed ? 'Try the old bell again' : 'Try the old bell'}</button>
            <span>{state.observed ? 'Receiver lit · Crew kept loading' : 'Watch the crew when the bell rings.'}</span>
          </div>}
        </section>
        <aside className="av-brief">
          {night ? <>
            <p className="av-kicker">EXTRA PRACTICE · LOWER QUAY</p>
            <h2>What changed at dusk?</h2>
            <p role="status">{night.message}</p>
            <p className="av-scope">Make one change on the quay. Each try starts at dusk. Only the day rehearsal goes in Mara’s ledger.</p>
            <button className="av-button" onClick={() => changeShift('none')}>Reset night shift</button>
            <button className="av-button av-primary" onClick={() => changeShift(null)}>Return to the day rehearsal</button>
          </> : <>
            <section className="av-dialogue" aria-label="Companion dialogue" aria-live="polite">
              <Portrait person={speech.person}/>
              <div>
                <strong>{people[speech.person].name}{speech.person === 'sera' && ' · Recording'}</strong>
                <h2 tabIndex={-1} ref={speechRef}>{speech.title}</h2>
                <p>{speech.text}</p>
              </div>
            </section>
            {state.place === 'bench' && !state.complete && <SceneTools state={state} running={running} onEquip={equip} onBrief={brief} onTest={test}/>}
            {!state.complete && state.place !== 'bench' && <section className="av-task" aria-label="Current objective">
              <Icon name="star"/><strong>{objective(state)}</strong>
            </section>}
            {state.complete ? <section className="av-departure">
              <p className="av-kicker">MARA JOINS YOUR CREW</p>
              <h2>A token for the next crossing</h2>
              <p>“Sera took the early ferry to the Brass Quarter. Come on, I’ll take you there.”</p>
              <a className="av-button av-primary" data-continue-council href="#adventure/council" onClick={() => prepareCrossing(save)}>Take Mara’s ferry</a>
              <button className="av-text-button" onClick={() => setModal('journal')}>Open your chapter journal</button>
            </section> : state.place === 'workshop' ?
              <button className="av-button av-primary" disabled={!canLeaveWorkshop(state)} onClick={() => travel('quay')}>Go to Lower Quay</button>
            : state.place === 'quay' ?
              <button className="av-button av-primary" disabled={!canRepair(state)} onClick={() => travel('bench')}>Visit the warning station</button>
            : state.trial?.acted && <div className="av-next">
              <button className="av-button av-primary" onClick={() => {
                ledgerRef.current?.scrollIntoView({ block: 'start' });
                ledgerRef.current?.focus({ preventScroll: true });
              }}>Open day ledger</button>
              <button ref={practiceRef} className="av-button" onClick={() => changeShift('none')}>Try the night shift</button>
            </div>}
            {!state.complete && <div className="av-brief-links">
              <button className="av-text-button" onClick={() => say({ person: 'pip', title: 'A nudge from Pip', text: state.place === 'workshop' ? 'Look at the lamp and crystal on the table. The ledger is an extra clue.' : state.place === 'quay' ? 'Talk to Mara, ring the bell and watch the crew at work.' : !state.trial?.acted ? 'Getting attention and knowing what to do are separate steps. Try changing just one.' : 'Match the tower log to what the lamp reports. Only the quay rehearsal records what the crew did.' })}>Ask Pip for a nudge</button>
              {state.place !== 'workshop' && <button className="av-text-button" onClick={() => travel(state.place === 'bench' ? 'quay' : 'workshop')}>{state.place === 'bench' ? 'Back to the quay' : 'Lantern house'}</button>}
            </div>}
          </>}
        </aside>
        {state.place === 'bench' && state.trial?.acted && !state.complete && !night && <section className="av-evidence-board" aria-label="Finish the ledger">
          <h2 ref={ledgerRef} tabIndex={-1}>Mara’s day watch ledger</h2>
          <p>Select a record, then the claim it supports. The rehearsal covers this crew in daylight.</p>
          <div className="av-evidence-cards">{(['lamp', 'trial'] as Clue[]).map(id =>
            <button key={id} data-evidence={id} aria-pressed={selected === id} onClick={() => setSelected(id)}>
              <Icon name={evidence[id].icon}/><span><strong>{evidence[id].title}</strong><small>{evidence[id].source}</small></span>
            </button>)}</div>
          <div className="av-claims">{(['sent', 'acted'] as Claim[]).map(claim =>
            <button key={claim} data-claim-slot={claim} onClick={() => pin(claim)}>
              <span>{claim === 'sent' ? 'The tower sent the message' : 'This crew could hold the ferry'}</span>
              <strong>{state.pins[claim] ? `✓ ${evidence[state.pins[claim]!].title}` : '＋ Place selected record'}</strong>
            </button>)}</div>
          <button data-finish className="av-button av-primary" disabled={!canFinish(state) || running} onClick={() => {
            if (act({ type: 'finish' })) {
              say({ person: 'mara', title: 'I’ll keep the next watch', text: state.device === 'beacon' ? '“I’ll check the sightline to the lantern before each shift.”' : '“I’ll have someone relieve the lookout at each shift change.”' });
            }
          }}>Hand over to Mara</button>
        </section>}
      </div>
      {!night && <>
        <section className="av-satchel" aria-label="Your evidence satchel"><h2><Icon name="book"/>In your satchel <span>{state.clues.length}</span></h2>{state.clues.length ? <div>{state.clues.map(id => <button key={id} onClick={() => { const e = evidence[id]; say({ person: e.person, title: e.title, text: id === 'trial' && state.trial ? `${state.trial.acted ? 'The crew held the ferry.' : 'The crew did not hold the ferry.'} ${e.text}` : e.text }); }}><Icon name={evidence[id].icon}/><span>{evidence[id].title}</span></button>)}</div> : <p>Your first discovery will appear here.</p>}</section>
      </>}
      <nav className="av-exits" aria-label="Other games"><a href="#breakwater">Breakwater</a><a href="#skyline">Skyline</a></nav>
    </main>
    {modal && <Modal title={modal === 'journal' ? 'Your chapter journal' : 'Save & settings'} onClose={() => { setModal(null); setPending(null); setResetting(false); }}>
      {modal === 'journal' ? <><p>Your own discoveries and observations. This is one illustrated chapter, adapted from the opening of Classic.</p>{state.clues.map(id => <article className="av-journal-entry" key={id}><Icon name={evidence[id].icon}/><div><h3>{evidence[id].title}</h3><small>{evidence[id].source}</small><p>{id === 'trial' && state.trial ? `${state.trial.acted ? 'Crew held the ferry.' : 'Crew did not hold the ferry.'} ` : ''}{evidence[id].text}</p></div></article>)}{!state.clues.length && <p>Inspect a marked object to start your record.</p>}<details><summary>The systems ideas beneath the story</summary><p>A transmitter result and an outcome for people are different observations. Investigating both helps define the service’s boundary. Watching and consulting users reveals reception and interpretation needs. A rehearsal supplies evidence for the configuration and conditions it actually exercised.</p><p>This chapter does not verify the full Classic 90-second, all-quay storm requirement or certify engineering competence.</p></details></>
        : <><p>{blocked.current ? 'Saving is paused. Export this tab to preserve its progress.' : 'Your chapter saves on this device. Classic uses a separate save.'}</p><label className="av-setting"><input type="checkbox" checked={save.settings.lessMotion} onChange={e => update({ ...save, settings: { ...save.settings, lessMotion: e.target.checked } })}/> Reduce motion</label><label className="av-setting"><input type="checkbox" checked={save.settings.largeText} onChange={e => update({ ...save, settings: { ...save.settings, largeText: e.target.checked } })}/> Larger text</label><div className="av-save-actions"><button className="av-button" onClick={() => download(JSON.stringify(save, null, 2), 'asterfall-illustrated-chapter.json')}>Export chapter</button><label className="av-import-label">Import chapter<input aria-label="Import chapter" type="file" accept="application/json,.json" onChange={e => { importFile(e.target.files?.[0]); e.target.value = ''; }}/></label><button className="av-button" onClick={() => { try { const text = localStorage.getItem(key.current); const stored = text === null ? freshSave() : parseChapterSave(text); setPending(stored); } catch (e) { setNotice(e instanceof Error ? e.message : 'The saved chapter could not be read.'); } }}>Load stored chapter</button>{raw.current !== null && <button className="av-button" onClick={() => download(raw.current!, 'asterfall-illustrated-original.json')}>Export original stored copy</button>}</div>{pending && <section className="av-confirm" aria-label="Replace chapter confirmation"><h3>Replace this chapter?</h3><p>The imported or stored copy will replace this tab’s progress. Export first to keep both.</p><button className="av-button av-primary" onClick={() => { replaceChapter(pending); }}>Replace chapter</button><button className="av-button" onClick={() => setPending(null)}>Cancel replacement</button></section>}{resetting ? <section className="av-confirm" aria-label="Restart confirmation"><h3>Start this chapter again?</h3><p>Only this illustrated chapter is replaced. Classic and other games are untouched.</p><button className="av-button" onClick={() => { replaceChapter({ ...freshSave(), settings: save.settings }); }}>Confirm new chapter</button><button className="av-button" onClick={() => setResetting(false)}>Keep playing</button></section> : <button className="av-text-button" onClick={() => setResetting(true)}>Start chapter again</button>}</>}
    </Modal>}
  </div>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return <dialog className="av-modal" ref={ref} aria-labelledby="av-modal-title" onCancel={e => { e.preventDefault(); onClose(); }}><header><h2 id="av-modal-title">{title}</h2><button autoFocus onClick={onClose} aria-label="Close dialog"><Icon name="close"/></button></header>{children}</dialog>;
}

function SceneTools({ state, running, onEquip, onBrief, onTest }: { state: Chapter; running: boolean; onEquip: (device: Device) => void; onBrief: (meaning: Meaning) => void; onTest: () => void }) {
  return <section className="av-tools" aria-label="Warning tools">
    <h2>Choose a warning</h2>
    <div className="av-choices">{(Object.keys(equipment) as Device[]).map(device =>
      <button key={device} data-device={device} aria-pressed={state.device === device} onClick={() => onEquip(device)} disabled={running}>
        <Icon name={equipment[device].icon}/><strong>{device === 'bell' ? 'Bell' : device === 'beacon' ? 'Lantern' : 'Lookout'}</strong>
      </button>)}</div>
    <h2>Agree the signal</h2>
    <div className="av-choices">
      <button data-meaning="hold" aria-pressed={state.meaning === 'hold'} onClick={() => onBrief('hold')} disabled={running}>
        <Icon name="hand"/><strong>Hold departures</strong>
      </button>
      <button data-meaning="wait" aria-pressed={state.meaning === 'wait'} onClick={() => onBrief('wait')} disabled={running}>
        <Icon name="clock"/><strong>Await instructions</strong>
      </button>
    </div>
    <button data-rehearse className={state.trial?.acted ? "av-button" : "av-button av-primary"} onClick={onTest} disabled={running}>
      <Icon name="flag"/>{running ? 'Rehearsing…' : state.trial ? 'Replay rehearsal' : 'Rehearse with the crew'}
    </button>
  </section>;
}
