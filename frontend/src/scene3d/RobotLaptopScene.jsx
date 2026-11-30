// Real-time 3D hero: glossy black robot hands typing on a laptop (React Three Fiber).
// Procedural by default; pass `modelUrl` (a .glb) to swap in a sculpted model later.
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildRig, buildLights, buildStudioEnv, CAMERA } from './buildRig.js';

// Reflections for the glossy black material: a tiny studio (lime strips + white softbox)
// rendered once into an environment map.
function StudioEnvironment() {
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

// Re-render once when the scene becomes visible (needed for frameloop="demand").
function Invalidate({ active }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { if (active) invalidate(); }, [active, invalidate]);
  return null;
}

// Gentle pointer parallax: the whole rig turns a few degrees toward the cursor.
function Parallax({ enabled, children }) {
  const ref = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!enabled) return undefined;
    const onMove = (e) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);
  useFrame((_, dt) => {
    if (!enabled || !ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, target.current.x * 0.16, 3.5, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, target.current.y * 0.05, 3.5, dt);
  });
  return <group ref={ref}>{children}</group>;
}

function ProceduralRig() {
  const rig = useMemo(() => buildRig(), []);
  useEffect(() => () => rig.dispose(), [rig]);
  return <primitive object={rig.group} />;
}

// Optional: a sculpted .glb (hands + laptop) replaces the procedural rig.
// It is scaled to the same footprint and sits on y = 0.
function GLBRig({ url }) {
  const gltf = useLoader(GLTFLoader, url);
  const object = useMemo(() => {
    const o = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(o);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 4.2 / Math.max(size.x, size.z, 1e-3);
    o.scale.setScalar(s);
    o.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return o;
  }, [gltf]);
  return <primitive object={object} />;
}

export default function RobotLaptopScene({ active = true, reduced = false, modelUrl, onReady }) {
  const lights = useMemo(() => buildLights(), []);
  const frameloop = !active ? 'never' : reduced ? 'demand' : 'always';
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={frameloop}
      camera={{ position: CAMERA.position, fov: CAMERA.fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(...CAMERA.target);
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <Invalidate active={active} />
      <StudioEnvironment />
      <primitive object={lights} />
      <Parallax enabled={!reduced && active}>
        {modelUrl ? (
          <Suspense fallback={null}><GLBRig url={modelUrl} /></Suspense>
        ) : (
          <ProceduralRig />
        )}
      </Parallax>
    </Canvas>
  );
}
