import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
const path = '/SE-Learning-Quest/#skyline/network';

test('Sound Lines: build, retime, upgrade, reroute and qualify all six contracts at phone width', async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(path);
  const click = (name: string) => btn(p, name).click();
  const release = async (title: string) => {
    await click('Release plan');
    await click('Next · ' + title);
  };
  await click('Station Quay');
  await click('Station Point');
  await click('Run service');
  await expect(p.getByRole('status')).toContainText('1 min');
  await click('Probe a failure');
  await p.locator('dialog .sn-list').first().click();
  await expect(p.getByRole('status')).toContainText('no open path');
  await click('Return to tests');
  await release('The missing minute');
  await click('Run service');
  await expect(p.getByRole('status')).toContainText('Wait at Quay');
  await click('Trace trip');
  await click('Out 08:09');
  await expect(p.locator('.sn-timeline strong')).toHaveText('08:09');
  await click('End');
  await click('Edit plan');
  await click('Edit Quay – Point');
  await click('Later departure');
  await click('Later departure');
  await click('Run service');
  await p.getByRole('button', { name: /Worst test/ }).click();
  await expect(p.getByRole('dialog')).toContainText('Last arrival 08:11');
  await click('Close');
  await release('The festival queue');
  await click('Edit Pine – Quay');
  await click('Express · Cost 2');
  await click('Edit Quay – Point');
  await click('Express · Cost 2');
  await click('Later departure');
  await click('Run service');
  await release('Bridge inspection');
  await click('Build Quay – Reef for 2');
  await click('Build Reef – Point for 2');
  await click('Run all 2 tests');
  await release('The gale warning');
  await click('Edit Quay – Reef');
  await click('Remove');
  await click('Edit Reef – Isle');
  await click('Remove');
  await click('Build Quay – Dock for 2');
  await click('Build Point – Isle for 2');
  await click('Later departure');
  await click('Build Quay – Point for 4');
  for (let i = 0; i < 3; i++) await click('Earlier departure');
  await click('Run all 3 tests');
  await release('A loop to rely on');
  await click('Build Pine – Mill for 2');
  await click('Build Point – Isle for 2');
  await click('Run all 7 tests');
  await expect(p.getByRole('status')).toContainText('2 min late');
  await expect(btn(p, 'Release plan')).toHaveCount(0);
  await click('Edit plan');
  await click('Edit Point – Isle');
  await click('Earlier departure');
  await click('Earlier departure');
  await click('Run all 7 tests');
  await click('Release plan');
  await expect(p.getByRole('dialog')).toContainText('6 / 6 released');
  const download = p.waitForEvent('download');
  await click('Download log');
  const text = await readFile(await (await download).path(), 'utf8');
  expect(text).toContain('Gale · 8/8 on time');
  expect(text).toContain('Pine – Mill closed · 12/12 on time');
  await p.reload();
  await expect(btn(p, 'Contracts 6/6')).toBeVisible();
  await click('Next');
  await expect(p.getByRole('link', { name: 'Play Bridge Control' })).toHaveAttribute(
    'href',
    '#skyline/control',
  );
  expect(errors).toEqual([]);
});
test('Sound Lines: drag a corridor, undo, scrub, change contracts and recover with storage disabled', async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked');
      },
    }),
  );
  await p.goto(path);
  await expect(p.locator('.sn-warning')).toContainText('Storage unavailable');
  const station = async (name: string) => {
    const bb = (await btn(p, 'Station ' + name).boundingBox())!;
    return [bb.x + bb.width / 2, bb.y + bb.height / 2] as const;
  };
  await p.mouse.move(...(await station('Quay')));
  await p.mouse.down();
  await p.mouse.move(...(await station('Point')), { steps: 12 });
  await p.mouse.up();
  await expect(btn(p, 'Edit Quay – Point')).toBeVisible();
  await btn(p, 'Undo').click();
  await expect(btn(p, 'Build Quay – Point for 4')).toBeVisible();
  await btn(p, 'Build Quay – Reef for 2').click();
  await btn(p, 'Build Reef – Point for 2').click();
  await btn(p, 'Run service').click();
  await btn(p, 'Pause').click();
  await btn(p, 'End').click();
  await expect(p.getByRole('status')).toContainText('2 min');
  await p.getByRole('slider').press('Home');
  await expect(p.locator('.sn-timeline strong')).toHaveText('08:00');
  await p.getByRole('slider').press('End');
  await btn(p, 'Release plan').click();
  await btn(p, 'Close').click();
  await btn(p, 'Contracts 1/6').click();
  await p.locator('dialog .sn-list').last().click();
  for (const [width, height] of [
    [1440, 900],
    [1000, 720],
    [768, 1024],
    [390, 844],
    [320, 624],
  ]) {
    await p.setViewportSize({ width, height });
    await expect.poll(() => p.locator('.sn-game').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect
      .poll(() =>
        p.locator('.sn-map').evaluate((map) =>
          Array.from(map.querySelectorAll('button')).every((el) => {
            const b = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
          }),
        ),
      )
      .toBe(true);
  }
  const report = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await p.getByRole('link', { name: 'Skyline hub' }).click();
  await p.goto(path);
  await expect(btn(p, 'Contracts 1/6')).toBeVisible();
});
