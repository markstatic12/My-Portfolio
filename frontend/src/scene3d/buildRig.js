// Pure three.js builder for the Home hero: a detailed laptop with a rigged pair of hands
// (human or robot). No React, no DOM: runs in the browser and in Node.
//
// VERSATILE BY DESIGN: every moving part is a named pivot, and one function,
// rig.apply(pose, time), drives all of them from a plain object of numbers. Scroll,
// buttons, "decisions" or a timeline only have to produce a pose (see POSES, mixPose, poseAt).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LIME = 0xc8ff00;

/* =====================================================================
   POSES (plain numbers, easy to lerp, tween, store, or drive from scroll)
   Per hand:  raise  0..1   lift the whole arm from the keyboard up into the air
              spread 0..1   swing the arm outward
              roll   rad    twist the palm around the forearm (palm up / toward viewer)
              wrist  rad    bend the wrist (negative = hand bends up)
              curl   0..1+  finger curl (0 = straight, 1 = typing pose, 1.6 = fist)
              splay  0..1   spread the fingers apart
              thumb  0..1   open the thumb away from the palm
   Global:    lid    deg    laptop screen angle,   typing 0..1  finger tapping amount
   ===================================================================== */
const HAND_BASE = { raise: 0, spread: 0, roll: 0, wrist: 0, curl: 1, splay: 0, thumb: 0 };

export function makePose({ lid = 104, typing = 0, both = {}, left = {}, right = {} } = {}) {
  return {
    lid,
    typing,
    left: { ...HAND_BASE, ...both, ...left },
    right: { ...HAND_BASE, ...both, ...right },
  };
}

export const POSES = {
  ready: makePose(),                                           // hands on the keys, still
  typing: makePose({ typing: 1 }),                             // fingers tapping
  rest: makePose({ both: { curl: 0.55, raise: 0.06, wrist: 0.08, splay: 0.06 } }),
  presenting: makePose({                                       // both hands lifted, palms open
    both: { raise: 0.55, spread: 0.3, wrist: -0.1, curl: 0.3, splay: 0.35, thumb: 0.5 },
    left: { roll: -1.4 }, right: { roll: 1.4 },
  }),
  handsUp: makePose({                                          // hands up in the air, palms down/forward, no sideways tilt
    both: { raise: 0.8, spread: 0.28, wrist: -0.22, curl: 0.15, splay: 0.55, thumb: 0.6 },
  }),
};

export function clonePose(p) { return JSON.parse(JSON.stringify(p)); }

export function mixPose(a, b, t) {
  const out = {};
  Object.keys(a).forEach((k) => {
    out[k] = typeof a[k] === 'object' ? mixPose(a[k], b[k], t) : a[k] + (b[k] - a[k]) * t;
  });
  return out;
}

// In-place exponential smoothing of `cur` toward `target` (frame-rate independent).
export function dampPose(cur, target, lambda, dt) {
  Object.keys(cur).forEach((k) => {
    if (typeof cur[k] === 'object') dampPose(cur[k], target[k], lambda, dt);
    else cur[k] = THREE.MathUtils.damp(cur[k], target[k], lambda, dt);
  });
  return cur;
}

export function resolvePose(p) {
  if (!p) return POSES.ready;
  return typeof p === 'string' ? (POSES[p] || POSES.ready) : p;
}

// keyframes: [{ at: 0, pose: 'ready' }, { at: 0.5, pose: 'handsUp' }, { at: 1, pose: 'handsUp' }]
export function poseAt(progress, keyframes) {
  const k = [...keyframes].sort((a, b) => a.at - b.at);
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (p <= k[0].at) return resolvePose(k[0].pose);
  for (let i = 0; i < k.length - 1; i++) {
    if (p <= k[i + 1].at) {
      const t = (p - k[i].at) / (k[i + 1].at - k[i].at);
      const eased = t * t * (3 - 2 * t);                      // smoothstep
      return mixPose(resolvePose(k[i].pose), resolvePose(k[i + 1].pose), eased);
    }
  }
  return resolvePose(k[k.length - 1].pose);
}

/* ---------- procedural textures (no canvas, no images) ---------- */

