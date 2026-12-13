// Pure layout math for the Skills icon corridor. No React.
//
// Icons are placed in screen space first (inside free regions beside or
// above the protected text column), then unprojected to a fixed depth so the
// perspective stays consistent: every tile has the same world size and gets
// smaller only because it is further away. Each candidate is re-projected with
// the float amplitude and both parallax extremes included, so the rectangles
// we test are the full area a tile can ever cover on screen.
import * as THREE from 'three';
import { TILE, TILE_FRONT_Z, GLYPH_HALF_DEPTH } from './skillGlyphs.js';

export const CORRIDOR_CAMERA = { fov: 32, near: 0.5, far: 40, lookDist: 8 };
export const PARALLAX = { x: 0.16, y: 0.09 };
export const FLOAT = { amp: 0.06, sway: 0.035 };
// Distance from the camera for each depth rank (0 = nearest). Kept fairly
// close together so the far tiles stay large enough to read.
export const DEPTHS = [5.2, 6.2, 7.4, 8.8];
// Inward angle of the tiles on each wall (about 47 degrees).
const WALL_ANGLE = 0.82;

const HALF = TILE.size / 2 + TILE.bevel;
const BACK = -TILE_FRONT_Z;
const FRONT = TILE_FRONT_Z + GLYPH_HALF_DEPTH * 2;

