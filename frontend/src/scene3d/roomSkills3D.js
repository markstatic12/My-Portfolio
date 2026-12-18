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

function panoramaCard(
  ctx,
  t,
  { x, y, w, h, accent = false, pill: pillText, domain, leftAlign = false, titleLines, blurb, tags = [], img, alpha = 1 },
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  ctx.save();
  rounded(ctx, 0, 0, w, h, 20);
  if (accent) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, t.accent);
    grad.addColorStop(1, '#aae800');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#ffffff';
  }
  ctx.fill();
  ctx.clip();

  if (accent) {
    const glow = ctx.createRadialGradient(w * 0.75, h * 0.24, 0, w * 0.75, h * 0.24, w * 0.45);
    glow.addColorStop(0, 'rgba(255,255,255,0.42)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  // Full-height right-side mini-window pedestal
  const px = Math.round(w * 0.525);
  const py = 14;
  const pw = w - px;
  const ph = h - py;
  const barH = 22;
  rounded(ctx, px, py, pw, ph, 12);
  ctx.fillStyle = accent ? '#ffffff' : '#101115';
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Mini chrome top bar
  ctx.fillStyle = accent ? '#f2f4f7' : '#14161b';
  ctx.fillRect(px, py, pw, barH);
  ctx.fillStyle = accent ? 'rgba(10,10,10,0.1)' : 'rgba(255,255,255,0.08)';
  ctx.fillRect(px, py + barH, pw, 1);

  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(px + 12 + i * 10, py + barH / 2, 3, 0, Math.PI * 2);
    ctx.fillStyle =
      i === 0
        ? accent
          ? '#0a0a0a'
          : t.accent
        : accent
          ? 'rgba(10,10,10,0.22)'
          : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  if (domain) {
    ctx.fillStyle = accent ? 'rgba(10,10,10,0.62)' : t.muted;
    ctx.font = `400 9.5px ${t.mono}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(domain, px + 44, py + barH / 2 + 0.5);
  }

  if (img) {
    coverImage(ctx, img, px, py + barH, pw, ph - barH, leftAlign);
  } else {
    const codeGrad = ctx.createLinearGradient(px, py + barH, px + pw, py + ph);
    codeGrad.addColorStop(0, '#21232b');
    codeGrad.addColorStop(1, '#111216');
    ctx.fillStyle = codeGrad;
    ctx.fillRect(px, py + barH, pw, ph - barH);
  }
  ctx.restore();
  rounded(ctx, px, py, pw, ph, 12);
  ctx.strokeStyle = accent ? 'rgba(10,10,10,0.22)' : 'rgba(10,10,10,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();

  rounded(ctx, 0, 0, w, h, 20);
  ctx.strokeStyle = accent ? 'rgba(10,10,10,0.2)' : 'rgba(10,10,10,0.12)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Top-left outlined cursor badge + inline status pill
  const bx = 20;
  const by = 18;
  rounded(ctx, bx, by, 30, 30, 8);
  ctx.strokeStyle = accent ? 'rgba(10,10,10,0.3)' : 'rgba(10,10,10,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Crisp cursor pointer inside the badge
  ctx.save();
  ctx.translate(bx + 9, by + 8);
  ctx.strokeStyle = t.accentInk;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(1, 1);
  ctx.lineTo(5, 13);
  ctx.lineTo(7.2, 8.2);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  if (pillText) {
    ctx.font = `600 9.5px ${t.mono}`;
    ctx.textBaseline = 'middle';
    const pwBadge = ctx.measureText(pillText.toUpperCase()).width + 18;
    const pxBadge = bx + 40;
    const pyBadge = by + 4;
    rounded(ctx, pxBadge, pyBadge, pwBadge, 22, 11);
    ctx.fillStyle = accent ? t.accentInk : 'rgba(10,10,10,0.05)';
    ctx.fill();
    if (!accent) {
      ctx.strokeStyle = 'rgba(10,10,10,0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = accent ? t.accent : 'rgba(10,10,10,0.72)';
    ctx.fillText(pillText.toUpperCase(), pxBadge + 9, pyBadge + 11.5);
  }

  // Middle 2-line title + 2-line blurb
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.accentInk;
  ctx.font = `700 20px ${t.display}`;
  ctx.fillText(titleLines[0], bx, by + 84);
  ctx.fillText(titleLines[1], bx, by + 107);

  if (blurb) {
    ctx.fillStyle = accent ? 'rgba(10,10,10,0.78)' : 'rgba(10,10,10,0.66)';
    ctx.font = `400 12px ${t.display}`;
    const lines = wrap(ctx, blurb, px - bx - 18);
    lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, bx, by + 132 + i * 16));
  }

  // Bottom-left stack chips
  if (tags.length > 0) {
    let tx = bx;
    const ty = h - 38;
    ctx.font = `500 10px ${t.mono}`;
    ctx.textBaseline = 'middle';
    tags.forEach((tag) => {
      const tw = ctx.measureText(tag).width + 16;
      rounded(ctx, tx, ty, tw, 20, 10);
      ctx.fillStyle = accent ? 'rgba(10,10,10,0.09)' : 'rgba(10,10,10,0.04)';
      ctx.fill();
      ctx.strokeStyle = accent ? 'rgba(10,10,10,0.16)' : 'rgba(10,10,10,0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = accent ? t.accentInk : 'rgba(10,10,10,0.72)';
      ctx.fillText(tag, tx + 8, ty + 10.5);
      tx += tw + 6;
    });
  }

  ctx.restore();
}

function paint(canvas, images) {
  const t = tokens();
  const ctx = canvas.getContext('2d');
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  hero(ctx, t);
  topBar(ctx, t);
  sectionHead(ctx, t, GRID_Y, 'Featured', 'projects', projects.length);

  const byId = (id, fallbackIdx) =>
    projects.find((p) => p.id === id) ?? projects[fallbackIdx] ?? projects[0];
  const first = byId('dasigconnect', 0);
  const second = byId('peertayo', 1);

  const cardW = 580;
  const cardH = 272;
  const centerX = (VIEW_W - cardW) / 2;
  const rowY = GRID_Y + 72;

  // Clip stage to content region with soft horizontal padding
  ctx.save();
  ctx.beginPath();
  ctx.rect(X0, rowY - 16, CONTENT_W, cardH + 36);
  ctx.clip();

  // Neighbour peeking in on the right along the concave panoramic arc
  const peekW = cardW;
  const peekH = cardH + 14;
  panoramaCard(ctx, t, {
    x: centerX + cardW + 28,
    y: rowY - 7,
    w: peekW,
    h: peekH,
    alpha: 0.72,
    pill: 'Web App \u2022 Live',
    domain: 'peertayo-web.onrender.com',
    titleLines: [second.title, 'Peer evaluation'],
    blurb: 'Structured, private teammate assessments for classrooms and project groups.',
    tags: ['Peer Evaluation', 'Render'],
    img: images.get(second.preview.src),
  });

  // Centered #1 Capstone card
  panoramaCard(ctx, t, {
    x: centerX,
    y: rowY,
    w: cardW,
    h: cardH,
    accent: true,
    pill: 'Capstone \u2022 DOST Region 7',
    domain: 'dasigconnect.com',
    leftAlign: true,
    titleLines: [first.title, 'Editorial platform'],
    blurb: 'Capstone multi-HEI editorial pipeline and Meta auto-publishing for DOST Region 7.',
    tags: ['Editorial Pipeline', 'Meta Graph API'],
    img: images.get(first.preview.src),
  });

  ctx.restore();

  // Linear panorama controls below the stage
  const cy = rowY + cardH + 38;
  const prevX = VIEW_W / 2 - 110;
  const nextX = VIEW_W / 2 + 110;

  // Left arrow (disabled at index 0)
  ctx.save();
  ctx.globalAlpha = 0.3;
  pill(ctx, t, prevX - 20, cy - 20, 40, 40, { fill: t.surface, stroke: t.line });
  ctx.strokeStyle = t.text;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(prevX + 4, cy - 5);
  ctx.lineTo(prevX - 3, cy);
  ctx.lineTo(prevX + 4, cy + 5);
  ctx.stroke();
  ctx.restore();

  // Pips (4 slots, first active)
  const pipStart = VIEW_W / 2 - 58;
  for (let i = 0; i < 4; i += 1) {
    const isCurrent = i === 0;
    const pw = isCurrent ? 22 : 7;
    const px = pipStart + i * 20 + (i > 0 ? 12 : 0);
    rounded(ctx, px, cy - 3.5, pw, 7, 3.5);
    ctx.fillStyle = isCurrent ? t.accent : t.lineStrong;
    ctx.fill();
  }

  // Counter
  ctx.fillStyle = t.muted;
  ctx.font = `400 12px ${t.mono}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('01 / 04', VIEW_W / 2 + 42, cy + 1);

  // Right arrow
  pill(ctx, t, nextX - 20, cy - 20, 40, 40, { fill: t.surface, stroke: t.line });
  ctx.strokeStyle = t.text;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(nextX - 4, cy - 5);
  ctx.lineTo(nextX + 3, cy);
  ctx.lineTo(nextX - 4, cy + 5);
  ctx.stroke();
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
  const sources = projects.map((p) => p.preview.src);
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