export function createScreenTexture(w = 512, h = 320) {
  const data = new Uint8Array(w * h * 4);
  const set = (x, y, c) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return;
    const i = ((h - 1 - iy) * w + ix) * 4;
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  };
  const rect = (x0, y0, x1, y1, c) => {
    const sx = Math.max(0, Math.round(x0));
    const sy = Math.max(0, Math.round(y0));
    const ex = Math.min(w, Math.round(x1));
    const ey = Math.min(h, Math.round(y1));
    for (let y = sy; y < ey; y++) for (let x = sx; x < ex; x++) set(x, y, c);
  };
  const lime = [200, 255, 0];
  const glass = [22, 22, 24];
  const line = [46, 46, 50];
  const muted = [74, 74, 78];

  // Canvas background + dot grid
  rect(0, 0, w, h, [10, 10, 10]);
  for (let y = 12; y < h; y += 12) {
    for (let x = 12; x < w; x += 12) set(x, y, [26, 26, 26]);
  }

  // Centered top floating island
  const inset = 8;
  const topH = 18;
  const islW = 196;
  const islX = Math.round((w - islW) / 2);
  rect(islX, inset, islX + islW, inset + topH, glass);
  rect(islX + 10, inset + 7, islX + 14, inset + 11, lime);
  rect(islX + 20, inset + 7, islX + 94, inset + 11, [200, 200, 205]);
  rect(islX + islW - 34, inset + 4, islX + islW - 8, inset + topH - 4, [38, 38, 42]);

  // Bottom floating Figma-style toolbar (5 tool buttons)
  const barW = 160;
  const barH = 22;
  const barX = Math.round((w - barW) / 2);
  const barY = h - inset - barH;
  rect(barX, barY, barX + barW, barY + barH, glass);
  for (let i = 0; i < 5; i++) {
    const bx = barX + 10 + i * 29;
    rect(bx, barY + 4, bx + 18, barY + barH - 4, i === 0 ? [44, 56, 20] : [34, 34, 38]);
    rect(bx + 6, barY + 8, bx + 12, barY + 14, i === 0 ? lime : muted);
  }
  rect(barX + 14, barY + barH - 2, barX + 52, barY + barH - 1, lime);

  // Bottom-left status chip
  rect(inset, h - inset - 18, inset + 112, h - inset, glass);
  rect(inset + 8, h - inset - 11, inset + 12, h - inset - 7, lime);
  rect(inset + 18, h - inset - 11, inset + 98, h - inset - 7, [175, 175, 180]);

  // One centered screen (About layout) in the free area
  const stageX = 68;
  const stageW = w - stageX * 2;
  const contentY = inset + topH + 34;

  // 02 About heading row
  rect(stageX, contentY, stageX + 18, contentY + 12, [235, 235, 235]);
  rect(stageX + 24, contentY + 1, stageX + 54, contentY + 11, lime);

  // Left About me card
  const cardW = Math.round(stageW * 0.52);
  const cardY = contentY + 24;
  const cardH = 148;
  rect(stageX, cardY, stageX + cardW, cardY + cardH, [18, 18, 20]);
  rect(stageX, cardY, stageX + cardW, cardY + 1, line);
  rect(stageX, cardY + cardH - 1, stageX + cardW, cardY + cardH, line);
  rect(stageX, cardY, stageX + 1, cardY + cardH, line);
  rect(stageX + cardW - 1, cardY, stageX + cardW, cardY + cardH, line);
  rect(stageX + 14, cardY + 14, stageX + 58, cardY + 18, lime);
  for (let l = 0; l < 5; l++) {
    rect(stageX + 14, cardY + 32 + l * 16, stageX + cardW - 18 - (l % 2) * 24, cardY + 38 + l * 16, [84, 84, 90]);
  }

  // Right Portrait inside lime SelectionFrame
  const px = stageX + cardW + 28;
  const pw = Math.min(118, w - px - 24);
  const ph = 156;
  const py = contentY + 14;
  rect(px + 6, py + 6, px + pw - 6, py + ph - 6, [34, 34, 38]);
  rect(px, py, px + pw, py + 1, lime);
  rect(px, py + ph - 1, px + pw, py + ph, lime);
  rect(px, py, px + 1, py + ph, lime);
  rect(px + pw - 1, py, px + pw, py + ph, lime);
  [[px, py], [px + pw, py], [px, py + ph], [px + pw, py + ph]].forEach(([hx, hy]) => {
    rect(hx - 2, hy - 2, hx + 3, hy + 3, lime);
  });

  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  return tex;
}

function dataTex(size, fn) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = fn(x / (size - 1), y / (size - 1));
    const i = (y * size + x) * 4;
    data[i] = v[0]; data[i + 1] = v[1]; data[i + 2] = v[2]; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}

// radial fade (table edge and contact shadow), diagonal glass glare
const radial = (pow) => dataTex(128, (u, v) => {
  const dx = u * 2 - 1, dy = v * 2 - 1;
  const a = Math.pow(1 - Math.min(1, Math.hypot(dx, dy)), pow) * 255;
  return [a, a, a];
});
const glare = () => dataTex(64, (u, v) => {
  const d = (u + (1 - v)) / 2;                                 // 0 top-left .. 1 bottom-right
  const band = Math.max(0, 1 - Math.abs(d - 0.28) * 5) * 255;  // soft diagonal streak
  return [band, band, band];
});

