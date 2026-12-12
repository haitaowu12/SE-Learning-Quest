import { Icon } from './Art.tsx';
import './signal-trace.css';

export interface Reading {
  received: boolean;
  noticed: boolean | null;
  acted: boolean | null;
  replay?: boolean;
}

/** A missed observation and an uninstrumented stage have different meanings. */
export function SignalTrace({ reading, opening = false }: { reading: Reading; opening?: boolean }) {
  const { received, noticed, acted, replay } = reading;
  const stages = [
    { title: opening ? 'Message received' : 'Packet', icon: 'lamp',
      status: replay ? !received : received, text: received ? 'Accepted' : replay ? 'Rejected' : 'Missing' },
    { title: 'Crew noticed', icon: 'eye', status: noticed, text: noticed ? 'Yes' : 'No' },
    { title: opening ? 'Ferry held' : 'Crew held', icon: 'hand', status: acted, text: acted ? 'Yes' : 'No' },
  ];
  return <ol className="av-trace" aria-label="Warning path">
    {stages.map(stage => <li key={stage.title} data-result={stage.status === null ? 'unknown' : stage.status ? 'met' : 'gap'}>
      <Icon name={stage.icon} />
      <span>{stage.title}</span>
      <strong>{stage.status === null ? 'Untested' : stage.text}</strong>
    </li>)}
  </ol>;
}
