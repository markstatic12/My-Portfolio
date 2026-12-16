// Pure Three.js helper: the picture on the 3D laptop's screen in the room.
// It is a drawing of the top of LaptopSite (the site the camera flies into),
// laid out at a 1440 x 900 viewport and scaled onto the screen, so the
// handoff from the 3D screen to the real page lines up. It reads the same
// content files and colour tokens as the page; keep the two in step when
// either is redesigned (LaptopSite.css).
import * as THREE from 'three';
import { projects } from '../data/projectsContent.js';

const W = 1024;
const H = 640;
const VIEW_W = 1440;
const VIEW_H = 900;
const SCALE = W / VIEW_W;

// Layout of LaptopSite.css at 1440 x 900.
const X0 = 80;
const CONTENT_W = 1280;
const HERO_H = 594;
const SHEET_X = 108;
const SHEET_Y = HERO_H - 120;
const SHEET_R = 32;
const CARD_W = 540;
const CARD_Y = SHEET_Y + 40 + 44 + 24 + 8;
const BOY_SRC = '/images/hero-boy.webp';

function tokens() {
  const css = getComputedStyle(document.documentElement);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    bg: v('--bg', '#0a0a0a'),
    surface: v('--surface', '#121212'),
    surface2: v('--surface-2', '#1a1a1a'),
    line: v('--line', 'rgba(255,255,255,0.08)'),
    lineStrong: v('--line-strong', 'rgba(255,255,255,0.55)'),
    text: v('--text', '#ffffff'),
    muted: v('--text-muted', '#9a9a9a'),
    accent: v('--accent', '#c8ff00'),
    accentInk: v('--accent-ink', '#0a0a0a'),
    accentRgb: v('--accent-rgb', '200 255 0').split(/\s+/).join(','),
    surfaceRgb: v('--surface-rgb', '18 18 20').split(/\s+/).join(','),
    bgRgb: v('--bg-rgb', '10 10 10').split(/\s+/).join(','),
    display: v('--font-display', 'system-ui, sans-serif'),
    mono: v('--font-mono', 'monospace'),
    accentFont: v('--font-accent', 'Georgia, serif'),
    olive: v('--olive-700', '#2a4707'),
  };
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function pill(ctx, t, x, y, w, h, { fill = null, stroke = t.line } = {}) {
  rounded(ctx, x, y, w, h, h / 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function coverImage(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

// The corner-bracket mark beside headings (18 px, as .ls__brackets).
function brackets(ctx, t, x, y, color = t.accent) {
  const k = 18 / 20;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.75 / k;
  ctx.beginPath();
  ctx.moveTo(1, 6);
  ctx.lineTo(1, 1);
  ctx.lineTo(6, 1);
  ctx.moveTo(14, 1);
  ctx.lineTo(19, 1);
  ctx.lineTo(19, 6);
  ctx.moveTo(19, 14);
  ctx.lineTo(19, 19);
  ctx.lineTo(14, 19);
  ctx.moveTo(6, 19);
  ctx.lineTo(1, 19);
  ctx.lineTo(1, 14);
  ctx.stroke();
  ctx.restore();
}

function hero(ctx, t, boy) {
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // linear-gradient(160deg, accent, accent 82%, olive) plus a radial lift.
  // .ls__lime: linear-gradient(180deg, accent, accent 85% at 45%, olive)
  // over a wrapper about 1400 px tall, so the screen shows its top part.
  const g = ctx.createLinearGradient(0, 0, 0, 1400);
  g.addColorStop(0, t.accent);
  g.addColorStop(0.45, `rgba(${t.accentRgb},0.85)`);
  g.addColorStop(1, t.olive);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = ctx.createRadialGradient(1037, 210, 0, 1037, 210, 620);
  r.addColorStop(0, `rgba(${t.accentRgb},0.95)`);
  r.addColorStop(0.7, `rgba(${t.accentRgb},0)`);
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (boy) {
    const h = 702;
    const w = (h * boy.width) / boy.height;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW_W, HERO_H);
    ctx.clip();
    ctx.drawImage(boy, 1400 - w, HERO_H - h, w, h);
    ctx.restore();
  }

  // Text, in ink: section number and label (as in the room beats), title,
  // lede.
  const ink = t.accentInk;
  let y = 130;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink;
  ctx.font = `700 32px ${t.display}`;
  ctx.fillText('04', X0, y + 28);
  const nx = X0 + ctx.measureText('04').width + 8;
  ctx.font = `700 12px ${t.display}`;
  const lw = ctx.measureText('Projects').width + 16;
  rounded(ctx, nx, y + 8, lw, 20, 3);
  ctx.fill();
  ctx.fillStyle = t.accent;
  ctx.textBaseline = 'middle';
  ctx.fillText('Projects', nx + 8, y + 18.5);
  y += 54;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink;
  ctx.font = `700 84px ${t.display}`;
  ctx.fillText('Selected', X0, y + 68);
  ctx.font = `italic 400 92px ${t.accentFont}`;
  ctx.fillText('work', X0, y + 68 + 80);
  y += 176;
  ctx.font = `400 16px ${t.display}`;
  ['Things I designed, built and shipped. Open a', 'project for its video pitch, the decisions', 'behind it, and the links.'].forEach(
    (line, i) => ctx.fillText(line, X0, y + 16 + i * 25.6),
  );
}

function topBar(ctx, t) {
  ctx.textBaseline = 'middle';
  const dark = `rgba(${t.bgRgb},0.88)`;
  pill(ctx, t, X0, 16, 172, 44, { fill: dark });
  ctx.fillStyle = t.muted;
  ctx.font = `400 14px ${t.display}`;
  ctx.fillText('Back to the room', X0 + 40, 38);
  ctx.strokeStyle = t.muted;
  ctx.beginPath();
  ctx.moveTo(X0 + 26, 32);
  ctx.lineTo(X0 + 18, 38);
  ctx.lineTo(X0 + 26, 44);
  ctx.stroke();

  ctx.font = `600 14px ${t.display}`;
  const cta = 'Continue to contact';
  const cw = ctx.measureText(cta).width + 60;
  pill(ctx, t, X0 + CONTENT_W - cw, 16, cw, 44, { fill: t.text, stroke: null });
  ctx.fillStyle = t.bg;
  ctx.fillText(cta, X0 + CONTENT_W - cw + 18, 38);
}

function sheet(ctx, t) {
  ctx.save();
  ctx.shadowColor = `rgba(${t.bgRgb},0.35)`;
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = -24;
  rounded(ctx, SHEET_X, SHEET_Y, VIEW_W - SHEET_X * 2, VIEW_H, SHEET_R);
  ctx.fillStyle = t.surface;
  ctx.fill();
  ctx.restore();
  rounded(ctx, SHEET_X, SHEET_Y, VIEW_W - SHEET_X * 2, VIEW_H, SHEET_R);
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function sectionHead(ctx, t, y, title, accent, count) {
  ctx.textBaseline = 'middle';
  ctx.font = `700 24px ${t.display}`;
  const tw = ctx.measureText(`${title} `).width;
  ctx.font = `italic 400 26px ${t.accentFont}`;
  const aw = ctx.measureText(accent).width;
  ctx.font = `400 12px ${t.mono}`;
  const label = String(count).padStart(2, '0');
  const cw = ctx.measureText(label).width;
  const total = 18 + 14 + tw + aw + 14 + cw + 14 + 18;
  let x = VIEW_W / 2 - total / 2;
  const cy = y + 22;
  brackets(ctx, t, x, cy - 9);
  x += 32;
  ctx.fillStyle = t.text;
  ctx.font = `700 24px ${t.display}`;
  ctx.fillText(title, x, cy);
  x += tw;
  ctx.font = `italic 400 26px ${t.accentFont}`;
  ctx.fillText(accent, x, cy + 1);
  x += aw + 14;
  ctx.fillStyle = t.muted;
  ctx.font = `400 12px ${t.mono}`;
  ctx.fillText(label, x, cy + 1);
  x += cw + 14;
  brackets(ctx, t, x, cy - 9);
}

function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function projectCard(ctx, t, x, y, w, project, img, cardH) {
  const thumbH = w * (10 / 16);

  ctx.save();
  rounded(ctx, x, y, w, cardH, 20);
  ctx.fillStyle = t.surface;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = t.surface2;
  ctx.fillRect(x, y, w, thumbH);
  if (img) coverImage(ctx, img, x, y, w, thumbH);
  const fade = ctx.createLinearGradient(0, y + thumbH * 0.55, 0, y + thumbH);
  fade.addColorStop(0, `rgba(${t.surfaceRgb},0)`);
  fade.addColorStop(1, `rgba(${t.surfaceRgb},0.9)`);
  ctx.fillStyle = fade;
  ctx.fillRect(x, y, w, thumbH);
  ctx.restore();
  rounded(ctx, x, y, w, cardH, 20);
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Category label.
  ctx.font = `400 12px ${t.mono}`;
  ctx.textBaseline = 'middle';
  const label = project.category;
  rounded(ctx, x + 12, y + 12, ctx.measureText(label).width + 16, 24, 3);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.fillStyle = t.accentInk;
  ctx.fillText(label, x + 20, y + 24.5);

  const bx = x + 20;
  let by = y + thumbH + 16;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.text;
  ctx.font = `700 22px ${t.display}`;
  ctx.fillText(project.title, bx, by + 20);
  by += 29;
  ctx.fillStyle = t.muted;
  ctx.font = `400 13px ${t.display}`;
  ctx.fillText(project.role, bx, by + 14);
  by += 32;

  // Two features with round icons.
  const feats = [project.stack[0], project.links.live ? 'Live site' : project.timeframe];
  let fx = bx;
  ctx.font = `400 12px ${t.mono}`;
  ctx.textBaseline = 'middle';
  feats.forEach((f) => {
    ctx.beginPath();
    ctx.arc(fx + 14, by + 14, 13.5, 0, Math.PI * 2);
    ctx.strokeStyle = t.line;
    ctx.stroke();
    ctx.strokeStyle = t.accent;
    ctx.strokeRect(fx + 9.5, by + 9.5, 9, 9);
    ctx.fillStyle = t.muted;
    ctx.fillText(f, fx + 36, by + 14.5);
    fx += 36 + ctx.measureText(f).width + 18;
  });
  by += 42;

  // Summary, three lines at most.
  ctx.textBaseline = 'alphabetic';
  ctx.font = `400 14px ${t.display}`;
  ctx.fillStyle = t.muted;
  const lines = wrap(ctx, project.summary, w - 40);
  lines.slice(0, 3).forEach((l, i) => {
    const text = i === 2 && lines.length > 3 ? `${l.replace(/\s+\S*$/, '')}...` : l;
    ctx.fillText(text, bx, by + 14 + i * 21.7);
  });
  by += 3 * 21.7 + 16;

  ctx.fillStyle = t.line;
  ctx.fillRect(bx, by, w - 40, 1);
  ctx.fillStyle = t.text;
  ctx.font = `600 13px ${t.display}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('View project', bx, by + 32);
  ctx.beginPath();
  ctx.arc(x + w - 38, by + 32, 18, 0, Math.PI * 2);
  ctx.strokeStyle = t.line;
  ctx.stroke();
}

function paint(canvas, images) {
  const t = tokens();
  const ctx = canvas.getContext('2d');
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  hero(ctx, t, images.get(BOY_SRC));
  sheet(ctx, t);
  topBar(ctx, t);
  sectionHead(ctx, t, SHEET_Y + 40, 'Featured', 'projects', projects.length);

  // The slideshow: neighbours behind (scaled, faded), then the front card.
  const n = projects.length;
  const slides = projects
    .map((p, i) => {
      let d = i;
      if (d > n / 2) d -= n;
      return { p, d };
    })
    .filter(({ d }) => Math.abs(d) <= 1)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  ctx.save();
  rounded(ctx, SHEET_X, SHEET_Y, VIEW_W - SHEET_X * 2, VIEW_H, SHEET_R);
  ctx.clip();
  for (const { p, d } of slides) {
    const s = 1 - Math.abs(d) * 0.16;
    const cx = VIEW_W / 2 + d * CARD_W * 0.62;
    ctx.save();
    ctx.globalAlpha = 1 - Math.abs(d) * 0.5;
    ctx.translate(cx, CARD_Y);
    ctx.scale(s, s);
    projectCard(ctx, t, -CARD_W / 2, 0, CARD_W, p, images.get(p.preview.src), VIEW_H);
    ctx.restore();
  }
  ctx.restore();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve([src, img]);
    img.onerror = () => resolve([src, null]);
    img.src = src;
  });
}

/**
 * Puts the LaptopSite preview on the 3D LaptopScreen mesh. Paints straight
 * away, then again once the fonts and the card images have loaded.
 * Returns a cleanup callback.
 */
export function applyLaptopProjectsScreen(scene) {
  const screenMesh = scene.getObjectByName('LaptopScreen');
  if (!screenMesh || !screenMesh.material) return () => {};

  const prevMaterial = screenMesh.material;
  const prevFlipY = prevMaterial.emissiveMap ? prevMaterial.emissiveMap.flipY : false;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  paint(canvas, new Map());

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = prevFlipY;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const nextMaterial = prevMaterial.clone();
  nextMaterial.color.setHex(0x000000);
  nextMaterial.emissive.setHex(0xffffff);
  nextMaterial.emissiveIntensity = 1.0;
  nextMaterial.emissiveMap = tex;
  nextMaterial.needsUpdate = true;
  screenMesh.material = nextMaterial;

  let alive = true;
  const sources = [BOY_SRC, ...projects.map((p) => p.preview.src)];
  const t = tokens();
  const fonts = document.fonts
    ? Promise.all([
        document.fonts.load(`700 84px ${t.display}`),
        document.fonts.load(`italic 400 26px ${t.accentFont}`),
        document.fonts.load(`400 14px ${t.display}`),
        document.fonts.load(`400 12px ${t.mono}`),
      ]).catch(() => {})
    : Promise.resolve();
  Promise.all([Promise.all(sources.map(loadImage)), fonts]).then(([loaded]) => {
    if (!alive) return;
    paint(canvas, new Map(loaded.filter(([, img]) => img)));
    tex.needsUpdate = true;
  });

  return () => {
    alive = false;
    screenMesh.material = prevMaterial;
    nextMaterial.dispose();
    tex.dispose();
  };
}
