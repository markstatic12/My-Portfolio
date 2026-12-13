// Decorative 3D icon corridor around the Skills text.
// One canvas with shared tile geometry and materials. Renders only while on
// screen; under reduced motion it renders a still frame with no float or
// parallax.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildGlyphGeometry,
  buildTileGeometry,
  GLYPH_HALF_DEPTH,
  GLYPH_IDS,
  TILE_FRONT_Z,
} from './skillGlyphs.js';
import {
  computeCorridorLayout,
  CORRIDOR_CAMERA,
  FLOAT,
  PARALLAX,
} from './corridorLayout.js';

// 3D material colours mirror tokens.css: --surface-2, --accent, --accent-ink.
const GRAPHITE = 0x1a1a1a;
const LIME = 0xc8ff00;
const INK = 0x0a0a0a;
const GLYPH_LIGHT = 0xd6d6d6;


function relRect(el, ancestor) {
  let left = 0;
  let top = 0;
  let node = el;
  while (node && node !== ancestor) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

function buildEnvScene() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x060606);
  const panel = (w, h, intensity, pos) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffffff).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    s.add(mesh);
  };
  panel(10, 3, 3.5, [0, 7, 2]);
  panel(3, 6, 1.2, [-7, 1, 3]);
  panel(6, 2, 0.6, [2, -5, 4]);
  return s;
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = buildEnvScene();
    const target = pmrem.fromScene(envScene, 0.06);
    Object.assign(scene, { environment: target.texture, environmentIntensity: 0.55 });
    return () => {
      Object.assign(scene, { environment: null });
      target.dispose();
      pmrem.dispose();
      envScene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
    };
  }, [gl, scene]);
  return null;
}

// Entrance: each tile flies out of the screen toward the viewer along its
// own camera ray, so it grows in place and never crosses the text. Staggered
// in slot priority order, the lime leads first.
const ENTER = { from: 28, duration: 1.0, stagger: 0.09, spin: 2.6 };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function Tiles({ items, motion, parallax, entered }) {
  const groups = useRef([]);
  const pointer = useRef({ x: 0, y: 0 });
  // Clock time the entrance started; null until the section is in view.
  const enterStart = useRef(null);

  const assets = useMemo(() => {
    const tile = buildTileGeometry();
    const glyphs = Object.fromEntries(GLYPH_IDS.map((id) => [id, buildGlyphGeometry(id)]));
    const mats = {
      graphite: new THREE.MeshPhysicalMaterial({
        color: GRAPHITE,
        roughness: 0.4,
        metalness: 0.05,
        clearcoat: 0.55,
        clearcoatRoughness: 0.3,
      }),
      lime: new THREE.MeshPhysicalMaterial({
        color: LIME,
        roughness: 0.5,
        clearcoat: 0.3,
        clearcoatRoughness: 0.4,
      }),
      glyphLight: new THREE.MeshStandardMaterial({ color: GLYPH_LIGHT, roughness: 0.55 }),
      glyphInk: new THREE.MeshStandardMaterial({ color: INK, roughness: 0.6 }),
    };
    return { tile, glyphs, mats };
  }, []);

  useEffect(
    () => () => {
      assets.tile.dispose();
      Object.values(assets.glyphs).forEach((g) => g.dispose());
      Object.values(assets.mats).forEach((m) => m.dispose());
    },
    [assets],
  );

  useEffect(() => {
    if (!parallax) return undefined;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [parallax]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const camera = state.camera;
    if (parallax) {
      const k = 1 - Math.exp(-3 * Math.min(dt, 0.1));
      camera.position.x += (pointer.current.x * PARALLAX.x - camera.position.x) * k;
      camera.position.y += (-pointer.current.y * PARALLAX.y - camera.position.y) * k;
    } else {
      camera.position.set(0, 0, 0);
    }
    camera.lookAt(0, 0, -CORRIDOR_CAMERA.lookDist);

    if (motion && entered && enterStart.current === null) enterStart.current = t;

    items.forEach((it, i) => {
      const g = groups.current[i];
      if (!g) return;
      let e = 1;
      if (motion) {
        if (enterStart.current === null) {
          g.visible = false;
          return;
        }
        const p = (t - enterStart.current - i * ENTER.stagger) / ENTER.duration;
        e = easeOut(Math.min(1, Math.max(0, p)));
      }
      g.visible = true;
      const ph = i * 1.7;
      const bob = motion ? Math.sin(t * 0.45 + ph) * FLOAT.amp * it.scale : 0;
      const sway = motion ? FLOAT.sway : 0;
      // Scale the position along the camera ray: same screen point, deeper.
      const depth = -it.position[2];
      const k = 1 + (ENTER.from / depth - 1) * (1 - e);
      g.position.set(it.position[0] * k, (it.position[1] + bob) * k, it.position[2] * k);
      const spin = (1 - e) * ENTER.spin;
      g.rotation.set(
        it.rotation[0] + Math.sin(t * 0.33 + ph) * sway * 0.6 + spin * 0.25,
        it.rotation[1] + Math.sin(t * 0.27 + ph * 1.3) * sway + (it.side === 'left' ? spin : -spin),
        Math.sin(t * 0.3 + ph * 0.7) * sway * 0.5,
      );
    });
  });

  const glyphZ = TILE_FRONT_Z + GLYPH_HALF_DEPTH - 0.004;

  return items.map((it, i) => (
    <group
      key={it.icon}
      ref={(el) => {
        groups.current[i] = el;
      }}
      visible={!motion}
      position={it.position}
      rotation={it.rotation}
      scale={it.scale}
    >
      <mesh geometry={assets.tile} material={it.lime ? assets.mats.lime : assets.mats.graphite} />
      <mesh
        geometry={assets.glyphs[it.icon]}
        material={it.lime ? assets.mats.glyphInk : assets.mats.glyphLight}
        position={[0, 0, glyphZ]}
      />
    </group>
  ));
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-3, 5, 4]} intensity={2.1} />
      <directionalLight position={[4, -1, 3]} intensity={0.55} />
      <directionalLight position={[0, 4, -12]} intensity={0.9} />
    </>
  );
}

