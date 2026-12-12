import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('The Ninth Light carries the crossing from the rehearsal to Kit on a phone', async ({ page }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(12000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const click = (name: string) => button(name).click();
  const steps = async (...names: string[]) => {
    for (const name of names) await click(name);
  };
  const slider = async (name: string, ticks: number) => {
    const control = page.getByRole('slider', { name, exact: true });
    await control.press('Home');
    for (let i = 0; i < ticks; i++) await control.press('ArrowRight');
  };
  const log = page.getByRole('dialog', { name: 'Keeper’s log' });
  const story = page.getByRole('main', { name: /The Ninth Light/ });
  const fits = async () => {
    expect(await story.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  };

  await test.step('Enter from Games and check keyboard access to the log', async () => {
    await page.goto('#games');
    await page.getByRole('link', { name: 'Begin story' }).click();
    await expect(page).toHaveURL(/#night$/);
    await expect(story).toContainText('Act 1 of 5');
    await click('Sound');
    await click('Neri');
    await expect(story).toContainText('The ferry horn is on both tapes.');
    await button('Keeper’s log').press('Enter');
    await expect(log).toContainText('Current watch');
    await expect(button('Replay act 2')).toHaveCount(0);
    const audit = await new AxeBuilder({ page })
      .include('.nt-log')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(log).toBeHidden();
    await fits();
  });

  await test.step('Synchronise the recordings and replace gate scans with deck evidence', async () => {
    await click('Investigate the pier');
    await slider('Drift clock correction', 5);
    await steps(
      'Sync recordings',
      'Next event',
      'Pin frame',
      'Next event',
      'Next event',
      'Next event',
      'Pin frame',
      'Next event',
      'Pin frame',
      'Compare frames',
    );
    await fits();
    await click('Test both nights');
    await expect(story).toContainText('Count where people actually board.');
    await steps('Deck counter', 'Home Light');
    await slider('Check moved to Pine', 5);
    await steps('Test both nights', 'Sera at the deck', 'Send Sera');
    await expect(story).toContainText('Lio missed the boat by 5 seconds');
  });

  await test.step('Return from the dive with both objects and a queued radio', async () => {
    await steps('Rig the Manta', 'Both', 'Fusion', 'Receipt', 'Buffer', 'Launch Manta');
    const pilot: Record<string, string> = {
      D: 'Thrust down',
      U: 'Thrust up',
      L: 'Thrust left',
      R: 'Thrust right',
      S: 'Scan',
      C: 'Latch',
      B: 'Brake',
    };
    for (const order of 'DDRRDDLSC') await click(pilot[order]);
    await expect(story).toContainText('Cell aboard');
    await page.reload();
    await expect(story).toContainText('Cell aboard');
    await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
    await fits();
    for (const order of 'RURRDSCULBLLULLUU') await click(pilot[order]);
    await expect(story).toContainText('1 Wh left');
    await click('Hand over transmitter');
    await expect(story).toContainText('can retry a missed message');
  });

  await test.step('Time two routes and test a relay outage', async () => {
    await click('Plot a radio link');
    await expect(story).toContainText('6 of 6 cells left');
    await steps(
      'Relay H',
      'Relay I',
      'Drift',
      'Add backup',
      'Relay A',
      'Relay B',
      'Relay C',
      'Drift',
      'Tune slots',
    );
    await steps(
      'H slot 1',
      'I slot 3',
      'A slot 1',
      'B slot 3',
      'C slot 1',
      'Back to chart',
      'Send test',
      'Test squall',
    );
    await expect(story).toContainText('5 s · No verified fallback');
    await click('Cut a relay');
    await expect(story).toContainText('7 s · Independent fallback proved');
    await fits();
    await click('Publish link');
    await expect(story).toContainText('The radio trial took up to 7 seconds.');
  });

  await test.step('Dispatch both trains and send the boarding manifest', async () => {
    await steps(
      'Take the controls',
      'Board Jun and Sol',
      'Board Lio and Fen',
      'Launch trains',
      'Send via loop',
      'Wait one minute',
      'Send via bridge',
    );
    await steps('Open twin lifts', 'Shorten loop exit', 'Hold 10 seconds', 'Run boarding');
    await expect(story).toContainText('Bus kept · 11 s to spare');
    await fits();
    await click('Send manifest');
    await expect(button('Repair the press')).toBeVisible();
    await click('Keeper’s log');
    for (const evidence of [
      'Sera at the deck',
      'Extra cell · buffer',
      'Two paths · 7 s',
      '8 aboard · 11 s spare',
      'The ferry left at 20:10:10.',
    ]) {
      await expect(log).toContainText(evidence);
    }
    await click('Close');
  });

  async function verifyPress() {
    await steps('Repair the press', 'Test tape');
    await expect(story).toContainText('Ira has a deck slip');
    await steps('Punch 1 · First per name', 'Punch 3 · Deck');
    await expect(story).toContainText('4 of 8 names · Light off');
    await steps('Test tape', 'Next tape', 'Test tape', 'Next tape');
    await fits();
    await click('Test tape');
    await expect(story).toContainText('One name short');
    await expect(button('Light the ninth lamp')).toHaveCount(0);
  }
  await test.step('Prove the press and reject an early signal before the on-time recovery', async () => {
    await verifyPress();
    await click('Send reading');
    await expect(story).toContainText('17 s early');
    await slider('Read at', 40);
    await steps('Send reading', 'Light the ninth lamp');
    await expect(story).toContainText('Nine lights on Drift');
    await expect(story).toContainText('2 seconds before the bell');
    await page.reload();
    await expect(story).toContainText('Nine lights on Drift');
    await fits();
    await click('Find the limit');
    await slider('Lift group delay', 13);
    await click('Check limit');
    await expect(story).toContainText('Limit found. At +14 s');
    await fits();
    await click('Return to Drift');
  });
  await test.step('Keep an alternate ending and export the observations for both crossings', async () => {
    await steps('Compare crossings', 'Replay act 5', 'Start replay');
    await verifyPress();
    await page.getByRole('button', { name: /Courier boat/ }).click();
    await slider('Read at', 27);
    await steps('Send reading', 'Light the ninth lamp');
    await expect(story).toContainText('After the bell');
    await expect(story).toContainText('9 seconds after the bell');
    await click('Compare crossings');
    await expect(log).toContainText('20:10:29 · after the bell');
    await expect(log).toContainText('20:10:18 · by the bell');
    const snapshot = page.waitForEvent('download');
    await click('Export log');
    const dl = await snapshot;
    expect(dl.suggestedFilename()).toBe('Ninth-Light-log.md');
    const path = await dl.path();
    const md = (await import('node:fs')).readFileSync(path!, 'utf8');
    expect(md).toContain('Alternate crossing');
    expect(md).toContain('20:10:18');
    expect(md).toContain('20:10:29');
    await click('Switch crossings');
    await expect(story).toContainText('Nine lights on Drift');
    await page.getByRole('link', { name: 'All games' }).click();
    await page.getByRole('link', { name: 'Revisit the ending' }).click();
    await expect(story).toContainText('Nine lights on Drift');
  });
  expect(errors).toEqual([]);
});
