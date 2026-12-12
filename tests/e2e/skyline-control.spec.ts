import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';

const url = '/SE-Learning-Quest/#skyline/control';
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
async function dispatch(page: Page, schedule: string) {
  for (const code of schedule) {
    if (code === '.') await button(page, 'Wait one minute').click();
    else if (code === '!') await button(page, '◆ Ferry first · Off').click();
    else {
      const pick = button(page, 'Select ' + (code === code.toUpperCase() ? 'Bridge' : 'Loop'));
      if ((await pick.getAttribute('aria-pressed')) === 'false') await pick.click();
      await button(page, 'Send ' + (code.toUpperCase() === 'N' ? 'North' : 'South')).click();
    }
  }
}
test('Bridge Control: run to close, review an earlier minute and branch without replacing the award', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'The morning bell' })).toBeVisible();
  await button(page, 'Send North').click();
  await expect(button(page, 'Send South')).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('two clear minutes');
  await dispatch(page, '.S..N.S');
  await button(page, 'Run to close').click();
  const modal = page.getByRole('dialog');
  await expect(modal).toContainText('42 of 42 on time');
  await expect(modal).toContainText('8 riders had no margin');
  const dl = page.waitForEvent('download');
  await button(page, 'Download review').click();
  const report = await readFile(await (await dl).path(), 'utf8');
  expect(report).toContain('34 on time');
  expect(report).toContain('Set 1 from North via Bridge');
  await modal.getByRole('button', { name: 'Review decisions' }).click();
  const slider = page.getByRole('slider', { name: 'Replay minute' });
  await slider.press('ArrowRight');
  await button(page, 'Take over here').click();
  await expect(page.locator('.bc-clock b')).toHaveText('08:01');
  await button(page, 'Undo minute').click();
  await dispatch(page, 'S.N..N..S');
  await button(page, 'Run to close').click();
  await expect(modal).toContainText('Previous run · 42');
  await button(page, 'Next shift').click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'The turning tide' })).toBeVisible();
  await button(page, 'Choose a shift').click();
  await expect(modal).toContainText('Best · 42 on time');
});
test('Bridge Control: priority, outage and loop orders carry both platforms through the final shift', async ({
  page,
}) => {
  await page.goto(url);
  await button(page, 'Choose a shift').click();
  await page.getByRole('button', { name: /The last sailing/ }).click();
  await button(page, 'Passenger waves').click();
  await expect(page.getByRole('dialog')).toContainText('16 ferry riders');
  await page.keyboard.press('Escape');
  await dispatch(page, 'S.!N.Ns..');
  await expect(button(page, 'Select Bridge')).toContainText('Work to 19:10');
  await dispatch(page, 'n.S.N..S');
  await button(page, 'Run to close').click();
  await expect(page.getByRole('dialog')).toContainText('88 of 88 on time');
  await expect(page.getByRole('dialog')).toContainText('2 permits used');
  await expect(page.getByRole('link', { name: 'Play Through Ticket' })).toHaveAttribute(
    'href',
    '#skyline/finale',
  );
  await button(page, 'All shifts').click();
  await page.getByRole('dialog').getByRole('link', { name: 'Skyline', exact: true }).click();
  await expect(page).toHaveURL(/#skyline$/);
});
test('Bridge Control: live clock pauses, map stays operable at phone widths and blocked storage preserves play', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled');
      },
    }),
  );
  await page.goto(url);
  await expect(page.locator('.bc-info')).toContainText('this tab only');
  await button(page, 'Run clock').click();
  await expect(page.locator('.bc-clock b')).not.toHaveText('08:00');
  await button(page, 'Pause clock').click();
  await expect(button(page, 'Run clock')).toBeVisible();
  for (const [width, height] of [
    [1360, 820],
    [768, 980],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page.locator('.bc-main').evaluate((el) => {
          return (
            el.scrollWidth === el.clientWidth &&
            Array.from(el.querySelectorAll('.bc-art button')).every((btn) => {
              const rect = btn.getBoundingClientRect();
              return rect.left >= 0 && rect.right <= innerWidth;
            })
          );
        }),
      )
      .toBeTruthy();
  }
  await button(page, 'How to play').press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page, 'How to play')).toBeFocused();
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
