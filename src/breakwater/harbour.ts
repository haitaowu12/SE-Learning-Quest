import * as T from 'three';
import { floatModel, island, reefModel, vessel, cargoVessel, headland } from './models.ts';
import { ocean, sky } from './sea.ts';
import { tower, haven, distance, radioPath, Watch } from './watch.ts';
import type { Point } from './watch.ts';

const lantern = '#ffd789',
  chalk = '#fff1cf';
function strip(points: T.Vector3[], color: string, opacity: number, dashed = false) {
  const material = dashed
    ? new T.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.3, gapSize: 0.2 })
    : new T.LineBasicMaterial({ color, transparent: true, opacity });
  const line = new T.Line(new T.BufferGeometry().setFromPoints(points), material);
  if (dashed) line.computeLineDistances();
  return line;
}
function ring(radius: number, color: string, opacity: number) {
  const pts = Array.from(
    { length: 81 },
    (_, i) =>
      new T.Vector3(Math.cos((i * Math.PI) / 40) * radius, 0.12, Math.sin((i * Math.PI) / 40) * radius),
  );
  return strip(pts, color, opacity);
}
function place(obj: T.Object3D, p: Point) {
  obj.position.set(p.x, 0, p.z);
  return obj;
}
function disposeObject(obj: T.Object3D, mats: boolean) {
  obj.traverse((c) => {
    if (c instanceof T.Mesh || c instanceof T.Line) {
      c.geometry.dispose();
      if (mats) for (const m of Array.isArray(c.material) ? c.material : [c.material]) m.dispose();
    }
  });
}
export class Harbour {
  scene = new T.Scene();
  renderer: T.WebGLRenderer;
  chartCam = new T.OrthographicCamera(-28, 28, 18, -18, 0.1, 240);
  posterCam = new T.PerspectiveCamera(43, 1, 0.1, 450);
  cam: T.Camera = this.posterCam;
  sea = ocean();
  dome = sky();
  boat = vessel(false);
  ferry = vessel(true);
  coaster = cargoVessel();
  packets: T.Mesh[] = [];
  range = ring(1, '#ffe4a3', 0.72);
  coastFoam = new T.Group();
  receiverLamp = new T.Mesh(
    new T.SphereGeometry(0.19, 10, 8),
    new T.MeshBasicMaterial({ color: '#ffce66' }),
  );
  deckhand = new T.Group();
  hornWave = ring(1, '#ffe8ce', 0.85);
  rocks = new T.Group();
  buoys: T.Group[] = [];
  beam: T.Mesh;
  sweeps: T.Line[] = [];
  connections: T.Line[] = [];
  wake: T.InstancedMesh;
  field = new T.Group();
  birds = new T.Group();
  angle = 0;
  level = -1;
  width = 1;
  height = 1;
  private ray = new T.Raycaster();
  private waterplane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.scene.fog = new T.FogExp2('#ab9bae', 0.0045);
    this.scene.add(
      this.dome,
      this.sea,
      this.rocks,
      this.boat,
      this.ferry,
      this.field,
      this.birds,
      this.coaster,
      this.coastFoam,
    );
    this.scene.add(new T.HemisphereLight('#ffefdc', '#7b7090', 2));
    const sun = new T.DirectionalLight('#ffe0bf', 2.4);
    sun.position.set(-28, 37, 13);
    this.scene.add(sun);
    const fill = new T.DirectionalLight('#b6bafa', 1.15);
    fill.position.set(22, 14, -18);
    this.scene.add(fill);
    this.scene.add(place(island(true), tower), place(island(false), haven));
    this.scene.add(headland(4));
    this.field.add(this.range, this.hornWave);
    const coat = new T.Mesh(
      new T.CylinderGeometry(0.15, 0.17, 0.42, 7),
      new T.MeshStandardMaterial({ color: '#cb5736' }),
    );
    coat.position.y = 0.2;
    const head = new T.Mesh(
      new T.SphereGeometry(0.13, 8, 6),
      new T.MeshStandardMaterial({ color: '#eebc91' }),
    );
    head.position.y = 0.5;
    this.deckhand.add(coat, head);
    this.ferry.add(this.deckhand);
    this.receiverLamp.position.set(0, 1.83, -0.8);
    this.ferry.add(this.receiverLamp);
    const beamGeo = new T.ConeGeometry(1.75, 16, 28, 1, true);
    beamGeo.translate(0, -8, 0);
    beamGeo.rotateZ(Math.PI / 2);
    this.beam = new T.Mesh(
      beamGeo,
      new T.MeshBasicMaterial({
        color: '#ffce7c',
        transparent: true,
        opacity: 0.105,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    this.beam.position.set(tower.x, 6.53, tower.z);
    this.scene.add(this.beam);
    for (let i = 0; i < 4; i++) {
      const b = floatModel();
      this.buoys.push(b);
      this.scene.add(b);
    }
    for (let i = 0; i < 6; i++) {
      const line = strip([new T.Vector3(), new T.Vector3()], lantern, 1, true);
      this.connections.push(line);
      this.field.add(line);
      const packet = new T.Mesh(
        new T.SphereGeometry(0.13, 8, 6),
        new T.MeshBasicMaterial({ color: '#ffe7a0' }),
      );
      this.packets.push(packet);
      this.field.add(packet);
      const pulse = ring(1, lantern, 0.6);
      this.sweeps.push(pulse);
      this.field.add(pulse);
    }
    const geometry = new T.CircleGeometry(1, 8);
    geometry.rotateX(-Math.PI / 2);
    this.wake = new T.InstancedMesh(
      geometry,
      new T.MeshBasicMaterial({ color: '#e7d6ca', transparent: true, opacity: 0.65, depthWrite: false }),
      32,
    );
    this.wake.frustumCulled = false;
    this.scene.add(this.wake);
    for (let i = 0; i < 6; i++) {
      const bird = strip(
        [
          new T.Vector3(-0.55, 0, 0.05),
          new T.Vector3(-0.2, 0.14, 0),
          new T.Vector3(),
          new T.Vector3(0.23, 0.14, 0),
          new T.Vector3(0.52, 0, 0.05),
        ],
        chalk,
        0.9,
      );
      this.birds.add(bird);
    }
  }
  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
    const aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.posterCam.aspect = aspect;
    this.posterCam.updateProjectionMatrix();
    const portrait = aspect < 0.86;
    this.angle = portrait ? -Math.PI / 2 : 0;
    const span = portrait ? Math.max(24, 66 * aspect) : Math.max(59, 38 * aspect);
    this.chartCam.left = -span / 2;
    this.chartCam.right = span / 2;
    this.chartCam.top = span / aspect / 2;
    this.chartCam.bottom = -this.chartCam.top;
    this.chartCam.position.set(55 * Math.sin(this.angle), portrait ? 70 : 60, 55 * Math.cos(this.angle));
    this.chartCam.lookAt(0, 0, 0);
    this.chartCam.updateProjectionMatrix();
    this.chartCam.updateMatrixWorld();
  }
  steer(x: number, z: number): Point {
    return {
      x: x * Math.cos(this.angle) + z * Math.sin(this.angle),
      z: -x * Math.sin(this.angle) + z * Math.cos(this.angle),
    };
  }
  hit(x: number, y: number) {
    this.ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), this.chartCam);
    const out = new T.Vector3();
    return this.ray.ray.intersectPlane(this.waterplane, out) ? { x: out.x, z: out.z } : null;
  }
  project(p: Point, y: number) {
    const v = new T.Vector3(p.x, y, p.z).project(this.cam);
    return { x: ((v.x + 1) * this.width) / 2, y: ((1 - v.y) * this.height) / 2 };
  }
  draw(s: Watch, t: number, reduced: boolean) {
    const title = s.mode === 'title';
    if (s.level !== this.level) {
      disposeObject(this.rocks, false);
      this.rocks.clear();
      this.level = s.level;
      disposeObject(this.coastFoam, true);
      this.coastFoam.clear();
      for (const shore of [{ ...tower, radius: 3 }, { ...haven, radius: 2.9 }, ...s.chart.reefs]) {
        for (let i = 0; i < 3; i++) {
          const points = Array.from({ length: 63 }, (_, n) => {
            const a = (n / 62) * Math.PI * 2,
              rad =
                shore.radius *
                (1.03 + i * 0.095 + 0.055 * Math.sin(a * 5 + shore.x) + 0.037 * Math.cos(a * 3));
            return new T.Vector3(
              shore.x + Math.cos(a) * rad,
              0.085 + i * 0.001,
              shore.z + Math.sin(a) * rad,
            );
          });
          const foam = strip(points, '#c8d2e1', 0.48 - i * 0.12, i > 0);
          this.coastFoam.add(foam);
        }
      }
      s.chart.reefs.forEach((r, i) => this.rocks.add(place(reefModel(r.radius, r.height, i + 2), r)));
    }
    this.cam = title ? this.posterCam : this.chartCam;
    if (title) {
      const small = this.width / this.height < 0.86;
      const sway = reduced ? 0 : Math.sin(t * 0.08) * 1.25;
      this.posterCam.position.set(tower.x + 11 + sway, small ? 7.9 : 7.1, tower.z + 18.5);
      this.posterCam.lookAt(tower.x - (small ? 1.4 : 4.3), small ? 2.35 : 3.35, tower.z + 0.4);
      this.posterCam.updateMatrixWorld();
    }
    this.sea.material.uniforms.clock.value = t;
    this.sea.material.uniforms.storm.value = Math.min(1, s.elapsed / s.chart.seconds);
    this.sea.material.uniforms.night.value = s.level === 2 ? 1 : 0;
    this.dome.material.uniforms.night.value = s.level === 2 ? 1 : 0;
    this.beam.rotation.y = -t * 0.58;
    this.boat.position.set(s.boat.x, 0.08 + Math.sin(t * 2.2) * 0.055, s.boat.z);
    this.boat.rotation.set(Math.sin(t * 1.75) * 0.027, -s.heading, Math.sin(t * 1.2) * 0.035);
    this.ferry.position.set(s.ferry.x, 0.06 + Math.sin(t * 1.7) * 0.04, s.ferry.z);
    this.ferry.rotation.y = -s.ferryHeading;
    const live = s.signal.received;
    this.receiverLamp.visible = !title && live;
    const crewProgress =
      s.calledAt === null ? Number(s.crewReady) : Math.min(1, (s.elapsed - s.calledAt) / 1.4);
    this.deckhand.position.set(0.6, 0.72, 1.4 - crewProgress * 2.24);
    this.hornWave.visible = s.mode === 'playing' && s.hornCooldown > 0;
    this.hornWave.position.set(s.boat.x, 0.13, s.boat.z);
    this.hornWave.scale.setScalar(0.6 + (1.6 - s.hornCooldown) * 3.5);
    const traffic = s.traffic;
    this.coaster.visible = !!traffic;
    if (traffic) {
      this.coaster.position.set(traffic.x, 0.08, traffic.z);
      this.coaster.rotation.y = Math.cos(s.elapsed * 0.11) > 0 ? Math.PI : 0;
    }
    this.field.visible = !title;
    const signal = s.signal;
    this.buoys.forEach((b, i) => {
      b.visible = i < s.buoys.length;
      if (!b.visible) return;
      const p = s.buoys[i];
      b.position.set(p.x, 0.1 + Math.sin(t * 2 + i) * 0.075, p.z);
      b.rotation.z = Math.sin(t + i) * 0.07;
    });
    const links = signal.edges.map(([a, b]) => [signal.nodes[a], signal.nodes[b]]);
    const closest = signal.nodes
      .slice(0, -1)
      .filter((p, i) => signal.reached.has(i) && radioPath(p, s.boat, s.chart, s.traffic))
      .sort((a, b) => distance(a, s.boat) - distance(b, s.boat))[0];
    const preview =
      closest && s.mode === 'playing' && s.nearestBuoy < 0 && s.buoys.length < s.chart.inventory;
    if (preview) links.push([closest, s.boat]);
    const workingStation =
      closest ??
      signal.nodes
        .slice(0, -1)
        .filter((_, i) => signal.reached.has(i))
        .sort((a, b) => distance(a, s.boat) - distance(b, s.boat))[0];
    this.range.position.set(workingStation.x, 0.09, workingStation.z);
    this.range.scale.setScalar(s.chart.range);
    this.packets.forEach((dot, i) => {
      dot.visible = i < signal.edges.length;
      if (dot.visible) {
        const [a, b] = links[i],
          at = (t * 0.72 - i * 0.14 + 2) % 1;
        dot.position.set(a.x + (b.x - a.x) * at, 0.47, a.z + (b.z - a.z) * at);
      }
    });
    this.connections.forEach((l, i) => {
      l.visible = i < links.length;
      if (!l.visible) return;
      const [a, b] = links[i],
        v = l.geometry.getAttribute('position');
      v.setXYZ(0, a.x, 0.45, a.z);
      v.setXYZ(1, b.x, 0.45, b.z);
      v.needsUpdate = true;
      l.frustumCulled = false;
      l.computeLineDistances();
      (l.material as T.LineDashedMaterial).color.set(
        preview && i === links.length - 1 ? '#e1e2ff' : lantern,
      );
    });
    this.sweeps.forEach((p, i) => {
      const live = i < signal.nodes.length - 1 && signal.reached.has(i);
      p.visible = live;
      if (!live) return;
      const phase = reduced ? 0.88 : (t * 0.4 + i * 0.19) % 1;
      p.position.set(signal.nodes[i].x, 0.03, signal.nodes[i].z);
      p.scale.setScalar(0.4 + phase * s.chart.range);
      (p.material as T.LineBasicMaterial).opacity = (1 - phase) * 0.44 + 0.1;
    });
    const transform = new T.Object3D(),
      speed = Math.hypot(s.velocity.x, s.velocity.z);
    for (let i = 0; i < 32; i++) {
      const isPlayer = i < 16,
        ship = isPlayer ? this.boat : this.ferry,
        heading = isPlayer ? s.heading : s.ferryHeading;
      const trail = isPlayer
        ? Math.min(1, speed / 6)
        : s.mode === 'won'
          ? 0
          : s.mode === 'returning'
            ? 1
            : 0.34;
      const idx = i % 16,
        side = idx % 2 ? 1 : -1,
        age = (Math.floor(idx / 2) / 8 + t * 0.44) % 1;
      const length = 1.65 + age * 4.5 * trail,
        width = side * (0.35 + age * 0.72);
      transform.position.set(
        ship.position.x - Math.sin(heading) * length + Math.cos(heading) * width,
        0.055,
        ship.position.z + Math.cos(heading) * length + Math.sin(heading) * width,
      );
      transform.scale.set(0.23 * (1 - age) * trail, 0.1, 0.48 * (1 - age) * trail);
      transform.rotation.y = -heading;
      transform.updateMatrix();
      this.wake.setMatrixAt(i, transform.matrix);
    }
    this.wake.instanceMatrix.needsUpdate = true;
    this.birds.children.forEach((b, i) => {
      const a = t * (0.16 + i * 0.009) + i;
      b.position.set(
        tower.x + Math.cos(a) * (4 + i * 0.5),
        5 + i * 0.43 + Math.sin(a * 2) * 0.28,
        tower.z + Math.sin(a) * (4 + i * 0.38),
      );
      b.rotation.y = -a;
      b.rotation.z = Math.sin(a * 2) * 0.15;
    });
    this.renderer.render(this.scene, this.cam);
  }
  dispose() {
    disposeObject(this.scene, true);
    this.renderer.dispose();
  }
}
