// The Blender journey (blender/build_scene.py -> blender/export_web.py)
// played inside the R3F canvas. Scroll scrubs the exported animation: the
// street, the lit window, the room where he sits facing us (About), then the
// walk round his desk and the push into the laptop screen, where
// LaptopJourney hands off to LaptopSite.
//
// A few things run on the clock rather than the scroll, so the scene is
// alive while the page is still: he types, and other windows in the tower
// switch on and off (never the ones behind the Home text). On the street
// view the camera also leans toward the pointer.
//
// To update the scene: re-run the two Blender scripts; this file reads
// public/models/journey.glb and journey.json and needs no changes.
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  ABOUT_IN,
  ABOUT_OUT,
  CITY_ATMOSPHERE,
  CITY_MODEL,
  CITY_SKY,
  CONTACT_IN,
  exitFrameAt,
  frameAt,
  LIGHT_SCALE,
  HOLD_END,
  ROOM_AT,
  SKILLS_AT,
  SKILLS_END,
  SKILLS_IN,
  SKILLS_OUT,
} from './cityJourney.js';
import { createCharacterBehavior } from './characterBehavior.js';
import { applyRoomTrueColors } from './roomMaterials.js';
import { applyLaptopProjectsScreen } from './roomSkills3D.js';

// How much taller than Blender's 16:9 frame a portrait screen may see.
const MAX_TALL_STRETCH = 1.45;

function buildStars(count = 900, radius = 560) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const az = rand() * Math.PI * 2;
    const el = THREE.MathUtils.degToRad(12 + Math.pow(rand(), 0.7) * 70);
    // three.js is Y-up: x east, y up, z toward the viewer.
    pos[i * 3] = Math.cos(el) * Math.cos(az) * radius;
    pos[i * 3 + 1] = Math.sin(el) * radius;
    pos[i * 3 + 2] = Math.cos(el) * Math.sin(az) * radius;
    const fade = Math.min(1, (THREE.MathUtils.radToDeg(el) - 12) / 16);
    const b = (0.35 + rand() * 0.65) * fade;
    col[i * 3] = b * 0.92;
    col[i * 3 + 1] = b * 0.97;
    col[i * 3 + 2] = b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 1.6,
    sizeAttenuation: false,
    vertexColors: true,
    fog: false,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}


const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Other flats in the tower: a glow quad behind each window's bars whose
// brightness eases between off and a few warm or cool levels. One window
// changes about every 1.4 s, each change fades over about half a second.
const WARM = new THREE.Color(1.0, 0.6, 0.3);
const COOL = new THREE.Color(0.62, 0.86, 0.7);

