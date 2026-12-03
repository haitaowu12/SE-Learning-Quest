import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const paints = new Map<string, T.MeshStandardMaterial>();
function paint(color: string) {
  let material = paints.get(color);
  if (!material) {
    material = new T.MeshStandardMaterial({ color, roughness: 0.91, flatShading: true });
    paints.set(color, material);
  }
  return material;
}
const ivory = '#f7dfb5',
  iron = '#353348',
  glass = '#534d77',
  rust = '#b44c36',
  flame = '#ffba58';
function part(g: T.Group, geo: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  const m = new T.Mesh(geo, paint(color));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function box(g: T.Group, c: string, x: number, y: number, z: number, w: number, h: number, d: number) {
  return part(g, new T.BoxGeometry(w, h, d), c, x, y, z);
}
function drum(
  g: T.Group,
  c: string,
  x: number,
  y: number,
  z: number,
  top: number,
  bottom: number,
  h: number,
  n = 12,
) {
  return part(g, new T.CylinderGeometry(top, bottom, h, n), c, x, y, z);
}
function rod(g: T.Group, c: string, a: number[], b: number[], r: number) {
  const av = new T.Vector3(...(a as [number, number, number])),
    bv = new T.Vector3(...(b as [number, number, number]));
  const dir = bv.clone().sub(av);
  const mid = av.addScaledVector(dir, 0.5);
  const m = drum(g, c, mid.x, mid.y, mid.z, r, r, dir.length(), 6);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
}
function rock(g: T.Group, x: number, z: number, r: number, h: number, seed: number) {
  const geo = new T.IcosahedronGeometry(1, 0),
    p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i);
    const angle = Math.atan2(c, a) + 0.12 * Math.sin(seed);
    const span = (1 + 0.13 * Math.sin(angle * 3 + seed)) * r;
    p.setXYZ(
      i,
      Math.cos(angle) * Math.hypot(a, c) * span,
      Math.max(-0.28, b) * h,
      Math.sin(angle) * Math.hypot(a, c) * span,
    );
  }
  geo.computeVertexNormals();
  const stone = part(
    g,
    geo,
    ['#64617d', '#79748b', '#565775', '#80798a'][Math.abs(seed) % 4],
    x,
    0.15,
    z,
  );
  stone.rotation.y = seed * 0.6;
}
function cottage(g: T.Group, x: number, y: number, z: number, scale: number, color: string) {
  const home = new T.Group();
  home.position.set(x, y, z);
  home.scale.setScalar(scale);
  box(home, ivory, 0, 0.55, 0, 1.65, 1.1, 1.2);
  const roofShape = new T.Shape();
  roofShape.moveTo(-1, 0);
  roofShape.lineTo(0, 0.75);
  roofShape.lineTo(1, 0);
  roofShape.closePath();
  part(
    home,
    new T.ExtrudeGeometry(roofShape, { depth: 1.48, bevelEnabled: false }),
    color,
    0,
    1.06,
    -0.74,
  );
  box(home, iron, 0, 0.37, 0.608, 0.36, 0.74, 0.045);
  for (const side of [-0.54, 0.54]) box(home, '#ffbd6a', side, 0.68, 0.63, 0.25, 0.28, 0.045);
  box(home, iron, 0.57, 1.5, -0.25, 0.19, 0.72, 0.23);
  g.add(home);
}
export function reefModel(radius: number, height: number, seed: number) {
  const g = new T.Group();
  rock(g, 0, 0, radius * 1.05, height, seed);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + seed;
    rock(
      g,
      Math.cos(a) * radius * 0.71,
      Math.sin(a) * radius * 0.71,
      radius * (0.29 + i * 0.035),
      height * (0.2 + i * 0.045),
      seed + i + 1,
    );
  }
  return batch(g);
}
export function island(lighthouse: boolean) {
  const g = new T.Group();
  drum(g, '#6b6377', 0, 0.15, 0, 2.6, 3.3, 1, 9);
  drum(g, '#b9a189', 0, 0.76, 0, 2.45, 2.7, 0.2, 9);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399;
    rock(g, Math.cos(a) * 2.55, Math.sin(a) * 2.5, 0.6, 0.7, 3 + i);
  }
  if (lighthouse) {
    const bands = [ivory, rust, ivory, rust, ivory];
    bands.forEach((c, i) =>
      drum(g, c, 0, 1.35 + i * 0.98, 0, 1.0 - i * 0.08, 0.99 - i * 0.08 + 0.09, 0.99, 16),
    );
    for (let i = 0; i < 3; i++) box(g, glass, 0, 2.35 + i * 1.25, 0.94 - i * 0.105, 0.18, 0.34, 0.09);
    drum(g, iron, 0, 5.92, 0, 0.94, 1.05, 0.18, 16);
    drum(g, iron, 0, 6.05, 0, 1.1, 1.1, 0.14, 16);
    drum(g, '#ffcd73', 0, 6.54, 0, 0.61, 0.61, 0.9, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rod(
        g,
        iron,
        [0.65 * Math.cos(a), 6, 0.65 * Math.sin(a)],
        [0.65 * Math.cos(a), 7.02, 0.65 * Math.sin(a)],
        0.043,
      );
      rod(
        g,
        iron,
        [0.99 * Math.cos(a), 6.06, 0.99 * Math.sin(a)],
        [0.99 * Math.cos(a), 6.47, 0.99 * Math.sin(a)],
        0.027,
      );
      const b = a + Math.PI / 4;
      rod(
        g,
        iron,
        [0.99 * Math.cos(a), 6.47, 0.99 * Math.sin(a)],
        [0.99 * Math.cos(b), 6.47, 0.99 * Math.sin(b)],
        0.029,
      );
    }
    drum(g, rust, 0, 7.15, 0, 0.09, 0.95, 0.45, 16);
    drum(g, iron, 0, 7.55, 0, 0.02, 0.045, 0.6, 8);
    cottage(g, -1.55, 0.86, 0.55, 0.72, rust);
    for (let i = 0; i < 6; i++)
      box(g, '#95878b', 1.36, 0.88 - i * 0.105, 0.72 + i * 0.31, 0.8, 0.16, 0.41);
    for (let i = 0; i < 7; i++) box(g, '#947863', 1.35, 0.28, 2.36 + i * 0.3, 1.56, 0.16, 0.27);
    for (const x of [0.68, 2.02])
      for (const z of [2.48, 3.9]) drum(g, iron, x, 0.25, z, 0.085, 0.105, 0.73, 7);
    box(g, '#a56145', 0.96, 0.6, 3.21, 0.46, 0.48, 0.44);
    for (let i = 0; i < 5; i++) {
      const a = 2.35 + i * 0.34;
      const x = 2.05 * Math.cos(a),
        z = 2.05 * Math.sin(a);
      rod(g, iron, [x, 0.81, z], [x, 1.22, z], 0.03);
      rod(g, iron, [x, 1.19, z], [2.05 * Math.cos(a + 0.34), 1.19, 2.05 * Math.sin(a + 0.34)], 0.025);
    }
  } else {
    cottage(g, 0, 0.82, -0.35, 1.46, rust);
    cottage(g, 1.45, 0.84, 0.5, 0.65, '#67506b');
    for (let i = 0; i < 5; i++) box(g, '#947158', -0.86, 0.55, 1.8 + i * 0.37, 1.25, 0.13, 0.34);
    for (const x of [-1.44, -0.3]) drum(g, iron, x, 0.42, 3.2, 0.09, 0.09, 0.85, 7);
  }
  return batch(g);
}
function shipHull(g: T.Group, ferry: boolean) {
  const hull = new T.Shape();
  hull.moveTo(0, -2.5);
  hull.quadraticCurveTo(0.81, -2, 0.88, -0.9);
  hull.lineTo(0.88, 1.48);
  hull.quadraticCurveTo(0.85, 1.75, 0.65, 1.78);
  hull.lineTo(-0.65, 1.78);
  hull.quadraticCurveTo(-0.85, 1.75, -0.88, 1.48);
  hull.lineTo(-0.88, -0.9);
  hull.quadraticCurveTo(-0.81, -2, 0, -2.5);
  const layers = [
    { y: 0.15, h: 0.32, col: iron, s: 0.94 },
    { y: 0.4, h: 0.21, col: ferry ? ivory : '#eb6332', s: 1 },
    { y: 0.61, h: 0.08, col: '#cb9a69', s: 0.96 },
  ];
  for (const l of layers) {
    const mesh = part(
      g,
      new T.ExtrudeGeometry(hull, { depth: l.h, bevelEnabled: false, curveSegments: 5 }),
      l.col,
      0,
      l.y + l.h,
      0,
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.scale.set(l.s, l.s, 1);
  }
}
export function vessel(ferry: boolean) {
  const g = new T.Group();
  shipHull(g, ferry);
  box(g, ivory, 0, 0.98, ferry ? -0.12 : -0.5, ferry ? 1.4 : 1.17, 0.65, ferry ? 2.18 : 1.02);
  box(g, glass, 0, 1.32, ferry ? -0.12 : -0.5, ferry ? 1.44 : 1.19, 0.28, ferry ? 2.15 : 1.05);
  box(
    g,
    ferry ? '#eeb86f' : '#f36a31',
    0,
    1.51,
    ferry ? -0.12 : -0.5,
    ferry ? 1.55 : 1.35,
    0.14,
    ferry ? 2.33 : 1.2,
  );
  for (const s of [-1, 1])
    for (let i = 0; i < (ferry ? 5 : 2); i++)
      box(g, ivory, s * (ferry ? 0.73 : 0.6), 1.33, (ferry ? -1.05 : -0.85) + i * 0.43, 0.04, 0.3, 0.06);
  drum(g, iron, 0, 1.78, ferry ? 0.6 : 0.13, 0.14, 0.18, 0.7, 8);
  drum(g, rust, 0, 2.01, ferry ? 0.6 : 0.13, 0.16, 0.16, 0.15, 8);
  rod(g, iron, [0, 1.48, -0.84], [0, 2.58, -0.84], 0.035);
  box(g, flame, 0.16, 2.43, -0.84, 0.34, 0.17, 0.045);
  for (const side of [-1, 1]) {
    for (const z of [-1.48, 0.1, 1.28]) drum(g, iron, side * 0.81, 0.84, z, 0.032, 0.032, 0.47, 6);
    rod(g, ivory, [side * 0.81, 1.03, -1.48], [side * 0.81, 1.03, 1.28], 0.028);
    for (let i = 0; i < 2; i++) {
      const ring = part(
        g,
        new T.TorusGeometry(0.17, 0.065, 6, 12),
        '#e56340',
        side * 0.89,
        0.68,
        0.37 + i * 0.48,
      );
      ring.rotation.y = Math.PI / 2;
    }
  }
  if (!ferry) {
    box(g, '#ce793d', 0, 0.78, 0.83, 0.83, 0.27, 0.74);
    rod(g, iron, [0, 0.75, 1.22], [0, 1.84, 0.84], 0.045);
  }
  return batch(g);
}
export function floatModel() {
  const g = new T.Group();
  drum(g, '#ff8e3b', 0, 0.29, 0, 0.43, 0.33, 0.48, 8);
  drum(g, ivory, 0, 0.62, 0, 0.31, 0.43, 0.2, 8);
  drum(g, '#e5612f', 0, 0.93, 0, 0.11, 0.27, 0.55, 8);
  drum(g, iron, 0, 1.36, 0, 0.05, 0.05, 0.45, 6);
  drum(g, '#ffdb87', 0, 1.62, 0, 0.15, 0.13, 0.18, 8);
  return batch(g);
}
// Combine rigid subparts by paint so a detailed harbour does not require a draw call per railing.
export function batch(group: T.Group) {
  group.updateMatrixWorld(true);
  const parts = new Map<T.Material, T.BufferGeometry[]>();
  group.traverse((child) => {
    if (!(child instanceof T.Mesh) || Array.isArray(child.material)) return;
    const source = child.geometry as T.BufferGeometry;
    const vertices = source.index ? source.toNonIndexed() : source.clone();
    vertices.applyMatrix4(child.matrixWorld);
    // Solid colours need position and normals only.
    for (const a of Object.keys(vertices.attributes))
      if (a !== 'position' && a !== 'normal') vertices.deleteAttribute(a);
    const list = parts.get(child.material) || [];
    list.push(vertices);
    parts.set(child.material, list);
    source.dispose();
  });
  const out = new T.Group();
  for (const [material, geometries] of parts) {
    const geometry = mergeGeometries(geometries);
    out.add(new T.Mesh(geometry, material));
    for (const geom of geometries) geom.dispose();
  }
  return out;
}

export function cargoVessel() {
  const g = new T.Group();
  shipHull(g, true);
  box(g, ivory, 0, 1.1, 1.05, 1.3, 0.83, 0.8);
  box(g, glass, 0, 1.62, 1.05, 1.4, 0.25, 0.82);
  box(g, rust, 0, 1.79, 1.05, 1.46, 0.13, 0.92);
  for (let i = 0; i < 3; i++) {
    const z = -1.2 + i * 0.66;
    box(g, i === 1 ? '#b76c49' : '#6e6c8b', 0, 0.99, z, 1.39, 0.6, 0.59);
    for (let j = 0; j < 5; j++) box(g, '#a5918b', -0.57 + j * 0.27, 1.3, z, 0.025, 0.03, 0.54);
  }
  rod(g, iron, [0, 0.68, -1.67], [0, 2.23, -1.67], 0.055);
  rod(g, iron, [0, 2.16, -1.67], [0, 1.72, -0.72], 0.041);
  const boat = batch(g);
  boat.scale.set(1.4, 1.06, 1.38);
  return boat;
}

export function headland(seed: number) {
  // Three broken strata give the far shore a coastal silhouette at the low launch camera angle.
  const positions: number[] = [],
    colors: number[] = [];
  const triangle = (a: number[], b: number[], c: number[], color: string) => {
    positions.push(...a, ...b, ...c);
    const rgb = new T.Color(color);
    for (let i = 0; i < 3; i++) colors.push(rgb.r, rgb.g, rgb.b);
  };
  const point = (i: number) => {
    const x = (i - 35) * 3.4;
    const z = -65 - 7 * Math.sin(i * 0.37 + seed) - 3 * Math.cos(i * 1.05);
    const h = 2.6 + 5 * Math.pow(Math.sin(i * 0.22 + seed), 2) + 2.7 * Math.pow(Math.cos(i * 0.71), 2);
    return {
      foot: [x, -1, z],
      edge: [x + 0.7, h * 0.48, z - 0.6],
      top: [x - 0.2, h, z - 4.6],
      back: [x + 1.6, h * 1.32, z - 11],
    };
  };
  for (let i = 0; i < 70; i++) {
    const a = point(i),
      b = point(i + 1);
    triangle(a.foot, b.foot, b.edge, '#817a91');
    triangle(a.foot, b.edge, a.edge, '#92899b');
    triangle(a.edge, b.edge, b.top, i % 3 ? '#a299a8' : '#ada1a8');
    triangle(a.edge, b.top, a.top, '#aa9ea8');
    triangle(a.top, b.top, b.back, '#aa9ba7');
    triangle(a.top, b.back, a.back, '#ada3ac');
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}
