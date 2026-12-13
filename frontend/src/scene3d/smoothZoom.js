// van Wijk & Nuij (2003) "Smooth and Efficient Zooming and Panning" (rho = 1.4).
// Given start and end cameras { cx, cy, k } and stage width, returns { at(t), durationMs }.
export function interpolateZoom(from, to, stageWidth, rho = 1.4) {
  const w0 = stageWidth / Math.max(0.05, from.k);
  const w1 = stageWidth / Math.max(0.05, to.k);
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;
  const d2 = dx * dx + dy * dy;
  const d1 = Math.sqrt(d2);
  const rho2 = rho * rho;
  const rho4 = rho2 * rho2;

  if (d1 < 1e-3 && Math.abs(w1 - w0) < 1e-3) {
    return { at: () => to, durationMs: 0 };
  }

  if (d1 < 1e-3) {
    const S = Math.abs(Math.log(w1 / w0)) / rho;
    const sign = w1 < w0 ? -1 : 1;
    const durationMs = Math.round(Math.min(1100, Math.max(600, S * 260)));
    return {
      durationMs,
      at(t) {
        const w = w0 * Math.exp(sign * rho * S * t);
        return { cx: from.cx, cy: from.cy, k: stageWidth / w };
      },
    };
  }

  const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  const durationMs = Math.round(Math.min(1100, Math.max(600, S * 260)));

  return {
    durationMs,
    at(t) {
      const s = t * S;
      const coshr0 = Math.cosh(r0);
      const u = (w0 / (rho2 * d1)) * (coshr0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
      const w = w0 * (coshr0 / Math.cosh(rho * s + r0));
      return {
        cx: from.cx + (u * dx) / d1,
        cy: from.cy + (u * dy) / d1,
        k: stageWidth / w,
      };
    },
  };
}
