// Pure SVG path generator and 420ms UI-curve tween for the Projects file folder.

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// UI curve from 03-motion-and-interaction.md: cubic-bezier(0.2, 0.8, 0.2, 1)
function cubicBezier02_08_02_1(t) {
  // Newton-Raphson solve for x(u) = t on P0=(0,0), P1=(0.2,0.8), P2=(0.2,1), P3=(1,1)
  const cx = 3 * 0.2;
  const bx = 3 * (0.2 - 0.2) - cx;
  const ax = 1 - cx - bx;

  let u = t;
  for (let i = 0; i < 6; i += 1) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-5) break;
    u -= x / dx;
  }
  u = clamp(u, 0, 1);

  const cy = 3 * 0.8;
  const by = 3 * (1 - 0.8) - cy;
  const ay = 1 - cy - by;
  return ((ay * u + by) * u + cy) * u;
}

/**
 * Generates a single closed SVG path for the folder body with an integrated
 * raised active tab notch featuring stepped shoulders and rounded corners.
 */
export function buildFolderPath({
  width,
  height,
  tabX,
  tabW = 100,
  tabH = 34,
  radius = 20,
}) {
  const w = Math.max(160, Math.round(width));
  const h = Math.max(tabH + 80, Math.round(height));
  const r = clamp(radius, 8, Math.min(w / 4, (h - tabH) / 4));
  const tw = clamp(tabW, 48, w - 16);
  const tx = clamp(tabX, 0, w - tw);
  const tr = Math.min(10, tw * 0.2);

  // Shoulder horizontal span on left & right of the raised tab
  const maxShoulder = 14;
  const sL = Math.min(maxShoulder, tx);
  const sR = Math.min(maxShoulder, w - (tx + tw));

  const lx = tx - sL;
  const rx = tx + tw + sR;

  const parts = [];

  // Start on left edge just below top-left corner
  if (lx >= r) {
    parts.push(`M 0 ${tabH + r}`);
    parts.push(`Q 0 ${tabH} ${r} ${tabH}`);
    parts.push(`L ${lx.toFixed(2)} ${tabH}`);
  } else if (tx > 6) {
    const topLeftR = Math.min(r, lx);
    parts.push(`M 0 ${tabH + topLeftR}`);
    parts.push(`Q 0 ${tabH} ${topLeftR.toFixed(2)} ${tabH}`);
  } else {
    parts.push(`M 0 ${tr}`);
  }

  // Left stepped/slanted shoulder up to tab top
  if (sL >= 6) {
    const qx1 = lx + sL * 0.42;
    const xMid1 = lx + sL * 0.56;
    const xMid2 = tx - sL * 0.14;
    parts.push(`Q ${qx1.toFixed(2)} ${tabH} ${xMid1.toFixed(2)} ${(tabH - 5).toFixed(2)}`);
    parts.push(`L ${xMid2.toFixed(2)} 5`);
    parts.push(`Q ${tx.toFixed(2)} 0 ${(tx + tr).toFixed(2)} 0`);
  } else {
    parts.push(`Q ${tx.toFixed(2)} 0 ${(tx + tr).toFixed(2)} 0`);
  }

  // Top edge of the raised active tab
  parts.push(`L ${(tx + tw - tr).toFixed(2)} 0`);

  // Right stepped/slanted shoulder down to body top edge
  if (sR >= 6) {
    const xMid1 = tx + tw + sR * 0.14;
    const xMid2 = rx - sR * 0.56;
    const qx2 = rx - sR * 0.42;
    parts.push(`Q ${(tx + tw).toFixed(2)} 0 ${xMid1.toFixed(2)} 5`);
    parts.push(`L ${xMid2.toFixed(2)} ${(tabH - 5).toFixed(2)}`);
    parts.push(`Q ${qx2.toFixed(2)} ${tabH} ${rx.toFixed(2)} ${tabH}`);
  } else {
    parts.push(`Q ${rx.toFixed(2)} 0 ${rx.toFixed(2)} ${tr}`);
  }

  // Top-right corner
  if (rx <= w - r) {
    parts.push(`L ${w - r} ${tabH}`);
    parts.push(`Q ${w} ${tabH} ${w} ${tabH + r}`);
  } else if (w - (tx + tw) > 6) {
    const topRightR = Math.min(r, w - rx);
    parts.push(`L ${(w - topRightR).toFixed(2)} ${tabH}`);
    parts.push(`Q ${w} ${tabH} ${w} ${(tabH + topRightR).toFixed(2)}`);
  }

  // Right edge, bottom-right corner, bottom edge, bottom-left corner, close
  parts.push(`L ${w} ${h - r}`);
  parts.push(`Q ${w} ${h} ${w - r} ${h}`);
  parts.push(`L ${r} ${h}`);
  parts.push(`Q 0 ${h} 0 ${h - r}`);
  parts.push('Z');

  return parts.join(' ');
}

/**
 * Tweens a numeric value (tabX) over `duration` ms using the UI cubic-bezier(0.2, 0.8, 0.2, 1) curve.
 * Returns a cancel function.
 */
export function tweenTabX({ from, to, duration = 420, onUpdate, onComplete }) {
  if (duration <= 0 || Math.abs(to - from) < 0.25) {
    onUpdate(to);
    onComplete?.();
    return () => {};
  }

  let rafId = 0;
  const start = performance.now();

  const tick = (now) => {
    const raw = clamp((now - start) / duration, 0, 1);
    const eased = cubicBezier02_08_02_1(raw);
    const current = from + (to - from) * eased;
    onUpdate(current);
    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      onComplete?.();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}
