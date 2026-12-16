// Pure math for the "scroll into the laptop" entry flight. No React, no DOM.
//
//   progress p (0..1, from scroll) -> camera, rig offset, hand pose.
//
//   p 0.00-0.30  Home text fades out
//   p 0.08-0.42  Hands lift up from keys
//   p 0.16-0.56  Laptop slides from right to center
//   p 0.25-1.00  Camera dollies in until the laptop screen fills the viewport
import * as THREE from 'three';
import { CAMERA, poseAt } from './buildRig.js';

export const P = {
  text: [0.04, 0.3],
  hands: [0.08, 0.42],
  offset: [0.16, 0.56],
  dolly: [0.25, 1.0],
};

export const RIG_OFFSET_X = 0;
export const VIEW_SHIFT_X = -0.245;
export const LID_DEG = 104;

const V3 = THREE.Vector3;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const range = (p, [a, b]) => clamp01((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export function screenFrame() {
  const ang = -THREE.MathUtils.degToRad(LID_DEG - 90);
  const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(ang, 0, 0));
  const pivot = new V3(0, 0.175, -1.14);
  const center = new V3(0, 1.12, 0.0442).applyQuaternion(quaternion).add(pivot);
  return { center, quaternion, width: 3.12, height: 1.95 };
}

export function fitDistance(w, h, fovDeg, aspect, pad = 1.0) {
  const t = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2);
  return pad * Math.max(h / 2 / t, w / 2 / (t * aspect));
}

export const KEYFRAMES = (hands) => [
  { at: 0, pose: 'typing' },
  { at: hands[0], pose: 'typing' },
  { at: hands[1], pose: 'handsUp' },
  { at: 1, pose: 'handsUp' },
];

export class Journey {
  constructor(aspect) {
    this.aspect = aspect;
    this.fov = CAMERA.fov;
    this.frame = screenFrame();
    this.keyframes = KEYFRAMES(P.hands);
    const d = fitDistance(this.frame.width, this.frame.height, this.fov, aspect, 1.0);
    this.stopLocal = new V3(0, 0, d);
    this.targetLocal = new V3(0, 0, 0);
  }

  portalMatrix(offsetX = 0) {
    return new THREE.Matrix4().compose(
      this.frame.center.clone().add(new V3(offsetX, 0, 0)),
      this.frame.quaternion,
      new V3(1, 1, 1),
    );
  }

  progressForIndex(i) {
    return i <= 0 ? 0 : 1;
  }

  stateAt(p) {
    const slide = 1 - smooth(range(p, P.offset));
    const offsetX = RIG_OFFSET_X * slide;
    const viewShiftX = (this.aspect < 0.9 ? 0 : VIEW_SHIFT_X) * slide;
    const M = this.portalMatrix(offsetX);
    const portalUp = new V3(0, 1, 0).applyQuaternion(this.frame.quaternion);
    const s = smoother(range(p, P.dolly));
    const S0 = this.stopLocal.clone().applyMatrix4(M);
    const T0 = this.targetLocal.clone().applyMatrix4(M);

    return {
      p,
      offsetX,
      viewShiftX,
      entered: p >= 0.985,
      homeOpacity: 1 - smooth(range(p, P.text)),
      pose: poseAt(p, this.keyframes),
      camera: {
        pos: new V3(...CAMERA.position).lerp(S0, s),
        target: new V3(...CAMERA.target).lerp(T0, s),
        fov: this.fov,
        up: new V3(0, 1, 0).lerp(portalUp, s).normalize(),
      },
    };
  }
}