/* ---------- materials ---------- */

function createMaterials(screenTex) {
  const fade = radial(1.4), shadow = radial(1.8), glareTex = glare();
  const mats = {
    robot: new THREE.MeshPhysicalMaterial({ color: 0x0b0b0b, roughness: 0.2, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 }),
    joint: new THREE.MeshPhysicalMaterial({ color: 0x16171a, roughness: 0.16, metalness: 0.9, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.7 }),
    seam: new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.35, metalness: 0.8 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x1b1b1c, roughness: 0.85, metalness: 0 }),
    led: new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }),
    // laptop
    alu: new THREE.MeshStandardMaterial({ color: 0x4a4a4e, roughness: 0.3, metalness: 0.92, envMapIntensity: 1.3 }),
    aluDark: new THREE.MeshStandardMaterial({ color: 0x232326, roughness: 0.42, metalness: 0.85, envMapIntensity: 1.1 }),
    deckGlow: new THREE.MeshBasicMaterial({ color: 0x31470a, toneMapped: false }),   // faint lime backlight between keys
    keys: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.9 }),
    slot: new THREE.MeshBasicMaterial({ color: 0x030303 }),
    glassPad: new THREE.MeshPhysicalMaterial({ color: 0x101012, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 }),
    bezel: new THREE.MeshBasicMaterial({ color: 0x020202 }),
    screen: new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    glare: new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }),
    table: new THREE.MeshStandardMaterial({ color: 0x0c0f08, roughness: 0.55, metalness: 0.05, transparent: true, alphaMap: fade, depthWrite: false, envMapIntensity: 0.9 }),
    blob: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, alphaMap: shadow, opacity: 0.75, depthWrite: false }),
  };
  mats._textures = [fade, shadow, glareTex, screenTex];
  return mats;
}

// 'black' glossy mannequin, 'porcelain', or any hex number for a skin color.
function createHumanMaterials(tone) {
  let skin; let nail; let gloss = false; let sleeve = true;
  if (tone === 'black') { skin = new THREE.Color(0x0b0b0b); nail = new THREE.Color(0x232326); gloss = true; sleeve = false; }
  else if (tone === 'porcelain') { skin = new THREE.Color(0xe9e6df); nail = new THREE.Color(0xf7f2ec); }
  else {
    skin = new THREE.Color(typeof tone === 'number' ? tone : 0x8d5a3b);
    nail = skin.clone().lerp(new THREE.Color(0xf0c9b8), 0.45);
  }
  return {
    sleeveOn: sleeve,
    skin: gloss
      ? new THREE.MeshPhysicalMaterial({ color: skin, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 })
      : new THREE.MeshPhysicalMaterial({
        color: skin, roughness: 0.52, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.45,
        sheen: 0.25, sheenRoughness: 0.6, sheenColor: skin.clone().lerp(new THREE.Color(0xffffff), 0.2),
        emissive: skin.clone().multiplyScalar(0.04), envMapIntensity: 0.45,
      }),
    nail: new THREE.MeshPhysicalMaterial({ color: nail, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }),
    sleeve: new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.92, metalness: 0 }),
  };
}

/* ---------- small helpers ---------- */

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function ellipsoid(mat, sx, sy, sz, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  return m;
}

