import { useState } from 'react';
import { serve, deadline, target } from './serviceTrial.ts';
import type { ServicePlan } from './serviceTrial.ts';

const baseline: ServicePlan = { people: 6, fast: false, stocked: false };
const pct = (t: number) => (100 * t / 480) + '%';
const duration = (t: number) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2,'0');
const names = ['Ali', 'Jo', 'Kai', 'Rae', 'Lou', 'Sam', 'Nia', 'Ben'];

function Cup() {
  return <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" fill="currentColor"/>
    <path d="M16 8h3a3 3 0 1 1 0 6h-3M2 22h17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

export function MorningRush() {
  const [plan, setPlan] = useState(baseline);
  const { cups, mean, onTime, brew, pause } = serve(plan);
  const meets = mean <= target;
  const late = plan.people - onTime;
  const message = late === 0
    ? plan.people === 6
      ? 'Everyone made it. Add two people to test your margin.'
      : 'All eight cups made the meeting. One rush still leaves the five-day pilot to run.'
    : meets
      ? 'The average passes, yet ' + new Intl.ListFormat('en').format(names.slice(onTime, plan.people)) + ' miss the meeting.'
      : pause ? 'The machine sits idle for two minutes after Jo while the office finds more cups.' :
      'The counter stays busy, but the queue outlasts the meeting deadline.';
  return <section className="rush" aria-label="Morning rush">
    <div className="rush-brief">
      <span className="quest-kicker">Service trial · 08:56</span>
      <h2>Four minutes to standup</h2>
      <p>Everyone arrives together. Get coffee into every hand by 09:00 and keep the average wait at three minutes or less.</p>
      <div className="rush-levers">
        <button aria-pressed={plan.fast} onClick={() => setPlan({...plan, fast: !plan.fast})}>
          <strong>Faster brewer</strong><span>{brew} s per cup</span>
        </button>
        <button aria-pressed={plan.stocked} onClick={() => setPlan({...plan, stocked: !plan.stocked})}>
          <strong>Pre-stock cups</strong><span>{pause ? '2 min refill' : 'No refill'}</span>
        </button>
        <button aria-pressed={plan.people === 8} onClick={() => setPlan({...plan, people: plan.people === 6 ? 8 : 6})}>
          <strong>Rush of eight</strong><span>{plan.people} in line</span>
        </button>
      </div>
    </div>
    <div className="rush-plot">
      <div className="rush-scale" aria-hidden="true"><span>08:56</span><strong>09:00</strong><span>09:04</span></div>
      <ol aria-label="Wait from arrival to cup in hand">
        {cups.map((time,i) => <li key={names[i]} data-late={time > deadline}>
          <span>{names[i]}</span>
          <div className="rush-track" aria-hidden="true">
            <i className="rush-time" style={{width:pct(time)}}/>
            {pause !== 0 && i > 1 && <i className="rush-gap" style={{left:pct(2 * brew), width:pct(pause)}}/>}
            <i className="rush-brew" style={{left:pct(time - brew), width:pct(brew)}}/>
            <i className="rush-serve" style={{left:pct(time)}}><Cup/></i>
          </div>
          <span aria-label={time + ' seconds, ' + (time > deadline ? 'late' : 'on time')}>{duration(time)}</span>
        </li>)}
      </ol>
      <div className="rush-key"><span>In line</span><span>Brewing</span>{pause > 0 && <span>Refill</span>}</div>
    </div>
    <div className="rush-result" role="status">
      <strong>{mean} s average · {meets ? 'Pass' : 'Over 180 s'}</strong>
      <strong>{onTime}/{plan.people} on time</strong>
      <span>{message}</span>
    </div>
  </section>;
}
