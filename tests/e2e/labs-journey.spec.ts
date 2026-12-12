import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function openLab(page: Page, name: string) {
  await page.goto('./#episodes');
  await page.getByRole('button', {name}).click();
}

async function fits(page: Page) {
  expect(await page.locator('#ui-root, .quest-scroll').evaluateAll(nodes =>
    nodes.every(el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
}

test('service trial separates the average from meeting fit and only credits matched facts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLab(page, 'Start Coffee Lab');
  const rush = page.getByRole('region', { name: 'Morning rush' });
  await expect(rush).toContainText('220 s average');
  await rush.getByRole('button', {name: /Faster brewer/}).click();
  await expect(rush).toContainText('167.5 s average · Pass');
  await expect(rush).toContainText('Lou and Sam miss');
  await rush.getByRole('button', {name: /Pre-stock/}).click();
  await expect(rush).toContainText('6/6 on time');
  await rush.getByRole('button', {name: /Rush of eight/}).click();
  await expect(rush).toContainText('8/8 on time');
  await fits(page);
  const items = page.locator('.practice-card select');
  await expect(items).toHaveCount(7);
  for (const item of await items.all()) await item.selectOption('System element');
  await page.getByText('The office coffee service plus', {exact: false}).click();
  const note = page.locator('.artifact-capture textarea');
  await note.fill('Pre-stock cups. A fast brewer alone left two colleagues late.');
  const save = page.getByRole('button', {name: 'Save Artifact'});
  await expect(save).toBeDisabled();
  for (const label of ['Employees', 'Finance approval', 'Vendor support']) {
    await page.getByRole('combobox', {name: label}).selectOption('External actor');
  }
  await page.getByRole('combobox', {name: 'Peak wait time'}).selectOption('Measure');
  await page.getByRole('combobox', {name: 'Morning demand stays stable'}).selectOption('Assumption');
  await save.click();
  await expect(page.getByText('Artifact saved')).toBeVisible();
  await page.getByRole('button', {name: 'Next Lesson'}).click();
  await expect(page.locator('.micro-check h3')).toContainText('Which statement is a requirement');
  await expect(page.locator('.micro-check p')).toHaveCount(0);
  await expect(page).toHaveURL(/#coffee$/);
  await page.reload();
  await expect(page.locator('.micro-check h3')).toContainText('Which statement is a requirement');
  await page.getByRole('button', {name: /1\s*Frame/}).click();
  await expect(note).toHaveValue(/two colleagues late/);
  await note.fill('');
  await expect(page.getByRole('button', {name: 'Update Artifact'})).toBeDisabled();
});

test('what-if leaves the mission unchanged, and a replay keeps the original campaign', async ({ page }) => {
  const key = 'se_learning_quest_campaign_ep2-rail-quest';
  const snapshot = () => page.evaluate(k => localStorage.getItem(k), key);
  await openLab(page, 'Enter Rail Quest');
  await page.getByRole('button', {name: 'Start Episode'}).click();
  for (const width of [390, 1121, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const chapters = page.locator('.vee-node');
    await expect(chapters).toHaveCount(7);
    expect(await chapters.evaluateAll(nodes => {
      const cards = nodes.map(el => el.getBoundingClientRect());
      return cards.every((a, i) => cards.slice(i + 1).every(b =>
        a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top));
    })).toBe(true);
    await fits(page);
  }
  await page.getByRole('button', {name: 'Open Chapter'}).first().click();
  const commit = (index = 0) => page.getByRole('button', {name: /Commit action/}).nth(index).click();
  const exercise = async () => {
    const submit = page.getByRole('button', {name: 'Submit Exercise'});
    await expect(submit).toBeDisabled();
    const people = page.getByRole('checkbox');
    await people.nth(0).check();
    await people.nth(1).check();
    await expect(people.nth(2)).toBeDisabled();
    await expect(people.nth(3)).toBeDisabled();
    await submit.click();
    await expect(page.locator('.scorecard')).toContainText('You focused on the two actors');
  };
  await commit();
  const committed = await snapshot();
  await page.getByRole('combobox', {name: /What if/}).selectOption('promise-all-features');
  const row = page.getByRole('row', {name: /System quality/});
  await expect(row.getByRole('cell')).toHaveText(['56', '64', '56']);
  expect(await snapshot()).toBe(committed);
  await commit();
  await commit();
  await exercise();
  const original = await snapshot();
  await page.getByRole('button', {name: 'Replay Chapter'}).click();
  await expect(page.getByText(/Original starting conditions/)).toBeVisible();
  await commit(1);
  await commit();
  await commit();
  await exercise();
  await expect(page.getByText('Replay compared with your original run')).toBeVisible();
  expect(await snapshot()).toBe(original);
  await page.setViewportSize({width: 320, height: 700});
  await fits(page);

  // Older campaign saves could contain a second attempt in progress.
  const legacy = JSON.parse(original!);
  legacy.data.activeMission = JSON.parse(committed!).data.activeMission;
  const partial = JSON.stringify(legacy);
  await page.evaluate(([k,v]) => localStorage.setItem(k,v), [key,partial]);
  await expect(page).toHaveURL(/#harbour$/);
  await page.reload();
  await page.getByRole('button', {name:'Resume Mission'}).click();
  await expect(page.getByText(/Original starting conditions/)).toBeVisible();
  await expect(page.locator('.decision-stage')).toContainText('2 of 3');
  await commit();
  await commit();
  await exercise();
  expect(await snapshot()).toBe(partial);
});

test('denied browser storage keeps play available and warns before reload', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('disabled'); } });
  });
  await openLab(page, 'Start Coffee Lab');
  await expect(page.getByText(/Browser storage unavailable/)).toBeVisible();
  await page.getByRole('button', {name: /2\s*Define/}).click();
  await page.getByRole('link', {name: 'Lab menu'}).click();
  await page.getByRole('button', {name: 'Start Coffee Lab'}).click();
  await expect(page.locator('.micro-check h3')).toContainText('Which statement is a requirement');
});
