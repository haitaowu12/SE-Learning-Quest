import { bell, contacts, rescue, type Inputs, type State } from './model.ts';

// Controlled sensitivity test. Only the final movement from the lift to the ramp changes.
// Fixed schedules and link delays, earliest admissible re-read through one available source.
export function stress(i: Inputs, state: State, delay: number) {
  const times = i.service.times.map((t, n) => (n >= 4 ? t + delay : t));
  const input = { ...i, service: { ...i.service, times } };
  const source = contacts(i)[state.contact];
  const at = times[7],
    departure = i.service.departure;
  const probe = rescue(input, { ...state, at });
  const proofs = times.map((t, n) => t + (n === 7 ? source.delay : i.relay.lag));
  const physical = departure - Math.max(...times);
  const missed = times.filter((t) => t > departure).length;
  const margin = bell - probe.close;
  const late = proofs.filter((t) => t > bell).length;
  const met = physical >= 0 && probe.onTime;
  return { times, proofs, physical, missed, late, margin, met };
}
export function boundary(i: Inputs, state: State) {
  // Each lift passenger loses one second of both budgets for every second of extra delay.
  // At zero the fixed group may already miss the bell, or this witness may be blind.
  if (!stress(i, state, 0).met) return -1;
  const { times, proofs } = stress(i, state, 0);
  return Math.min(i.service.departure - Math.max(...times.slice(4)), bell - Math.max(...proofs.slice(4)));
}
