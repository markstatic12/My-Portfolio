// Shared constants for the Blender journey scene (see CityScene.jsx).
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const CITY_MODEL = '/models/journey.glb';
export const CITY_META = '/models/journey.json';
export const CITY_SKY = '/models/skyline.jpg';

// Page height of the journey, in screens. Lower = less scrolling.
export const CITY_SCROLL_SCREENS = 5.6;

// Scroll beats (progress 0..1). Street to room plays over [0, ROOM_AT];
// the camera then holds on him at his desk, facing us, while the About text
// is up ([ROOM_AT, HOLD_END]); then moves over his shoulder for the Skills
// beat ([SKILLS_AT, SKILLS_END]) before pushing into the laptop screen.
export const ROOM_AT = 0.2;
export const HOLD_END = 0.44;
export const SKILLS_AT = 0.53;
export const SKILLS_END = 0.85;

// About overlay opacity: in once the camera is inside, out before it turns.
export const ABOUT_IN = [0.16, 0.22];
export const ABOUT_OUT = [0.39, 0.44];
// Scroll progress the About nav entry jumps to (the middle of the hold).
export const ABOUT_P = 0.32;

// Skills overlay opacity: reaches 1.0 as the camera arrives over his shoulder,
// fades out over SKILLS_OUT as the camera pushes into the laptop screen.
export const SKILLS_IN = [0.48, 0.53];
export const SKILLS_OUT = [0.75, 0.82];
// Scroll progress the Skills nav entry jumps to (the middle of the hold).
export const SKILLS_P = 0.65;

// After the laptop: extra page height (in screens) for the way back out.
// Leaving the laptop's site scrolls into this stretch; the camera pulls out
// of the screen, past his shoulder, and settles on him for Contact.
export const EXIT_SCREENS = 1.8;
// Contact overlay opacity over the exit progress (0..1).
export const CONTACT_IN = [0.7, 0.9];

// The Contact shot: beside the desk, the boy at his laptop on the right,
// typing (owner's pick, 2026-12). The turn and wave after it are not used.
export const CONTACT_FRAME = 563;

// Exit progress (0..1) to a frame: laptop_end back out to the contact shot.
export function exitFrameAt(meta, e) {
  const from = meta.markers.laptop_end ?? 470;
  const to = CONTACT_FRAME;
  return from + (to - from) * e;
}

// Scroll progress (0..1) to a frame of the shot. The camera reaches the
// laptop screen at the "laptop" marker; the rest of the timeline (exit and
// wave) is played by exitFrameAt.
export function frameAt(meta, p) {
  const start = meta.frameStart;
  const room = meta.markers.about ?? start;
  const hold = meta.markers.about_hold ?? room;
  const approach = meta.markers.approach ?? 330;
  const skillsStart = approach - 5;
  const skillsEnd = approach + 3;
  const end = meta.markers.laptop ?? meta.frameEnd;
  if (p <= ROOM_AT) return start + (room - start) * (p / ROOM_AT);
  if (p <= HOLD_END) return room + (hold - room) * ((p - ROOM_AT) / (HOLD_END - ROOM_AT));
  if (p <= SKILLS_AT) return hold + (skillsStart - hold) * ((p - HOLD_END) / (SKILLS_AT - HOLD_END));
  if (p <= SKILLS_END) return skillsStart + (skillsEnd - skillsStart) * ((p - SKILLS_AT) / (SKILLS_END - SKILLS_AT));
  return skillsEnd + (end - skillsEnd) * ((p - SKILLS_END) / (1 - SKILLS_END));
}

// One shared request for the shot's metadata, so it can start during the
// Cover opening and be reused when the scene mounts.
let metaPromise = null;
let cachedMeta = null;
export function getCachedCityMeta() {
  return cachedMeta;
}
export function loadCityMeta() {
  if (!metaPromise) {
    metaPromise = fetch(CITY_META)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`meta ${r.status}`))))
      .then((data) => {
        cachedMeta = data;
        return data;
      })
      .catch((err) => {
        metaPromise = null;
        throw err;
      });
  }
  return metaPromise;
}

// Start downloading the shot (model, sky, metadata) while the Cover opening
// plays, so the street is ready when the opening hands over. Skipped when
// the journey will not run (reduced motion shows the stacked fallback).
export function preloadCity() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  loadCityMeta().catch(() => {});
  useLoader.preload(GLTFLoader, CITY_MODEL);
  useLoader.preload(THREE.TextureLoader, CITY_SKY);
}

// Lights are exported with raw Blender values (watts for point lights,
// strength for the sun); these factors map them to three.js intensities.
export const LIGHT_SCALE = { point: 0.06, spot: 0.06, directional: 1.2 };
export const EXPOSURE = 1.05;

// Night air: sky brightness, glass reflections, distance haze, fill light.
export const CITY_ATMOSPHERE = {
  sky: 1.0,
  reflections: 0.55,
  fog: [0x1a1a22, 90, 520],
  ambient: 0.2,
};
