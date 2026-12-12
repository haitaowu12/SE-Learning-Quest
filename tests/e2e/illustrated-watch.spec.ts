import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { saveKey } from '../../src/adventure/model.ts';
import { voyageSaveKey } from '../../src/adventure/voyage/model.ts';
import { atScene } from '../voyage-helpers.ts';

const path = '/SE-Learning-Quest/';

for (const [device, fix, other] of [
  ['beacon', 'Move crates', 'Send relief'],
  ['messenger', 'Send relief', 'Move crates'],
]) {
  test(`Lower Quay • ${device} • try the wrong night repair and recover without touching day evidence`, async ({ page }) => {
    const key = saveKey(path);
    const saved = () => page.evaluate(k => localStorage.getItem(k), key);
    const button = (name: string) => page.getByRole('button', { name, exact: true });
    await page.setViewportSize({ width: device === 'beacon' ? 390 : 320, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path + '#adventure');
    const scene = page.locator('.av-scene-canvas');
    await expect(scene).toBeInViewport();
    const box = (await scene.boundingBox())!;
    // Tap the body of the illustrated lamp, away from its caption.
    await page.mouse.click(box.x + box.width * .19, box.y + box.height * .56);
    await expect(page.getByRole('heading', { name: 'Tower log' })).toBeFocused();
    await button('Play crystal').click();
    await button('Go to Lower Quay').click();
    await button('Talk to Mara').click();
    await button('Try the old bell').click();
    await button('Observe crew').click();
    await button('Visit the warning station').click();
    await page.locator(`[data-device="${device}"]`).click();
    await page.locator('[data-meaning=hold]').click();
    await page.locator('[data-rehearse]').click();
    await expect(scene).toBeInViewport({ ratio: .95 });
    await button('Open day ledger').click();
    await expect(page.getByRole('heading', { name: 'Mara’s day watch ledger' })).toBeFocused();
    await expect(page.locator('[data-evidence=lamp]')).toBeInViewport({ ratio: .95 });
    await page.locator('[data-evidence=lamp]').click();
    await page.locator('[data-claim-slot=sent]').click();
    const day = await saved();
    await button('Try the night shift').click();
    await expect(button('Send relief')).toBeFocused();
    await expect(page.locator('[data-finish]')).toHaveCount(0);
    const trace = page.getByRole('region', { name: 'Practice observations' });
    await expect(trace.locator('[data-result=gap]')).toHaveCount(2);
    await button(other).press('Enter');
    await expect(trace.locator('[data-result=gap]')).toHaveCount(2);
    await button(fix).press('Space');
    await expect(trace.locator('[data-result=met]')).toHaveCount(3);
    await expect(scene).toBeInViewport({ ratio: .95 });
    expect(await page.locator('.adventure').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    await button('Reset night shift').click();
    await expect(trace.locator('[data-result=gap]')).toHaveCount(2);
    await button('Return to the day rehearsal').click();
    await expect(button('Try the night shift')).toBeFocused();
    await button('Replay rehearsal').click();
    expect(await saved()).toBe(day);
    await page.reload();
    await expect(page.locator('[data-claim-slot=sent]')).toContainText('Tower log');
    await expect(page.locator('[data-finish]')).toBeDisabled();
    await page.locator('[data-evidence=trial]').click();
    await page.locator('[data-claim-slot=acted]').click();
    await expect(page.locator('[data-finish]')).toBeEnabled();
  });
}

test('Asterfall compares only recorded exercises for the same quay and current configuration', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(({key, json}) => localStorage.setItem(key, json),
    { key: voyageSaveKey(path), json: JSON.stringify(atScene('warning')) });
  await page.goto(path + '#adventure/voyage');
  await page.locator('[data-voyage-choice="warning:exposed"]').click();
  await page.locator('[data-voyage-run=day]').click();
  await page.locator('[data-voyage-run=night]').click();
  const comparison = page.getByRole('region', { name: 'Compare watch conditions' });
  await expect(comparison.getByRole('list')).toHaveCount(2);
  await expect(comparison.getByText(/s to notice/)).toHaveCount(1);
  await expect(comparison.getByRole('button', { name: 'Lower Quay' })).toHaveAttribute('aria-pressed', 'true');
  await expect(comparison.locator('[data-result=gap]')).toHaveCount(2);
  await comparison.getByRole('button', { name: 'North Watch' }).click();
  await expect(comparison.locator('[data-result=gap]')).toHaveCount(0);
  await expect(comparison.locator('[data-result=met]')).toHaveCount(6);
  await expect(comparison.getByText(/s to notice/)).toHaveCount(2);
  await page.locator('[data-voyage-choice="warning:beacon"]').click();
  await expect(comparison).toHaveCount(0);
});
