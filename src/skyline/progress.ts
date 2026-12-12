import { finaleCount } from './finale/progress.ts';
import { load } from './save.ts';
import { shifts } from './service.ts';
import { networkCount } from './network/progress.ts';
import { contracts } from './network/model.ts';
import { controlProgress } from './control/model.ts';
export function progress() {
  const quay = load().data.signed.length;
  const network = networkCount(),
    control = controlProgress();
  const completed = [quay, network, control.completed, finaleCount()];
  const totals = [shifts.length, contracts.length, control.total, 1];
  return {
    completed,
    totals,
    finished: completed.reduce((n, c) => n + c, 0),
    total: totals.reduce((n, c) => n + c, 0),
  };
}
