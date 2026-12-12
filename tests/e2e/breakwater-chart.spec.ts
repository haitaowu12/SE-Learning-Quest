import { test, expect } from '@playwright/test';

test('a newcomer repairs the reef, traffic and crew cases by touch or keyboard without WebGL', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 375, height: 737 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (...args: unknown[]) {
        return args[0] === 'webgl2' ? null : Reflect.apply(context, this, args);
      },
    });
  });
  await page.goto('./#breakwater');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(page.getByText('3D unavailable · Sailing in 2D chart view')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Skyline' })).toHaveAttribute('href', '#skyline');
  await button('Chart room').click();
  const chart = page.getByRole('region', { name: 'Chart room' });
  await expect(chart).toBeFocused();
  expect(await chart.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const map = chart.getByRole('img').first();
  await expect(map).toHaveAccessibleName(/Reef blocks/);
  const box = (await map.boundingBox())!;
  const tap = (x: number, z: number) => map.click({ position: {
    x: (x + 28) / 56 * box.width, y: (z + 16) / 33 * box.height,
  } });
  await tap(-2, -2);
  await expect(page.getByRole('alert')).toContainText('Choose open water');
  await tap(2, 4);
  await expect(page.getByRole('status')).toContainText('Reply at 2 s');
  await expect(page.getByRole('status')).toContainText('entire route');
  await button('Reset trial').click();
  await expect(map).toHaveAccessibleName(/Reef blocks/);
  await button('Traffic').click();
  await expect(map).toHaveAccessibleName(/Coaster blocks/);
  const slider = page.getByRole('slider', { name: 'Inspect trial time' });
  await slider.press('Home');
  await expect(map).toHaveAccessibleName(/Ferry receiving/);
  await slider.press('End');
  await expect(map).toHaveAccessibleName(/Coaster blocks/);
  await button('Replay').click();
  await button('Pause').click();
  await button('South').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('reply meets the target');
  const evidence = page.locator('.bw-tape').last();
  const recorded = await evidence.innerHTML();
  await page.getByRole('checkbox', { name: 'Also require signal for all 6 s' }).check();
  await expect(page.getByRole('status')).toContainText('Coverage failed');
  await expect(button('Try Night')).toHaveCount(0);
  expect(await evidence.innerHTML()).toBe(recorded);
  await button('South').focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('both the reply and the coverage targets');
  await button('Try Night').click();
  await expect(map).toHaveAccessibleName(/Crew still aft/);
  await button('At 5 s').click();
  await expect(page.getByRole('status')).toContainText('too late');
  await button('At 2 s').click();
  await expect(page.getByRole('status')).toContainText('Reply at 4 s');
  await expect(map).toHaveAccessibleName(/Crew on watch/);
  await button('Finish practice').click();
  await expect(button('Chart room')).toBeFocused();
  await button('Cast off').click();
  const canvas = page.locator('canvas');
  await canvas.click({ position: { x: 214, y: 410 } });
  await page.evaluate(() => window.advanceTime!(1250));
  const route = await page.evaluate(() => JSON.parse(window.render_game_to_text!()));
  expect(route.view).toBe('chart');
  expect(route.cutter.x).toBeGreaterThan(-12);
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /Lift buoy/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('practice pauses the live clock and preserves the route and controls', async ({ page }) => {
  await page.goto('./#breakwater');
  await page.getByRole('button', { name: 'Cast off' }).click();
  await expect(page.locator('.bw-sonde')).toContainText('West Light · Clear');
  await page.keyboard.press('Space');
  await page.keyboard.press('p');
  const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text!()));
  const before = await state();
  expect(before.mode).toBe('paused');
  expect(before.buoys).toHaveLength(1);
  await page.getByRole('button', { name: 'Chart room' }).click();
  await page.getByRole('button', { name: 'Night', exact: true }).click();
  await page.getByRole('button', { name: 'At 2 s' }).click();
  await page.evaluate(() => window.advanceTime!(110000));
  await page.keyboard.press('p');
  await expect(page.getByRole('heading', { name: 'Chart room' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'On standby' })).toBeVisible();
  expect(await state()).toEqual(before);
  await page.getByRole('button', { name: /Resume watch/ }).click();
  await expect(page.getByRole('button', { name: /Lift buoy/ })).toBeVisible();
});
