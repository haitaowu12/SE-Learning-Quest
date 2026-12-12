import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { blank, update, type Chapters } from '../../src/night/book.ts';

test('A gate witness cannot sign for a passenger when the radio has no fallback', async ({ page }) => {
  page.setDefaultTimeout(12000);
  const choices: Chapters = [
    {
      step: 'post',
      correction: -7,
      at: 610,
      pins: [548, 610, 615],
      wire: 'deck',
      move: 5,
      tested: true,
      witness: 'gate',
    },
    { eye: 1, filter: 1, receipt: true, buffer: false, trace: 'DDRRDRRDSCULBLLULLUU' },
    { lines: [['A', 'B', 'C', 'Drift'], []], slots: { A: 1, B: 3, C: 1 }, tested: ['clear', 'squall'] },
    { orders: ['jun', 'lio', 'launch', 'loop', 'wait', 'bridge', 'twin', 'near', 'hold10', 'run'] },
    { line: ['deck', 'voyage', 'first'], tested: [0, 1, 2], trial: 2, contact: 'sera', at: 600, sent: false },
  ];
  let b = blank();
  choices.forEach((choice, i) => {
    b = update({ ...b, now: { ...b.now, playing: true } }, choice, i < 4);
  });
  expect(b.now.act).toBe(4);
  await page.goto('./#games');
  await page.evaluate(
    (value) => localStorage.setItem('asterfall.ninth.v1:' + location.pathname.replace(/\/$/, ''), value),
    JSON.stringify(b),
  );
  await page.goto('./#night');
  const main = page.getByRole('main');
  const btn = (name: RegExp) => page.getByRole('button', { name });
  await expect(btn(/Second route/)).toBeDisabled();
  await expect(btn(/Transmitter buffer/)).toBeDisabled();
  await btn(/Send reading/).click();
  await expect(main).toContainText('Your deck punch rejects that record.');
  await expect(btn(/Light the ninth lamp/)).toHaveCount(0);
  await btn(/Courier boat/).click();
  await btn(/Send reading/).click();
  await expect(main).toContainText('The bell rang 12 s before');
  await btn(/Light the ninth lamp/).click();
  await expect(main).toContainText('After the bell');
  await page.setViewportSize({ width: 320, height: 640 });
  await btn(/Find the limit/).click();
  await btn(/Check limit/).click();
  await expect(main).toContainText('Revisit your witness');
  expect(await main.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await btn(/Compare crossings/).click();
  await btn(/Replay act 1/).click();
  await btn(/Start replay/).click();
  await expect(main).toContainText('The missing four');
  await btn(/Keeper’s log/).click();
  await btn(/Switch crossings/).click();
  await expect(main).toContainText('After the bell');
});
