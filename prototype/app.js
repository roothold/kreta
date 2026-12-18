// Kreta prototype: one WebGL renderer draws a live cup into every element marked data-view.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIO = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const money = n => '$' + n.toFixed(2);

// ---------- menu data ----------
const CUPS = [
  { id: 'original', name: 'The Original', desc: 'Plain Kreta swirl.', why: 'Bright, tangy and clean. The swirl at its best.', top: [], s: 6.95, r: 8.95, dot: '#FBF3E6' },
  { id: 'cretan', name: 'The Cretan', desc: 'Thyme honey and toasted walnuts.', why: 'Thyme honey and warm walnuts. Sweet, with crunch.', top: ['cretan'], s: 7.95, r: 9.95, dot: '#C9A24A' },
  { id: 'olive', name: 'The Olive Grove', desc: 'Extra virgin olive oil and flaky sea salt.', why: 'Olive oil and sea salt bring out the tang. Our most surprising cup.', top: ['olive'], s: 7.95, r: 9.95, dot: '#5A7230' },
  { id: 'aegean', name: 'The Aegean', desc: 'Sour-cherry spoon sweet.', why: 'Sour cherries in deep red syrup. Rich, and no nuts.', top: ['aegean'], s: 7.95, r: 9.95, dot: '#7A1424' },
  { id: 'affogato', name: 'The Affogato', desc: 'A shot of espresso poured over the swirl.', why: 'Espresso over cold, tangy yogurt. Your afternoon, sorted.', top: ['espresso'], s: 8.95, r: 10.95, dot: '#3A2215' }];
const TOPS = { cretan: 'Thyme honey and walnuts', olive: 'Olive oil and sea salt', aegean: 'Sour-cherry spoon sweet', espresso: 'Espresso shot' };
const cup = id => CUPS.find(c => c.id === id);

// ---------- renderer ----------
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { document.documentElement.classList.add('nogl'); }

const views = {};
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setScissorTest(true);
  renderer.shadowMap.enabled = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
}
const env = renderer ? new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture : null;

// ---------- cup texture: matte paper, the wordmark and tagline, one bold Aegean ribbon ----------
const WORD = 'M36.33 47.0V13.15H41.18V33.8H41.28L51.45 23.57H57.45L45.12 35.96V33.70L58.31 47.0H52.27L41.28 36.29H41.18V47.0Z M61.70 47.0V23.57H66.40V29.19H65.92Q66.69 26.31 68.68 24.82Q70.68 23.33 73.99 23.09L75.57 23.0L75.91 27.12L72.98 27.41Q69.86 27.70 68.23 29.38Q66.6 31.06 66.6 33.99V47.0Z M91.2 47.43Q87.36 47.43 84.6 45.96Q81.84 44.50 80.32 41.79Q78.81 39.08 78.81 35.33Q78.81 31.68 80.30 28.95Q81.79 26.21 84.38 24.68Q86.97 23.14 90.28 23.14Q93.55 23.14 95.88 24.56Q98.20 25.97 99.45 28.56Q100.70 31.16 100.70 34.76V36.39H82.65V33.41H97.44L96.62 34.08Q96.62 30.48 95.03 28.52Q93.45 26.55 90.47 26.55Q88.22 26.55 86.66 27.60Q85.10 28.66 84.28 30.53Q83.47 32.40 83.47 34.90V35.19Q83.47 37.97 84.35 39.87Q85.24 41.76 86.97 42.72Q88.70 43.68 91.24 43.68Q93.26 43.68 95.20 43.04Q97.15 42.39 98.88 41.0L100.32 44.36Q98.73 45.8 96.24 46.61Q93.74 47.43 91.2 47.43Z M116.56 47.43Q112.2 47.43 110.01 45.17Q107.83 42.92 107.83 38.64V27.32H103.27V23.57H107.83V16.52H112.68V23.57H119.92V27.32H112.68V38.26Q112.68 40.80 113.76 42.10Q114.84 43.4 117.28 43.4Q118.00 43.4 118.75 43.20Q119.49 43.01 120.21 42.82L120.98 46.47Q120.26 46.90 118.99 47.16Q117.72 47.43 116.56 47.43Z M132.19 47.43Q129.74 47.43 127.80 46.47Q125.85 45.51 124.75 43.87Q123.64 42.24 123.64 40.18Q123.64 37.59 124.96 36.08Q126.28 34.56 129.33 33.92Q132.38 33.27 137.56 33.27H139.82V36.24H137.61Q135.02 36.24 133.24 36.44Q131.47 36.63 130.41 37.04Q129.36 37.44 128.90 38.16Q128.44 38.88 128.44 39.89Q128.44 41.72 129.69 42.84Q130.94 43.97 133.15 43.97Q134.92 43.97 136.27 43.13Q137.61 42.29 138.40 40.85Q139.20 39.41 139.20 37.54V32.02Q139.20 29.28 138.04 28.08Q136.89 26.88 134.25 26.88Q132.24 26.88 130.22 27.48Q128.20 28.08 126.09 29.38L124.60 25.97Q125.85 25.11 127.48 24.48Q129.12 23.86 130.92 23.50Q132.72 23.14 134.4 23.14Q137.61 23.14 139.70 24.15Q141.79 25.16 142.8 27.22Q143.80 29.28 143.80 32.55V47.0H139.24V41.76H139.68Q139.29 43.54 138.26 44.81Q137.23 46.08 135.69 46.76Q134.16 47.43 132.19 47.43Z';
const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 470;
const tex = new THREE.CanvasTexture(tc);
tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const pat = new Image(); pat.src = 'pattern.svg';
function paintTexture() {
  const g = tc.getContext('2d');
  g.fillStyle = '#F8F2E7'; g.fillRect(0, 0, 2048, 470);
  // one ribbon from the Master Kreta Pattern, right of the front, bleeding off the base
  if (pat.complete && pat.naturalWidth) {
    g.drawImage(pat, 340, 1060, 690, 820, 1060, 18, 420, 500);
    g.drawImage(pat, 340, 1060, 690, 820, 36, 18, 420, 500);
  }
  g.save(); g.translate(722, 66); g.scale(2.95, 2.95); g.translate(-34, -11); g.fillStyle = '#0B4F86'; g.fill(new Path2D(WORD)); g.restore();
  g.fillStyle = '#0B4F86'; g.font = '800 29px Nunito, sans-serif';
  try { g.letterSpacing = '9px'; } catch (e) {}
  ['GREEK', 'FROZEN', 'YOGURT', 'SWIRLS'].forEach((w, i) => g.fillText(w, 736, 226 + i * 46));
  tex.needsUpdate = true;
}
pat.onload = paintTexture;
paintTexture();
document.fonts?.load('800 40px Nunito').then(paintTexture, () => {});

