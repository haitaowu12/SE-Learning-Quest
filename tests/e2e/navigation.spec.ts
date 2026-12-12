import { expect, test } from '@playwright/test';

// Catalogue links are same-origin even when the build lives under a subdirectory.
test('each game can return to the catalogue on a phone, including gated chapters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const paths = [
    'classic',
    'night',
    'adventure',
    'adventure/council',
    'adventure/archive',
    'adventure/voyage',
    'episodes',
    'coffee',
    'harbour',
    'breakwater',
  ];
  const games = page.getByRole('link', { name: 'All games', exact: true });
  for (const path of paths) {
    await page.goto('/renamed-project/#' + path);
    await expect(games).toHaveAttribute('href', '#games');
    await expect(games).toBeInViewport();
    const bounds = await games.boundingBox();
    expect(bounds!.x, path).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width, path).toBeLessThanOrEqual(321);
    await games.click();
    await expect(page).toHaveURL(/\/renamed-project\/#games$/);
    await expect(page.locator('body')).toHaveAttribute('data-app', 'catalogue');
  }
  await page.goto('/renamed-project/signal-floor/');
  await expect(games).toHaveAttribute('href', '../#games');
  await expect(page.getByRole('button', { name: 'Create room', exact: true })).toBeVisible();
  await games.click();
  await expect(page).toHaveURL(/\/renamed-project\/#games$/);
  await expect(page.locator('body')).toHaveAttribute('data-app', 'catalogue');
});

test('lab URLs restore the selected game while lab switches and history preserve progress', async ({
  page,
}) => {
  await page.goto('./#coffee');
  await expect(page).toHaveTitle(/Coffee Lab/);
  await page.getByRole('button', { name: /2\s*Define/ }).click();
  await page.getByRole('link', { name: 'Harbour Line' }).click();
  await expect(page).toHaveURL(/#harbour$/);
  await expect(page).toHaveTitle(/Harbour Line/);
  await page.getByRole('button', { name: 'Start Episode' }).click();
  await page.getByRole('button', { name: 'Open Chapter' }).first().click();
  await page
    .getByRole('button', { name: /Commit action/ })
    .first()
    .click();
  await page.getByRole('link', { name: 'Coffee Lab' }).click();
  await expect(page.locator('.micro-check h3')).toContainText('Which statement is a requirement');
  await page.goBack();
  await expect(page).toHaveURL(/#harbour$/);
  await page.getByRole('button', { name: 'Resume Mission' }).click();
  await expect(page.locator('.decision-stage')).toContainText('2 of 3');
  await page.goForward();
  await expect(page).toHaveURL(/#coffee$/);
  await expect(page.locator('.micro-check h3')).toContainText('Which statement is a requirement');
  await page.getByRole('link', { name: 'Lab menu' }).click();
  await expect(page).toHaveURL(/#episodes$/);
  await page.getByRole('button', { name: 'EP1 Self-check' }).click();
  await expect(page.getByRole('heading', { name: /Coffee Lab Readiness/ })).toBeVisible();
  await page.getByRole('button', { name: 'Lab menu' }).click();
  await expect(page.getByRole('button', { name: 'Enter Rail Quest' })).toBeVisible();
});

test('Classic keeps an unsaved expedition across a catalogue visit when storage is blocked', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked for test', 'SecurityError');
      },
    });
  });
  await page.goto('./#classic');
  const skip = page.getByRole('link', { name: 'Skip to the adventure' });
  await skip.focus();
  await skip.press('Enter');
  await expect(page.locator('#rpg-main')).toBeFocused();
  await expect(page).toHaveURL(/#classic$/);
  await page.getByRole('button', { name: 'Begin the journey' }).click();
  await page.locator('[data-open-quest="q01"]').click();
  const title = await page.locator('[data-scene-heading]').innerText();
  await page.getByRole('link', { name: 'All games', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-app', 'catalogue');
  await page.goBack();
  await expect(page.locator('[data-scene-heading]')).toHaveText(title);
  await expect(page.getByRole('alert')).toContainText('Browser storage is unavailable');
});
