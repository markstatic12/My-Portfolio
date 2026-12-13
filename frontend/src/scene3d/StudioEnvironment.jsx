// Reflection environment for the glossy materials: a tiny studio (lime strips + white
// softbox) rendered once into a PMREM map.
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildStudioEnv } from './buildRig.js';

export default function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = buildStudioEnv();
    const target = pmrem.fromScene(envScene, 0.04);
    Object.assign(scene, { environment: target.texture });
    return () => {
      Object.assign(scene, { environment: null });
      target.dispose();
      pmrem.dispose();
      envScene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    };
  }, [gl, scene]);
  return null;
}
