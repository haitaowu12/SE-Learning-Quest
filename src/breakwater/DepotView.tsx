import { useEffect, useRef } from 'react';

// An oblique view keeps the gate opening, its drive and the operator on the same sheet.
export function DepotView({ panelLit, walk, closure }: { panelLit: boolean; walk: number; closure: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const c = ctx;
    const toScreen = (east: number, south: number, height = 0): [number, number] => [
      409 + east * 12.5 - south * 6.1,
      300 + east * 3.9 + south * 5.5 - height * 10.5,
    ];
    const polygon = (color: string, ...points: [number, number][]) => {
      c.fillStyle = color;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    };
    const line = (color: string, width: number, a: [number, number], b: [number, number]) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    };
    const box = (u: number, v: number, w: number, d: number, h: number, y: number, fills: string[]) => {
      const back = toScreen(u, v, y + h),
        right = toScreen(u + w, v, y + h);
      const front = toScreen(u + w, v + d, y + h),
        left = toScreen(u, v + d, y + h);
      polygon(fills[1], left, front, toScreen(u + w, v + d, y), toScreen(u, v + d, y));
      polygon(fills[2], front, right, toScreen(u + w, v, y), toScreen(u + w, v + d, y));
      polygon(fills[0], back, right, front, left);
    };
    const sky = c.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#292741');
    sky.addColorStop(0.44, '#79647b');
    sky.addColorStop(1, '#4f5371');
    c.fillStyle = sky;
    c.fillRect(0, 0, 850, 540);
    for (let n = 0; n < 34; n++) {
      c.fillStyle = n % 4 === 0 ? '#e6c7ac' : '#9e8ea5';
      c.fillRect((n * 159 + 27) % 849, (n * 43 + 12) % 105, n % 3 === 0 ? 2 : 1, 1);
    }
    c.fillStyle = '#e8cba4';
    c.beginPath();
    c.arc(657, 72, 18, 0, Math.PI * 2);
    c.fill();
    polygon(
      '#554b64',
      [0, 141],
      [78, 105],
      [150, 138],
      [239, 85],
      [310, 118],
      [383, 112],
      [475, 153],
      [589, 105],
      [690, 72],
      [793, 131],
      [850, 118],
      [850, 199],
      [0, 199],
    );
    polygon(
      '#49485e',
      [0, 150],
      [79, 126],
      [292, 166],
      [395, 125],
      [511, 162],
      [627, 146],
      [724, 109],
      [850, 170],
      [850, 239],
      [0, 239],
    );
    const sea = c.createLinearGradient(0, 163, 0, 540);
    sea.addColorStop(0, '#4c506e');
    sea.addColorStop(1, '#242c4c');
    c.fillStyle = sea;
    c.fillRect(0, 169, 850, 371);
    for (let n = 0; n < 145; n++) {
      const x = (97 * n + 22) % 853,
        y = 174 + ((53 * n + 13) % 370);
      line(n % 5 === 0 ? '#76748a' : '#555b79', 1, [x, y], [x + 5 + (n % 19), y - 1]);
    }
    const concrete = ['#9e96a1', '#716d81', '#56566c'];
    const steel = ['#a19dac', '#777588', '#575773'];
    const amber = ['#edb276', '#ba795b', '#935b51'];
    const dark = ['#66667a', '#494b60', '#35374e'];
    box(-20, -14, 40, 26, 2, 0, concrete);
    box(-18, -13, 17, 9, 8, 2, ['#b2877e', '#95818a', '#776976']);
    // A shallow pitched roof and windows on the yard-facing wall.
    polygon(
      '#765963',
      toScreen(-19, -14, 10),
      toScreen(-1, -14, 10),
      toScreen(-1, -8, 13),
      toScreen(-19, -8, 13),
    );
    polygon(
      '#a17370',
      toScreen(-19, -8, 13),
      toScreen(-1, -8, 13),
      toScreen(-1, -3, 10),
      toScreen(-19, -3, 10),
    );
    for (let u = -16; u < -2; u += 3.4) box(u, -3.96, 1.8, 0.12, 2.2, 5, ['#bba18d', '#e7bd8c', '#987b77']);
    box(8, -12, 7, 7, 4, 2, dark);
    box(9, -11, 5, 5, 0.6, 6, steel);
    box(8.5, -4.9, 2, 0.3, 2, 2.3, amber);
    // Service road and the painted gate line.
    polygon(
      '#717185',
      toScreen(-19, 3, 2.01),
      toScreen(19, 3, 2.01),
      toScreen(19, 7, 2.01),
      toScreen(-19, 7, 2.01),
    );
    for (let u = -18; u < 19; u += 4) line('#c4b6ae', 1.3, toScreen(u, 5, 2.02), toScreen(u + 1.9, 5, 2.02));
    const workerU = 6 + 5.8 * walk,
      workerV = -2 + 4 * walk;
    const [wx, wy] = toScreen(workerU, workerV, 2);
    c.fillStyle = '#d9b78d';
    c.beginPath();
    c.arc(wx, wy - 13, 3.5, 0, Math.PI * 2);
    c.fill();
    line('#f3ae64', 6, [wx, wy - 10], [wx, wy - 4]);
    line('#424357', 2, [wx - 1, wy - 4], [wx - 2, wy]);
    line('#424357', 2, [wx + 1, wy - 4], [wx + 2, wy]);
    box(11.8, 0, 1.8, 1.4, 3, 2, dark);
    box(12, 1.41, 0.65, 0.1, 0.65, 3.8, panelLit ? ['#ffcc82', '#ffcd83', '#ffba75'] : steel);
    // The leaf travels from its wall pocket to the eastern pier.
    const leaf = -15 + 14 * closure;
    box(leaf, 11.5, 14, 0.65, 4.2, 2, steel);
    line('#e6a56f', 2, toScreen(leaf, 12.17, 5.85), toScreen(leaf + 14, 12.17, 5.85));
    for (let u = 0; u < 14; u += 2)
      line('#bdb3bc', 1.4, toScreen(leaf + u, 12.16, 2.1), toScreen(leaf + u, 12.16, 6.1));
    box(-20, 11, 19, 1.8, 6.7, 2, concrete);
    box(13, 11, 7, 1.8, 6.7, 2, concrete);
    box(-1.7, 10.8, 1.2, 2.2, 7.1, 2, steel);
    box(12.7, 10.8, 1.2, 2.2, 7.1, 2, steel);
    for (const u of [-1.7, 12.7]) box(u, 11, 1.2, 1.4, 0.5, 9.1, amber);
    line('#bbb5bb', 1, toScreen(-2, 12.5, 2.1), toScreen(14, 12.5, 2.1));
    for (const u of [-7.5, -6.7]) line('#ded1bb', 1.7, toScreen(u, 12.95, 1.3), toScreen(u, 12.95, 9));
    for (let h = 2; h < 9; h += 1.1) line('#cbb8a7', 1.2, toScreen(-7.5, 12.96, h), toScreen(-6.7, 12.96, h));
    // The operator remains identifiable when the gate and wall overlap in this projection.
    c.font = 'bold 10px ui-monospace, monospace';
    const tag = 'NIGHT OPERATOR',
      tx = wx - 46,
      ty = wy - 46;
    line('#ecd1a8', 1, [wx, wy - 20], [wx, ty + 14]);
    c.fillStyle = '#322d43';
    c.fillRect(tx, ty, 93, 16);
    c.fillStyle = '#ffe2b3';
    c.fillText(tag, tx + 6, ty + 11);
  }, [panelLit, walk, closure]);
  return (
    <div className="bw-yard" aria-hidden="true">
      <canvas ref={canvas} width={850} height={540} />
    </div>
  );
}