// shadow texture
const sc = document.createElement('canvas'); sc.width = sc.height = 128;
{ const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(14,34,56,.38)'); gr.addColorStop(1, 'rgba(14,34,56,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
const shadowTex = new THREE.CanvasTexture(sc);

// ---------- shared geometry ----------
const M = {
  wall: new THREE.MeshPhysicalMaterial({ map: tex, roughness: .72, sheen: .4, sheenRoughness: .8, sheenColor: new THREE.Color(0xffffff) }),
  steel: new THREE.MeshStandardMaterial({ color: 0xE4E7EA, metalness: .8, roughness: .32 }),
  inner: new THREE.MeshStandardMaterial({ color: 0xF2E9DA, roughness: .8, side: THREE.DoubleSide }),
  yog: new THREE.MeshPhysicalMaterial({ color: 0xFFF9EE, roughness: .42, sheen: .2, sheenColor: new THREE.Color(0xfff6e6), sheenRoughness: .6, clearcoat: .3, clearcoatRoughness: .4, emissive: 0x2b2216, emissiveIntensity: .3 }),
  honey: new THREE.MeshPhysicalMaterial({ color: 0xC47A0E, roughness: .06, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x6a3a00, emissiveIntensity: .45 }),
  syrup: new THREE.MeshPhysicalMaterial({ color: 0x6A0A18, roughness: .1, clearcoat: 1 }),
  oil: new THREE.MeshPhysicalMaterial({ color: 0xA99A22, roughness: .08, clearcoat: 1, transparent: true, opacity: .88 }),
  espresso: new THREE.MeshPhysicalMaterial({ color: 0x3A2010, roughness: .15, clearcoat: 1 }),
  walnut: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }),
  cherry: new THREE.MeshPhysicalMaterial({ color: 0x6E0C1C, roughness: .18, clearcoat: 1 }),
  salt: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, flatShading: true }),
};
const lathe = (r0, r1, y0, y1, n = 16) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push(new THREE.Vector2(r0 + (r1 - r0) * t, y0 + (y1 - y0) * t)); } return p; };
const G = {
  wall: new THREE.LatheGeometry(lathe(.66, .95, 0, 1.15), 128, Math.PI),
  inner: new THREE.LatheGeometry(lathe(.63, .92, .05, 1.15), 96),
  rim: new THREE.TorusGeometry(.95, .03, 16, 128),
  base: new THREE.CircleGeometry(.66, 64),
  fill: (() => { const g = new THREE.SphereGeometry(.62, 64, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, .45, 1); return g; })(),
  nozzle: new THREE.CylinderGeometry(.13, .19, .5, 48),
  collar: new THREE.CylinderGeometry(.3, .3, .16, 48),
  stream: new THREE.CylinderGeometry(.055, .045, 1, 24, 1, true),
  head: new THREE.SphereGeometry(1, 24, 16),
  walnut: [1, 2, 3].map(k => {
    const g = new THREE.SphereGeometry(.085, 28, 20), p = g.attributes.position, col = [];
    const lo = new THREE.Color(0x5E3712), hi = new THREE.Color(0xC28A4E);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const w = Math.sin(x * 70 + k) * Math.cos(z * 64 - k * 2) * .5 + Math.sin(y * 110 + x * 40 + k) * .35 + Math.cos(z * 150 + y * 30) * .15;
      const n = 1 + .22 * w; p.setXYZ(i, x * n * 1.2, y * n * .62, z * n * (.9 + .1 * k / 3));
      const c = lo.clone().lerp(hi, clamp(.55 + w * .6)); col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }),
  cherry: new THREE.SphereGeometry(.1, 24, 16),
  salt: new THREE.BoxGeometry(.045, .01, .035),
};

