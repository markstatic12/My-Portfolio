// Real-time 3D hero (React Three Fiber): a detailed laptop with rigged hands.
// Everything moves from ONE pose object: pass `pose`, or let scroll `progressRef` drive a
// keyframe timeline. Procedural by default; `modelUrl` swaps in a static .glb instead.
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  buildRig, buildLights, buildStudioEnv, CAMERA,
  POSES, clonePose, dampPose, poseAt, resolvePose,
} from './buildRig.js';

// Default timeline: hands on the keys at the top of Home, hands up once you scroll away.
const DEFAULT_KEYFRAMES = [
  { at: 0, pose: 'ready' },
  { at: 0.6, pose: 'handsUp' },
  { at: 1, pose: 'handsUp' },
];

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

function Invalidate({ active }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { if (active) invalidate(); }, [active, invalidate]);
  return null;
}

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

function ProceduralRig({ hands, tone, pose, progressRef, keyframes, reduced, onRig }) {
  const invalidate = useThree((s) => s.invalidate);
  const rig = useMemo(() => buildRig({ hands, tone }), [hands, tone]);
  const stageRef = useRef(null);
  const current = useRef(clonePose(POSES.ready));

  useEffect(() => {
    onRig?.(rig);
    return () => rig.dispose();
  }, [rig, onRig]);

  // Reduced motion: no animation. Show the requested pose (or ready) once.
  useEffect(() => {
    if (!reduced) return;
    current.current = clonePose(resolvePose(pose ?? 'ready'));
    rig.apply(current.current, 0);
    invalidate();
  }, [reduced, pose, rig, invalidate]);

  useFrame((state, dt) => {
    if (reduced) return;
    const step = Math.min(dt, 0.05);
    if (stageRef.current) {
      const scrollP = pose == null ? THREE.MathUtils.smoothstep(progressRef?.current ?? 0, 0, 0.85) : 0;
      const s = THREE.MathUtils.damp(stageRef.current.scale.x, 1 - 0.22 * scrollP, 5, step);
      stageRef.current.scale.setScalar(s);
      stageRef.current.rotation.y = THREE.MathUtils.damp(stageRef.current.rotation.y, -0.42 * scrollP, 5, step);
      stageRef.current.rotation.x = THREE.MathUtils.damp(stageRef.current.rotation.x, 0.08 * scrollP, 5, step);
      stageRef.current.position.x = THREE.MathUtils.damp(stageRef.current.position.x, -0.2 * scrollP, 5, step);
      stageRef.current.position.y = THREE.MathUtils.damp(stageRef.current.position.y, -0.68 * scrollP, 5, step);
    }

    const target = pose != null ? resolvePose(pose) : poseAt(progressRef?.current ?? 0, keyframes);
    dampPose(current.current, target, 5, step);
    rig.apply(current.current, state.clock.elapsedTime);
  });

  return (
    <group ref={stageRef}>
      <primitive object={rig.group} />
    </group>
  );
}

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

// Props
//   hands: 'human' (default) | 'robot'      tone: 'black' | 'porcelain' | hex number (human only)
//   pose: a name from POSES or a pose object. When set it wins and the hands move to it.
//   progressRef + keyframes: scroll-driven timeline (used when `pose` is not set)
//   onRig(rig): receive the rig to call rig.parts / rig.setScreenTexture yourself
export default function RobotLaptopScene({
  active = true, reduced = false, modelUrl, onReady, onRig,
  hands = 'human', tone = 0x8d5a3b,
  pose, progressRef, keyframes = DEFAULT_KEYFRAMES, interactive = true,
}) {
  const lime = hands === 'human' && tone !== 'black' ? 0.35 : 1;
  const lights = useMemo(() => buildLights({ lime }), [lime]);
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
      <Parallax enabled={!reduced && active && interactive}>
        {modelUrl ? (
          <Suspense fallback={null}><GLBRig url={modelUrl} /></Suspense>
        ) : (
          <ProceduralRig
            hands={hands} tone={tone} pose={pose} progressRef={progressRef}
            keyframes={keyframes} reduced={reduced} onRig={onRig}
          />
        )}
      </Parallax>
    </Canvas>
  );
}
