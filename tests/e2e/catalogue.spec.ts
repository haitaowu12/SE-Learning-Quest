import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('The default catalogue filters eight distinct destinations and preserves browser history', async ({
  page,
}) => {
  await page.goto('./');
  const shelf = page.locator('.qe-shelf a');
  await expect(shelf).toHaveCount(8);
  expect(await shelf.evaluateAll((links) => links.map((a) => a.getAttribute('href')))).toEqual([
    '#skyline',
    '#mbse',
    '#breakwater',
    '#adventure',
    '#coffee',
    '#harbour',
    '#classic',
    './signal-floor/',
  ]);
  await page.getByRole('button', { name: 'Solo' }).click();
  await expect(shelf).toHaveCount(7);
  await page.getByRole('button', { name: 'Group' }).click();
  await expect(shelf).toHaveCount(1);
  await shelf.click();
  await expect(page.getByRole('button', { name: 'Create room', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'All games' }).click();
  await expect(shelf).toHaveCount(8);
  await shelf.nth(1).click();
  await expect(page.getByRole('heading', { name: 'A missing signal' })).toBeVisible();
  await page.goBack();
  await expect(shelf).toHaveCount(8);
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'A missing signal' })).toBeVisible();
});
test('Campaign previews target the right chapter, including at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto('./#games');
  for (const selector of ['.qe-root', '.sh-home']) {
    await expect(page.locator(selector)).toBeVisible();
    expect(await page.locator(selector).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
    const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    if (selector === '.qe-root') await page.locator('.qe-game[href="#skyline"]').click();
  }
  await expect(page.locator('.sh-home header')).toContainText('0 / 16');
  for (const [i, k] of ['quay', 'network', 'control', 'finale'].entries()) {
    await page.locator('.sh-stop button').nth(i).click();
    await expect(page.locator('.sh-play')).toHaveAttribute('href', '#skyline/' + k);
    await expect(page.locator('.sh-stop a').nth(i)).toHaveAttribute('href', '#skyline/' + k);
  }
});