// the swirl: three soft rings that press into each other, then a peaked curl
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const pts = [];
for (let i = 0; i <= 360; i++) {
  const s = i / 360; let th, r, y;
  if (s <= .82) { const q = s / .82; th = q * 6 * Math.PI; r = .64 - .42 * q; y = 1.2 + 1.08 * q - .2 * (1 - smooth(q / .1)); }
  else { const q = (s - .82) / .18; th = 6 * Math.PI + q * 1.25 * Math.PI; r = .22 * Math.max(0, 1 - q) ** 1.5; y = 2.28 + .42 * Math.sin(q * Math.PI * .5); }
  pts.push(new THREE.Vector3(r * Math.cos(th), y, r * Math.sin(th)));
}
const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
const N = 620, R = 64;
const rad = u => (u < .82 ? .285 - .1 * (u / .82) : .185 - .173 * smooth((u - .82) / .18)) * (.35 + .65 * smooth(u / .05));
const squash = u => u < .82 ? .82 : .82 + .18 * smooth((u - .82) / .18);
function swirlGeometry() {
  const T = [], Nn = [], P = new THREE.Vector3(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) T.push(curve.getTangentAt(i / N).normalize());
  Nn[0] = new THREE.Vector3().crossVectors(T[0], new THREE.Vector3(0, 1, 0)).normalize();
  for (let i = 1; i <= N; i++) {
    const ax = new THREE.Vector3().crossVectors(T[i - 1], T[i]), l = ax.length();
    Nn[i] = Nn[i - 1].clone();
    if (l > 1e-6) Nn[i].applyAxisAngle(ax.divideScalar(l), Math.acos(clamp(T[i - 1].dot(T[i]), -1, 1)));
  }
  const o = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N; curve.getPointAt(u, P); const r = rad(u), sq = squash(u), B = new THREE.Vector3().crossVectors(T[i], Nn[i]);
    const ridge = .06 * (1 - smooth((u - .9) / .1));
    for (let j = 0; j <= R; j++) {
      const a = j / R * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const rr = r * (1 + ridge * (Math.pow(.5 + .5 * Math.cos(9 * a + u * 5), 1.6) * 2 - .8));
      o.copy(Nn[i]).multiplyScalar(c * rr).addScaledVector(B, sn * rr); o.y *= sq;
      pos.push(P.x + o.x, P.y + o.y, P.z + o.z);
      uv.push(u, j / R);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal;
  for (let i = 0; i <= N; i++) { const a = i * (R + 1), b = a + R, v = new THREE.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
const swirlGeo = swirlGeometry();

// a drizzle that hugs the swirl, wandering between the crest and the outer flank
function onSurface(u, side, P = new THREE.Vector3()) {
  curve.getPointAt(u, P); const rH = rad(u), rV = rH * squash(u);
  const out = new THREE.Vector3(P.x, 0, P.z); if (out.lengthSq() < 1e-6) out.set(1, 0, 0); out.normalize();
  const w = clamp(side, -.95, .95);
  return new THREE.Vector3(P.x + out.x * w * rH * 1.02, P.y + rV * Math.sqrt(1 - w * w) * 1.02, P.z + out.z * w * rH * 1.02);
}
function drizzleGeo(seed, from, to, lift, thick) {
  const p = [];
  for (let i = 0; i <= 90; i++) { const u = from + (to - from) * i / 90; p.push(onSurface(u, .55 * Math.sin(i * .55 + seed * 2.1) + .15)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 360, thick, 12);
}
function dripGeo(u, len) {
  const a = onSurface(u, .7), b = onSurface(u, .97); b.y -= len;
  const c = new THREE.CatmullRomCurve3([a, onSurface(u, .9), b]);
  return new THREE.TubeGeometry(c, 24, .022, 10);
}
function surfacePoint(u, k = .9, side = .2) { const p = onSurface(u, side); p.y -= .02 * k; return p; }
// topping recipes
function makeTopping(key, slot) {
  const g = new THREE.Group(), parts = [], drips = [];
  const off = slot * .11;
  const add = (mesh, u, delay, k, side) => { const p = surfacePoint(u, k, side); mesh.userData = { rest: p, delay }; mesh.position.copy(p); mesh.rotation.set(u * 9, u * 17, u * 5); g.add(mesh); parts.push(mesh); };
  if (key === 'cretan') {
    drips.push(new THREE.Mesh(drizzleGeo(1 + slot, .36 + off, .92, 1, .027), M.honey));
    [.5, .58, .64, .72, .79, .86, .93].forEach((u, i) => { const m = new THREE.Mesh(G.walnut[i % 3], M.walnut); add(m, u + off * .2, .35 + i * .06, .9, (i % 2 ? -.35 : .3)); });
  } else if (key === 'aegean') {
    drips.push(new THREE.Mesh(drizzleGeo(2 + slot, .4 + off, .86, .97, .032), M.syrup));
    [[.6, .45], [.74, .55], [.86, .62]].forEach(([u, d]) => add(new THREE.Mesh(G.cherry, M.cherry), u - off * .5, d, 1.15));
  } else if (key === 'olive') {
    drips.push(new THREE.Mesh(drizzleGeo(3 + slot, .32 + off, .88, .98, .02), M.oil));
    for (let i = 0; i < 22; i++) add(new THREE.Mesh(G.salt, M.salt), .2 + i * .031, .3 + i * .02, 1.02);
  } else if (key === 'espresso') {
    drips.push(new THREE.Mesh(drizzleGeo(4 + slot, .18 + off, .9, .9, .038), M.espresso));
  }
  drips.forEach(d => { d.geometry.setDrawRange(0, 0); g.add(d); });
  return { g, parts, drips, t: RM ? 9 : 0, out: false };
}

// ---------- a cup ----------
function makeCup(withNozzle) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const wall = new THREE.Mesh(G.wall, M.wall);
  const inner = new THREE.Mesh(G.inner, M.inner);
  const rim = new THREE.Mesh(G.rim, M.wall.clone()); rim.material.map = null; rim.material.color.set(0xFAF4EA); rim.rotation.x = Math.PI / 2; rim.position.y = 1.15;
  const base = new THREE.Mesh(G.base, M.inner); base.rotation.x = -Math.PI / 2; base.position.y = .05;
  const fill = new THREE.Mesh(G.fill, M.yog); fill.position.y = 1.0;
  const swirl = new THREE.Mesh(swirlGeo, M.yog);
  const head = new THREE.Mesh(G.head, M.yog);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .002;
  [wall, swirl, head, fill].forEach(m => { m.castShadow = true; m.receiveShadow = true; }); inner.receiveShadow = true;
  body.add(wall, inner, rim, base, fill, swirl, head, shadow);
  const tops = new THREE.Group(); body.add(tops);
  const c = { root, body, swirl, head, fill, tops, pull: 0, active: [], spin: 0, spinT: 1, pour: 0, off: new THREE.Vector2() };
  if (withNozzle) {
    const tip = 3.2;
    const nz = new THREE.Mesh(G.nozzle, M.steel); nz.position.y = tip + .25;
    const col = new THREE.Mesh(G.collar, M.steel); col.position.y = tip + .55;
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, .7, 1.4), M.steel); box.position.set(0, tip + .98, -.2);
    const stream = new THREE.Mesh(G.stream, M.yog); stream.visible = false;
    root.add(nz, col, box, stream);
    c.stream = stream; c.tip = tip;
  }
  c.setPull = p => {
    p = clamp(p);
    if (Math.abs(p - c.pull) > 1e-4 && p > 0 && p < 1) c.pour = .25;
    c.pull = p;
    c.swirlRange = Math.floor(p * N) * R * 6;
    fill.visible = p > 0.001;
    fill.scale.set(1, ease(p / .04) * .999 + .001, 1);
    head.visible = p > .002;
    const P = curve.getPointAt(Math.max(p, .001)); head.position.copy(P);
    head.scale.setScalar(rad(p));
  };
  c.setToppings = keys => {
    const want = keys.map((k, i) => k + ':' + i);
    c.active.forEach(a => { if (!want.includes(a.id)) a.out = true; });
    want.forEach((id, i) => {
      if (c.active.some(a => a.id === id && !a.out)) return;
      const t = makeTopping(keys[i], i); t.id = id; tops.add(t.g); c.active.push(t);
    });
  };
  c.update = dt => {
    swirl.geometry.setDrawRange(0, c.swirlRange ?? 0);
    if (c.stream) {
      // staff move the cup in small circles under the nozzle: keep the swirl's head under the stream
      c.pour = Math.max(0, c.pour - dt);
      const on = c.pour > 0 && c.pull < .999;
      const tx = on ? -head.position.x : 0, tz = on ? -head.position.z : 0;
      c.off.x += (tx - c.off.x) * Math.min(1, dt * 9); c.off.y += (tz - c.off.y) * Math.min(1, dt * 9);
      body.position.x = c.off.x; body.position.z = c.off.y;
      c.stream.visible = on;
      const top = c.tip, bot = head.position.y + rad(c.pull) * .7, L = Math.max(.01, top - bot);
      c.stream.scale.set(1, L, 1); c.stream.position.set(c.off.x + head.position.x, bot + L / 2, c.off.y + head.position.z);
    }
    c.active = c.active.filter(a => {
      if (a.out) { a.g.scale.multiplyScalar(.75); if (a.g.scale.x < .05) { tops.remove(a.g); return false; } return true; }
      a.t += dt;
      a.drips.forEach(d => d.geometry.setDrawRange(0, Math.floor(ease(a.t / .8) * d.geometry.index.count / 6) * 6));
      a.parts.forEach(m => {
        const x = a.t - m.userData.delay, r = m.userData.rest;
        m.visible = x > 0;
        const fall = x < .32 ? 1.3 * (1 - x / .32) ** 2 : .05 * Math.exp(-9 * (x - .32)) * Math.abs(Math.sin(16 * (x - .32)));
        m.position.set(r.x, r.y + fall, r.z);
      });
      return true;
    });
    if (c.spinT < 1) { c.spinT = Math.min(1, c.spinT + dt / .7); body.rotation.y = c.spin0 + easeIO(c.spinT) * Math.PI * 2; }
  };
  c.spinOnce = () => { if (RM) return; c.spin0 = body.rotation.y % (Math.PI * 2); c.spinT = 0; };
  c.setPull(1);
  return c;
}

// ---------- views ----------
function makeView(el) {
  const scene = new THREE.Scene(); scene.environment = env;
  const key = new THREE.DirectionalLight(0xFFE9CF, 2.1); key.position.set(-3.5, 6, 4.5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0008; key.shadow.normalBias = .05;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3.5, bottom: -1, near: 1, far: 16 }); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight(0xDDE8F5, .6); rimL.position.set(4, 3, -3); scene.add(rimL);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xF1E2C6, .5));
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 50);
  const c = makeCup(false); scene.add(c.root);
  const v = { el, scene, cam, cup: c, rot: -.25, vel: 0, tx: 0, ty: 0, ttx: 0, tty: 0, drag: null, clip: el.dataset.clip ? $('#' + el.dataset.clip) : null, frame: el.dataset.view === 'apphome' || el.dataset.view === 'appbuild' ? 'tight' : 'full', size: 1, sizeT: 1, auto: null };
  // drag to turn, with a little inertia
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; v.drag = { x: e.clientX, last: e.clientX, t: performance.now() }; el.classList.add('drag'); el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    const b = el.getBoundingClientRect();
    if (e.pointerType === 'mouse') { v.ttx = (e.clientX - b.left) / b.width - .5; v.tty = (e.clientY - b.top) / b.height - .5; }
    if (!v.drag) return;
    const dx = e.clientX - v.drag.last; v.drag.last = e.clientX; v.rot += dx * .012; v.vel = dx * .012 * 60;
  });
  const end = () => { v.drag = null; el.classList.remove('drag'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', () => { v.ttx = v.tty = 0; });
  return v;
}
if (renderer) $$('[data-view]').forEach(el => { views[el.dataset.view] = makeView(el); });

// pull animation driven by time (hero, app) or by scroll (the pull section)
function animatePull(v, dur = 2.2, delay = 0) { if (!v) return; if (RM) { v.cup.setPull(1); return; } v.cup.setPull(0); v.auto = { t: -delay, dur }; }

// ---------- render loop ----------
let last = performance.now();
const disc = $('#heroDisc');
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!renderer) return;
  const W = innerWidth, H = innerHeight;
  if (canvas.width !== Math.floor(W * renderer.getPixelRatio()) || canvas.height !== Math.floor(H * renderer.getPixelRatio())) renderer.setSize(W, H, false);
  renderer.setScissor(0, 0, W, H); renderer.clear();
  for (const k in views) {
    const v = views[k], r = v.el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    let L = Math.max(r.left, 0), T = Math.max(r.top, 0), Rr = Math.min(r.right, W), B = Math.min(r.bottom, H);
    if (v.clip) { const c = v.clip.getBoundingClientRect(); L = Math.max(L, c.left); T = Math.max(T, c.top); Rr = Math.min(Rr, c.right); B = Math.min(B, c.bottom - 82); }
    if (k !== 'hero' && k !== 'pull') { const nav = 72; if (!v.clip) T = Math.max(T, nav); }
    if (Rr <= L || B <= T) continue;
    if (v.clip && getComputedStyle(v.el.closest('.scr')).visibility === 'hidden') continue;
    // motion
    if (v.auto) { v.auto.t += dt; v.cup.setPull(easeIO(v.auto.t / v.auto.dur)); if (v.auto.t >= v.auto.dur) v.auto = null; }
    if (!v.drag) { v.rot += v.vel * dt; v.vel *= Math.pow(.04, dt); }
    v.tx += (v.ttx - v.tx) * Math.min(1, dt * 6); v.ty += (v.tty - v.ty) * Math.min(1, dt * 6);
    v.size += (v.sizeT - v.size) * Math.min(1, dt * 10);
    v.cup.root.rotation.y = v.rot + v.tx * .5;
    v.cup.root.rotation.x = v.ty * .12;
    v.cup.root.scale.setScalar(v.size);
    v.cup.update(dt);
    if (k === 'hero' && disc) disc.style.transform = `translate(${v.tx * -16}px,${v.ty * -12}px)`;
    // camera framing
    const asp = r.width / r.height, tight = v.frame === 'tight', tall = k === 'pull';
    v.cam.aspect = asp; v.cam.fov = tight ? 24 : 26;
    const dist = (tall ? 11.5 : tight ? 8 : 9) / Math.min(1, asp * 1.05);
    const look = tall ? 1.85 : tight ? 1.35 : 1.28;
    v.cam.position.set(0, look + dist * .1, dist); v.cam.lookAt(0, look, 0); v.cam.updateProjectionMatrix();
    renderer.setViewport(r.left, H - r.bottom, r.width, r.height);
    renderer.setScissor(L, H - B, Rr - L, B - T);
    renderer.render(v.scene, v.cam);
  }
  requestAnimationFrame(frame);
}