function tbox(w, h, l, taper = 0.88, r = 0.02) {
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

function barrel(r, w, mat) {
  const g = new THREE.CylinderGeometry(r, r, w, 22);
  g.rotateZ(Math.PI / 2);
  return new THREE.Mesh(g, mat);
}

// Merge the direct mesh children of every Group in the tree by material (keeps the pivot
// hierarchy, so joints stay animatable, but cuts draw calls to a few per bone).
function mergeTree(root) {
  const groups = [];
  root.traverse((o) => { if (o.isGroup) groups.push(o); });
  groups.forEach((g) => {
    const buckets = new Map();
    const remove = [];
    g.children.forEach((c) => {
      if (!c.isMesh || c.isInstancedMesh) return;
      c.updateMatrix();
      const geo = c.geometry.clone();
      geo.applyMatrix4(c.matrix);
      if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
      if (!buckets.has(c.material)) buckets.set(c.material, []);
      buckets.get(c.material).push(geo);
      remove.push(c);
    });
    remove.forEach((c) => { g.remove(c); c.geometry.dispose(); });
    buckets.forEach((geos, mat) => {
      const merged = mergeGeometries(geos, false);
      if (merged) { const m = new THREE.Mesh(merged, mat); m.castShadow = true; g.add(m); }
      geos.forEach((x) => x.dispose());
    });
  });
}

/* =====================================================================
   HANDS. Each builder returns { palm, arm, fingers[4], thumb } where every
   finger is { root, pivots[], base[], yaw } so any pose can bend it.
   ===================================================================== */

function robotFinger(m, { len, w, curl, yaw = 0, roll = 0 }) {
  const root = new THREE.Group();
  root.rotation.set(0, yaw, roll);
  root.add(mesh(tbox(w * 1.3, w * 0.95, 0.1, 1, 0.025), m.robot, 0, -0.005, 0.07));
  root.add(barrel(w * 0.62, w * 1.18, m.joint));
  const pivots = [];
  let parent = root;
  len.forEach((l, i) => {
    const wi = w * (1 - i * 0.1), hi = wi * 0.95;
    const pivot = new THREE.Group();
    pivot.rotation.x = curl[i];
    parent.add(pivot);
    pivots.push(pivot);
    pivot.add(mesh(tbox(wi, hi, l - 0.01, 0.9, 0.022), m.robot, 0, 0, -0.012));
    if (i < len.length - 1) {
      const b = barrel(hi * 0.56, wi * 1.1, m.joint); b.position.z = -l; pivot.add(b);
    } else {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(wi * 0.52, 16, 12), m.pad);
      tip.scale.set(1, 0.85, 1.15); tip.position.z = -l - 0.012; pivot.add(tip);
    }
    const next = new THREE.Group(); next.position.z = -l; pivot.add(next);
    parent = next;
  });
  return { root, pivots, base: curl.slice(), yaw, roll };
}

function humanFinger(hm, { len, r, curl, yaw = 0, roll = 0 }) {
  const root = new THREE.Group();
  root.rotation.set(0, yaw, roll);
  root.add(ellipsoid(hm.skin, r * 1.04, r * 0.95, r * 1.04));
  const radii = [r, r * 0.88, r * 0.78, r * 0.68];
  const pivots = [];
  let parent = root;
  len.forEach((l, i) => {
    const pivot = new THREE.Group();
    pivot.rotation.x = curl[i];
    parent.add(pivot);
    pivots.push(pivot);
    const geo = new THREE.CylinderGeometry(radii[i], radii[i + 1], l, 20);
    geo.rotateX(Math.PI / 2);
    const seg = new THREE.Mesh(geo, hm.skin);
    seg.position.z = -l / 2; seg.scale.y = 0.92;
    pivot.add(seg);
    pivot.add(ellipsoid(hm.skin, radii[i + 1], radii[i + 1] * 0.92, radii[i + 1] * 1.04, 0, 0, -l));
    if (i === len.length - 1) {
      pivot.add(ellipsoid(hm.nail, radii[i + 1] * 0.72, radii[i + 1] * 0.2, radii[i + 1] * 1.05, 0, radii[i + 1] * 0.74, -l + radii[i + 1] * 0.42));
    }
    const next = new THREE.Group(); next.position.z = -l; pivot.add(next);
    parent = next;
  });
  return { root, pivots, base: curl.slice(), yaw, roll };
}

const FINGER_DEFS = [
  { x: -0.17, len: [0.2, 0.15, 0.12], curl: [-0.14, -0.44, -0.3], yaw: 0.06 },
  { x: -0.057, len: [0.225, 0.17, 0.125], curl: [-0.08, -0.32, -0.26], yaw: 0.02 },
  { x: 0.057, len: [0.21, 0.16, 0.12], curl: [-0.16, -0.5, -0.32], yaw: -0.02 },
  { x: 0.17, len: [0.17, 0.12, 0.1], curl: [-0.18, -0.5, -0.3], yaw: -0.07 },
];

