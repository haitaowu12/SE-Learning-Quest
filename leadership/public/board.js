// A projected tabletop. Painted and hit-tested with the same cell coordinates.
const colors = [
  ["#fc9988", "#db544a", "#993a37"],
  ["#ded6ff", "#a599cd", "#6b6094"],
  ["#ffdfa1", "#e3ad62", "#9b693b"],
  ["#b7d7f7", "#7497c1", "#435c84"],
  ["#f9c2d5", "#cf869e", "#89546b"],
  ["#f6ecd8", "#b5a996", "#786d65"],
];
const menuBoard = {
  size: 5,
  pawns: [
    { id: "A", x: 1, y: 1 },
    { id: "B", x: 3, y: 3 },
    { id: "C", x: 4, y: 1 },
  ],
  markers: [
    { shape: "circle", x: 0, y: 2 },
    { shape: "triangle", x: 3, y: 1 },
  ],
  obstacle: { x: 2, y: 4 },
};
export function cellName(x, y) {
  return String.fromCharCode(65 + x) + (y + 1);
}
const smooth = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
function path(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function ellipse(ctx, x, y, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function pawn(ctx, x, y, s, pal, caption, focus) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipse(ctx, 5, 1, 16, 6, "#211b3249");
  if (focus) {
    ctx.lineWidth = 1.8;
    ellipse(ctx, 0, 0, 19, 8, null, "#fff9dd");
  }
  ctx.fillStyle = pal[2];
  ctx.fillRect(-11, -5, 22, 5);
  ellipse(ctx, 0, 0, 11, 4, pal[2]);
  ellipse(ctx, 0, -5, 11, 4, pal[1]);
  path(
    ctx,
    [
      [-9, -6],
      [-7, -23],
      [-3, -28],
      [3, -28],
      [8, -24],
      [10, -7],
      [4, -4],
      [-4, -4],
    ],
    pal[1],
  );
  path(
    ctx,
    [
      [3, -27],
      [8, -24],
      [10, -7],
      [4, -4],
      [3, -14],
    ],
    pal[2],
  );
  path(
    ctx,
    [
      [-9, -7],
      [-7, -23],
      [-3, -26],
      [-2, -19],
      [-5, -6],
    ],
    pal[0],
  );
  ellipse(ctx, 0, -30, 6.7, 7.6, pal[2]);
  ellipse(ctx, -1, -31.4, 5.7, 6.3, pal[0]);
  ctx.fillStyle = "#211d27";
  ctx.font = "bold 8px monospace";
  ctx.textAlign = "center";
  ctx.fillText(caption, 0, -12);
  ctx.restore();
}
function cart(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipse(ctx, 3, 3, 19, 7, "#2820324d");
  path(
    ctx,
    [
      [-16, -4],
      [2, 3],
      [17, -4],
      [17, -12],
      [-1, -16],
      [-16, -12],
    ],
    "#3e3c50",
  );
  path(
    ctx,
    [
      [-16, -12],
      [-1, -19],
      [17, -12],
      [2, -5],
    ],
    "#6a6579",
  );
  path(
    ctx,
    [
      [-14, -11],
      [2, -5],
      [2, 0],
      [-14, -6],
    ],
    "#f1bc66",
  );
  for (let i = 0; i < 3; i++)
    path(
      ctx,
      [
        [-12 + i * 5, -10 + i * 2],
        [-9 + i * 5, -9 + i * 2],
        [-11 + i * 5, -5 + i * 2],
        [-14 + i * 5, -6 + i * 2],
      ],
      "#4c4046",
    );
  ellipse(ctx, 0, -19, 3.3, 3.5, "#ffcf88");
  ctx.restore();
}
export class Board {
  constructor(canvas, onCell) {
    this.el = canvas;
    this.cx = canvas.getContext("2d");
    this.onCell = onCell;
    this.positions = new Map();
    this.board = menuBoard;
    this.selection = "";
    this.hover = null;
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
    canvas.addEventListener("pointermove", (e) => {
      this.hover = this.hit(e);
      this.redraw();
    });
    canvas.addEventListener("pointerleave", () => {
      this.hover = null;
      this.redraw();
    });
    canvas.addEventListener("click", (e) => {
      const cell = this.hit(e);
      if (cell) this.onCell?.(...cell);
    });
    this.frame = 0;
    this.loop = this.loop.bind(this);
    this.fit();
  }
  fit() {
    const r = this.el.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    if (!r.width || !r.height) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    this.el.width = Math.round(r.width * d);
    this.el.height = Math.round(r.height * d);
    this.cx.setTransform(d, 0, 0, d, 0, 0);
    this.unit = Math.min(this.w / 11.7, this.h / 7.5);
    this.dy = this.unit * 0.57;
    this.ox = this.w / 2;
    this.oy = this.h * 0.5 - this.dy * 5 + this.unit * 0.07;
    this.redraw();
  }
  iso(x, y) {
    return [this.ox + (x - y) * this.unit, this.oy + (x + y) * this.dy];
  }
  hit(e) {
    if (!this.onCell || !this.w) return null;
    const r = this.el.getBoundingClientRect(),
      u = (e.clientX - r.left - this.ox) / this.unit,
      v = (e.clientY - r.top - this.oy) / this.dy;
    const x = Math.floor((v + u) / 2),
      y = Math.floor((v - u) / 2);
    return x >= 0 && x < 5 && y >= 0 && y < 5 ? [x, y] : null;
  }
  update(data, selection = "") {
    const b = data || menuBoard,
      signature = JSON.stringify(b) + selection;
    if (signature === this.signature) return;
    this.signature = signature;
    this.board = b;
    this.selection = selection;
    this.animateUntil = performance.now() + 480;
    this.redraw();
  }
  clear() {
    if (!this.board) return;
    this.board = null;
    this.signature = "";
    this.positions.clear();
    this.cx.clearRect(0, 0, this.w || 1, this.h || 1);
  }
  redraw() {
    if (!this.frame) this.frame = requestAnimationFrame(this.loop);
  }
  destroy() {
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
  }
  pos(key, x, y, t) {
    let p = this.positions.get(key);
    if (!p || this.motion.matches) {
      p = { sx: x, sy: y, x, y, at: t };
      this.positions.set(key, p);
    }
    if (p.x !== x || p.y !== y) {
      const a = smooth((t - p.at) / 430);
      const sx = p.sx + (p.x - p.sx) * a,
        sy = p.sy + (p.y - p.sy) * a;
      p = { sx, sy, x, y, at: t };
      this.positions.set(key, p);
    }
    const a = smooth((t - p.at) / 430);
    return [p.sx + (x - p.sx) * a, p.sy + (y - p.sy) * a];
  }
  loop(t) {
    this.frame = 0;
    if (this.w && this.h && this.board) {
      this.draw(t);
      if (!this.motion.matches && t < this.animateUntil) this.redraw();
    }
  }
  draw(t) {
    const c = this.cx,
      s = this.unit / 43,
      b = this.board;
    c.clearRect(0, 0, this.w, this.h);
    c.save();
    c.lineWidth = 0.85 * s;
    // The dark plinth, milled edge and near-side coordinates remain fixed as pieces move.
    const p00 = this.iso(0, 0),
      p50 = this.iso(5, 0),
      p55 = this.iso(5, 5),
      p05 = this.iso(0, 5);
    const lower = ([x, y]) => [x, y + this.unit * 0.34];
    c.save();
    c.shadowColor = "rgba(13,10,23,.65)";
    c.shadowBlur = 20 * s;
    c.shadowOffsetY = 13 * s;
    path(c, [lower(p00), lower(p50), lower(p55), lower(p05)], "#252330");
    c.restore();
    path(c, [p50, p55, lower(p55), lower(p50)], "#514757", "#93818d");
    path(c, [p05, p55, lower(p55), lower(p05)], "#3d3749", "#837484");
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 5; x++) {
        const tile = [
          this.iso(x, y),
          this.iso(x + 1, y),
          this.iso(x + 1, y + 1),
          this.iso(x, y + 1),
        ];
        const light = (x + y) % 2 === 0;
        const grad = c.createLinearGradient(
          tile[0][0],
          tile[0][1],
          tile[2][0],
          tile[2][1],
        );
        grad.addColorStop(0, light ? "#e1cbbb" : "#a190a7");
        grad.addColorStop(1, light ? "#cbb6ad" : "#887d94");
        path(c, tile, grad, "#645b70");
        if (
          this.hover &&
          this.onCell &&
          x === this.hover[0] &&
          y === this.hover[1]
        )
          path(c, tile, "#fff0b64b");
        const mark = b.markers.find((m) => m.x === x && m.y === y);
        if (!mark) continue;
        const [cx, cy] = this.iso(x + 0.5, y + 0.5);
        if (mark.shape === "circle") {
          c.lineWidth = 4 * s;
          ellipse(c, cx, cy, 19 * s, 10 * s, null, "#a23b36");
          c.lineWidth = 1.2 * s;
          ellipse(c, cx, cy, 15.8 * s, 8 * s, null, "#f7ab93");
        } else {
          c.lineWidth = 4 * s;
          path(
            c,
            [
              [cx - 19 * s, cy + 5 * s],
              [cx + 2 * s, cy - 12 * s],
              [cx + 17 * s, cy + 8 * s],
            ],
            null,
            "#985e23",
          );
          c.lineWidth = 1.2 * s;
          path(
            c,
            [
              [cx - 19 * s, cy + 5 * s],
              [cx + 2 * s, cy - 12 * s],
              [cx + 17 * s, cy + 8 * s],
            ],
            null,
            "#ffd88e",
          );
        }
        c.lineWidth = 0.85 * s;
      }
    c.font = "bold " + Math.max(9, 10 * s) + "px ui-monospace,monospace";
    c.textAlign = "center";
    c.fillStyle = "#fae1c6";
    for (let i = 0; i < 5; i++) {
      const left = this.iso(i + 0.5, 5),
        right = this.iso(5, i + 0.5);
      c.fillText(String.fromCharCode(65 + i), left[0], left[1] + 12 * s);
      c.fillText(String(i + 1), right[0], right[1] + 12 * s);
    }
    const objects = b.pawns
      .filter((p) => !p.checkedIn)
      .map((p, i) => {
        const [x, y] = this.pos(p.id, p.x, p.y, t);
        return { x, y, p, i };
      });
    if (b.obstacle) {
      const [x, y] = this.pos("cart", b.obstacle.x, b.obstacle.y, t);
      objects.push({ x, y });
    }
    for (const obj of objects.sort((a, b) => a.x + a.y - (b.x + b.y))) {
      const [px, py] = this.iso(obj.x + 0.5, obj.y + 0.5);
      if (!obj.p) cart(c, px, py, s * 1.25);
      else
        pawn(
          c,
          px,
          py,
          s * 1.25,
          colors[(obj.p.id.charCodeAt(0) - 65) % colors.length],
          obj.p.id,
          obj.p.id === this.selection,
        );
    }
    c.restore();
  }
}