// ---------- the pull section: scroll scrubs the real pour ----------
const pullSec = $('#pull'), steps = $$('#steps li'), meter = $('#meter'), pullV = $('#pullV');
let lastT = -1;
function scrollPull() {
  const r = pullSec.getBoundingClientRect();
  const p = clamp(-r.top / (r.height - innerHeight + 72));
  meter.style.transform = `scaleX(${p})`;
  const st = p < .12 ? 0 : p < .62 ? 1 : p < .82 ? 2 : 3;
  steps.forEach((li, i) => li.classList.toggle('on', i === st));
  if (pullV.readyState >= 1 && pullV.duration) {
    const t = RM ? pullV.duration - .05 : clamp((p - .06) / .8) * (pullV.duration - .05);
    if (Math.abs(t - lastT) > .02 && !pullV.seeking) { pullV.currentTime = t; lastT = t; }
  }
}
addEventListener('scroll', () => requestAnimationFrame(scrollPull), { passive: true });
pullV.addEventListener('loadedmetadata', scrollPull);
pullV.addEventListener('seeked', () => { if (Math.abs(pullV.currentTime - lastT) > .03) { lastT = -1; scrollPull(); } });

// ---------- hero: the pull plays once, then holds the finished swirl ----------
const heroV = $('#heroV'), heroReplay = $('#heroReplay');
heroV.addEventListener('ended', () => { heroReplay.hidden = false; });
heroReplay.addEventListener('click', () => { heroReplay.hidden = true; heroV.currentTime = 0; heroV.play().catch(() => {}); });
if (RM) { heroV.poster = 'pour-end.jpg'; heroReplay.hidden = false; heroReplay.textContent = 'Watch the pull'; }
else setTimeout(() => heroV.play().catch(() => { heroReplay.hidden = false; heroReplay.textContent = 'Watch the pull'; }), 400);

