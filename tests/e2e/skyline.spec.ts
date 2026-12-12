import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
const path = '/SE-Learning-Quest/#skyline/quay';
async function layout(p: Page) {
  expect(await p.locator('.sk-main').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const overlap = await p.evaluate(() => {
    const a = document.querySelector('.sk-heading')!.getBoundingClientRect();
    return Array.from(document.querySelectorAll('.sk-labels button')).some((el) => {
      const b = el.getBoundingClientRect(),
        c = document.querySelector('.sk-console')!.getBoundingClientRect();
      return (
        b.left < 0 || b.right > innerWidth || b.bottom > c.top + 1 || (a.bottom > b.top && a.right > b.left)
      );
    });
  });
  expect(overlap).toBe(false);
}
test('Skyline: a newcomer can repair a missed trip, run every shift, expose the coupled failure and export it', async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(path);
  const click = (name: string) => button(p, name).click();
  const status = p.getByRole('status');
  await expect(p.getByRole('heading', { name: 'The last ferry' })).toBeVisible();
  await layout(p);
  await click('Run trip');
  await expect(status).toContainText('7 s');
  await click('Increase ferry hold');
  await click('Run trip');
  await expect(status).toContainText('3 s to spare');
  await expect(p.locator('.sk-note')).toContainText('Previous 4/6');
  await p.getByRole('button', { name: /Compare trips/ }).click();
  await expect(p.getByRole('dialog')).toContainText('7 s late');
  await expect(p.getByRole('dialog')).toContainText('3 s spare');
  await click('Inspect departure at 70 s');
  await expect(p.locator('.sk-clock b')).toHaveText('70');
  await expect(p.locator('.sk-strip strong')).toHaveText('6/6 aboard');
  await p.reload();
  await click('Sign off shift');
  await click('Start shift 2');
  await click('Run trip');
  await expect(status).toContainText('24 s');
  await click('Local lift');
  await p.getByRole('button', { name: /Twin lifts · 2/ }).click();
  await click('Run trip');
  await click('Sign off shift');
  await click('Start shift 3');
  await click('Run trip');
  await click('Next trial');
  await click('Run trip');
  await expect(status).toContainText('7 s');
  await click('Increase train advance');
  await click('Run trip');
  await expect(button(p, 'Sign off shift')).toHaveCount(0);
  await click('Next trial');
  await click('Run trip');
  await click('Sign off shift');
  await click('Start shift 4');
  await click('Run trip');
  await expect(status).toContainText('lift has stopped');
  await click('Twin lifts');
  await p.getByRole('button', { name: /Express \+ ramp · 3/ }).click();
  await click('Increase train advance');
  for (let k = 0; k < 3; k++) {
    await click('Run trip');
    await expect(status).toContainText('All 8');
    if (k < 2) await click('Next trial');
  }
  await layout(p);
  await click('Finish shifts');
  await click('File final log');
  await click('Test both at once');
  await click('Run trip');
  await expect(status).toContainText('Four riders are stranded');
  await click('Review shifts');
  await click('View shift log');
  const download = p.waitForEvent('download');
  await click('Download log');
  const text = await readFile(await (await download).path(), 'utf8');
  expect(text).toContain('Ice + outage · 4/8 aboard');
  expect(text).toContain('Evening · 6/6 aboard');
  await click('Start over');
  await p.keyboard.press('Escape');
  await p.reload();
  await expect(p.getByText(/only the four stair users/)).toBeVisible();
  await click('View shift log');
  await click('Start over');
  await click('Restart Skyline');
  await expect(p.getByRole('heading', { name: 'The last ferry' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Skyline: motion, controls, layout and the return route from the labs', async ({ page: p }) => {
  await p.goto(path);
  await expect(button(p, 'Run trip')).toBeVisible();
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [1024, 750],
    [768, 990],
    [680, 820],
    [390, 844],
    [320, 580],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(100);
    await layout(p);
  }
  await p.setViewportSize({ width: 1360, height: 820 });
  await button(p, 'How to play').press('Enter');
  await expect(p.getByRole('dialog')).toBeVisible();
  await p.keyboard.press('Escape');
  await expect(button(p, 'How to play')).toBeFocused();
  await button(p, 'Run trip').click();
  await expect(p.getByRole('status')).toContainText('approaching');
  await button(p, 'Pause').click();
  await expect(button(p, 'Resume')).toBeVisible();
  await button(p, 'Resume').click();
  await button(p, 'Skip').click();
  await expect(p.getByRole('status')).toContainText('missed');
  await p.getByRole('slider').press('Home');
  await expect(p.locator('.sk-clock b')).toHaveText('0');
  await p.getByRole('slider').press('End');
  await expect(p.locator('.sk-strip strong')).toHaveText('4/6 aboard');
  const a = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await button(p, 'More games').click();
  await p.getByRole('link', { name: /All games/ }).click();
  await p.locator('a[href="#coffee"]').first().click();
  await p.getByRole('link', { name: 'Lab menu', exact: true }).click();
  await p.locator('a[href="#skyline"]').first().click();
  await p.locator('a[href="#skyline/quay"]').first().click();
  await expect(p.locator('.sk-strip strong')).toHaveText('4/6 aboard');
});

test('Skyline: the log survives hash navigation with denied storage', async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled');
      },
    }),
  );
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(path);
  await button(p, 'Increase ferry hold').click();
  await button(p, 'Run trip').click();
  await expect(p.locator('.sk-warning')).toContainText('tab');
  await p.goto('/SE-Learning-Quest/#classic');
  await expect(button(p, 'Begin the journey')).toBeVisible();
  await p.goto(path);
  await expect(button(p, 'Sign off shift')).toBeVisible();
});

test('Skyline: uninterrupted playback and replay reach the same result after a resize', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(path);
  for (const [index, width] of [1360, 390, 1360].entries()) {
    await page.setViewportSize({ width, height: 844 });
    if (index === 1) await button(page, 'Mute sound').click();
    await button(page, index === 0 ? 'Run trip' : 'Replay trip').click();
    await expect(button(page, 'Replay trip')).toBeVisible({ timeout: 35_000 });
    await expect(page.locator('.sk-clock b')).toHaveText('67');
    await expect(page.locator('.sk-strip strong')).toHaveText('4/6 aboard');
    await expect(page.getByRole('status')).toContainText('7 s');
  }
});
