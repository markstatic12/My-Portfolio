// Pure Three.js helper: the picture on the 3D laptop's screen in the room.
// It is a drawing of the top of LaptopSite (the site the camera flies into),
// laid out at a 1440 x 900 viewport and scaled onto the screen, so the
// handoff from the 3D screen to the real page lines up. It reads the same
// content files and colour tokens as the page; keep the two in step when
// either is redesigned (LaptopSite.css).
import * as THREE from 'three';
import { allWork, featuredProjects } from '../data/projectsContent.js';

const W = 1024;
const H = 640;
const VIEW_W = 1440;
const VIEW_H = 900;
const SCALE = W / VIEW_W;

// Layout of LaptopSite.css at 1440 x 900.
const X0 = 80;
const HERO_H = 236;
const GRID_Y = HERO_H + 20;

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

function coverImage(ctx, img, x, y, w, h, leftAlign = false) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  const sx = leftAlign ? 0 : (img.width - sw) / 2;
  ctx.drawImage(img, sx, 0, sw, sh, x, y, w, h);
}

function hero(ctx, t) {
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Subtle dot grid across the dark canvas.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let gx = 16; gx < VIEW_W; gx += 32) {
    for (let gy = 16; gy < VIEW_H; gy += 32) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // Dark header text: 04 [Projects], Selected work, muted lede.
  let y = 92;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.text;
  ctx.font = `700 28px ${t.display}`;
  ctx.fillText('04', X0, y + 24);
  const nx = X0 + ctx.measureText('04').width + 8;
  ctx.font = `700 12px ${t.display}`;
  const lw = ctx.measureText('Projects').width + 16;
  rounded(ctx, nx, y + 6, lw, 20, 3);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.fillStyle = t.accentInk;
  ctx.textBaseline = 'middle';
  ctx.fillText('Projects', nx + 8, y + 16.5);
  y += 42;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.text;
  ctx.font = `700 52px ${t.display}`;
  ctx.fillText('Selected ', X0, y + 48);
  const sw = ctx.measureText('Selected ').width;
  ctx.font = `italic 400 56px ${t.accentFont}`;
  ctx.fillText('work', X0 + sw, y + 48);
  y += 70;
  ctx.fillStyle = t.muted;
  ctx.font = `400 15px ${t.display}`;
  ['Things I designed, built and shipped. Open a project for its', 'video pitch, the decisions behind it, and the links.'].forEach(
    (line, i) => ctx.fillText(line, X0, y + 16 + i * 22),
  );
}

function topBar(ctx, t) {
  ctx.textBaseline = 'middle';
  const bx = 80;
  const bw = 1280;
  const dark = `rgba(${t.bgRgb},0.88)`;
  pill(ctx, t, bx, 16, 172, 44, { fill: dark });
  ctx.fillStyle = t.muted;
  ctx.font = `400 14px ${t.display}`;
  ctx.fillText('Back to the room', bx + 40, 38);
  ctx.strokeStyle = t.muted;
  ctx.beginPath();
  ctx.moveTo(bx + 26, 32);
  ctx.lineTo(bx + 18, 38);
  ctx.lineTo(bx + 26, 44);
  ctx.stroke();

  ctx.font = `600 14px ${t.display}`;
  const cta = 'Continue to contact';
  const cw = ctx.measureText(cta).width + 60;
  pill(ctx, t, bx + bw - cw, 16, cw, 44, { fill: t.text, stroke: null });
  ctx.fillStyle = t.bg;
  ctx.fillText(cta, bx + bw - cw + 18, 38);
}

