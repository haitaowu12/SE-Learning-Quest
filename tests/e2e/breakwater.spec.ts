import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function step(page: Page, ms: number) {
  await page.evaluate((time) => window.advanceTime!(time), ms);
}
async function position(page: Page): Promise<{ x: number; z: number }> {
  return page.evaluate(() => JSON.parse(window.render_game_to_text!()).cutter);
}
// Drive through the actual controls. The frame clock keeps tide and inertia deterministic.
async function sail(page: Page, x: number, z: number) {
  for (let course = 0; course < 15; course++) {
    const p = await position(page),
      dx = x - p.x,
      dz = z - p.z;
    if (Math.hypot(dx, dz) < 1.3) return;
    const vertical = Math.abs(dz) > Math.abs(dx);
    const key = vertical ? (dz > 0 ? 'ArrowDown' : 'ArrowUp') : dx > 0 ? 'ArrowRight' : 'ArrowLeft';
    const distance = vertical ? Math.abs(dz) : Math.abs(dx);
    await page.keyboard.down(key);
    await step(page, Math.min(1500, Math.max(100, distance * 105)));
    await page.keyboard.up(key);
    await step(page, 300);
  }
  const final = await position(page);
  expect(
    Math.hypot(x - final.x, z - final.z),
    'Steer to ' + x + ',' + z + ' from ' + JSON.stringify(final),
  ).toBeLessThan(1.6);
}
test('three watches carry the warning to the ferry and require a night crew response', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // advanceTime drives the watch. Background animation frames must not add
  // travel between keyboard events on slower software renderers.
  const start = new Date('2026-06-01T00:00:00Z');
  await page.clock.install({time: start});
  await page.goto('./#breakwater');
  await expect(page.getByRole('button', {name: 'Cast off'})).toBeEnabled();
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  await page.getByRole('button', { name: 'Cast off' }).click();
  const routes = [
    [
      [-10, 3],
      [2, 4],
      [12, 4],
    ],
    [
      [-15, 6],
      [-5, 10],
      [5, 11],
      [16, 12],
    ],
    [
      [-13, 5],
      [-3, 8],
      [7, 12],
      [17, 12],
    ],
  ];
  for (const [index, route] of routes.entries()) {
    for (const [x, z] of route) {
      if (index === 2 && x === 7) await sail(page, -3, 12);
      await sail(page, x, z);
      await page.keyboard.press('Space');
    }
    if (index === 2) {
      await step(page, 4300);
      await expect(page.getByText('Ferry · radio received')).toBeVisible();
      await expect(page.getByRole('status')).toContainText(/crew|wheelhouse/i);
      const ferry = await page.evaluate(() => JSON.parse(window.render_game_to_text!()).ferry);
      await sail(page, ferry.x - 1, ferry.z + 1);
      await page.keyboard.press('h');
    }
    await step(page, 14000);
    await expect(
      page.getByRole('heading', { name: index === 2 ? 'All ferries home' : 'Ferry in harbour' }),
    ).toBeVisible();
    const log = page.getByRole('list', { name: 'Watch log' });
    await expect(log).toContainText('Warning reached ferry');
    if (index === 2) {
      const entries = await log.getByRole('listitem').allTextContents();
      expect(entries.findIndex(line => line.includes('Deckhand answered horn'))).toBeGreaterThan(
        entries.findIndex(line => line.includes('Warning reached ferry')),
      );
      await page.getByRole('button', { name: 'Floodgate drill' }).click();
      await expect(page.getByRole('heading', { name: 'Floodgate drill' })).toBeVisible();
      await page.getByRole('button', { name: 'Return to port' }).click();
    } else await page.getByRole('button', { name: 'Sail the next watch' }).click();
  }
  await page.clock.resume();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Replay the night watch' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Floodgate drill' })).toBeVisible();
  expect(errors).toEqual([]);
});
test('pause, recover a buoy, lose the watch, retry and visit Classic', async ({ page }) => {
  await page.goto('./#breakwater');
  await page.getByRole('button', { name: 'Cast off' }).click();
  await page.getByRole('button', { name: /Lay buoy/ }).click();
  await page.getByRole('button', { name: /Lift buoy/ }).click();
  await expect(page.getByRole('status')).toContainText('recovered');
  await page.keyboard.press('p');
  await step(page, 110000);
  await expect(page.getByRole('heading', { name: 'On standby' })).toBeVisible();
  await page.getByRole('button', { name: /Resume watch/ }).click();
  await step(page, 110000);
  await expect(page.getByRole('heading', { name: 'Squall closed in' })).toBeVisible();
  await page.getByRole('button', { name: /Try this crossing/ }).click();
  await expect(page.getByRole('heading', { name: 'The mail boat' })).toBeVisible();
  await page.keyboard.press('p');
  await page.getByRole('button', { name: 'Title screen' }).click();
  await page.getByRole('link', { name: 'Classic', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Begin the journey' })).toBeVisible();
});

test('an existing captain can test alarm routing and judge only the evidence they recorded', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('breakwater.watches.v1:' + location.pathname.replace(/\/$/, ''), '[46,52,64]');
  });
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('./#breakwater');
  await page.getByRole('button', { name: 'Floodgate drill' }).click();
  await page.getByRole('button', { name: 'Run the drill' }).click();
  await step(page, 3200);
  await expect(page.getByText('2 s · Panel logged alarm')).toBeVisible();
  await page.getByRole('button', { name: 'Met deadline', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Can those data establish');
  await page.getByRole('button', { name: 'Cannot tell' }).click();
  await expect(page.getByRole('status')).toContainText('never measured gate position');

  await page.getByRole('radio', { name: 'Gate switch' }).check();
  await page.getByRole('button', { name: 'Run again' }).click();
  await step(page, 3200);
  await expect(page.getByText('No closure by 30 s', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Missed deadline' }).click();
  await expect(page.getByRole('status')).toContainText('operator was in the yard');

  await page.getByRole('radio', { name: 'Portable radio' }).check();
  await page.getByRole('button', { name: 'Run again' }).click();
  await step(page, 3200);
  await expect(page.getByText('23 s · Gate shut', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Met deadline', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('seven seconds before the deadline');
  await expect(page.getByText(/Previous run/)).toContainText('No closure by 30 s');
  await page.getByRole('button', { name: 'Return to port' }).click();
  await expect(page.getByRole('heading', { name: 'Breakwater' })).toBeVisible();
});
