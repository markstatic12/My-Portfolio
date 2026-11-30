// Pure three.js scene builder: glossy black robot hands typing on a laptop.
// No React, no DOM: works in the browser (React Three Fiber) and in Node (preview renders).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LIME = 0xc8ff00;

/* ---------- small procedural textures (no canvas, no images) ---------- */

// The laptop screen: a dark design-tool canvas with a lime selection frame,
// echoing the opening animation's marquee. Drawn pixel by pixel into a DataTexture.
export function createScreenTexture(w = 512, h = 320) {
  const data = new Uint8Array(w * h * 4);
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = ((h - 1 - y) * w + x) * 4; // flip so row 0 is the top
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, c);
  };
  const lime = [200, 255, 0];

  rect(0, 0, w, h, [13, 13, 13]);
  for (let y = 24; y < h; y += 16) for (let x = 100; x < w - 100; x += 16) set(x, y, [40, 40, 40]);
  rect(0, 0, w, 18, [24, 24, 24]);                    // top bar
  rect(0, 18, 86, h, [20, 20, 20]);                   // layers panel
  for (let i = 0; i < 8; i++) rect(10, 34 + i * 28, 74 - (i % 3) * 12, 46 + i * 28, [46, 46, 46]);
  rect(w - 98, 18, w, h, [20, 20, 20]);               // inspector
  for (let i = 0; i < 7; i++) rect(w - 88, 34 + i * 30, w - 14 - (i % 2) * 20, 46 + i * 30, [46, 46, 46]);

  // artboard
  rect(150, 78, 362, 246, [238, 238, 236]);
  rect(170, 98, 300, 114, [16, 16, 16]);
  rect(170, 124, 262, 132, [130, 130, 130]);
  rect(170, 138, 244, 146, [160, 160, 160]);
  rect(170, 204, 232, 228, lime);

  // lime selection frame: dashed edges + square handles
  const x0 = 142, y0 = 70, x1 = 370, y1 = 254;
  for (let x = x0; x <= x1; x++) if (((x - x0) >> 3) % 2 === 0) { set(x, y0, lime); set(x, y1, lime); }
  for (let y = y0; y <= y1; y++) if (((y - y0) >> 3) % 2 === 0) { set(x0, y, lime); set(x1, y, lime); }
  const mx = (x0 + x1) >> 1, my = (y0 + y1) >> 1;
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [mx, y0], [mx, y1], [x0, my], [x1, my]].forEach(([x, y]) =>
    rect(x - 4, y - 4, x + 5, y + 5, lime));

  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// Radial fade used as an alpha map so the table melts into the page background.
function createRadialFade(size = 128) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x / (size - 1)) * 2 - 1, dy = (y / (size - 1)) * 2 - 1;
      const d = Math.min(1, Math.sqrt(dx * dx + dy * dy));
      const a = Math.pow(1 - d, 1.4) * 255;
      const i = (y * size + x) * 4;
      data[i] = a; data[i + 1] = a; data[i + 2] = a; data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/* ---------- materials ---------- */

function createMaterials(screenTex, fadeTex) {
  return {
    robot: new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0b, roughness: 0.2, metalness: 0.2,
      clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3,
    }),
    joint: new THREE.MeshPhysicalMaterial({
      color: 0x16171a, roughness: 0.16, metalness: 0.9,
      clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.7,
    }),
    seam: new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.35, metalness: 0.8 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x1b1b1c, roughness: 0.85, metalness: 0.0 }),
    led: new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }),
    aluminium: new THREE.MeshStandardMaterial({ color: 0x3b3b3d, roughness: 0.38, metalness: 0.85 }),
    deck: new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.75, metalness: 0.1 }),
    keys: new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55, metalness: 0.15 }),
    bezel: new THREE.MeshBasicMaterial({ color: 0x030303 }),
    screen: new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    table: new THREE.MeshStandardMaterial({
      color: 0x0c0f08, roughness: 0.55, metalness: 0.05,
      transparent: true, alphaMap: fadeTex, depthWrite: false, envMapIntensity: 0.9,
    }),
  };
}

/* ---------- robot hand ---------- */
// Articulated mannequin-style robot hand: tapered armor segments, chrome hinge barrels,
// rubber fingertip pads, a plated palm, a wrist housing with cables, and a segmented
// forearm with hydraulic rods and one lime LED strip. Built from primitives, then
// merged per material (a few draw calls per hand).

