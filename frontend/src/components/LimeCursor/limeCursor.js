// Shared lime cursor data URIs (32x32, hotspot 4,4) and pointer tracker.
export const CURSOR_HOTSPOT = { x: 4, y: 4 };
export const CURSOR_PATH = 'M2 2L7.5 16L9.8 9.8L16 7.5L2 2Z';

let lastPointer = null;
export function recordPointer(x, y) {
  lastPointer = { x, y };
}
export function getLastPointer() {
  return lastPointer;
}

function buildSvg(fill, innerDot = false) {
  const dot = innerDot ? '<circle cx="8.2" cy="8.2" r="1.4" fill="#0a0a0a" />' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 18 18" fill="none"><path d="${CURSOR_PATH}" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/><path d="${CURSOR_PATH}" fill="${fill}" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/>${dot}</svg>`;
}

function toDataUri(svg) {
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") ${CURSOR_HOTSPOT.x} ${CURSOR_HOTSPOT.y}`;
}

export const LIME_CURSOR_DEFAULT = toDataUri(buildSvg('#c8ff00', false));
export const LIME_CURSOR_POINTER = toDataUri(buildSvg('#dcff4d', true));