function buildHumanHand(hm, side) {
  const palm = new THREE.Group();
  const palmGeo = new RoundedBoxGeometry(0.5, 0.115, 0.46, 12, 0.055);
  const pp = palmGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const u = pp.getX(i) / 0.25, v = pp.getZ(i) / 0.23;
    const pr = Math.pow(Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4), 1 / 2.4);
    if (pr > 1) { pp.setX(i, pp.getX(i) / pr); pp.setZ(i, pp.getZ(i) / pr); }
    const t = (pp.getZ(i) + 0.23) / 0.46;
    pp.setX(i, pp.getX(i) * (1 - 0.28 * t));
    pp.setY(i, pp.getY(i) * (1 - 0.1 * t));
    if (pp.getY(i) > 0.01) {
      const dx = pp.getX(i) / 0.25, dz = pp.getZ(i) / 0.23;
      pp.setY(i, pp.getY(i) + 0.03 * Math.max(0, 1 - dx * dx) * Math.max(0, 1 - dz * dz));
    }
  }
  palmGeo.computeVertexNormals();
  palm.add(mesh(palmGeo, hm.skin));
  palm.add(ellipsoid(hm.skin, 0.085, 0.05, 0.13, -side * 0.19, -0.035, 0.05, side * 0.35));
  palm.add(ellipsoid(hm.skin, 0.05, 0.04, 0.13, side * 0.215, -0.025, 0.06, -side * 0.1));

  const radii = [0.047, 0.05, 0.047, 0.04];
  const fingers = FINGER_DEFS.map((f, i) => {
    const fc = humanFinger(hm, { len: f.len, r: radii[i], curl: f.curl, yaw: f.yaw * side });
    fc.root.position.set(side * f.x, 0.012, -0.225);
    palm.add(fc.root);
    palm.add(ellipsoid(hm.skin, radii[i] * 1.15, radii[i] * 1.05, radii[i] * 1.3, side * f.x, 0.03, -0.2));
    fc.index = i;
    return fc;
  });
  const thumb = humanFinger(hm, { len: [0.075, 0.12, 0.1], r: 0.052, curl: [-0.1, -0.22, -0.18], yaw: 0.26 * side, roll: -0.2 * side });
  thumb.root.position.set(-side * 0.225, -0.035, -0.02);
  palm.add(thumb.root);

  const arm = new THREE.Group();
  const taper = (z0, z1, r0, r1, mat, sy = 0.86) => {
    const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 36);
    g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
    const m = new THREE.Mesh(g, mat); m.scale.y = sy; return m;
  };
  arm.add(taper(-0.05, 4.2, 0.12, 0.215, hm.skin));
  arm.add(ellipsoid(hm.skin, 0.125, 0.105, 0.14, 0, 0, -0.04));
  if (hm.sleeveOn) {
    arm.add(taper(1.25, 4.2, 0.2, 0.245, hm.sleeve, 0.9));
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.034, 14, 44), hm.sleeve);
    cuff.position.z = 1.26; cuff.scale.y = 0.9;
    arm.add(cuff);
  }
  return { palm, arm, fingers, thumb };
}

function buildRobotHand(m, side) {
  const palm = new THREE.Group();
  const palmGeo = new RoundedBoxGeometry(0.5, 0.12, 0.46, 5, 0.055);
  const pp = palmGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const t = (pp.getZ(i) + 0.23) / 0.46;
    pp.setX(i, pp.getX(i) * (1 - 0.2 * t));
    pp.setY(i, pp.getY(i) * (1 - 0.1 * t));
  }
  palmGeo.computeVertexNormals();
  palm.add(mesh(palmGeo, m.robot));
  palm.add(mesh(new RoundedBoxGeometry(0.41, 0.045, 0.34, 3, 0.02), m.robot, 0, 0.072, 0));
  [-0.075, 0.075].forEach((x) => palm.add(mesh(new THREE.BoxGeometry(0.008, 0.012, 0.3), m.seam, x, 0.098, 0)));
  palm.add(mesh(new THREE.BoxGeometry(0.36, 0.01, 0.008), m.seam, 0, 0.098, -0.1));
  palm.add(mesh(new RoundedBoxGeometry(0.32, 0.05, 0.09, 3, 0.02), m.pad, 0, -0.05, 0.19));

  const defs = [
    { x: -0.165, len: [0.2, 0.15, 0.12], w: 0.074, curl: [-0.1, -0.34, -0.26], yaw: 0.05 },
    { x: -0.055, len: [0.225, 0.165, 0.125], w: 0.078, curl: [-0.04, -0.22, -0.2], yaw: 0.015 },
    { x: 0.055, len: [0.21, 0.155, 0.12], w: 0.076, curl: [-0.12, -0.38, -0.28], yaw: -0.02 },
    { x: 0.165, len: [0.17, 0.12, 0.1], w: 0.066, curl: [-0.1, -0.32, -0.24], yaw: -0.06 },
  ];
  const fingers = defs.map((f, i) => {
    const fc = robotFinger(m, { ...f, yaw: f.yaw * side });
    fc.root.position.set(side * f.x, -0.005, -0.22);
    palm.add(fc.root);
    fc.index = i;
    return fc;
  });
  const thumb = robotFinger(m, { len: [0.085, 0.13, 0.1], w: 0.086, curl: [-0.12, -0.26, -0.2], yaw: 0.42 * side, roll: -0.2 * side });
  thumb.root.position.set(-side * 0.245, -0.03, -0.06);
  palm.add(thumb.root);

  const arm = new THREE.Group();
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.2, 28), m.joint);
  wrist.rotation.x = Math.PI / 2; arm.add(wrist);
  [-0.11, 0.11].forEach((z) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.012, 10, 36), m.seam); r.position.z = z; arm.add(r); });
  [-0.07, 0, 0.07].forEach((x) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0.06, -0.12), new THREE.Vector3(x * 1.1, 0.13, 0.04),
      new THREE.Vector3(x * 1.2, 0.135, 0.3), new THREE.Vector3(x * 1.15, 0.1, 0.5),
    ]);
    arm.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.013, 8, false), m.pad));
  });
  const frustum = (z0, z1, r0, r1, mat) => {
    const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 36);
    g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
    return new THREE.Mesh(g, mat);
  };
  arm.add(frustum(0.1, 0.62, 0.13, 0.145, m.robot));
  arm.add(frustum(0.66, 1.55, 0.15, 0.17, m.robot));
  arm.add(frustum(1.6, 3.9, 0.175, 0.185, m.robot));
  [[0.64, 0.148], [1.575, 0.172]].forEach(([z, r]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 40), m.seam); t.position.z = z; arm.add(t); });
  arm.add(mesh(new RoundedBoxGeometry(0.13, 0.03, 1.2, 3, 0.012), m.seam, 0, 0.178, 1.1));
  arm.add(mesh(new THREE.BoxGeometry(0.014, 0.01, 1.0), m.led, 0, 0.196, 1.1));
  [-1, 1].forEach((sx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.95, 12), m.joint);
    rod.rotation.x = Math.PI / 2; rod.position.set(sx * 0.17, 0.01, 1.05); arm.add(rod);
    arm.add(mesh(new RoundedBoxGeometry(0.05, 0.05, 0.1, 2, 0.015), m.seam, sx * 0.17, 0.01, 0.58));
    arm.add(mesh(new RoundedBoxGeometry(0.05, 0.05, 0.1, 2, 0.015), m.seam, sx * 0.175, 0.01, 1.58));
  });
  return { palm, arm, fingers, thumb };
}