// Slots in priority order: if space runs out, later ones are dropped first.
// u: 0 = outer edge of the region, 1 = inner edge. v: 0 = top, 1 = bottom.
export const SLOTS = {
  sides: [
    { icon: 'figma', side: 'left', rank: 1, u: 0.6, v: 0, lime: true },
    { icon: 'react', side: 'right', rank: 1, u: 0.45, v: 0.66, lime: true },
    { icon: 'java', side: 'left', rank: 0, u: 0, v: 1 },
    { icon: 'mysql', side: 'right', rank: 0, u: 0, v: 0 },
    { icon: 'ts', side: 'right', rank: 2, u: 1, v: 0.36 },
    { icon: 'vite', side: 'left', rank: 2, u: 1, v: 0.53 },
    { icon: 'spring', side: 'right', rank: 3, u: 0.85, v: 1 },
    { icon: 'framer', side: 'left', rank: 3, u: 0, v: 0.5 },
  ],
  band: [
    { icon: 'figma', side: 'left', rank: 1, u: 0.6, v: 0.3, lime: true },
    { icon: 'react', side: 'right', rank: 1, u: 1, v: 0.7, lime: true },
    { icon: 'java', side: 'left', rank: 0, u: 0, v: 0.8 },
    { icon: 'mysql', side: 'right', rank: 0, u: 0, v: 0.2 },
  ],
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function inflate(r, p) {
  return { left: r.left - p, top: r.top - p, right: r.right + p, bottom: r.bottom + p };
}

function intersects(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function inside(r, region, tol = 0.5) {
  return (
    r.left >= region.x0 - tol &&
    r.right <= region.x1 + tol &&
    r.top >= region.y0 - tol &&
    r.bottom <= region.y1 + tol
  );
}

function makeCamera(width, height) {
  const cam = new THREE.PerspectiveCamera(
    CORRIDOR_CAMERA.fov,
    width / height,
    CORRIDOR_CAMERA.near,
    CORRIDOR_CAMERA.far,
  );
  return cam;
}

function aimCamera(cam, x, y) {
  cam.position.set(x, y, 0);
  cam.lookAt(0, 0, -CORRIDOR_CAMERA.lookDist);
  cam.updateMatrixWorld(true);
}

const CORNERS = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [0, 1]) CORNERS.push([x, y, z]);

/**
 * Compute the corridor layout.
 * @param {object} p
 * @param {number} p.width  stage width in CSS px
 * @param {number} p.height stage height in CSS px
 * @param {{left:number, top:number, right:number, bottom:number}} p.protect text column rect (stage coords)
 * @param {object} [p.head] section header rect; tiles in its columns start below it
 * @param {boolean} p.float  include float amplitude in the safety rects
 * @param {boolean} p.parallax parallax wanted; only kept in 'sides' mode
 */
export function computeCorridorLayout({ width, height, protect, head, float, parallax: wantParallax }) {
  const empty = { mode: 'none', items: [], parallax: false };
  if (!width || !height || !protect) return empty;

  const margin = 16;
  const gap = 20;
  const pad = clamp(width * 0.035, 28, 56);
  const col = inflate(protect, pad);
  const header = head ? inflate(head, pad) : null;
  const blocked = header ? [col, header] : [col];

  let mode;
  let regions;
  const sideW = Math.min(col.left, width - col.right) - margin;
  if (sideW >= 110) {
    mode = 'sides';
    regions = {
      left: { x0: margin, x1: col.left, y0: margin, y1: height - margin },
      right: { x0: col.right, x1: width - margin, y0: margin, y1: height - margin },
    };
    // A side whose columns the header covers starts below the header.
    if (header) {
      for (const r of Object.values(regions)) {
        if (header.left < r.x1 && header.right > r.x0) r.y0 = Math.max(r.y0, header.bottom);
      }
    }
  } else {
    mode = 'band';
    const y1 = Math.max(margin, Math.min(col.top, header ? header.top : Infinity));
    regions = {
      left: { x0: margin, x1: width / 2 - gap / 2, y0: margin, y1 },
      right: { x0: width / 2 + gap / 2, x1: width - margin, y0: margin, y1 },
    };
    if (y1 - margin < 64) return { mode, items: [], parallax: false };
  }
  // The narrow band above the text has no room for parallax travel.
  const parallax = mode === 'sides' && !!wantParallax;

  const cam = makeCamera(width, height);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(CORRIDOR_CAMERA.fov / 2));
  const pxPerUnit = (d) => height / (2 * d * tanHalf);

  const reg = regions.right;
  const regW = reg.x1 - reg.x0;
  const regH = reg.y1 - reg.y0;
  const targetNear =
    mode === 'sides'
      ? Math.min(regW * 0.62, regH * 0.26, 200)
      : Math.min(regH * 0.9, regW * 0.55, 150);
  const baseScale = targetNear / (pxPerUnit(DEPTHS[0]) * HALF * 2);

  const camStates = parallax
    ? [
        [-PARALLAX.x, -PARALLAX.y],
        [-PARALLAX.x, PARALLAX.y],
        [PARALLAX.x, -PARALLAX.y],
        [PARALLAX.x, PARALLAX.y],
      ]
    : [[0, 0]];

  const tmpV = new THREE.Vector3();
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler();
  const tmpS = new THREE.Vector3();

  // World placement for a tile whose centre projects to (cx, cy) at depth d.
  const place = (slot, scale, cx, cy) => {
    aimCamera(cam, 0, 0);
    const ndcX = (cx / width) * 2 - 1;
    const ndcY = 1 - (cy / height) * 2;
    const dir = tmpV.set(ndcX, ndcY, 0.5).unproject(cam).sub(cam.position).normalize();
    const d = DEPTHS[slot.rank];
    const position = [dir.x * (d / -dir.z), dir.y * (d / -dir.z), -d];
    const rotY = slot.side === 'left' ? WALL_ANGLE : -WALL_ANGLE;
    const rotX = clamp(ndcY * 0.28, -0.22, 0.22);
    return { position, rotation: [rotX, rotY, 0], scale };
  };

  // Screen rect covering every pose the tile can take (float + parallax).
  const rectOf = (pl) => {
    const amp = float ? FLOAT.amp : 0;
    const grow = float ? 1 + FLOAT.sway * 2 : 1;
    tmpE.set(pl.rotation[0], pl.rotation[1], pl.rotation[2]);
    tmpQ.setFromEuler(tmpE);
    tmpS.setScalar(pl.scale);
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const [px, py] of camStates) {
      aimCamera(cam, px, py);
      for (const dy of amp ? [-amp, amp] : [0]) {
        tmpM.compose(
          tmpV.set(pl.position[0], pl.position[1] + dy * pl.scale, pl.position[2]),
          tmpQ,
          tmpS,
        );
        const m = tmpM.clone();
        for (const [sx, sy, sz] of CORNERS) {
          tmpV.set(sx * HALF * grow, sy * HALF * grow, sz ? FRONT : BACK).applyMatrix4(m).project(cam);
          const x = ((tmpV.x + 1) / 2) * width;
          const y = ((1 - tmpV.y) / 2) * height;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
    }
    return { left, right, top, bottom };
  };

  const fitSlot = (slot, scale) => {
    const region = regions[slot.side];
    const rw = region.x1 - region.x0;
    const rh = region.y1 - region.y0;
    let cx = (region.x0 + region.x1) / 2;
    let cy = (region.y0 + region.y1) / 2;
    let pl = place(slot, scale, cx, cy);
    let r = rectOf(pl);
    if (r.right - r.left > rw || r.bottom - r.top > rh) return null;
    // Perspective resizes the rect as it moves off-axis, so re-measure and
    // iterate until it settles.
    for (let pass = 0; pass < 12; pass++) {
      const w = r.right - r.left;
      const h = r.bottom - r.top;
      if (w > rw || h > rh) return null;
      const wantLeft =
        slot.side === 'left'
          ? region.x0 + slot.u * (rw - w)
          : region.x1 - w - slot.u * (rw - w);
      const wantTop = region.y0 + slot.v * (rh - h);
      cx += wantLeft - r.left;
      cy += wantTop - r.top;
      pl = place(slot, scale, cx, cy);
      r = rectOf(pl);
      if (inside(r, region)) break;
    }
    if (!inside(r, region)) return null;
    if (blocked.some((b) => intersects(r, b))) return null;
    return { ...slot, ...pl, rect: r };
  };

  const clear = (item, list) => {
    const a = inflate(item.rect, gap / 2);
    return list.every((o) => !intersects(a, inflate(o.rect, gap / 2)));
  };

  // Prefer large tiles: take the biggest size that still holds all but one
  // slot, then all but two, before falling back to whatever fits.
  const slots = SLOTS[mode];
  const runs = [];
  for (let k = 1; k >= 0.5 - 1e-6; k -= 0.05) {
    const scale = baseScale * k;
    const items = [];
    for (const slot of slots) {
      const it = fitSlot(slot, scale);
      if (it && clear(it, items)) items.push(it);
    }
    runs.push({ k, items });
  }
  const pick =
    runs.find((r) => r.items.length >= slots.length - 1) ??
    runs.find((r) => r.items.length >= slots.length - 2) ??
    runs.reduce((a, b) => (b.items.length > a.items.length ? b : a));
  return { mode, items: pick.items, parallax };
}
