import type { Watch } from './watch.ts';

function finding(watch: Watch) {
  if (watch.mode === 'lost') {
    if (watch.firstRelayAt === null)
      return 'West Light was transmitting when the squall arrived. Start inside its range and watch the first buoy light up before extending the chain.';
    if (watch.receivedAt === null)
      return 'At least one buoy relayed the warning. The ferry never received it. On the next run, trace the dotted line from West Light and repair the first gap.';
    if (!watch.crewReady)
      return 'The receiver picked up the warning while the deckhand was aft. Come alongside and sound your horn so someone can act on it.';
    return 'The receiver picked up the warning, but the crew needed two uninterrupted seconds to acknowledge it. Watch the last hop as the ferry moves.';
  }
  if (watch.level === 0)
    return 'The first lit buoy confirmed one link. The ferry’s reply confirmed that the warning had crossed the whole chain. That is an end-to-end test.';
  if (watch.level === 1)
    return watch.trafficObstructedAt === null
      ? 'The route held long enough for a reply with traffic in the channel. To test its margin, replay this watch and move one buoy nearer the coaster’s path.'
      : 'With the same buoys and ferry position, removing the coaster from the radio model would have restored contact at the marked instant. Traffic was part of the system’s operating environment.';
  return watch.calledAt !== null && watch.receivedAt !== null && watch.calledAt < watch.receivedAt
    ? 'Your horn brought the deckhand to the wheelhouse first. The crew could act as soon as the radio path held. Both the person and the equipment were part of the warning system.'
    : 'The warning reached an empty wheelhouse. Your horn brought a deckhand to act on it. The turn toward shelter showed that the warning served its purpose.';
}

export function WatchReport({ watch }: { watch: Watch }) {
  const entries: [number | null, string][] = [[0, 'West Light transmitted']];
  if (watch.level === 0 || watch.receivedAt === null) entries.push([watch.firstRelayAt, 'First buoy on air']);
  if (watch.level === 1) entries.push([watch.trafficObstructedAt, 'Coaster blocked radio path']);
  entries.push([watch.receivedAt, 'Warning reached ferry']);
  if (watch.chart.needsLookout) entries.push([watch.calledAt, 'Deckhand answered horn']);
  entries.push([watch.elapsed, watch.mode === 'won' ? 'Ferry began its turn' : 'Squall arrived']);
  const recorded = entries.filter((e): e is [number, string] => e[0] !== null).sort((a, b) => a[0] - b[0]);
  return (
    <>
      <ol className="bw-trace" aria-label="Watch log">
        {recorded.map(([seconds, label]) => (
          <li key={label}>
            <time>+{Math.round(seconds * 10) / 10}s</time> {label}
          </li>
        ))}
      </ol>
      <p>{finding(watch)}</p>
    </>
  );
}