// Wraps a built hand in its animation pivots:
//   shoulder (elbow, off-screen)  ->  frame  ->  [ wristBend -> palm ,  arm ]
function rigHand(parts, side, y) {
  const E = new THREE.Vector3(side * 1.7, 0.4, 3.4);          // elbow pivot, below the frame
  const W = new THREE.Vector3(side * 0.9, y, 0.98);           // wrist/hand rest position
  const shoulder = new THREE.Group();
  shoulder.position.copy(E);
  const frame = new THREE.Group();
  frame.position.copy(W).sub(E);
  frame.rotation.set(-0.06, side * 0.08, 0);
  frame.scale.setScalar(1.9);
  shoulder.add(frame);

  const wristBend = new THREE.Group();
  wristBend.position.set(0, 0, 0.3);
  parts.palm.position.set(0, 0, -0.3);
  wristBend.add(parts.palm);
  const arm = parts.arm;
  arm.position.set(0, 0, 0.3);
  arm.rotation.set(-0.12, side * 0.14, 0);
  arm.scale.setScalar(0.86);
  frame.add(wristBend, arm);

  mergeTree(parts.palm);
  mergeTree(arm);

  return { side, shoulder, frame, wristBend, palm: parts.palm, arm, fingers: parts.fingers, thumb: parts.thumb };
}

const SPLAY = [0.22, 0.08, -0.08, -0.22];
const TAP = [0.9, 1.15, 1.0, 0.8];

function applyHand(h, p, typing, time) {
  const s = h.side;
  const wristBob = typing * Math.sin(time * 5.2 + (s > 0 ? 1.4 : 0)) * 0.025;
  h.shoulder.rotation.set(p.raise * 0.85, -s * p.spread * 0.45, 0);
  h.wristBend.rotation.set(p.wrist + wristBob, 0, p.roll);
  h.fingers.forEach((f, i) => {
    const phase = time * 10 + i * 1.9 + (s > 0 ? 1.1 : 0);
    const bump = typing * Math.max(0, Math.sin(phase)) * TAP[i];
    f.root.rotation.y = f.yaw + s * p.splay * SPLAY[i];
    f.pivots.forEach((pv, j) => { pv.rotation.x = f.base[j] * p.curl - bump * (j === 0 ? 0.16 : j === 1 ? 0.24 : 0.1); });
  });
  const t = h.thumb;
  const thumbBump = typing * Math.max(0, Math.sin(time * 4.5 + (s > 0 ? 0.4 : 2.1))) * 0.14;
  t.root.rotation.y = t.yaw + s * p.thumb * 0.5;
  t.pivots.forEach((pv, j) => { pv.rotation.x = t.base[j] * (0.4 + 0.6 * p.curl) - (j === 1 ? thumbBump : 0); });
}