// ---------- quiz ----------
const Q = [
  { k: 'mood', label: 'What are you in the mood for?', o: [['light', 'Something light'], ['rich', 'Something rich'], ['coffee', 'A pick-me-up']] },
  { k: 'taste', label: 'Which taste do you reach for?', o: [['tangy', 'Tangy'], ['sweet', 'Sweet'], ['salty', 'Salty-sweet']] },
  { k: 'nuts', label: 'Nuts?', o: [['yes', 'Yes, please'], ['no', 'Leave them out']] }];
const qs = { mood: 'light', taste: 'sweet', nuts: 'yes' };
$('#quiz').innerHTML = Q.map(q => `<div class="q"><p id="q-${q.k}">${q.label}</p><div class="pills" role="group" aria-labelledby="q-${q.k}">${q.o.map(([v, l]) => `<button class="pill" data-q="${q.k}" data-v="${v}" aria-pressed="${qs[q.k] === v}">${l}</button>`).join('')}</div></div>`).join('');
function pick() {
  if (qs.mood === 'coffee') return 'affogato';
  if (qs.taste === 'salty') return 'olive';
  if (qs.taste === 'sweet' && qs.nuts === 'yes') return 'cretan';
  if (qs.taste === 'sweet' || qs.mood === 'rich') return 'aegean';
  return 'original';
}
let quizCup = '';
function renderQuiz() {
  const id = pick(), c = cup(id);
  $$('#quiz .pill').forEach(b => b.setAttribute('aria-pressed', qs[b.dataset.q] === b.dataset.v));
  $('#rname').textContent = c.name; $('#rwhy').textContent = c.why;
  $('#rprice').textContent = `Small ${money(c.s)}  ·  Regular ${money(c.r)}  (estimated)`;
  if (id !== quizCup && views.quiz) { if (quizCup) views.quiz.cup.spinOnce(); views.quiz.cup.setToppings(c.top); }
  quizCup = id;
}
$('#quiz').addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; qs[b.dataset.q] = b.dataset.v; renderQuiz(); });

