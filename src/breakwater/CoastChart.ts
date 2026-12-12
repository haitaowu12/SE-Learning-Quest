import { haven, hornRange, probeLink, tower } from './watch.ts';
import type { Point, Watch } from './watch.ts';
import type { Harbour } from './harbour.ts';

export type HarbourView = Pick<Harbour, 'resize' | 'draw' | 'project' | 'steer' | 'hit' | 'dispose'>;

const gold = '#ffda84';
const tau = Math.PI * 2;

// One camera transform for drawing, labels, keyboard steering and tap hit testing.
// The portrait chart turns east toward the top, just like the 3D harbour.
export class CoastChart implements HarbourView {
  private c: CanvasRenderingContext2D;
  private w = 1;
  private h = 1;
  private zoom = 1;
  private ratio = 1;
  private portrait = false;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D unavailable');
    this.c = context;
  }

  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.c.canvas.width = w * this.ratio;
    this.c.canvas.height = h * this.ratio;
    this.portrait = w / h < .86;
    const usable = Math.max(.45 * h, h - (h < 490 ? 148 : 232));
    this.zoom = this.portrait ? Math.min(w / 32, usable / 52) : Math.min(w / 59, usable / 30);
  }
  steer(x: number, z: number) {
    return this.portrait ? { x: -z, z: x } : { x, z };
  }
  hit(x: number, y: number) {
    return this.steer((x - .5) * this.w / this.zoom, (y - .5) * this.h / this.zoom);
  }
  project(p: Point, height: number) {
    return {
      x: this.w * .5 + (this.portrait ? p.z : p.x) * this.zoom,
      y: this.h * .5 + ((this.portrait ? -p.x : p.z) - height * .88) * this.zoom,
    };
  }
  dispose() {
    this.c.clearRect(0, 0, this.w, this.h);
  }

  private polygon(fill: string, ...points: number[]) {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  private disc(x: number, y: number, r: number, fill: string, outline?: string) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = fill;
    c.fill();
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = .11;
      c.stroke();
    }
  }
  private stroke(color: string, width: number, ...points: number[]) {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  private lighthouse(t: number) {
    const c = this.c;
    c.save();
    c.translate(0, -5.15);
    c.rotate(-.21 + Math.sin(.48 * t) * .21);
    this.polygon('#ffe4a53f', 0, 0, 17, -2, 17, 2);
    c.restore();
    this.polygon('#ffedd2', -1.2, .65, -.61, -4.55, .61, -4.55, 1.2, .65);
    this.polygon('#df6946', -.97,-1.3, -.86,-2.45, .86,-2.45, .97,-1.3);
    this.polygon('#843e4d70', .15,.65, .14,-4.55, .61,-4.55, 1.2,.65);
    this.polygon('#352940', -.28,.65, -.28,-.48, .28,-.48, .28,.65);
    this.polygon('#362c47', -.98,-4.33, -.98,-4.65, -.73,-4.65, -.73,-5.75, .73,-5.75, .73,-4.65, .98,-4.65, .98,-4.33);
    this.polygon(gold,-.56,-4.71,-.56,-5.58,.56,-5.58,.56,-4.71);
    this.stroke('#6d4855',.08, .19,-4.71,.19,-5.58);
    this.polygon('#e2693b', -.97,-5.73, 0,-6.39, .97,-5.73);
    this.stroke('#3a2c46',.09, 0,-6.31,0,-6.75);
  }
  private cover(t: number) {
    const c = this.c, w = this.w, h = this.h;
    const sky = c.createLinearGradient(0, 0, 0, h);
    for (const [at, color] of [[0,'#726696'],[.37,'#ffc090'],[.45,'#fed29b'],[.46,'#45648b'],[1,'#142c52']] as const)
      sky.addColorStop(at, color);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    this.disc(w * .86, h * .24, Math.min(w, h) * .079, '#ffecad');
    for (let i = 0; i < 3; i++) {
      const y = h * (.34 + i * .063);
      this.polygon(['#977c92', '#756781', '#524f71'][i],
        0,h*.48, 0,y, w*.26,y-h*.08, w*.54,y+h*.003, w*.67,y-h*.049, w*.83,y+h*.05, w,y-h*.084, w,h*.48);
    }
    for (let i = 0; i < 100; i++) {
      const x = (i * 151) % w + Math.sin(t + i) * 5, y = h * (.49 + .51 * ((i * 39) % 101) / 101);
      this.stroke(i % 5 ? '#abceff4a' : '#ffe6a46a', 1.6, x,y, x+20+i%37,y);
    }
    c.save();
    const compact = this.portrait && h < 675;
    c.translate(w * (this.portrait ? .62 : .7), h * (compact ? .39 : this.portrait ? .48 : .64));
    const scale = Math.min(w * .089, h * (compact ? .038 : .065));
    c.scale(scale, scale);
    this.polygon('#b09c9f', -4.6,1.35,-2.5,-.18,1.2,-.48,4,1.36);
    this.polygon('#483e5a', -4.6,1.35,-1.3,.52, .5,1.5,2.05,.56,4,1.36);
    this.polygon('#d4805c', 1.48,.43,1.48,-.84,2.87,-.84,2.87,.6);
    this.polygon('#453552', 1.12,-.82,2.12,-1.54,3.29,-.82);
    this.lighthouse(t);
    if (this.portrait) {
      c.restore();
      return;
    }
    c.translate(-.55, .24 * Math.sin(t) + 3.1);
    this.polygon('#ebe0cf', -1.3,.16, -1.3,-.85, .37,-.85,.62,.16);
    this.polygon('#dd6748', -1.5,-.83, -1.3,-1.12, .42,-1.12, .61,-.83);
    this.polygon('#393452', -.5,-.12,-.5,-.68,.3,-.68,.44,-.12);
    this.polygon('#ff884e', -2.6,-.04, .57,-.04,2.92,-.43,2.02,.58,-1.98,.58);
    this.stroke('#332d46',.2,-2,.58,2,.58);
    c.restore();
  }
  draw(s: Watch, t: number, reduced: boolean) {
    const c = this.c;
    c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    if (s.mode === 'title') return this.cover(t);
    const sea = c.createLinearGradient(0, 0, 0, this.h);
    sea.addColorStop(0, s.level === 2 ? '#171d39' : '#365c8b');
    sea.addColorStop(1, s.level === 2 ? '#242745' : '#1c3659');
    c.fillStyle = sea;
    c.fillRect(0, 0, this.w, this.h);
    c.translate(this.w / 2, this.h / 2);
    c.scale(this.zoom, this.zoom);
    if (this.portrait) c.rotate(-Math.PI / 2);
    for (let i = -40; i <= 40; i += 5) {
      this.stroke('#95d6ff28', .055, i,-40, i,40);
      this.stroke('#95d6ff28', .055, -40,i, 40,i);
    }
    for (let i = 0; i < 90; i++) {
      const x = (i * 83 % 127) / 2 - 32 + Math.cos(i + t) * .2;
      const y = (i * 131 % 79) / 2 - 20;
      this.stroke('#b0dcff5c', .075, x,y, x+.52,y-.14, x+1.04,y);
    }
    const signal = s.signal;
    const preview = probeLink(signal, s.boat, s.chart, s.traffic);
    if (!signal.received && s.buoys.length < s.chart.inventory) {
      const a = preview.source;
      this.disc(a.x, a.z, s.chart.range, '#ffe7b608', '#ffe7b6a8');
      if (s.nearestBuoy < 0) {
        c.setLineDash([.42, .31]);
        this.stroke(preview.condition === 'clear' ? '#b6f6ff' : '#ff8177', .16, a.x,a.z, s.boat.x,s.boat.z);
        c.setLineDash([]);
      }
    }
    if (!s.crewReady) this.disc(s.ferry.x,s.ferry.z,hornRange,'#ffffff08','#ffe1fc');
    if (s.hornCooldown > 0) this.disc(s.boat.x,s.boat.z,reduced ? 5 : .6 + (1.6 - s.hornCooldown) * 3.5,'transparent',gold);
    for (const [from, to] of signal.edges) {
      const a = signal.nodes[from], b = signal.nodes[to];
      this.stroke(gold, .15, a.x,a.z,b.x,b.z);
      const u = reduced ? .5 : (t * .72 + to * .17) % 1;
      this.disc(a.x+(b.x-a.x)*u, a.z+(b.z-a.z)*u, .22, '#fff3ca');
    }
    for (const { x,z,radius:r } of [...s.chart.reefs, {...tower,radius:2.8}, {...haven,radius:2.3}]) {
      this.disc(x,z,r+.44, '#92c5d43f', '#86b4cd');
      this.disc(x,z,r, '#665c76', '#cdbecc');
      this.polygon('#99899a', x-r,z, x-r*.6,z-r*.8, x+r*.19,z-r*.96, x+r*.87,z-r*.35, x+r*.44,z+r*.54);
      this.polygon('#ceac9e', x-r,z, x-r*.6,z-r*.8, x+r*.19,z-r*.96, x-r*.04,z+r*.1);
    }
    c.save();
    c.translate(tower.x, tower.z);
    if (this.portrait) c.rotate(Math.PI/2);
    this.lighthouse(t);
    c.restore();
    c.save();
    c.translate(haven.x, haven.z);
    if (this.portrait) c.rotate(Math.PI/2);
    this.polygon('#f5d8ad', -1.4,.9, -1.4,-1.4, 1.4,-1.4, 1.4,.9);
    this.polygon('#c56149', -1.7,-.5, 0,-2.1, 1.7,-.5);
    c.restore();
    for (const [i, b] of s.buoys.entries()) {
      this.disc(b.x,b.z,.77,'#272e4b', signal.reached.has(i+1) ? gold : '#fab6a1');
      this.disc(b.x,b.z,.45,signal.reached.has(i+1) ? gold : '#d36a60');
    }
    if (s.traffic) {
      c.save();
      c.translate(s.traffic.x, s.traffic.z);
      this.disc(0,0,s.traffic.radius, '#fc957835', '#ff9581');
      this.polygon('#302b47',-1.02,-2,1.02,-2,1.02,1.55,0,2.25,-1.02,1.55);
      for (const [i, color] of ['#f2dfc5','#c16d54','#9b86a4','#e8a161'].entries()) {
        c.fillStyle = color;
        c.fillRect(-.8,-1.72+i*.83,1.6,.69);
      }
      c.restore();
    }
    for (const ferry of [true,false]) {
      const p = ferry ? s.ferry : s.boat;
      c.save();
      c.translate(p.x, p.z);
      c.rotate(ferry ? s.ferryHeading : s.heading);
      this.stroke('#b9eaed7f',.14,-2.3,3.15,0,-1.56,2.3,3.15);
      this.polygon('#202340',0,-2.37,1.27,-.95,1.05,1.79,-1.05,1.79,-1.27,-.95);
      this.polygon(ferry ? '#ffdf9e' : '#fd854d', 0,-2.1,1.07,-.83,.91,1.62,-.91,1.62,-1.07,-.83);
      c.fillStyle = '#f3e0c6';
      c.fillRect(-.74,-.86,1.48,1.85);
      c.fillStyle = '#243049';
      c.fillRect(-.59,-.65,1.18,.44);
      c.fillStyle = ferry ? '#b87443' : '#e36539';
      c.fillRect(-.63,.05,1.26,.66);
      if (ferry) {
        this.disc(0,-1.21,.28,signal.received ? gold : '#3e3650','#352642');
        this.disc(.73,s.crewReady ? -.61 : 1.29,.28,'#ff7d43','#472c42');
      }
      c.restore();
    }
  }
}