// A lit room seen from outside: brighter low down (a lamp), darker toward
// the ceiling, soft at the sides where curtains catch less light.
function roomGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 64;
  const ctx = c.getContext('2d');
  const v = ctx.createLinearGradient(0, 0, 0, 64);
  v.addColorStop(0, 'rgb(40,40,40)');
  v.addColorStop(0.55, 'rgb(255,255,255)');
  v.addColorStop(1, 'rgb(150,150,150)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 32, 64);
  const h = ctx.createLinearGradient(0, 0, 32, 0);
  h.addColorStop(0, 'rgba(0,0,0,0.75)');
  h.addColorStop(0.25, 'rgba(0,0,0,0)');
  h.addColorStop(0.75, 'rgba(0,0,0,0)');
  h.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = h;
  ctx.fillRect(0, 0, 32, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildWindows(tower) {
  if (!tower) return null;
  const { floors, floorH, cols, colW, glassY, hero } = tower;
  const cells = [];
  for (let f = 1; f < floors; f += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (f === hero[0] && c === hero[1]) continue;
      cells.push([f, c]);
    }
  }
  const geo = new THREE.PlaneGeometry(colW - 0.34, floorH - 0.42);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: roomGlowTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
  const m = new THREE.Matrix4();
  let seed = 3;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // glTF is Y-up: Blender (x, y, z) -> three (x, z, -y). The quad sits just
  // in front of the dark glass and behind the mullions.
  const lights = cells.map(([f, c], i) => {
    const center = new THREE.Vector3((c + 0.5) * colW, (f + 0.5) * floorH, -glassY + 0.015);
    m.makeTranslation(center.x, center.y, center.z);
    mesh.setMatrixAt(i, m);
    const on = rand() < 0.16;
    const level = on ? 0.1 + rand() * 0.16 : 0;
    return { level, target: level, tint: rand() < 0.7 ? WARM : COOL, center, still: true };
  });
  const color = new THREE.Color();
  lights.forEach((l, i) => mesh.setColorAt(i, color.copy(l.tint).multiplyScalar(l.level)));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;

  // Windows behind the Home text never change (no motion behind copy).
  // Re-measured whenever the canvas size changes.
  const ndc = new THREE.Vector3();
  let measuredFor = '';
  const measure = (camera, size, avoid) => {
    const key = `${size.width}x${size.height}`;
    if (key === measuredFor) return;
    measuredFor = key;
    camera.updateMatrixWorld();
    lights.forEach((l) => {
      ndc.copy(l.center).project(camera);
      const x = (ndc.x * 0.5 + 0.5) * size.width;
      const y = (-ndc.y * 0.5 + 0.5) * size.height;
      const onScreen = ndc.z < 1 && x > -80 && x < size.width + 80 && y > -80 && y < size.height + 80;
      const behindText =
        avoid && x > avoid.left - 120 && x < avoid.right + 120 && y > avoid.top - 120 && y < avoid.bottom + 120;
      l.still = !onScreen || Boolean(behindText);
    });
  };

  let next = 1.2;
  const tick = (step) => {
    next -= step;
    if (next <= 0) {
      next = 0.9 + rand() * 1.1;
      const live = lights.filter((l) => !l.still);
      const l = live[Math.floor(rand() * live.length)];
      if (l) l.target = l.target > 0 ? 0 : 0.1 + rand() * 0.16;
    }
    let dirty = false;
    lights.forEach((l, i) => {
      if (Math.abs(l.level - l.target) < 0.002) return;
      l.level = THREE.MathUtils.damp(l.level, l.target, 5, step);
      mesh.setColorAt(i, color.copy(l.tint).multiplyScalar(l.level));
      dirty = true;
    });
    if (dirty) mesh.instanceColor.needsUpdate = true;
  };
  return { mesh, tick, measure };
}

export default function CityScene({
  meta,
  progressRef,
  homeRef,
  aboutRef,
  skillsRef,
  exitRef,
  contactRef,
  onEnteredChange,
  onAboutChange,
  onSkillsChange,
  onContactChange,
  onReady,
}) {
  const gltf = useLoader(GLTFLoader, CITY_MODEL);
  const skyImage = useLoader(THREE.TextureLoader, CITY_SKY);
  const scene = gltf.scene;
  const { gl, camera, scene: root } = useThree();

  // The night panorama: the visible sky and what the glass reflects.
  const sky = useMemo(() => {
    const t = skyImage.clone();
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [skyImage]);
  useEffect(() => () => sky.dispose(), [sky]);

  const stars = useMemo(() => buildStars(), []);
  useEffect(
    () => () => {
      stars.geometry.dispose();
      stars.material.dispose();
    },
    [stars],
  );

  const windows = useMemo(() => buildWindows(meta.tower), [meta.tower]);
  useEffect(
    () => () => {
      if (!windows) return;
      windows.mesh.geometry.dispose();
      windows.mesh.material.map?.dispose();
      windows.mesh.material.dispose();
      windows.mesh.dispose();
    },
    [windows],
  );

  const smoothP = useRef(0);
  const lastEntered = useRef(false);
  const lastAbout = useRef(false);
  const lastSkills = useRef(false);
  const lastContact = useRef(false);
  const smoothE = useRef(0);
  const camWorld = useRef(new THREE.Vector3());
  const camQuat = useRef(new THREE.Quaternion());
  const tmpScale = useRef(new THREE.Vector3());
  const headWorld = useRef(new THREE.Vector3());
  const hemiRef = useRef(null);
  const roomLightsRef = useRef(null);

  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const camNode = useMemo(() => scene.getObjectByName(meta.camera), [scene, meta.camera]);
  const headNode = useMemo(() => scene.getObjectByName('Head'), [scene]);
  const charBehavior = useMemo(() => createCharacterBehavior(scene), [scene]);
  useEffect(() => applyLaptopProjectsScreen(scene), [scene]);

  // Calibrate Blender's raw light values once per loaded scene.
  useEffect(() => {
    scene.traverse((o) => {
      if (!o.isLight || o.userData.calibrated) return;
      const k = o.isPointLight ? LIGHT_SCALE.point : o.isSpotLight ? LIGHT_SCALE.spot : LIGHT_SCALE.directional;
      o.intensity *= k;
      o.userData.calibrated = true;
    });
    // The moon sits beyond the haze.
    const moon = scene.getObjectByName('Moon');
    if (moon?.material) moon.material.fog = false;
    roomLightsRef.current = applyRoomTrueColors(scene);
  }, [scene]);

  useEffect(() => {
    gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
    return () => mixer.stopAllAction();
  }, [gltf, mixer]);

  // Compile every shader before the model is added to the scene. With this
  // many lights each program is large; compiling them inside the first frame
  // froze the page for seconds. compileAsync lets the driver build them in
  // parallel (KHR_parallel_shader_compile) while the page stays responsive.
  const [compiled, setCompiled] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => alive && setCompiled(true);
    if (typeof gl.compileAsync === 'function') {
      gl.compileAsync(scene, camera, root).then(done, done);
    } else {
      done();
    }
    return () => {
      alive = false;
    };
  }, [gl, camera, root, scene]);

  // Tell the page once the whole building has been drawn, so the canvas is
  // revealed in one piece (never the bare sky first).
  useEffect(() => {
    if (!compiled) return undefined;
    const raf = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(raf);
  }, [compiled, onReady]);

  useFrame((state, dt) => {
    const s = state.scene;
    const step = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    if (s.userData.atmosphere !== sky) {
      // Blender and three.js read an equirect panorama the same way once
      // glTF's Y-up axes are applied, so the sky needs no rotation.
      s.backgroundIntensity = CITY_ATMOSPHERE.sky;
      s.environmentIntensity = CITY_ATMOSPHERE.reflections;
      s.userData.atmosphere = sky;
    }
    smoothP.current = THREE.MathUtils.damp(smoothP.current, progressRef.current, 6, step);
    const p = smoothP.current;
    // Exit progress: past the laptop, back out to Contact in the room.
    smoothE.current = THREE.MathUtils.damp(smoothE.current, exitRef?.current ?? 0, 6, step);
    if (smoothE.current < ((exitRef?.current ?? 0) === 0 ? 0.004 : 1e-4)) smoothE.current = 0;
    const e = smoothE.current;
    const indoor = smooth(0.1, 0.22, p);
    s.environmentIntensity = THREE.MathUtils.lerp(CITY_ATMOSPHERE.reflections, 0.08, indoor);
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(CITY_ATMOSPHERE.ambient, 0.03, indoor);
    }
    roomLightsRef.current?.updateIndoor(indoor);
    const frame = e > 0 ? exitFrameAt(meta, e) : frameAt(meta, p);
    mixer.setTime((frame - meta.frameStart) / meta.fps);

    charBehavior.update(t, frame);

    if (camNode) {
      camNode.updateWorldMatrix(true, false);
      camNode.matrixWorld.decompose(camWorld.current, camQuat.current, tmpScale.current);
      const cam = state.camera;
      cam.position.copy(camWorld.current);
      cam.quaternion.copy(camQuat.current);

      // Keep Blender's horizontal framing, but on tall (phone) screens stop
      // widening vertically and crop the sides instead.
      const i = Math.min(meta.hfov.length - 1, Math.max(0, frame - meta.frameStart));
      const i0 = Math.floor(i);
      const i1 = Math.min(meta.hfov.length - 1, i0 + 1);
      const h = meta.hfov[i0] + (meta.hfov[i1] - meta.hfov[i0]) * (i - i0);
      const aspect = state.size.width / state.size.height;
      const keepWidth = 2 * Math.atan(Math.tan(h / 2) / aspect);
      const blenderV = 2 * Math.atan(Math.tan(h / 2) / (16 / 9));
      cam.fov = THREE.MathUtils.radToDeg(Math.min(keepWidth, blenderV * MAX_TALL_STRETCH));
      cam.clearViewOffset();
      cam.updateProjectionMatrix();

      // Portrait screens crop the sides of the 16:9 shot. While he is on
      // screen in the room, pan the view so he stays clear of the About text.
      const portrait = 1 - smooth(0.75, 1.0, aspect);
      const inRoom = smooth(ROOM_AT * 0.55, ROOM_AT, p) * (1 - smooth(HOLD_END, HOLD_END + 0.08, p));
      const inContact = smooth(0.55, 0.9, e);
      const w = portrait * Math.max(inRoom, inContact);
      if (headNode && w > 0.001) {
        cam.updateMatrixWorld();
        headNode.getWorldPosition(headWorld.current).project(cam);
        const { width, height } = state.size;
        // Where his head should land (NDC): phones stack the text below him,
        // wider screens keep the text in a left column (RoomAbout.css, 640px).
        const phone = width <= 640;
        const tx = phone ? 0 : 0.42;
        const ty = phone ? 0.5 : 0.3;
        const ox = (headWorld.current.x - tx) * (width / 2) * w;
        const oy = (ty - headWorld.current.y) * (height / 2) * w;
        cam.setViewOffset(width, height, ox, oy, width, height);
        cam.updateProjectionMatrix();
      } else {
        const { width, height } = state.size;
        const inSkills =
          smooth(SKILLS_AT - 0.04, SKILLS_AT + 0.02, p) *
          (1 - smooth(SKILLS_END, SKILLS_END + 0.05, p));
        if (aspect <= 1 && portrait > 0.001 && inSkills > 0.001) {
          cam.setViewOffset(width, height, 0, height * 0.11 * portrait * inSkills, width, height);
          cam.updateProjectionMatrix();
        }
      }
    }

    // The rest of the tower: one window changes every so often.
    if (windows && p < ROOM_AT) {
      if (p < 0.01) {
        const text = homeRef.current?.querySelector('.home__left');
        windows.measure(state.camera, state.size, text?.getBoundingClientRect());
      }
      windows.tick(step);
    }

    const homeOpacity = 1 - smooth(0.0, 0.1, p);
    if (homeRef.current) {
      homeRef.current.style.opacity = homeOpacity.toFixed(3);
      homeRef.current.style.setProperty('--home-exit', (1 - homeOpacity).toFixed(4));
      homeRef.current.style.transform = `translate3d(${(-22 * (1 - homeOpacity)).toFixed(1)}px,0,0)`;
      homeRef.current.style.pointerEvents = homeOpacity > 0.5 ? 'auto' : 'none';
      homeRef.current.style.visibility = homeOpacity > 0.01 ? 'visible' : 'hidden';
    }

    // About: up while the camera holds on him at his desk.
    const aboutOpacity = smooth(ABOUT_IN[0], ABOUT_IN[1], p) * (1 - smooth(ABOUT_OUT[0], ABOUT_OUT[1], p));
    if (aboutRef?.current) {
      const el = aboutRef.current;
      el.style.opacity = aboutOpacity.toFixed(3);
      el.style.transform = `translate3d(0,${(24 * (1 - aboutOpacity)).toFixed(1)}px,0)`;
      el.style.visibility = aboutOpacity > 0.01 ? 'visible' : 'hidden';
    }
    const aboutUp = aboutOpacity > 0.5;
    if (lastAbout.current !== aboutUp) {
      lastAbout.current = aboutUp;
      onAboutChange?.(aboutUp);
    }

    // Skills: up while the camera holds over his shoulder before entering the laptop.
    const skillsOpacity = smooth(SKILLS_IN[0], SKILLS_IN[1], p) * (1 - smooth(SKILLS_OUT[0], SKILLS_OUT[1], p));
    if (skillsRef?.current) {
      const el = skillsRef.current;
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.setProperty('--skills-ui', skillsOpacity.toFixed(3));
      el.style.visibility = skillsOpacity > 0.01 ? 'visible' : 'hidden';
      el.style.pointerEvents = skillsOpacity > 0.5 ? 'auto' : 'none';
    }
    const skillsUp = skillsOpacity > 0.5;
    if (lastSkills.current !== skillsUp) {
      lastSkills.current = skillsUp;
      onSkillsChange?.(skillsUp);
    }

    // Contact: up once the camera has pulled back out to him.
    const contactOpacity = smooth(CONTACT_IN[0], CONTACT_IN[1], e);
    if (contactRef?.current) {
      const el = contactRef.current;
      el.style.opacity = contactOpacity.toFixed(3);
      el.style.transform = `translate3d(0,${(24 * (1 - contactOpacity)).toFixed(1)}px,0)`;
      el.style.visibility = contactOpacity > 0.01 ? 'visible' : 'hidden';
      el.style.pointerEvents = contactOpacity > 0.5 ? 'auto' : 'none';
    }
    const contactUp = contactOpacity > 0.5;
    if (lastContact.current !== contactUp) {
      lastContact.current = contactUp;
      onContactChange?.(contactUp);
    }

    document.documentElement.style.setProperty('--journey', p.toFixed(4));

    const entered = p >= 0.985 && e === 0;
    if (lastEntered.current !== entered) {
      lastEntered.current = entered;
      onEnteredChange(entered);
    }
  });

  return (
    <>
      <primitive object={sky} attach="background" />
      <primitive object={sky} attach="environment" />
      <fog attach="fog" args={CITY_ATMOSPHERE.fog} />
      <hemisphereLight ref={hemiRef} args={[0x8fa3c7, 0x1a1712, CITY_ATMOSPHERE.ambient]} />
      <primitive object={stars} />
      {compiled && <primitive object={scene} />}
      {compiled && windows && <primitive object={windows.mesh} />}
    </>
  );
}
