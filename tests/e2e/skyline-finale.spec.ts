import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const path = '/SE-Learning-Quest/#skyline/finale';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const board = (page: Page) => page.locator('.tt-root');

test('Through Ticket joins the three clocks, signs one design and reveals its limit on a phone', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const click = (name: string) => button(page, name).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  const result = page.getByRole('status');
  const log = page.getByRole('dialog');
  await click('Run journey');
  await expect(result).toContainText('4/8 aboard');
  await expect(result).toContainText('Recover 5 s');
  await click('Passenger log · 3/3 local checks passed');
  await expect(log).toContainText('08:10:15');
  await click('Ferry leaves 08:10:10');
  await expect(page.getByRole('slider')).toHaveValue('610');
  await click('Skip');
  for (const name of ['08:04 +2', 'Loop +1', 'Visitors +1', 'Prepay +1']) await click(name);
  await click('Run journey');
  await expect(result).toContainText('123 s spare');
  await click('Passenger log · 3/3 local checks passed');
  await expect(log).toContainText('Previous plan in this same case · 4 aboard, 5 s late');
  await page.keyboard.press('Escape');
  await click('Next case');
  await click('Run journey');
  await click('Next case');
  await click('Run journey');
  await expect(result).toContainText('3 s spare');
  await page.reload();
  await click('Sign service');
  await expect(log).toContainText('Weakest margin · 3 s');
  await click('Try the stress test');
  await click('Run journey');
  await expect(result).toContainText('Recover 17 s');
  await click('View service');
  await expect(log).toContainText('The last pair missed by 17 s');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await board(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.reload();
  await expect(button(page, 'Signed plan')).toBeVisible();
  await page.goto('/renamed-project/#skyline/finale');
  await expect(button(page, 'Run journey')).toBeVisible();
  await expect(button(page, 'Signed plan')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Through Ticket imports a signed Quay plan with browser storage disabled and retains it across routes', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled');
      },
    }),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const click = (name: string) => button(page, name).click();
  await page.goto('/SE-Learning-Quest/#skyline/quay');
  await click('Increase ferry hold');
  await click('Run trip');
  await click('Sign off shift');
  await click('Start shift 2');
  await page.getByRole('link', { name: 'Skyline campaign', exact: true }).click();
  await page.getByRole('link', { name: 'Open Through Ticket', exact: true }).click();
  await click('Use a Quay plan');
  await click('Copy settings');
  const lift = page
    .getByRole('group', { name: 'Lifts for four visitors' })
    .getByRole('button', { name: 'Local' });
  await expect(lift).toHaveAttribute('aria-pressed', 'true');
  await click('Run journey');
  await expect(page.locator('.tt-warning')).toContainText('last until reload');
  await page.getByRole('link', { name: 'Skyline', exact: true }).click();
  await page.getByRole('link', { name: 'Open Through Ticket', exact: true }).click();
  await expect(lift).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Run again')).toBeVisible();
});

test('Through Ticket playback, seeking and dialogs support keyboard use', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(path);
  const click = (name: string) => button(page, name).click();
  await button(page, 'Field guide').press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Field guide')).toBeFocused();
  await click('Run journey');
  await click('Pause');
  await expect(button(page, 'Resume')).toBeVisible();
  await click('Resume');
  await click('Skip');
  const clock = page.getByRole('slider');
  await clock.press('Home');
  await expect(clock).toHaveValue('0');
  await clock.press('End');
  await expect(page.getByRole('status')).toContainText('4/8 aboard');
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
