import { useEffect, useState } from 'react';
import type { CoffeeLabUnit } from '../types/index.ts';

type Ready = { onReadyChange: (ready: boolean) => void };
type SortingBoard = {
  prompt: string;
  options: string[];
  rows: [fact: string, answer: string, clue: string][];
};
const boards: Record<string, SortingBoard> = {
  sort: {
    prompt: 'Draw the boundary around the office service and its routines. Treat users and outside approvals as external actors.',
    options: ['System element', 'External actor', 'Measure', 'Assumption'],
    rows: [
      ['Coffee machine', 'System element', 'The team can replace this equipment.'],
      ['Employees', 'External actor', 'They use the service and tell you what they need.'],
      ['Finance approval', 'External actor', 'Finance controls the budget from outside the service.'],
      ['Cleaning routine', 'System element', 'A routine the service team designs counts as part of the system.'],
      ['Peak wait time', 'Measure', 'A stopwatch can capture this outcome.'],
      ['Vendor support', 'External actor', 'The team can request help but cannot direct the supplier.'],
      ['Morning demand stays stable', 'Assumption', 'A rush of eight could disprove this prediction.'],
    ],
  },
  allocate: {
    prompt: 'Rebuild the two-station plan. Office staff manage supplies, Facilities inspects the work area and the vendor covers repairs.',
    options: ['Vendor', 'Machine', 'Facilities', 'Office admin'],
    rows: [
      ['Brew', 'Machine', 'Which item actually dispenses a drink?'],
      ['Restock', 'Office admin', 'Who orders supplies for both stations?'],
      ['Clean', 'Facilities', 'The work area needs an inspection after cleaning.'],
      ['Fault response', 'Vendor', 'Repair time belongs to the contracted support service.'],
    ],
  },
  audit: {
    prompt: 'Choose the main claim each record supports. The same record could contribute to other reviews.',
    options: ['Validation', 'Transition', 'Verification', 'Assurance / evidence quality'],
    rows: [
      ['Timed wait test', 'Verification', 'The stopwatch tests the three-minute requirement.'],
      ['Employees confirm meeting fit', 'Validation', 'People can tell you whether the service fits their working day.'],
      ['Training note and rollback owner', 'Transition', 'These tell you who can take over at launch.'],
      ['Signed evidence pack with source, configuration, and defect disposition', 'Assurance / evidence quality', 'A reviewer needs to trust where results came from.'],
    ],
  },
  triage: {
    prompt: 'Pick the first response for each signal. The agreed stockout limit is one complaint a week.',
    options: ['Monitor', 'Safe isolation', 'Owner action'],
    rows: [
      ['Stockouts exceed threshold', 'Owner action', 'Four complaints breach the limit. Someone needs to investigate supplies.'],
      ['Leak below station B', 'Safe isolation', 'The station needs to come out of service before a repair.'],
      ['Complaint trend improves', 'Monitor', 'Keep tracking the improvement and watch for a reversal.'],
    ],
  },
};

function SortBoard({ board, onReadyChange }: Ready & { board: SortingBoard }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const matches = board.rows.filter(([item, answer]) => answers[item] === answer).length;
  const complete = matches === board.rows.length;
  useEffect(() => onReadyChange(complete), [complete, onReadyChange]);
  return (
    <section>
      <p>{board.prompt}</p>
      <div className="practice-grid">
        {board.rows.map(([item, answer, clue]) => (
          <label key={item} className="practice-card">
            <span>{item}</span>
            <select aria-label={item} value={answers[item] ?? ''} onChange={event => setAnswers({...answers, [item]: event.target.value})}>
              <option value="">Choose</option>
              {board.options.map(option => <option key={option}>{option}</option>)}
            </select>
            {answers[item] && <small className={answers[item] === answer ? 'matched' : 'revisit'}>
              {answers[item] === answer ? 'Match. ' : 'Revisit. '}{clue}
            </small>}
          </label>
        ))}
      </div>
      <p role="status">{matches} of {board.rows.length} match the case.</p>
    </section>
  );
}

const inspection = [
  ['Machine model matches baseline', false],
  ['QR support route uses old email', true],
  ['Cleaning kit delivered', false],
  ['Restock form approved', false],
  ['Supplier substituted a new settings guide', true],
] as const;

