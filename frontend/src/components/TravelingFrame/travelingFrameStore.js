// Shared store for the traveling selection frame overlay. Drives the frame
// through the site by setting either a measured DOM target or a virtual rect
// (used by the 3D scene while the laptop journey is still playing).
//
// Everything is plain pub/sub; React consumers pass the subscribe/snapshot
// pair to useSyncExternalStore. The authoritative data is kept in module
// state so the scene3d useFrame loop and the DOM layer can both write to it.

import { useSyncExternalStore } from 'react'

const listeners = new Set()

const state = {
  mode: 'hidden', // 'hidden' | 'virtual' | 'dom' | 'script'
  virtualRect: null, // { x, y, w, h } in viewport CSS pixels
  domSelector: null, // CSS selector to measure each tick
  label: 'Mark', // name tag on the cursor
  showCursor: true,
  showGuides: false,
  reason: null, // optional annotation for debugging ('portrait', 'phrase', ...)
}

// Per-frame values for 'script' mode. Written every animation frame by a
// scripted sequence (e.g. the About intro) without notifying React; the
// overlay reads them directly in its own rAF loop and applies them as-is.
const script = {
  rect: { x: 0, y: 0, w: 0, h: 0 },
  alpha: 0,
  cursor: { x: 0, y: 0, scale: 1 },
}

export function getScriptFrame() {
  return script
}

function emit() {
  for (const l of listeners) l()
}

function set(patch) {
  const next = { ...state, ...patch }
  let changed = false
  for (const k of Object.keys(patch)) {
    if (state[k] !== next[k]) {
      changed = true
      break
    }
  }
  if (!changed) return
  Object.assign(state, next)
  emit()
}

export const travelingFrame = {
  getSnapshot() {
    return state
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  hide(force = false) {
    if (state.mode === 'hidden') return
    if (state.mode === 'script' && !force) return
    set({ mode: 'hidden', virtualRect: null, domSelector: null, reason: null })
  },
  setVirtual(rect, { reason = 'virtual', label, showCursor, showGuides } = {}) {
    if (state.mode === 'script') return
    const patch = { mode: 'virtual', virtualRect: rect, reason }
    if (label !== undefined) patch.label = label
    if (showCursor !== undefined) patch.showCursor = showCursor
    if (showGuides !== undefined) patch.showGuides = showGuides
    set(patch)
  },
  // Starts a scripted sequence. While it runs, setDom / setVirtual / hide
  // from scroll handlers are ignored so they cannot fight the timeline.
  beginScript({ label, reason = 'script' } = {}) {
    const patch = { mode: 'script', reason, showCursor: true, showGuides: false }
    if (label !== undefined) patch.label = label
    set(patch)
  },
  updateScript({ rect, alpha, cursor } = {}) {
    if (rect) Object.assign(script.rect, rect)
    if (alpha !== undefined) script.alpha = alpha
    if (cursor) Object.assign(script.cursor, cursor)
  },
  // Ends the script and hands the frame to a DOM target (or hides it).
  endScript(selector, opts = {}) {
    if (state.mode !== 'script') return
    state.mode = 'hidden'
    if (selector) travelingFrame.setDom(selector, opts)
    else emit()
  },
  isScripted() {
    return state.mode === 'script'
  },
  setDom(selector, { reason = 'dom', label, showCursor, showGuides } = {}) {
    if (state.mode === 'script') return
    if (!selector) {
      travelingFrame.hide()
      return
    }
    const patch = { mode: 'dom', domSelector: selector, reason }
    if (label !== undefined) patch.label = label
    if (showCursor !== undefined) patch.showCursor = showCursor
    if (showGuides !== undefined) patch.showGuides = showGuides
    set(patch)
  },
}

export function useTravelingFrame() {
  return useSyncExternalStore(travelingFrame.subscribe, travelingFrame.getSnapshot)
}
