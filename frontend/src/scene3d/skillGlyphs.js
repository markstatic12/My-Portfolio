// Geometry for the Skills corridor tiles. Pure Three.js, no React.
// Every glyph is a simplified monochrome mark drawn in a unit box centred on
// the origin (y up), extruded so it stands proud of the tile face.
import * as THREE from 'three';

const PI = Math.PI;

function roundedRect(x, y, w, h, [tl, tr, br, bl]) {
  const s = new THREE.Shape();
  s.moveTo(x + bl, y);
  s.lineTo(x + w - br, y);
  if (br) s.absarc(x + w - br, y + br, br, -PI / 2, 0, false);
  s.lineTo(x + w, y + h - tr);
  if (tr) s.absarc(x + w - tr, y + h - tr, tr, 0, PI / 2, false);
  s.lineTo(x + tl, y + h);
  if (tl) s.absarc(x + tl, y + h - tl, tl, PI / 2, PI, false);
  s.lineTo(x, y + bl);
  if (bl) s.absarc(x + bl, y + bl, bl, PI, PI * 1.5, false);
  return s;
}

function circle(cx, cy, r) {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r, 0, PI * 2, false);
  return s;
}

function polygon(points) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

// A thick arc stroke from angle a0 to a1 (counter-clockwise when a1 > a0).
function arcBand(cx, cy, r, thickness, a0, a1) {
  const ro = r + thickness / 2;
  const ri = r - thickness / 2;
  const cw = a1 < a0;
  const s = new THREE.Shape();
  s.moveTo(cx + Math.cos(a0) * ro, cy + Math.sin(a0) * ro);
  s.absarc(cx, cy, ro, a0, a1, cw);
  s.absarc(cx, cy, ri, a1, a0, !cw);
  return s;
}

// Elliptical ring rotated by `angle`, built from points so it can be rotated.
function ellipseRing(a, b, thickness, angle, segments = 72) {
  const ring = (ra, rb) => {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * PI * 2;
      const x = Math.cos(t) * ra;
      const y = Math.sin(t) * rb;
      pts.push(
        new THREE.Vector2(
          x * Math.cos(angle) - y * Math.sin(angle),
          x * Math.sin(angle) + y * Math.cos(angle),
        ),
      );
    }
    return pts;
  };
  const s = new THREE.Shape(ring(a, b));
  s.holes.push(new THREE.Path(ring(a - thickness, b - thickness).reverse()));
  return s;
}

const deg = (d) => (d * PI) / 180;

const GLYPHS = {
  figma() {
    const c = 0.3;
    const g = 0.035;
    const r = c / 2;
    const xl = -c - g / 2;
    const xr = g / 2;
    const y0 = c / 2 + g;
    const y1 = -c / 2;
    const y2 = -1.5 * c - g;
    return [
      roundedRect(xl, y0, c, c, [r, 0, 0, r]),
      roundedRect(xr, y0, c, c, [0, r, r, 0]),
      roundedRect(xl, y1, c, c, [r, 0, 0, r]),
      circle(xr + r, 0, r),
      roundedRect(xl, y2, c, c, [r, 0, r, r]),
    ];
  },
  react() {
    return [
      ellipseRing(0.5, 0.19, 0.055, 0),
      ellipseRing(0.5, 0.19, 0.055, deg(60)),
      ellipseRing(0.5, 0.19, 0.055, deg(120)),
      circle(0, 0, 0.085),
    ];
  },
  vite() {
    return [
      polygon([
        [0.1, 0.5],
        [-0.28, -0.03],
        [-0.03, -0.03],
        [-0.12, -0.5],
        [0.28, 0.07],
        [0.03, 0.07],
      ]),
    ];
  },
  ts() {
    const t = 0.1;
    return [
      roundedRect(-0.46, 0.15, 0.42, t, [0, 0, 0, 0]),
      roundedRect(-0.3, -0.27, t, 0.42, [0, 0, 0, 0]),
      arcBand(0.21, 0.105, 0.105, 0.095, deg(10), deg(270)),
      arcBand(0.21, -0.105, 0.105, 0.095, deg(90), deg(-170)),
    ];
  },
  spring() {
    return [
      arcBand(0, -0.04, 0.33, 0.1, deg(122), deg(418)),
      roundedRect(-0.05, -0.02, 0.1, 0.48, [0.05, 0.05, 0.05, 0.05]),
    ];
  },
  java() {
    return [
      roundedRect(-0.32, -0.26, 0.46, 0.36, [0, 0, 0.15, 0.15]),
      arcBand(0.14, -0.06, 0.11, 0.065, deg(-90), deg(90)),
      roundedRect(-0.42, -0.42, 0.68, 0.07, [0.035, 0.035, 0.035, 0.035]),
      roundedRect(-0.2, 0.18, 0.06, 0.26, [0.03, 0.03, 0.03, 0.03]),
      roundedRect(-0.04, 0.18, 0.06, 0.2, [0.03, 0.03, 0.03, 0.03]),
    ];
  },
  mysql() {
    const r = 0.08;
    return [
      roundedRect(-0.34, 0.16, 0.68, 0.24, [r, r, r, r]),
      roundedRect(-0.34, -0.12, 0.68, 0.24, [r, r, r, r]),
      roundedRect(-0.34, -0.4, 0.68, 0.24, [r, r, r, r]),
    ];
  },
  framer() {
    // Three-piece mark drawn on a 16 x 24 grid (y down), then normalised.
    const k = 0.038;
    const gap = 0.9;
    const map = (pts, dy) => pts.map(([x, y]) => [(x - 8) * k, -(y + dy - 12) * k]);
    return [
      polygon(map([[0, 0], [16, 0], [16, 8], [8, 8]], -gap)),
      polygon(map([[0, 8], [8, 8], [16, 16], [0, 16]], 0)),
      polygon(map([[0, 16], [8, 16], [8, 24]], gap)),
    ];
  },
};

export const GLYPH_IDS = Object.keys(GLYPHS);

// Tile: rounded square slab with a thick bevelled edge, front face at +z.
export const TILE = {
  size: 1,
  radius: 0.24,
  depth: 0.16,
  bevel: 0.07,
};

export function buildTileGeometry() {
  const { size, radius, depth, bevel } = TILE;
  const h = size / 2;
  const shape = roundedRect(-h, -h, size, size, [radius, radius, radius, radius]);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 14,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

// Front face z of the centred tile, used to seat the glyph.
export const TILE_FRONT_Z = TILE.depth / 2 + TILE.bevel;

export function buildGlyphGeometry(id, scale = 0.6) {
  const shapes = GLYPHS[id]?.() ?? [];
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 18,
  });
  geo.center();
  geo.scale(scale, scale, 1);
  return geo;
}

// Glyph half-thickness after centring (depth / 2 + bevelThickness).
export const GLYPH_HALF_DEPTH = 0.03 + 0.014;