/* =====================================================================
   LAPTOP: chamfered two-slab body, rubber feet, hinge barrel, backlit keyboard
   (lime glow between the keys), speaker grilles, side ports, glass trackpad,
   thick lid with bezel, camera and a soft glass glare.
   ===================================================================== */
function buildLaptop(m) {
  const g = new THREE.Group();
  const TOP = 0.17;

  [[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85]].forEach(([x, z]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), m.pad);
    f.position.set(x, 0.01, z); g.add(f);
  });
  const lower = new THREE.Mesh(new RoundedBoxGeometry(3.34, 0.07, 2.24, 6, 0.033), m.aluDark);
  lower.position.y = 0.055; lower.castShadow = true; g.add(lower);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.085, 2.3, 6, 0.04), m.alu);
  upper.position.y = 0.1275; upper.castShadow = true; upper.receiveShadow = true; g.add(upper);

  // backlit well (lime glow shows between the keys) + frame
  g.add(mesh(new RoundedBoxGeometry(3.12, 0.01, 1.32, 3, 0.004), m.keys, 0, TOP + 0.002, -0.46));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.26), m.deckGlow);
  glow.rotation.x = -Math.PI / 2; glow.position.set(0, TOP + 0.0085, -0.46); g.add(glow);

  const colX = (i) => -1.44 + i * 0.24;
  const full = Array.from({ length: 13 }, (_, i) => ({ x: colX(i), w: 0.2 }));
  const rows = [
    { z: -1.0, h: 0.16, xs: full },
    { z: -0.76, h: 0.2, xs: full },
    { z: -0.52, h: 0.2, xs: full },
    { z: -0.28, h: 0.2, xs: full },
    { z: -0.04, h: 0.2, xs: [
      { x: -1.32, w: 0.22 }, { x: -1.06, w: 0.22 }, { x: -0.8, w: 0.22 }, { x: 0, w: 1.3 },
      { x: 0.8, w: 0.22 }, { x: 1.06, w: 0.22 }, { x: 1.32, w: 0.22 },
    ] },
  ];
  const total = rows.reduce((n, r) => n + r.xs.length, 0);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.05, 1, 2, 0.018), m.keys, total);
  const mx = new THREE.Matrix4();
  let n = 0;
  rows.forEach((r) => r.xs.forEach((k) => {
    mx.compose(new THREE.Vector3(k.x, TOP + 0.03, r.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, r.h));
    keys.setMatrixAt(n++, mx);
  }));
  keys.castShadow = true;
  g.add(keys);

  // speaker grilles (instanced slots) on both sides of the keyboard
  const slots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.008, 0.012), m.slot, 48);
  let s = 0;
  [-1.63, 1.63].forEach((x) => { for (let i = 0; i < 24; i++) {
    mx.compose(new THREE.Vector3(x, TOP + 0.003, -1.0 + i * 0.05), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    slots.setMatrixAt(s++, mx);
  } });
  g.add(slots);

  // trackpad: bevelled frame + glass pad, finger notch on the front lip
  g.add(mesh(new RoundedBoxGeometry(1.42, 0.012, 0.84, 3, 0.01), m.aluDark, 0, TOP + 0.002, 0.72));
  g.add(mesh(new RoundedBoxGeometry(1.34, 0.016, 0.76, 4, 0.03), m.glassPad, 0, TOP + 0.004, 0.72));
  g.add(mesh(new RoundedBoxGeometry(0.46, 0.014, 0.035, 2, 0.01), m.slot, 0, TOP - 0.004, 1.13));

  // side ports (left: two USB-C + audio jack, right: one USB-C)
  [0.1, 0.34].forEach((z) => g.add(mesh(new RoundedBoxGeometry(0.014, 0.026, 0.11, 2, 0.007), m.slot, -1.7, 0.13, z)));
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 14), m.slot);
  jack.rotation.z = Math.PI / 2; jack.position.set(-1.7, 0.13, 0.58); g.add(jack);
  g.add(mesh(new RoundedBoxGeometry(0.014, 0.026, 0.11, 2, 0.007), m.slot, 1.7, 0.13, 0.2));

  // hinge barrel
  const hinge = barrel(0.055, 2.9, m.aluDark);
  hinge.position.set(0, TOP + 0.005, -1.14); hinge.castShadow = true; g.add(hinge);
  [-1.46, 1.46].forEach((x) => g.add(mesh(new RoundedBoxGeometry(0.06, 0.1, 0.12, 2, 0.02), m.alu, x, TOP + 0.005, -1.14)));

  // lid (pivot at the hinge): thick shell, bezel, screen, glare, camera
  const lid = new THREE.Group();
  lid.position.set(0, TOP + 0.005, -1.14);
  const shell = new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.2, 0.085, 6, 0.045), m.alu);
  shell.position.y = 1.13; shell.castShadow = true; lid.add(shell);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.1), m.bezel);
  bezel.position.set(0, 1.13, 0.0435); lid.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.95), m.screen);
  screen.position.set(0, 1.12, 0.0442); lid.add(screen);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.95), m.glare);
  gl.position.set(0, 1.12, 0.0447); lid.add(gl);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.018, 18), m.aluDark);
  cam.position.set(0, 2.15, 0.0446); lid.add(cam);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.009, 14), m.glassPad);
  lens.position.set(0, 2.15, 0.0449); lid.add(lens);
  g.add(lid);

  return { group: g, lid, screen };
}

