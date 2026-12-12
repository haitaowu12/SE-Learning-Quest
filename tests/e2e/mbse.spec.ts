import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
async function fit(p: Page) {
  const shell = p.locator('.ds-shell');
  expect(await shell.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
}
test('Deep Signal: diagnose, revise, verify every contract, review a trace and export a signed model', async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('./#mbse');
  const click = (name: string) => btn(p, name).click();
  const status = p.getByRole('status');
  const option = async (part: string, hardware: string) => {
    await click('Inspect ' + part);
    await p
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp('^' + hardware) })
      .click();
  };
  const sign = async (n: number) => {
    await click('Sign contract');
    await click(n === 6 ? 'Finish expedition' : 'Accept contract ' + (n + 1));
  };
  const passed = async (count: number) => {
    for (let i = 0; i < count; i++) {
      if (i > 0) await click('Next test');
      await click('Run dive');
      await expect(status).toContainText('Test passed');
    }
  };
  await click('Evidence');
  await expect(p.locator('.ds-log')).toContainText('To verify');
  await expect(p.locator('.ds-log')).not.toContainText('Pod delivered');
  await click('Build');
  await click('Run dive');
  await expect(status).toContainText('fix stops');
  await click('Tracker output · Fix');
  await click('Collector input · Order');
  await expect(status).toContainText('cannot feed');
  await click('Pilot input · Fix');
  await passed(1);
  await click('Evidence');
  await expect(p.locator('.ds-older')).toContainText('Open → Fix');
  await p.locator('.ds-evidence summary').click();
  await p.locator('.ds-event').filter({ hasText: 'Locate' }).click();
  await expect(status).toContainText('Pod located');
  await click('Result');
  await sign(1);
  await click('Run dive');
  await expect(status).toContainText('collection receipt');
  await click('Collector output · Receipt');
  await click('Recorder input · Event');
  await passed(1);
  await sign(2);
  await click('Run dive');
  await expect(status).toContainText('No usable scan');
  await option('Survey', 'Sonar');
  await option('Tracker', 'Acoustic');
  await passed(1);
  await option('Tracker', 'Fusion');
  await expect(p.locator('.ds-foot small')).toContainText('0/2 tested');
  await p.reload();
  await passed(2);
  await sign(3);
  await option('Pilot', 'Onboard');
  await click('Logic');
  await click('Continue locally');
  await click('Run dive');
  await expect(status).toContainText('radio silence');
  await click('Build');
  await option('Recorder', 'Store & forward');
  await passed(2);
  await sign(4);
  await option('Survey', 'Both');
  await click('Logic');
  await click('Quiet');
  await passed(3);
  await sign(5);
  await p.setViewportSize({ width: 320, height: 680 });
  await fit(p);
  await click('Logic');
  await click('Surface empty');
  await click('Run dive');
  await expect(status).toContainText('13 s');
  await click('Trim');
  await passed(5);
  await fit(p);
  await sign(6);
  await click('Negotiate a change');
  const offer = p.getByRole('dialog');
  await expect(offer).toContainText('Short by 3 Wh');
  await click('Lightweight');
  await expect(offer).toContainText('4 s too soon');
  await offer.getByRole('slider', { name: 'Proposed pickup' }).press('End');
  await expect(offer).toContainText('Crew accepts');
  const downloadOffer = p.waitForEvent('download');
  await click('Export offer');
  const offerFile = await downloadOffer;
  expect(JSON.parse(await readFile(await offerFile.path(), 'utf8')).proposal).toMatchObject({
    cost: 4,
    limit: 84,
    budget: 81,
    feasible: true,
  });
  await click('Close');
  await click('Review expedition');
  await click('Review model');
  const pending = p.waitForEvent('download');
  await click('Export model');
  const file = await pending;
  const model = JSON.parse(await readFile(await file.path(), 'utf8'));
  expect(model.signed).toHaveLength(6);
  expect(model.signed.flatMap((s: any) => s.verification)).toHaveLength(14);
  expect(model.signed[5].verification[0].result).toMatchObject({
    attempt: false,
    docked: true,
    pass: true,
    at: 58,
  });
  expect(model.signed[5].allocations).toHaveLength(5);
  await p.reload();
  await expect(p.getByRole('dialog')).toContainText('Six contracts closed');
  await click('Close');
  await p.getByRole('link', { name: 'All games' }).click();
  await expect(p.locator('a[href="#mbse"]')).toContainText('6 / 6 contracts');
  expect(errors).toEqual([]);
});
test('Deep Signal: drag a cable, animate the dive, seek by keyboard, check contrast and tab recovery', async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Not available');
      },
    }),
  );
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.goto('./#mbse');
  await expect(p.locator('.ds-alert')).toContainText('Storage unavailable');
  await btn(p, 'Tracker output · Fix').dragTo(btn(p, 'Pilot input · Fix'));
  await expect(p.locator('.ds-key')).toContainText('4 / 4 links');
  await btn(p, 'Run dive').click();
  await expect(btn(p, 'Sign contract')).toBeVisible();
  await p.getByRole('slider').press('Home');
  await expect(p.getByRole('status')).toContainText('leaves');
  await p.getByRole('slider').press('End');
  await expect(p.getByRole('status')).toContainText('Docked');
  await btn(p, 'Result').click();
  await btn(p, 'Replay dive').click();
  await btn(p, 'Skip replay').click();
  await btn(p, 'Sign contract').click();
  await btn(p, 'Accept contract 2').click();
  await p.getByRole('link', { name: 'All games' }).click();
  await expect(p.locator('a[href="#mbse"]')).toContainText('1 / 6 contracts');
  await p.locator('a[href="#mbse"]').click();
  await expect(p.getByRole('heading', { name: 'Proof of recovery' })).toBeVisible();
  const a = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
