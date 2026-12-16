// Pure Three.js true-color restyler for the 3D room materials and lights.
// Replaces washed-out greys with true deep blacks and rich forest/emerald greens.
import * as THREE from 'three';

const MATERIAL_STYLES = {
  // Architecture: deep blacks & dark forest-obsidian undertones
  ConcreteWall: { color: 0x1e2b21, roughness: 0.9, envMapIntensity: 0.1 },
  ConcreteFloor: { color: 0x161d18, roughness: 0.36, envMapIntensity: 0.15 },
  Slat: { color: 0x0b0f0c, roughness: 0.46, envMapIntensity: 0.14 },
  Felt: { color: 0x050605, roughness: 1.0, envMapIntensity: 0.04 },
  Charcoal: { color: 0x0a0e0b, roughness: 0.96, envMapIntensity: 0.06 },
  Curtain: { color: 0x0b160e, roughness: 0.94, envMapIntensity: 0.08 },
  Fabric: { color: 0x090c0a, roughness: 0.95, envMapIntensity: 0.08 },

  // Workstation & props: stealth black + deep emerald/forest green
  DeskBlack: {
    color: 0x0b0e0c,
    roughness: 0.48,
    metalness: 0.06,
    clearcoat: 0.06,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.14,
  },
  Steel: { color: 0x161c18, roughness: 0.32, metalness: 0.85, envMapIntensity: 0.28 },
  Moss: { color: 0x165224, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.12 },
  Laptop: { color: 0x171d1a, roughness: 0.34, metalness: 0.72, envMapIntensity: 0.28 },
  MetalBlack: { color: 0x060807, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.18 },
  Ceramic: {
    color: 0x0f3019,
    roughness: 0.24,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.22,
  },
  Ash: { color: 0x131d16, roughness: 0.86, envMapIntensity: 0.08 },

  // Greenery, throw & architectural green/lime emissives
  SnakeLeaf: {
    color: 0x1f7d33,
    roughness: 0.36,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.22,
  },
  Olive: { color: 0x1e5718, roughness: 0.88, envMapIntensity: 0.1 },
  LimeLED: { color: 0xaaff00, emissive: 0x7cff00, emissiveIntensity: 2.4 },
  Cove: { color: 0xe8fff0, emissive: 0xc8ffd8, emissiveIntensity: 2.0 },
  CodeScreen: { emissive: 0xc8ffd4, emissiveIntensity: 1.2 },

  // Character: true matte jet-black hair & hoodie + warm natural skin
  Hair: {
    color: 0x070807,
    roughness: 0.92,
    metalness: 0.0,
    clearcoat: 0.0,
    envMapIntensity: 0.05,
    specularIntensity: 0.1,
  },
  Hoodie: {
    color: 0x0a0f0c,
    roughness: 0.88,
    metalness: 0.0,
    clearcoat: 0.0,
    envMapIntensity: 0.08,
    specularIntensity: 0.18,
  },
  Pants: { color: 0x080a09, roughness: 0.88, clearcoat: 0.0, envMapIntensity: 0.08 },
  Shoe: { color: 0x0a0d0b, roughness: 0.35, clearcoat: 0.25, envMapIntensity: 0.16 },
  Sole: { color: 0x162419 },
  Skin: { color: 0x7a4830, roughness: 0.68, clearcoat: 0.0, envMapIntensity: 0.1 },
};

function styleMaterial(mat) {
  if (!mat || !mat.name) return;
  const spec = MATERIAL_STYLES[mat.name];
  if (!spec) return;

  if (spec.color !== undefined && mat.color) mat.color.setHex(spec.color);
  if (spec.emissive !== undefined && mat.emissive) mat.emissive.setHex(spec.emissive);
  if (spec.emissiveIntensity !== undefined && 'emissiveIntensity' in mat) {
    mat.emissiveIntensity = spec.emissiveIntensity;
  }
  if (spec.roughness !== undefined && 'roughness' in mat) mat.roughness = spec.roughness;
  if (spec.metalness !== undefined && 'metalness' in mat) mat.metalness = spec.metalness;
  if (spec.clearcoat !== undefined && 'clearcoat' in mat) mat.clearcoat = spec.clearcoat;
  if (spec.clearcoatRoughness !== undefined && 'clearcoatRoughness' in mat) {
    mat.clearcoatRoughness = spec.clearcoatRoughness;
  }
  if (spec.envMapIntensity !== undefined && 'envMapIntensity' in mat) {
    mat.envMapIntensity = spec.envMapIntensity;
  }
  if (spec.specularIntensity !== undefined && 'specularIntensity' in mat) {
    mat.specularIntensity = spec.specularIntensity;
  }
  mat.needsUpdate = true;
}

const ROOM_LIGHT_NAMES = new Set([
  'PendantLight',
  'RoomFill',
  'SlatWash0',
  'SlatWash1',
  'TaskLight',
  'ScreenGlow',
]);

/**
 * Restyles room materials and indoor lights to true blacks and rich greens.
 * Must be called after LIGHT_SCALE calibration and before shader compilation.
 */
export function applyRoomTrueColors(scene) {
  const seen = new Set();
  const lights = {};

  scene.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!seen.has(mat)) {
          seen.add(mat);
          styleMaterial(mat);
        }
      }
    }
    if (obj.isLight && ROOM_LIGHT_NAMES.has(obj.name)) {
      if (obj.userData.baseCalibratedIntensity === undefined) {
        obj.userData.baseCalibratedIntensity = obj.intensity;
      }
      lights[obj.name] = obj;
    }
  });

  const setStatic = (name, color, mult) => {
    const l = lights[name];
    if (!l) return;
    l.color.setHex(color);
    if (mult !== undefined) {
      l.intensity = l.userData.baseCalibratedIntensity * mult;
    }
  };

  setStatic('SlatWash0', 0x44ff22, 1.9);
  setStatic('SlatWash1', 0x44ff22, 1.9);
  setStatic('TaskLight', 0xe8fff0, 1.35);
  setStatic('ScreenGlow', 0xd6ffe8, 1.0);
  setStatic('PendantLight', 0xf0faf2);
  setStatic('RoomFill', 0x9ef0b4);

  const updateIndoor = (indoor) => {
    const t = Math.min(1, Math.max(0, indoor));
    const pendant = lights.PendantLight;
    if (pendant) {
      pendant.intensity = pendant.userData.baseCalibratedIntensity * THREE.MathUtils.lerp(1.0, 0.46, t);
    }
    const fill = lights.RoomFill;
    if (fill) {
      fill.intensity = fill.userData.baseCalibratedIntensity * THREE.MathUtils.lerp(1.0, 0.28, t);
    }
  };

  return { updateIndoor };
}