/* =====================================================================
   PUBLIC: buildRig
   ===================================================================== */
export function buildRig({ hands = 'human', tone = 0x8d5a3b } = {}) {
  const screenTex = createScreenTexture();
  const mats = createMaterials(screenTex);
  const hm = hands === 'human' ? createHumanMaterials(tone) : null;
  const group = new THREE.Group();

  const table = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mats.table);
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true;
  group.add(table);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.6), mats.blob);
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.004;
  group.add(blob);

  const laptop = buildLaptop(mats);
  group.add(laptop.group);

  const handY = (hm ? 0.66 : 0.62);
  const handsRig = [-1, 1].map((side) => {
    const h = rigHand(hm ? buildHumanHand(hm, side) : buildRobotHand(mats, side), side, handY);
    group.add(h.shoulder);
    return h;
  });

  const rig = {
    group,
    parts: { laptop: laptop.group, lid: laptop.lid, screen: laptop.screen, left: handsRig[0], right: handsRig[1] },
    // Drive everything from one pose object. `time` (seconds) animates typing.
    apply(pose, time = 0) {
      laptop.lid.rotation.x = -THREE.MathUtils.degToRad(pose.lid - 90);
      applyHand(handsRig[0], pose.left, pose.typing, time);
      applyHand(handsRig[1], pose.right, pose.typing, time);
    },
    // Swap what the laptop screen shows (any THREE.Texture, for example a real screenshot).
    setScreenTexture(tex) { mats.screen.map = tex; mats.screen.needsUpdate = true; },
    dispose() {
      group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      Object.values(mats).forEach((x) => x && x.dispose && x.dispose());
      mats._textures.forEach((t) => t.dispose());
      if (hm) Object.values(hm).forEach((x) => x && x.dispose && x.dispose());
    },
  };
  rig.apply(POSES.ready, 0);
  return rig;
}

/* ---------- lights, studio reflections, camera ---------- */

export function buildLights({ lime = 1 } = {}) {
  const g = new THREE.Group();
  g.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1; key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004; key.shadow.radius = 5;
  g.add(key);
  const limeL = new THREE.PointLight(LIME, 40 * lime, 10, 1.5); limeL.position.set(-2.6, 1.3, 2.0);
  const limeR = new THREE.PointLight(LIME, 40 * lime, 10, 1.5); limeR.position.set(2.6, 1.3, 2.0);
  g.add(limeL, limeR);
  const screenGlow = new THREE.PointLight(0xdfffe0, 3, 5, 1.8); screenGlow.position.set(0, 1.5, 0.2);
  g.add(screenGlow);
  const front = new THREE.DirectionalLight(0xffffff, 1.1); front.position.set(1.5, 3.5, 6);
  g.add(front);
  return g;
}

export function buildStudioEnv() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x050505);
  const panel = (w, h, color, intensity, pos, look) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh2.position.set(...pos); mesh2.lookAt(...look); s.add(mesh2);
  };
  panel(10, 3, 0xffffff, 6, [0, 7, 1], [0, 0, 0]);
  panel(2.5, 8, LIME, 9, [-7, 2, 1], [0, 0.5, 0]);
  panel(2.5, 8, LIME, 9, [7, 2, 1], [0, 0.5, 0]);
  panel(8, 2, 0xffffff, 2, [0, 2, 8], [0, 0.5, 0]);
  return s;
}

export const CAMERA = { position: [0, 4.0, 7.4], target: [0, 0.6, 0], fov: 34 };
