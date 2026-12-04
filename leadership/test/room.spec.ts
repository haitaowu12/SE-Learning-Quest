import { expect, test, type Page } from '@playwright/test';

type Point = { x: number; y: number };
type Board = {
  pawns: (Point & { id: string; checkedIn: boolean })[];
  markers: (Point & { shape: string })[];
  obstacle: Point;
};
const directions = [
  { label: 'up', x: 0, y: -1 },
  { label: 'down', x: 0, y: 1 },
  { label: 'left', x: -1, y: 0 },
  { label: 'right', x: 1, y: 0 },
];
const cell = (p: Point) => p.x + ',' + p.y;

function nextMove(board: Board, unit: string, shape: string) {
  const start = board.pawns.find((p) => p.id === unit)!;
  if (start.checkedIn) return null;
  const goal = board.markers.find((m) => m.shape === shape)!;
  const occupied = new Set([
    cell(board.obstacle),
    ...board.pawns.filter((p) => !p.checkedIn && p.id !== unit).map(cell),
  ]);
  const queue = [{ ...start, first: '' }];
  occupied.add(cell(start));
  for (const p of queue) {
    for (const d of directions) {
      const x = p.x + d.x,
        y = p.y + d.y,
        key = cell({ x, y });
      if (x < 0 || y < 0 || x > 4 || y > 4 || occupied.has(key)) continue;
      if (x === goal.x && y === goal.y) return p.first || d.label;
      occupied.add(key);
      queue.push({ ...start, x, y, first: p.first || d.label });
    }
  }
  throw Error('No open path for ' + unit);
}

async function say(page: Page, text: string) {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Room messages' })).toContainText(text);
}