function tbox(w, h, l, taper = 0.88, r = 0.02) {
  // Rounded box from z = 0 (base) to z = -l (tip), narrowing toward the tip.
  const geo = new RoundedBoxGeometry(w, h, l, 3, Math.min(r, w * 0.45, h * 0.45));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = (l / 2 - pos.getZ(i)) / l;
    const k = 1 + (taper - 1) * t;
    pos.setX(i, pos.getX(i) * k);
    pos.setY(i, pos.getY(i) * k);
  }
  geo.translate(0, 0, -l / 2);
  geo.computeVertexNormals();
  return geo;
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function barrel(r, w, mat) {
  const g = new THREE.CylinderGeometry(r, r, w, 22);
  g.rotateZ(Math.PI / 2);
  return new THREE.Mesh(g, mat);
}

// One finger: mount + hinge + 3 (or 2) tapered segments with hinges + rubber tip.
function buildFinger(mats, { len, w, curl, yaw = 0, roll = 0 }) {
  const root = new THREE.Group();
  root.rotation.set(0, yaw, roll);
  root.add(mesh(tbox(w * 1.3, w * 0.95, 0.1, 1, 0.025), mats.robot, 0, -0.005, 0.07)); // knuckle mount
  root.add(barrel(w * 0.62, w * 1.18, mats.joint));
  let parent = root;
  len.forEach((l, i) => {
    const wi = w * (1 - i * 0.1);
    const hi = wi * 0.95;
    const pivot = new THREE.Group();
    pivot.rotation.x = curl[i];
    parent.add(pivot);
    pivot.add(mesh(tbox(wi, hi, l - 0.01, 0.9, 0.022), mats.robot, 0, 0, -0.012));
    const next = new THREE.Group();
    next.position.z = -l;
    pivot.add(next);
    if (i < len.length - 1) {
      next.add(barrel(hi * 0.56, wi * 1.1, mats.joint));
    } else {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(wi * 0.52, 16, 12), mats.pad);
      tip.scale.set(1, 0.85, 1.15);
      tip.position.z = -0.012;
      next.add(tip);
    }
    parent = next;
  });
  return root;
}

// Merge every mesh under `root` into one mesh per material (static geometry).
function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g);
  });
  const out = new THREE.Group();
  buckets.forEach((geos, mat) => {
    const merged = mergeGeometries(geos, false);
    if (!merged) return;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = true;
    out.add(m);
    geos.forEach((g) => g.dispose());
  });
  return out;
}