// ---------- website menu ----------
let menuSel = 'cretan', menuSize = 'regular';
function renderMenu() {
  $('#cups').innerHTML = CUPS.map(c => `<li><button data-cup="${c.id}" aria-pressed="${c.id === menuSel}"><b>${c.name}</b><span>${c.desc}</span><span class="pr">${money(menuSize === 'small' ? c.s : c.r)}<small>${menuSize === 'small' ? 'Small' : 'Regular'}</small></span></button></li>`).join('');
  $$('.sizes .pill').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === menuSize));
}
$('#cups').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.cup === menuSel) return; menuSel = b.dataset.cup; renderMenu(); const v = views.menu; if (v) { v.cup.spinOnce(); v.cup.setToppings(cup(menuSel).top); } });
$('.sizes').addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; menuSize = b.dataset.size; renderMenu(); if (views.menu) views.menu.sizeT = menuSize === 'small' ? .86 : 1; });

// ---------- app ----------
const app = { screen: 'welcome', saved: 'cretan', savedExtras: [], build: { cup: 'cretan', size: 'regular', extras: [] }, orders: [{ n: 'K-0398', what: 'The Aegean, small', p: 7.95, when: 'Last Tuesday' }, { n: 'K-0371', what: 'The Original, regular', p: 8.95, when: '2 weeks ago' }], stamps: 5, current: null };
const ORDER = ['welcome', 'home', 'menu', 'build', 'code', 'me'];
function go(name) {
  if (name === app.screen) return;
  const from = $('#s-' + app.screen), to = $('#s-' + name);
  const back = ORDER.indexOf(name) < ORDER.indexOf(app.screen);
  to.classList.toggle('back', back); from.classList.remove('on'); from.classList.toggle('back', !back);
  void to.offsetWidth; to.classList.add('on'); to.scrollTop = 0;
  app.screen = name;
  $('#sb').classList.toggle('inv', name === 'welcome' || name === 'code');
  $$('.tabs button').forEach(b => b.dataset.go === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (name === 'home') renderHome();
  if (name === 'build') renderBuild(true);
  if (name === 'me') renderMe();
}
function atoast(t) { const el = $('#atoast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200); }
function renderHome() {
  const c = cup(app.saved);
  $('#hname').textContent = c.name;
  $('#hdesc').textContent = [c.desc, ...app.savedExtras.map(x => '+ ' + TOPS[x])].join(' ');
  $('#hcount').textContent = app.stamps;
  $$('.ring').forEach(r => r.style.setProperty('--o', 226 - 226 * app.stamps / 8));
  const v = views.apphome; if (v) { v.cup.setToppings([...c.top, ...app.savedExtras]); animatePull(v, 1.6, .25); }
}
$('#mlist').innerHTML = CUPS.map(c => `<li><button data-cup="${c.id}"><span class="dot" style="background:#F4EAD8"><i style="background:${c.dot}"></i></span><span><b>${c.name}</b><span>${c.desc}</span></span><em>${money(c.r)}</em></button></li>`).join('');
$('#mlist').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; app.build = { cup: b.dataset.cup, size: 'regular', extras: [] }; go('build'); });
function buildPrice() { const c = cup(app.build.cup); return (app.build.size === 'small' ? c.s : c.r) + app.build.extras.length * 1.5; }
let shownTotal = '';
function renderBuild(fresh) {
  const b = app.build, c = cup(b.cup), inc = c.top;
  $('#bname').textContent = c.name;
  $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.bs === b.size));
  $('#chips').innerHTML = Object.keys(TOPS).map(k => inc.includes(k) ? `<button class="chip inc" disabled>${TOPS[k]} · included</button>` : `<button class="chip" data-x="${k}" aria-pressed="${b.extras.includes(k)}">${TOPS[k]} +$1.50</button>`).join('');
  const t = money(buildPrice()), tot = $('#btotal');
  if (t !== shownTotal) { tot.textContent = t; tot.classList.remove('tick'); void tot.offsetWidth; tot.classList.add('tick'); shownTotal = t; }
  const v = views.appbuild;
  if (v) { v.cup.setToppings([...inc, ...b.extras]); v.sizeT = b.size === 'small' ? .86 : 1; if (fresh) animatePull(v, 1.4, .2); }
}
$('#chips').addEventListener('click', e => {
  const x = e.target.closest('.chip[data-x]'); if (!x) return;
  const b = app.build, k = x.dataset.x, max = 2 - cup(b.cup).top.length, lim = $('#lim');
  if (b.extras.includes(k)) b.extras = b.extras.filter(y => y !== k);
  else if (b.extras.length >= max) { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); lim.textContent = 'Two toppings per cup at most. Remove one to swap.'; lim.classList.add('warn'); return; }
  else b.extras.push(k);
  lim.textContent = 'Add a second topping for $1.50. Two per cup at most.'; lim.classList.remove('warn');
  renderBuild(false);
});
$('.seg').addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; app.build.size = x.dataset.bs; renderBuild(false); });
$('#place').addEventListener('click', () => {
  const b = app.build, c = cup(b.cup), n = 'K-0' + (412 + app.orders.length);
  app.current = { n, what: `${c.name}, ${b.size}${b.extras.length ? ' + ' + b.extras.map(x => TOPS[x].toLowerCase()).join(', ') : ''}`, p: buildPrice(), when: 'Today' };
  app.orders.unshift(app.current); app.stamps = Math.min(8, app.stamps + 1);
  $('#onum').textContent = n;
  $('#oline').innerHTML = `<b>${app.current.what}</b><br>${money(app.current.p)} · We pull your cup when you scan.`;
  drawQR(n); go('code'); atoast('Order placed. Show your code at the counter.');
});
$('#again').addEventListener('click', () => { app.build = { cup: app.saved, size: 'regular', extras: [...app.savedExtras] }; go('build'); });
function renderMe() {
  $('#mcount').textContent = app.stamps;
  $$('.ring').forEach(r => r.style.setProperty('--o', 226 - 226 * app.stamps / 8));
  $('#savedlist').innerHTML = `<li><span>${cup(app.saved).name}</span><span class="note">Saved</span></li>`;
  $('#hist').innerHTML = app.orders.map(o => `<li><span>${o.what}<br><span class="note">${o.when}</span></span><b>${money(o.p)}</b></li>`).join('');
}
$('.app').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

