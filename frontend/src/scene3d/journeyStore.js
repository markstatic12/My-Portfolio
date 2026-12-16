// External store for the journey and the site on the laptop screen.
// --journey (0..1) is written to <html> every scroll frame for CSS progress bars.
import { useSyncExternalStore } from 'react';
import { FLOW_ORDER } from './canvasLayout.js';

let state = {
  activeIndex: 0,
  entered: false,
  ready: false,
  cityReady: false,
  mode: 'pending', // 'pending' | 'journey' | 'overview' | 'focused' | 'fallback'
  selectedId: null,
  focusedId: null,
  hoveredId: null,
  workflowFocus: null, // 'figma' | 'react' | 'spring' | null
  projectIndex: 0,
  projectCount: 0,
  projectsActive: false,
};

let goToImpl = null;
let focusImpl = null;
let overviewImpl = null;
let goToProjectImpl = null;
const listeners = new Set();

export const journeyStore = {
  getState: () => state,
  setState(next) {
    const merged = { ...state, ...next };
    if (Object.keys(next).every((k) => merged[k] === state[k])) return;
    state = merged;
    listeners.forEach((l) => l());
  },
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  // 0 = Home, 1 = About, 2 = Skills (all in the 3D journey), 3..4 = Projects..Experience (FLOW_ORDER)
  goTo(i) {
    goToImpl?.(i);
  },
  focus(id) {
    if (focusImpl) {
      focusImpl(id);
      return;
    }
    if (id === 'about') {
      goToImpl?.(1);
      return;
    }
    if (id === 'skills') {
      goToImpl?.(2);
      return;
    }
    const idx = FLOW_ORDER.indexOf(id);
    if (idx >= 0) goToImpl?.(idx + 3);
  },
  overview() {
    overviewImpl?.();
  },
  select(id) {
    journeyStore.setState({ selectedId: id });
  },
  hover(id) {
    journeyStore.setState({ hoveredId: id });
  },
  setWorkflowFocus(key) {
    journeyStore.setState({ workflowFocus: key });
  },
  setProjectIndex(index) {
    journeyStore.setState({ projectIndex: index });
  },
  setProjectCount(count) {
    journeyStore.setState({ projectCount: count });
  },
  setProjectsActive(active) {
    journeyStore.setState({ projectsActive: active });
  },
  goToProject(index) {
    journeyStore.setState({ projectIndex: index });
    goToProjectImpl?.(index);
  },
  _registerProjectScroller(fn) {
    goToProjectImpl = fn ?? null;
    return () => {
      if (goToProjectImpl === fn) goToProjectImpl = null;
    };
  },
  _register({ goTo, focus, overview }) {
    goToImpl = goTo ?? null;
    focusImpl = focus ?? null;
    overviewImpl = overview ?? null;
    return () => {
      if (goToImpl === goTo) goToImpl = null;
      if (focusImpl === focus) focusImpl = null;
      if (overviewImpl === overview) overviewImpl = null;
    };
  },
};

export function useJourney() {
  return useSyncExternalStore(journeyStore.subscribe, journeyStore.getState);
}