// side: +1 = right hand, -1 = left hand. Fingers point toward -z, palm faces down.
function buildHand(mats, side) {
  const hand = new THREE.Group();

  // palm: body, back plate, side shoulders, panel seams, rubber heel
  const palmGeo = new RoundedBoxGeometry(0.5, 0.12, 0.46, 5, 0.055);
  {
    const pp = palmGeo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const t = (pp.getZ(i) + 0.23) / 0.46;           // 0 at the front (knuckles), 1 at the wrist
      pp.setX(i, pp.getX(i) * (1 - 0.2 * t));
      pp.setY(i, pp.getY(i) * (1 - 0.1 * t));
    }
    palmGeo.computeVertexNormals();
  }
  hand.add(mesh(palmGeo, mats.robot));
  hand.add(mesh(new RoundedBoxGeometry(0.41, 0.045, 0.34, 3, 0.02), mats.robot, 0, 0.072, 0.0));
  [-0.075, 0.075].forEach((x) => hand.add(mesh(new THREE.BoxGeometry(0.008, 0.012, 0.3), mats.seam, x, 0.098, 0.0)));
  hand.add(mesh(new THREE.BoxGeometry(0.36, 0.01, 0.008), mats.seam, 0, 0.098, -0.1));
  hand.add(mesh(new RoundedBoxGeometry(0.32, 0.05, 0.09, 3, 0.02), mats.pad, 0, -0.05, 0.19));

  // fingers: each with its own length, thickness and slight pose variation (typing pose)
  const defs = [
    { x: -0.165, len: [0.2, 0.15, 0.12], w: 0.074, curl: [-0.1, -0.34, -0.26], yaw: 0.05 },
    { x: -0.055, len: [0.225, 0.165, 0.125], w: 0.078, curl: [-0.04, -0.22, -0.2], yaw: 0.015 },
    { x: 0.055, len: [0.21, 0.155, 0.12], w: 0.076, curl: [-0.12, -0.38, -0.28], yaw: -0.02 },
    { x: 0.165, len: [0.17, 0.12, 0.1], w: 0.066, curl: [-0.1, -0.32, -0.24], yaw: -0.06 },
  ];
  defs.forEach((f) => {
    const finger = buildFinger(mats, { ...f, yaw: f.yaw * side });
    finger.position.set(side * f.x, -0.005, -0.22);
    hand.add(finger);
  });

  // thumb: three segments, angled in under the palm side
  const thumb = buildFinger(mats, { len: [0.085, 0.13, 0.1], w: 0.086, curl: [-0.12, -0.26, -0.2], yaw: 0.42 * side, roll: -0.2 * side });
  thumb.position.set(-side * 0.245, -0.03, -0.06);
  hand.add(thumb);

  // wrist housing + cables
  const arm = new THREE.Group();
  arm.position.set(0, 0, 0.3);
  arm.rotation.y = side * 0.14;
  arm.rotation.x = -0.12;
  arm.scale.setScalar(0.86);
  hand.add(arm);

  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.2, 28), mats.joint);
  wrist.rotation.x = Math.PI / 2;
  arm.add(wrist);
  [-0.11, 0.11].forEach((z) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.012, 10, 36), mats.seam);
    ring.position.z = z;
    arm.add(ring);
  });
  [-0.07, 0, 0.07].forEach((x) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0.06, -0.12),
      new THREE.Vector3(x * 1.1, 0.13, 0.04),
      new THREE.Vector3(x * 1.2, 0.135, 0.3),
      new THREE.Vector3(x * 1.15, 0.1, 0.5),
    ]);
    arm.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.013, 8, false), mats.pad));
  });

  // forearm: three armor sections with seam rings, plate, LED strip, hydraulic rods
  const frustum = (z0, z1, r0, r1, mat) => {
    const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 36);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, (z0 + z1) / 2);
    return new THREE.Mesh(g, mat);
  };
  arm.add(frustum(0.1, 0.62, 0.13, 0.145, mats.robot));
  arm.add(frustum(0.66, 1.55, 0.15, 0.17, mats.robot));
  arm.add(frustum(1.6, 3.9, 0.175, 0.185, mats.robot));
  [[0.64, 0.148], [1.575, 0.172]].forEach(([z, r]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 40), mats.seam);
    ring.position.z = z;
    arm.add(ring);
  });
  arm.add(mesh(new RoundedBoxGeometry(0.13, 0.03, 1.2, 3, 0.012), mats.seam, 0, 0.178, 1.1));
  arm.add(mesh(new THREE.BoxGeometry(0.014, 0.01, 1.0), mats.led, 0, 0.196, 1.1));
  [-1, 1].forEach((sx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.95, 12), mats.joint);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(sx * 0.17, 0.01, 1.05);
    arm.add(rod);
    arm.add(mesh(new RoundedBoxGeometry(0.05, 0.05, 0.1, 2, 0.015), mats.seam, sx * 0.17, 0.01, 0.58));
    arm.add(mesh(new RoundedBoxGeometry(0.05, 0.05, 0.1, 2, 0.015), mats.seam, sx * 0.175, 0.01, 1.58));
  });

  return bake(hand);
}

/* ---------- laptop ---------- */