// Featured / All work toggle, centred above the stage.
function viewToggle(ctx, t, y) {
  ctx.textBaseline = 'middle';
  ctx.font = `400 14px ${t.display}`;
  const labels = [`Featured (${featuredProjects.length})`, `All work (${allWork.length})`];
  const widths = labels.map((l) => ctx.measureText(l).width + 32);
  const total = widths[0] + 6 + widths[1];
  let x = VIEW_W / 2 - total / 2;
  labels.forEach((label, i) => {
    const pressed = i === 0;
    pill(ctx, t, x, y, widths[i], 44, {
      fill: pressed ? t.text : null,
      stroke: pressed ? null : t.line,
    });
    ctx.fillStyle = pressed ? t.bg : t.muted;
    ctx.fillText(label, x + 16, y + 22.5);
    x += widths[i] + 6;
  });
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

// The screenshot as a bare browser window (.ls__stage-shell).
function stageShot(ctx, t, { x, y, w, h, project, img }) {
  const barH = 32;
  ctx.save();
  rounded(ctx, x, y, w, h, 20);
  ctx.fillStyle = t.surface2;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 18 + i * 14, y + barH / 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();
  }
  ctx.fillStyle = t.muted;
  ctx.font = `400 11px ${t.mono}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(project.domain ?? '', x + 66, y + barH / 2 + 0.5);
  ctx.fillStyle = t.line;
  ctx.fillRect(x, y + barH, w, 1);
  if (img) coverImage(ctx, img, x, y + barH + 1, w, h - barH - 1, project.imgPos === 'left top');
  ctx.restore();
  rounded(ctx, x, y, w, h, 20);
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function pillButton(ctx, t, x, y, label, { solid = false, icon = 'right' } = {}) {
  ctx.font = `600 15px ${t.display}`;
  const w = ctx.measureText(label).width + 44 + 16;
  pill(ctx, t, x, y, w, 48, solid ? { fill: t.text, stroke: null } : { stroke: t.lineStrong });
  ctx.fillStyle = solid ? t.bg : t.text;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 22, y + 24.5);
  const ax = x + w - 32;
  ctx.strokeStyle = solid ? t.bg : t.text;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (icon === 'right') {
    ctx.moveTo(ax, y + 24);
    ctx.lineTo(ax + 12, y + 24);
    ctx.moveTo(ax + 7, y + 19);
    ctx.lineTo(ax + 12, y + 24);
    ctx.lineTo(ax + 7, y + 29);
  } else {
    ctx.moveTo(ax + 1, y + 30);
    ctx.lineTo(ax + 11, y + 20);
    ctx.moveTo(ax + 4, y + 20);
    ctx.lineTo(ax + 11, y + 20);
    ctx.lineTo(ax + 11, y + 27);
  }
  ctx.stroke();
  return w;
}

// The words of a project, straight on the canvas (.ls__stage-words): the
// serif number at the top, the rest stacked against the bottom.
function stageWords(ctx, t, { x, y, w, h, project, index }) {
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.muted;
  ctx.font = `italic 400 100px ${t.accentFont}`;
  ctx.fillText(String(index + 1).padStart(2, '0'), x, y + 86);

  const bottom = y + h;
  // Buttons
  const bw = pillButton(ctx, t, x, bottom - 48, 'Open case', { solid: true });
  if (project.links?.live) pillButton(ctx, t, x + bw + 10, bottom - 48, 'Visit site', { icon: 'out' });

  // Role and tools
  ctx.fillStyle = t.muted;
  ctx.font = `400 12px ${t.mono}`;
  const proofY = bottom - 48 - 14 - 12 - 4;
  ctx.fillText([project.role, ...(project.tools ?? [])].join(' \u00b7 '), x, proofY);

  // One-liner
  ctx.font = `400 18px ${t.display}`;
  const lines = wrap(ctx, project.line ?? '', Math.min(w, 290)).slice(0, 3);
  const subBottom = proofY - 16 - 12;
  lines.forEach((l, i) => ctx.fillText(l, x, subBottom - (lines.length - 1 - i) * 26));

  // Title
  const titleY = subBottom - (lines.length - 1) * 26 - 26 - 14;
  ctx.fillStyle = t.text;
  ctx.font = `700 66px ${t.display}`;
  ctx.fillText(project.title, x, titleY);

  // Kind, year and status
  ctx.font = `400 12px ${t.mono}`;
  const metaY = titleY - 66 - 12;
  ctx.fillStyle = t.muted;
  const meta = `${project.kind} \u00b7 ${project.timeframe}`.toUpperCase();
  ctx.fillText(meta, x, metaY);
  if (project.status) {
    const mx = x + ctx.measureText(meta).width + 14;
    ctx.fillStyle = t.lineStrong;
    ctx.fillRect(mx, metaY - 11, 1, 14);
    ctx.fillStyle = project.status === 'Live' ? t.accent : t.muted;
    ctx.fillText(project.status.toUpperCase(), mx + 14, metaY);
  }
}

// The selection frame around the screenshot (.ls__frame): a lime line 8 px
// out, eight handles on it, and the domain label above.
function selectionFrame(ctx, t, x, y, w, h, label) {
  const o = 8;
  const fx = x - o;
  const fy = y - o;
  const fw = w + o * 2;
  const fh = h + o * 2;
  ctx.save();
  rounded(ctx, fx, fy, fw, fh, 20);
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 1;
  ctx.stroke();

  const xs = [fx - 5, fx + fw / 2 - 4.5, fx + fw - 4];
  const ys = [fy - 5, fy + fh / 2 - 4.5, fy + fh - 4];
  ys.forEach((hy, r) =>
    xs.forEach((hx, c) => {
      if (r === 1 && c === 1) return;
      rounded(ctx, hx, hy, 9, 9, 2);
      ctx.fillStyle = t.bg;
      ctx.fill();
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }),
  );

  ctx.font = `400 12px ${t.mono}`;
  const lw = ctx.measureText(label).width + 14;
  const ly = fy - 8 - 20;
  rounded(ctx, fx - 1, ly, lw, 20, 3);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.fillStyle = t.accentInk;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, fx + 6, ly + 10.5);
  ctx.restore();
}

// Progress (count, segments, total) on the left; back and Next on the right
// (.ls__stage-controls).
function stageControls(ctx, t, { x, y, w, count, next }) {
  const cy = y + 28;
  ctx.textBaseline = 'middle';
  ctx.font = `400 13px ${t.mono}`;
  ctx.fillStyle = t.text;
  ctx.fillText('01', x, cy);
  let px = x + ctx.measureText('01').width + 14;
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = i === 0 ? t.text : t.line;
    ctx.fillRect(px, cy - 1, 36, 2);
    px += 42;
  }
  ctx.fillStyle = t.muted;
  ctx.fillText(String(count).padStart(2, '0'), px + 8, cy);

  // Next: label, next project's name, and a filled round arrow.
  ctx.font = `700 16px ${t.display}`;
  const nameW = ctx.measureText(next).width;
  const nw = 22 + Math.max(nameW, 36) + 16 + 44 + 6;
  const nx = x + w - nw;
  pill(ctx, t, nx, y, nw, 56, { stroke: t.lineStrong });
  ctx.fillStyle = t.muted;
  ctx.font = `400 11px ${t.mono}`;
  ctx.fillText('NEXT', nx + 22, cy - 9);
  ctx.fillStyle = t.text;
  ctx.font = `700 16px ${t.display}`;
  ctx.fillText(next, nx + 22, cy + 9);
  const ix = nx + nw - 6 - 22;
  ctx.beginPath();
  ctx.arc(ix, cy, 22, 0, Math.PI * 2);
  ctx.fillStyle = t.text;
  ctx.fill();
  ctx.strokeStyle = t.bg;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ix - 6, cy);
  ctx.lineTo(ix + 6, cy);
  ctx.moveTo(ix + 1, cy - 5);
  ctx.lineTo(ix + 6, cy);
  ctx.lineTo(ix + 1, cy + 5);
  ctx.stroke();

  // Back, disabled on the first project.
  const bx = nx - 12 - 48;
  ctx.save();
  ctx.globalAlpha = 0.3;
  pill(ctx, t, bx, y + 4, 48, 48, { stroke: t.lineStrong });
  ctx.strokeStyle = t.text;
  ctx.beginPath();
  ctx.moveTo(bx + 30, y + 28);
  ctx.lineTo(bx + 18, y + 28);
  ctx.moveTo(bx + 23, y + 23);
  ctx.lineTo(bx + 18, y + 28);
  ctx.lineTo(bx + 23, y + 33);
  ctx.stroke();
  ctx.restore();
}

function paint(canvas, images) {
  const t = tokens();
  const ctx = canvas.getContext('2d');
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  hero(ctx, t);
  topBar(ctx, t);
  viewToggle(ctx, t, GRID_Y);

  const [first, second] = featuredProjects;
  if (!first) return;

  // Toggle (44) + section gap (32) + grid margin (32): the stage grid on a
  // 1440 x 900 page. Columns 0.85fr : 1.3fr with a 72 px gap, 440 px tall.
  const gridX = X0;
  const gridW = 1280;
  const gap = 72;
  const textW = ((gridW - gap) * 0.85) / 2.15;
  const mediaX = gridX + textW + gap;
  const mediaW = gridW - textW - gap;
  const gridY = GRID_Y + 108;
  const stageH = 440;

  stageWords(ctx, t, { x: gridX, y: gridY, w: textW, h: stageH, project: first, index: 0 });
  stageShot(ctx, t, {
    x: mediaX,
    y: gridY,
    w: mediaW,
    h: stageH,
    project: first,
    img: images.get(first.preview?.src),
  });
  selectionFrame(ctx, t, mediaX, gridY, mediaW, stageH, first.domain ?? first.title);

  stageControls(ctx, t, {
    x: gridX,
    y: gridY + stageH + 28,
    w: gridW,
    count: featuredProjects.length,
    next: (second ?? first).title,
  });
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
  const sources = featuredProjects.map((p) => p.preview?.src).filter(Boolean);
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
