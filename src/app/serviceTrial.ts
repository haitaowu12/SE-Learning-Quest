// One fictional rush at one counter. Service time includes the brew.
// Everyone arrives together. Restocking blocks the counter after cup #2.
export type ServicePlan = { people: 6 | 8; fast: boolean; stocked: boolean };

export const target = 180;
export const deadline = 240;

export function serve({ people, fast, stocked }: ServicePlan) {
  const brew = fast ? 25 : 40;
  const pause = stocked ? 0 : 120;
  const cups = Array.from({length: people}, (_, index) =>
    (index + 1) * brew + (index < 2 ? 0 : pause));
  const mean = cups.reduce((a, b) => a + b, 0) / people;
  const onTime = cups.filter(t => t <= deadline).length;
  return { cups, mean, onTime, brew, pause };
}