function InspectPractice({ onReadyChange }: Ready) {
  const [selected, setSelected] = useState<string[]>([]);
  const correct = inspection.every(([item, mismatch]) => selected.includes(item) === mismatch);
  useEffect(() => onReadyChange(correct), [correct, onReadyChange]);
  return (
    <section>
      <p>Flag every explicit mismatch. Receipt alone leaves further checks open.</p>
      <div className="practice-grid">
        {inspection.map(([item]) => (
          <button key={item} aria-pressed={selected.includes(item)} className={'practice-card' + (selected.includes(item) ? ' selected' : '')}
            onClick={() => setSelected(selected.includes(item) ? selected.filter(value => value !== item) : selected.concat(item))}>
            <span>{item}</span>
            <small>{selected.includes(item) ? 'Flagged for review' : 'Inspect readiness'}</small>
          </button>
        ))}
      </div>
      <p role="status">{correct ? 'Both changes need review against the approved package before the dry run.'
        : inspection.some(([item, mismatch]) => !mismatch && selected.includes(item))
          ? 'At least one flagged record shows no explicit mismatch. Check the approved version and the support destination.'
          : 'Compare each support route and document version with the approved package.'}</p>
    </section>
  );
}

function RecommendPractice({ onReadyChange }: Ready) {
  const [choice, setChoice] = useState('');
  const feedback = {
    Pass: 'A full pass leaves the open cleaning cover and holiday support risk unresolved. Revise the recommendation.',
    'Conditional pass': 'Name who must confirm cover, by when, and who can accept the remaining risk before retirement.',
    Hold: 'State which missing evidence blocks retirement, who will supply it and what would let you reopen the decision.',
  };
  const ready = choice === 'Conditional pass' || choice === 'Hold';
  useEffect(() => onReadyChange(ready), [ready, onReadyChange]);
  return (
    <section>
      <div className="decision-row">
        {Object.keys(feedback).map(option => (
          <button key={option} aria-pressed={choice === option} className={'choice-tile' + (choice === option ? ' selected' : '')}
            onClick={() => setChoice(option)}>{option}</button>
        ))}
      </div>
      {choice && <p role="status">{feedback[choice as keyof typeof feedback]}</p>}
    </section>
  );
}

export function CoffeePractice({ unit, onReadyChange }: Ready & { unit: CoffeeLabUnit }) {
  const board = boards[unit.practice.activityType];
  if (board) return <SortBoard board={board} onReadyChange={onReadyChange}/>;
  if (unit.practice.activityType === 'rewrite') return <RewritePractice onReadyChange={onReadyChange}/>;
  if (unit.practice.activityType === 'inspect') return <InspectPractice onReadyChange={onReadyChange}/>;
  if (unit.practice.activityType === 'sequence') return <SequencePractice onReadyChange={onReadyChange}/>;
  return <RecommendPractice onReadyChange={onReadyChange}/>;
}

function RewritePractice({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const [need, setNeed] = useState('');
  const [requirement, setRequirement] = useState('');
  const [proof, setProof] = useState('');
  useEffect(() => onReadyChange([need, requirement, proof].every((value) => value.trim().length >= 18)), [need, requirement, proof, onReadyChange]);
  return (
    <div className="practice-stack">
      <p>Write at least 18 characters per line. Compare the wording with the worked example. Only length is checked here.</p>
      <input aria-label="Need" value={need} onChange={(event) => setNeed(event.target.value)} placeholder="Need: employees need..." />
      <input aria-label="Requirement" value={requirement} onChange={(event) => setRequirement(event.target.value)} placeholder="Requirement: average wait shall..." />
      <input aria-label="Proof" value={proof} onChange={(event) => setProof(event.target.value)} placeholder="Proof: timed pilot will..." />
    </div>
  );
}

function SequencePractice({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const [steps, setSteps] = useState(['Run pilot/readiness check', 'Accept elements', 'Log defects and retest', 'Connect interfaces']);
  const correct = ['Accept elements', 'Connect interfaces', 'Log defects and retest', 'Run pilot/readiness check'];
  useEffect(() => onReadyChange(steps.every((step, index) => step === correct[index])), [steps, onReadyChange]);
  const move = (index: number, direction: number) => {
    const next = steps.slice();
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setSteps(next);
  };
  return (
    <div className="practice-stack">
      <p role="status">{steps.every((step, index) => step === correct[index]) ? 'Interfaces connect after acceptance. Retests protect the pilot.' : 'Start with accepted elements. Find and retest defects before taking the service into the pilot.'}</p>
      {steps.map((step, index) => (
        <div className="sequence-row" key={step}>
          <strong>{index + 1}. {step}</strong>
          <div>
            <button aria-label={`Move ${step} up`} disabled={index === 0} onClick={() => move(index, -1)}>Up</button>
            <button aria-label={`Move ${step} down`} disabled={index === steps.length - 1} onClick={() => move(index, 1)}>Down</button>
          </div>
        </div>
      ))}
    </div>
  );
}