// a code that looks like a scannable code (sample only)
function drawQR(seed) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296;
  const n = 25, on = [];
  const finder = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7) ? (x === 0 || x === 6 || y === 0 || y === 6 || (x > 1 && x < 5 && y > 1 && y < 5)) : null;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let f = finder(x, y) ?? finder(x - 18, y) ?? finder(x, y - 18);
    const near = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
    if (f === null) f = near ? false : rnd() < .5;
    if (f) on.push(`M${x} ${y}h1v1h-1z`);
  }
  $('#qr').innerHTML = `<path d="${on.join('')}" fill="#0E2238"/><rect x="9.2" y="9.2" width="6.6" height="6.6" rx="1.2" fill="#fff"/><use href="#sw" x="9.8" y="9.8" width="5.4" height="5.4"/>`;
}
drawQR('K-0412');

// save from the website quiz into the app
$('#save').addEventListener('click', () => {
  app.saved = pick(); app.savedExtras = [];
  if (app.screen === 'welcome' || app.screen === 'home') { app.screen === 'home' ? renderHome() : go('home'); } else go('home');
  const t = $('#toast'); t.textContent = `${cup(app.saved).name} saved to My Kreta`; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400);
  $('#mykreta').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
});

// full-screen app route for phones
function route() { const a = location.hash === '#app'; document.body.classList.toggle('appmode', a); if (a) scrollTo(0, 0); }
addEventListener('hashchange', route); route();

// first paint
$$('.draw path').forEach(p => p.style.setProperty('--l', Math.ceil(p.getTotalLength() + 2)));
renderQuiz(); renderMenu();
if (views.menu) views.menu.cup.setToppings(cup(menuSel).top);
scrollPull();
if (renderer) requestAnimationFrame(frame);