function Invalidator({ deps }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [deps, invalidate]);
  return null;
}

export default function SkillsCorridor({ protectRef, headRef, onModeChange, reducedMotion }) {
  const stageRef = useRef(null);
  const [layout, setLayout] = useState({ mode: 'none', items: [], parallax: false });
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);

  const finePointer = useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: fine)').matches,
    [],
  );
  const motion = !reducedMotion;
  const parallax = motion && finePointer;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const column = protectRef.current;
    const host = stage?.parentElement;
    if (!stage || !column || !host) return undefined;

    let raf = 0;
    const measure = () => {
      raf = 0;
      const ox = stage.offsetLeft;
      const oy = stage.offsetTop;
      const toStage = (r) => ({
        left: r.left - ox,
        top: r.top - oy,
        right: r.right - ox,
        bottom: r.bottom - oy,
      });
      const next = computeCorridorLayout({
        width: stage.clientWidth,
        height: stage.clientHeight,
        protect: toStage(relRect(column, host)),
        head: headRef?.current ? toStage(relRect(headRef.current, host)) : undefined,
        float: motion,
        parallax,
      });
      setLayout(next);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(stage);
    ro.observe(column);
    if (headRef?.current) ro.observe(headRef.current);
    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [protectRef, headRef, motion, parallax]);

  useEffect(() => {
    onModeChange?.(layout.mode);
  }, [layout.mode, onModeChange]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '80px 0px',
    });
    io.observe(stage);
    // Start the fly-out once a good part of the section is on screen.
    const enterIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          enterIo.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    enterIo.observe(stage);
    return () => {
      io.disconnect();
      enterIo.disconnect();
    };
  }, []);

  const frameloop = !inView ? 'never' : motion ? 'always' : 'demand';

  return (
    <div ref={stageRef} className="skills__stage" aria-hidden="true">
      {layout.items.length > 0 && (
        <Canvas
          frameloop={frameloop}
          dpr={[1, 1.75]}
          camera={{
            fov: CORRIDOR_CAMERA.fov,
            near: CORRIDOR_CAMERA.near,
            far: CORRIDOR_CAMERA.far,
            position: [0, 0, 0],
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.NeutralToneMapping,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NeutralToneMapping;
          }}
          style={{ pointerEvents: 'none' }}
        >
          <Environment />
          <Lights />
          <Tiles
            items={layout.items}
            motion={motion}
            parallax={layout.parallax}
            entered={entered}
          />
          <Invalidator deps={layout} />
        </Canvas>
      )}
    </div>
  );
}