test('three private perspectives share a brief, move units, discuss the round and exchange roles', async ({
  browser,
  baseURL,
}, info) => {
  const pages = await Promise.all(
    [0, 1, 2].map(() => browser.newPage({ viewport: { width: 1280, height: 850 } })),
  );
  const [host, guest, runnerGuest] = pages;
  const errors: string[] = [];
  for (const p of pages) p.on('pageerror', (e) => errors.push(e.message));
  try {
    await host.goto(baseURL!);
    await host.getByLabel('Display name').fill('Avery');
    await host.getByRole('button', { name: /Open a room/ }).click();
    const invite = await host.getByLabel('Room invite link').inputValue();
    const code = new URL(invite).searchParams.get('room')!;
    expect([...new URL(invite).searchParams.keys()]).toEqual(['room']);
    await expect(host.getByRole('button', { name: /Start round/ })).toBeDisabled();

    await guest.goto(invite);
    await guest.getByLabel('Display name').fill('Blair');
    await guest.getByRole('button', { name: /Enter room/ }).click();
    await runnerGuest.goto(baseURL!);
    await runnerGuest.getByRole('button', { name: 'Join room', exact: true }).click();
    await runnerGuest.getByLabel('Display name').fill('Casey');
    await runnerGuest.getByLabel('Room code').fill(code);
    await runnerGuest.getByRole('button', { name: /Enter room/ }).click();
    await host.getByRole('button', { name: /Start round/ }).click();
    await Promise.all(
      pages.map((p) =>
        expect(p.getByRole('heading', { level: 1 })).toHaveText(/^(Control|The relay|The floor)$/),
      ),
    );
    const roles = await Promise.all(pages.map((p) => p.getByRole('heading', { level: 1 }).innerText()));
    expect(new Set(roles).size).toBe(3);
    const floor = pages[roles.indexOf('The floor')],
      relay = pages[roles.indexOf('The relay')],
      control = pages[roles.indexOf('Control')];
    await relay.setViewportSize({ width: 390, height: 844 });
    await expect(control.getByRole('img', { name: /cart at/i })).toHaveCount(0);
    await expect(floor.getByText('Mission brief', { exact: true })).not.toBeVisible();
    await expect(floor.getByRole('button', { name: 'Move up' })).toBeDisabled();

    const assignments = await control.locator('.assignments > span').allTextContents();
    const instructions = assignments.map((a) => a.trim().replace(/\s+/g, ' ')).join(', ');
    await say(control, instructions);
    await expect(relay.getByRole('list', { name: 'Room messages' })).toContainText(instructions);
    await expect(floor.getByRole('list', { name: 'Room messages' })).not.toContainText(instructions);
    await relay.getByRole('button', { name: /Travel to the floor/ }).click();
    await expect(relay.getByRole('img', { name: /cart at/i })).toBeVisible();
    await expect(control.locator('#listeners')).toContainText('alone');
    await expect(control.locator('#narration')).toContainText('one question');
    await control.getByLabel('Private notebook').fill('Which decision needs me?');
    await expect(relay.getByLabel('Private notebook')).toHaveValue('');
    await expect(floor.locator('#listeners')).toContainText('Here with you');
    await relay.getByLabel('Private notebook').fill('The cart can close the next crossing.');
    await relay.reload();
    await expect(relay.getByLabel('Private notebook')).toHaveValue(
      'The cart can close the next crossing.',
    );
    expect(await relay.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await say(relay, 'Choose a clear route. ' + instructions);
    await expect(floor.getByRole('button', { name: 'Move up' })).toBeEnabled();
    await expect(control.getByRole('list', { name: 'Room messages' })).not.toContainText(
      'Choose a clear route.',
    );
    await relay.getByRole('button', { name: /Travel to control/ }).click();
    await expect(relay.getByRole('button', { name: /Travel to the floor/ })).toBeEnabled();
    await expect(relay.getByRole('img', { name: /cart at/i })).toHaveCount(0);
    await expect(relay.locator('#listeners')).toContainText('Control ·');
    await expect(relay.locator('#messages .heard').first()).toContainText('Control ·');
    await expect(relay.locator('#messages .heard').last()).toContainText('Floor ·');
    await say(relay, 'The floor has the assignments. The cart is moving.');
    await expect(control.getByRole('list', { name: 'Room messages' })).toContainText(
      'The cart is moving.',
    );

    if (info.project.name === 'chromium') {
      await floor.screenshot({ path: info.outputPath('floor.png') });
      await control.screenshot({ path: info.outputPath('control.png') });
    }
    for (const assignment of assignments) {
      const [, unit, shape] = /Unit\s+([A-F])\s+(circle|triangle)/i.exec(assignment)!;
      await floor.getByLabel('Your unit').selectOption(unit);
      for (let step = 0; step < 24; step++) {
        const state = await floor.evaluate(() =>
          JSON.parse((window as Window & { render_game_to_text(): string }).render_game_to_text()),
        );
        if (state.phase !== 'playing') break;
        const direction = nextMove(state.board, unit, shape);
        if (!direction) break;
        const response = floor.waitForResponse(
          (r) => r.url().endsWith('/actions') && r.request().method() === 'POST',
        );
        await floor.getByRole('button', { name: 'Move ' + direction }).click();
        await response;
      }
    }
    await Promise.all(
      pages.map((p) =>
        expect(p.getByRole('heading', { name: 'Common room', exact: true })).toBeVisible(),
      ),
    );
    await expect(host.getByText(/2 of 2 units checked in/)).toBeVisible();
    const draft = 'My information was out of date.';
    await guest.getByLabel('Message', { exact: true }).fill(draft);
    await host.getByRole('button', { name: /Next prompt/ }).click();
    await expect(guest.getByText(/Discussion 2 of 3/i)).toBeVisible();
    const target = guest.getByLabel('Reply to');
    await expect(target).toHaveValue('0');
    await guest.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(target).toHaveValue('1');
    await expect(guest.locator('#notes-body ul').first()).toContainText(draft);
    await target.selectOption('0');
    await say(guest, 'I also needed the time of the observation.');
    await expect(target).toHaveValue('1');
    await say(guest, 'I could change route once I knew the destination.');
    await expect(guest.locator('#notes-body ul').first()).toContainText('time of the observation');
    await expect(guest.locator('#notes-body ul').nth(1)).toContainText('change route');
    await expect(host.getByRole('list', { name: 'Room messages' })).toContainText(
      'I could change route',
    );
    if (info.project.name === 'chromium')
      await host.screenshot({ path: info.outputPath('common.png') });
    await host.getByRole('button', { name: /Play again/ }).click();
    for (const [i, p] of pages.entries()) {
      await expect(p.getByRole('heading', { level: 1 })).toHaveText(/^(Control|The relay|The floor)$/);
      await expect(p.getByRole('heading', { level: 1 })).not.toHaveText(roles[i]);
    }
    expect(errors).toEqual([]);
  } finally {
    await Promise.all(pages.map((p) => p.context().close()));
  }
});

for (const [total, mode] of [
  [4, 'human'],
  [6, 'auto'],
  [10, 'auto'],
] as const) {
  test(
    total + ' seats run with ' + mode + ' facilitation and a shared take-away',
    async ({ browser, baseURL }, info) => {
      const pages: Page[] = [];
      try {
        const host = await browser.newPage({ viewport: { width: 1280, height: 880 } });
        pages.push(host);
        await host.goto(baseURL!);
        await host.getByLabel('Display name').fill('Kai');
        await host.getByRole('button', { name: /Open a room/ }).click();
        await host.getByLabel('Group size').selectOption(String(total));
        await expect(host.locator('#players')).toContainText(' / ' + total + ' here');
        if (mode === 'human') {
          await host.getByRole('combobox', { name: 'Facilitation', exact: true }).selectOption(mode);
          await expect(host.locator('#team-plan')).toContainText('1 coordinator');
        }
        if (info.project.name === 'chromium' && total === 10)
          await host.screenshot({ path: info.outputPath('ten-seats.png') });
        const url = await host.getByLabel('Room invite link').inputValue();
        const guests = await Promise.all(Array.from({ length: total - 1 }, () => browser.newPage()));
        pages.push(...guests);
        await Promise.all(
          guests.map(async (p, i) => {
            await p.goto(url);
            await p.getByLabel('Display name').fill('Crew ' + (i + 1));
            await p.getByRole('button', { name: /Enter room/ }).click();
          }),
        );
        await host.getByRole('button', { name: /Start round/ }).click();
        await Promise.all(
          pages.map((p) =>
            expect(p.getByRole('heading', { level: 1 })).toHaveText(
              /^(The floor|The relay|Control|Coordinator)$/,
            ),
          ),
        );
        const roles = await Promise.all(
          pages.map((p) => p.getByRole('heading', { level: 1 }).innerText()),
        );
        const floor = pages[roles.indexOf('The floor')],
          desk = pages[roles.indexOf('Control')],
          runner = pages[roles.indexOf('The relay')];
        if (total === 10) {
          for (const [i, page] of pages.entries()) {
            if (roles[i] !== 'The floor') continue;
            const unit = await page.getByLabel('Your unit').inputValue();
            await expect(page.locator('#call-sign')).toContainText('Unit ' + unit);
            await expect(page.locator('#listeners')).toContainText('(Unit ');
          }
          await expect(desk.locator('#listeners')).toContainText('(Runner ');
        }
        await floor.getByRole('button', { name: 'Need more context' }).click();
        await expect(floor.locator('#station-signal')).toContainText('Needs more context');
        await expect(desk.locator('#station-signal')).toBeEmpty();
        if (mode === 'human') {
          await expect(host.getByRole('heading', { level: 1 })).toHaveText('Coordinator');
          await expect(host.locator('#events')).toContainText('Needs more context');
          await host.getByLabel('Audience').selectOption('floor');
          await host.getByLabel('Your question').fill('What decision are you waiting to make?');
          await host.getByRole('button', { name: 'Send prompt' }).click();
          await expect(floor.locator('#narration')).toHaveText(
            'What decision are you waiting to make?',
          );
          await expect(desk.locator('#narration')).not.toContainText('waiting to make');
          if (info.project.name === 'chromium')
            await host.screenshot({ path: info.outputPath('coordinator.png') });
        } else {
          await expect(floor.locator('#narration')).toContainText('context');
          await expect(runner.locator('#narration')).not.toContainText('asked for context');
        }
        await runner.getByRole('button', { name: /Travel to the floor/ }).click();
        await expect(runner.getByRole('img', { name: /cart at/i })).toBeVisible();
        await say(runner, 'Decide your route together.');
        await expect(floor.getByRole('button', { name: 'Move up' })).toBeEnabled();
        // Send and move in quick succession on a slow connection.
        let releaseChat = () => {};
        const chatGate = new Promise<void>((resolve) => { releaseChat = resolve; });
        await floor.route('**/actions', async (route) => {
          await chatGate;
          await route.continue();
        }, { times: 1 });
        const moved = floor.waitForResponse((r) =>
          r.url().endsWith('/actions') && r.request().method() === 'POST' &&
          r.request().postDataJSON().type === 'move',
        );
        try {
          await floor.getByLabel('Message', { exact: true }).fill('Going up.');
          await floor.getByRole('button', { name: 'Send', exact: true }).click();
          await expect(floor.getByRole('button', { name: 'Sending…' })).toBeDisabled();
          const up = floor.getByRole('button', { name: 'Move up' });
          await up.click();
          await expect(floor.locator('#unit-pos')).toContainText('Moving to');
          await expect(up).toBeDisabled();
        } finally {
          releaseChat();
        }
        expect((await moved).ok()).toBeTruthy();
        await expect(floor.locator('#unit-pos')).not.toContainText('Moving to');
        // Keep one host action in flight while they confirm the end of the round.
        let releaseSignal = () => {};
        if (total === 10) {
          const gate = new Promise<void>((resolve) => { releaseSignal = resolve; });
          await host.route('**/actions', async (route) => {
            await gate;
            await route.continue();
          }, { times: 1 });
          await Promise.all([
            host.waitForRequest((r) => r.url().endsWith('/actions') && r.method() === 'POST'),
            host.getByRole('button', { name: 'Conditions changed' }).click(),
          ]);
        }
        try {
          await host.getByRole('button', { name: 'End round' }).click();
          await host.getByRole('button', { name: 'End and regroup' }).click();
        } finally {
          releaseSignal();
        }
        await Promise.all(
          pages.map((p) =>
            expect(p.getByRole('heading', { name: 'Common room', exact: true })).toBeVisible(),
          ),
        );
        await expect(desk.locator('#prompt')).toContainText(/context/i);
        if (total === 10) {
          await desk.setViewportSize({ width: 390, height: 844 });
          const chat = await desk.locator('#say-form').boundingBox();
          const record = await desk.locator('.round-record').boundingBox();
          expect(chat!.y).toBeLessThan(record!.y);
          expect(await desk.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
          if (info.project.name === 'chromium')
            await desk.screenshot({ path: info.outputPath('ten-mobile-discussion.png') });
        }
        if (mode === 'human') {
          await host.getByLabel('Your question').fill('Who could choose the route on your shift?');
          await host.getByRole('button', { name: 'Send prompt' }).click();
          await expect(desk.locator('#followup')).toHaveText(
            'Kai asks · Who could choose the route on your shift?',
          );
        }
        for (let index = 0; index < 3; index++) {
          const answer = [
            'I could see the cart but needed the destination.',
            'A returning runner could tell us what had changed.',
            'I will agree a decision boundary at our next handoff.',
          ][index];
          await say(floor, answer);
          if (mode === 'human')
            await host
              .getByRole('button', { name: index === 2 ? 'Finish discussion' : /Next prompt/ })
              .click();
          else {
            await expect(desk.locator('#narration')).toContainText(answer);
            if (info.project.name === 'chromium' && total === 6 && index === 1)
              await desk.screenshot({ path: info.outputPath('guided-discussion.png') });
            await Promise.all(
              pages
                .filter((p) => p !== floor)
                .map((p) => p.getByRole('button', { name: 'Pass this question' }).click()),
            );
          }
          await Promise.all(
            pages.map((p) =>
              expect(p.locator('#prompt-num')).toHaveText(
                index === 2 ? 'Discussion complete' : 'Discussion ' + (index + 2) + ' of 3',
              ),
            ),
          );
        }
        await expect(desk.locator('#notes-body')).toContainText('decision boundary');
        const download = desk.waitForEvent('download');
        await desk.getByRole('button', { name: 'Download group notes' }).click();
        const file = await download;
        const stream = await file.createReadStream();
        const chunks = [];
        for await (const chunk of stream!) chunks.push(chunk);
        const notes = Buffer.concat(chunks).toString();
        expect(notes).toContain('needed the destination');
        expect(notes).toContain('decision boundary');
        if (mode === 'human') expect(notes).toContain('Who could choose the route');
      } finally {
        await Promise.all(pages.map((p) => p.context().close()));
      }
    },
  );
}