function buildLaptop(mats) {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.11, 2.3, 5, 0.035), mats.aluminium);
  base.position.y = 0.055;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.3), mats.deck);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.1115, -0.5);
  g.add(deck);

  // keys (instanced)
  const rows = [
    { z: -1.0, xs: Array.from({ length: 13 }, (_, i) => ({ x: -1.44 + i * 0.24, w: 0.2 })) },
    { z: -0.76, xs: Array.from({ length: 13 }, (_, i) => ({ x: -1.44 + i * 0.24, w: 0.2 })) },
    { z: -0.52, xs: Array.from({ length: 13 }, (_, i) => ({ x: -1.44 + i * 0.24, w: 0.2 })) },
    { z: -0.28, xs: Array.from({ length: 13 }, (_, i) => ({ x: -1.44 + i * 0.24, w: 0.2 })) },
    { z: -0.04, xs: [
      { x: -1.32, w: 0.22 }, { x: -1.06, w: 0.22 }, { x: -0.8, w: 0.22 },
      { x: 0.0, w: 1.3 },
      { x: 0.8, w: 0.22 }, { x: 1.06, w: 0.22 }, { x: 1.32, w: 0.22 },
    ] },
  ];
  const keyGeo = new RoundedBoxGeometry(1, 0.04, 0.2, 2, 0.015);
  const total = rows.reduce((n, r) => n + r.xs.length, 0);
  const keys = new THREE.InstancedMesh(keyGeo, mats.keys, total);
  const m = new THREE.Matrix4();
  let n = 0;
  rows.forEach((r) => r.xs.forEach((k) => {
    m.compose(new THREE.Vector3(k.x, 0.13, r.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, 1));
    keys.setMatrixAt(n++, m);
  }));
  keys.castShadow = true;
  g.add(keys);

  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.012, 0.72, 3, 0.02), mats.deck);
  pad.position.set(0, 0.113, 0.66);
  g.add(pad);

  // lid
  const lid = new THREE.Group();
  lid.position.set(0, 0.11, -1.15);
  lid.rotation.x = -0.2;
  const shell = new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.2, 0.07, 5, 0.035), mats.aluminium);
  shell.position.y = 1.1;
  shell.castShadow = true;
  lid.add(shell);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.1), mats.bezel);
  bezel.position.set(0, 1.1, 0.0365);
  lid.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.96), mats.screen);
  screen.position.set(0, 1.1, 0.037);
  lid.add(screen);
  g.add(lid);

  return g;
}

/* ---------- public API ---------- */

export function buildRig() {
  const screenTex = createScreenTexture();
  const fadeTex = createRadialFade();
  const mats = createMaterials(screenTex, fadeTex);
  const group = new THREE.Group();

  const table = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mats.table);
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  group.add(table);

  group.add(buildLaptop(mats));

  const left = buildHand(mats, -1);
  left.scale.setScalar(1.9);
  left.position.set(-0.9, 0.56, 0.98);
  left.rotation.set(-0.06, -0.08, 0);
  const right = buildHand(mats, 1);
  right.scale.setScalar(1.9);
  right.position.set(0.9, 0.56, 0.98);
  right.rotation.set(-0.06, 0.08, 0);
  group.add(left, right);

  return {
    group,
    dispose() {
      group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      Object.values(mats).forEach((mt) => mt.dispose());
      screenTex.dispose();
      fadeTex.dispose();
    },
  };
}

// Lights: soft white key, two lime rim lights (left and right) so the black gloss
// picks up the brand color, and a faint screen glow on the hands.
export function buildLights() {
  const g = new THREE.Group();
  g.add(new THREE.AmbientLight(0xffffff, 0.35));

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1; key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 5;
  g.add(key);

  const limeL = new THREE.PointLight(LIME, 40, 10, 1.5);
  limeL.position.set(-2.6, 1.3, 2.0);
  const limeR = new THREE.PointLight(LIME, 40, 10, 1.5);
  limeR.position.set(2.6, 1.3, 2.0);
  g.add(limeL, limeR);

  const screenGlow = new THREE.PointLight(0xdfffe0, 3, 5, 1.8);
  screenGlow.position.set(0, 1.5, 0.2);
  g.add(screenGlow);

  const front = new THREE.DirectionalLight(0xffffff, 1.1);
  front.position.set(1.5, 3.5, 6);
  g.add(front);
  return g;
}

// Tiny studio scene for reflections (rendered once into a PMREM environment map).
// Lime strip panels at both sides and a white softbox on top give the glossy hands
// their reflections.
export function buildStudioEnv() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x050505);
  const panel = (w, h, color, intensity, pos, look) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    s.add(mesh);
  };
  panel(10, 3, 0xffffff, 6, [0, 7, 1], [0, 0, 0]);          // top softbox
  panel(2.5, 8, LIME, 9, [-7, 2, 1], [0, 0.5, 0]);          // left lime strip
  panel(2.5, 8, LIME, 9, [7, 2, 1], [0, 0.5, 0]);           // right lime strip
  panel(8, 2, 0xffffff, 2, [0, 2, 8], [0, 0.5, 0]);         // soft front fill
  return s;
}

export const CAMERA = { position: [0, 4.0, 7.4], target: [0, 0.6, 0], fov: 34 };
