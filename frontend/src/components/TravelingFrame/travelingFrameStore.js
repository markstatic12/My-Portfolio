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
  mode: 'hidden', // 'hidden' | 'virtual' | 'dom'
  virtualRect: null, // { x, y, w, h } in viewport CSS pixels
  domSelector: null, // CSS selector to measure each tick
  label: 'Mark', // name tag on the cursor
  showCursor: true,
  showGuides: false,
  reason: null, // optional annotation for debugging ('portrait', 'phrase', ...)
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
  hide() {
    if (state.mode === 'hidden') return
    set({ mode: 'hidden', virtualRect: null, domSelector: null, reason: null })
  },
  setVirtual(rect, { reason = 'virtual', label, showCursor, showGuides } = {}) {
    const patch = { mode: 'virtual', virtualRect: rect, reason }
    if (label !== undefined) patch.label = label
    if (showCursor !== undefined) patch.showCursor = showCursor
    if (showGuides !== undefined) patch.showGuides = showGuides
    set(patch)
  },
  setDom(selector, { reason = 'dom', label, showCursor, showGuides } = {}) {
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
