// Procedural character and articulated finger controller layered on top of
// the baked Blender animation before TURN_START:
// - Both hands and sculpted fingers rest naturally on the centered laptop
//   keyboard with continuous individual out-of-phase finger keystrokes.
// - Head smoothly scans between the main LaptopScreen and the second Monitor.
import * as THREE from 'three';

const deg = THREE.MathUtils.degToRad;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Small elbow lift (+3 deg) keeps fingertips hovering cleanly on the keyboard
// surface without twisting or displacing the shoulders.
const KEY_POSE = {
  shL: [0, 0, 0],
  elL: [3, 0, 0],
  shR: [0, 0, 0],
  elR: [3, 0, 0],
};

// Individual finger typing frequencies and phase offsets (Index..Pinky).
const FINGER_PHASE = [0.0, 1.7, 3.3, 4.9];
const FINGER_FREQ = [8.2, 9.4, 7.6, 6.8];

const CYCLE_SEC = 10.0;

function captureJoint(node, name) {
  if (!node) return null;
  return {
    name,
    node,
    base: node.quaternion.clone(),
    applied: node.quaternion.clone(),
  };
}

export function createCharacterBehavior(scene) {
  const jointNames = [
    'Torso',
    'Head',
    'ShoulderL',
    'ElbowL',
    'HandL',
    'ShoulderR',
    'ElbowR',
    'HandR',
    'ThumbLBase',
    'ThumbLTip',
    'ThumbRBase',
    'ThumbRTip',
  ];
  for (let i = 0; i < 4; i += 1) {
    jointNames.push(`FingerL${i}Base`, `FingerL${i}Tip`, `FingerR${i}Base`, `FingerR${i}Tip`);
  }

  const joints = jointNames
    .map((name) => captureJoint(scene.getObjectByName(name), name))
    .filter(Boolean);
  const byName = Object.fromEntries(joints.map((j) => [j.name, j]));

  const euler = new THREE.Euler(0, 0, 0, 'XYZ');
  const qOffset = new THREE.Quaternion();
  const applyDelta = (joint, rxDeg, ryDeg, rzDeg, weight) => {
    if (!joint || weight <= 0.0001) return;
    euler.set(deg(rxDeg * weight), deg(ryDeg * weight), deg(rzDeg * weight), 'XYZ');
    qOffset.setFromEuler(euler);
    joint.node.quaternion.multiply(qOffset);
  };

  const update = (t, frame, reducedMotion = false) => {
    for (const j of joints) {
      if (j.node.quaternion.equals(j.applied)) j.node.quaternion.copy(j.base);
      else j.base.copy(j.node.quaternion);
    }

    // Fade all procedural typing cleanly before Blender TURN_START (600).
    const poseWeight = 1 - smooth(545, 595, frame);
    if (poseWeight <= 0.001) {
      for (const j of joints) j.applied.copy(j.node.quaternion);
      return;
    }

    const phase = reducedMotion ? 0 : (t % CYCLE_SEC) / CYCLE_SEC;

    // Smooth typing bursts on wrists/elbows + articulated individual fingers.
    const typingL = reducedMotion ? 0 : 1;
    const typingR = reducedMotion ? 0 : 1;
    const burstL = 0.55 + 0.45 * Math.sin(t * 0.65);
    const burstR = 0.55 + 0.45 * Math.sin(t * 0.58 + 1.4);

    const elTapL = Math.sin(t * 6.8) * 1.6 * burstL * typingL;
    const elTapR = Math.sin(t * 6.8 + 2.1) * 1.6 * burstR * typingR;
    const wristTapL = Math.sin(t * 7.2 + 0.5) * 2.2 * burstL * typingL;
    const wristTapR = Math.sin(t * 7.2 + 2.6) * 2.2 * burstR * typingR;

    // Head scans smoothly between main LaptopScreen and second Monitor (-Y yaw).
    let headYaw = 0;
    let headPitch = 2;
    let headRoll = 0;
    if (!reducedMotion) {
      const lookMonitor = smooth(0.14, 0.24, phase) * (1 - smooth(0.46, 0.56, phase));
      const idleBreath = Math.sin(t * 1.1) * 1.0;
      headYaw = -26 * lookMonitor + Math.sin(t * 0.45) * 2.0;
      headPitch = 2 - 6 * lookMonitor + idleBreath * 0.5;
      headRoll = 2.5 * lookMonitor;
    }

    applyDelta(byName.Head, headPitch, headYaw, headRoll, poseWeight);
    applyDelta(byName.ShoulderL, KEY_POSE.shL[0], KEY_POSE.shL[1], KEY_POSE.shL[2], poseWeight);
    applyDelta(byName.ElbowL, KEY_POSE.elL[0] + elTapL, KEY_POSE.elL[1], KEY_POSE.elL[2], poseWeight);
    applyDelta(byName.ShoulderR, KEY_POSE.shR[0], KEY_POSE.shR[1], KEY_POSE.shR[2], poseWeight);
    applyDelta(byName.ElbowR, KEY_POSE.elR[0] + elTapR, KEY_POSE.elR[1], KEY_POSE.elR[2], poseWeight);

    applyDelta(byName.HandL, wristTapL, 0, 0, poseWeight);
    applyDelta(byName.HandR, wristTapR, 0, 0, poseWeight);

    for (let i = 0; i < 4; i += 1) {
      const fTapL = Math.max(0, Math.sin(t * FINGER_FREQ[i] + FINGER_PHASE[i])) * burstL * typingL;
      const fTapR = Math.max(0, Math.sin(t * FINGER_FREQ[i] + FINGER_PHASE[i] + 2.4)) * burstR * typingR;

      applyDelta(byName[`FingerL${i}Base`], -14 * fTapL, 0, 0, poseWeight);
      applyDelta(byName[`FingerL${i}Tip`], -16 * fTapL, 0, 0, poseWeight);

      applyDelta(byName[`FingerR${i}Base`], -14 * fTapR, 0, 0, poseWeight);
      applyDelta(byName[`FingerR${i}Tip`], -16 * fTapR, 0, 0, poseWeight);
    }

    const thumbTapL = Math.max(0, Math.sin(t * 4.5 + 1.1)) * burstL * typingL;
    const thumbTapR = Math.max(0, Math.sin(t * 4.5 + 3.2)) * burstR * typingR;
    applyDelta(byName.ThumbLBase, -10 * thumbTapL, 0, 0, poseWeight);
    applyDelta(byName.ThumbLTip, -10 * thumbTapL, 0, 0, poseWeight);
    applyDelta(byName.ThumbRBase, -10 * thumbTapR, 0, 0, poseWeight);
    applyDelta(byName.ThumbRTip, -10 * thumbTapR, 0, 0, poseWeight);

    for (const j of joints) j.applied.copy(j.node.quaternion);
  };

  return { update };
}
