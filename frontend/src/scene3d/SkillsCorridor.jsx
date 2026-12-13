// Decorative 3D icon corridor behind the Skills text column.
// One canvas, shared tile geometry and materials, a single depth-of-field pass
// (near tiles blurred, far tiles sharp). Renders only while on screen; under
// reduced motion it renders a still frame with no float or parallax.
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
  DEPTHS,
  FLOAT,
  PARALLAX,
} from './corridorLayout.js';

// 3D material colours mirror tokens.css: --surface-2, --accent, --accent-ink.
const GRAPHITE = 0x1a1a1a;
const LIME = 0xc8ff00;
const INK = 0x0a0a0a;
const GLYPH_LIGHT = 0xd6d6d6;

// Depth of field: full blur at or nearer than FOCUS_NEAR, sharp from FOCUS_FAR.
const FOCUS_NEAR = 4.4;
const FOCUS_FAR = 6.8;
const MAX_BLUR_PX = 10;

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

const DOF_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Scatter-as-gather blur: a sample contributes when its own circle of
// confusion reaches this pixel, so blurred near tiles bleed past their
// silhouettes instead of keeping a hard edge.
const DOF_FRAG = /* glsl */ `
  #include <packing>
  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 texel;
  uniform float cameraNear;
  uniform float cameraFar;
  uniform float maxR;
  uniform float focusNear;
  uniform float focusFar;
  varying vec2 vUv;

  float cocAt(vec2 uv) {
    float d = texture2D(tDepth, uv).x;
    if (d >= 1.0) return 0.0;
    float dist = -perspectiveDepthToViewZ(d, cameraNear, cameraFar);
    return maxR * (1.0 - smoothstep(focusNear, focusFar, dist));
  }

  void main() {
    vec4 centre = texture2D(tColor, vUv);
  #ifdef DOF_BLUR
    float cc = cocAt(vUv);
  #endif
  #ifdef DOF_BLUR
    vec4 acc = centre;
    float wsum = 1.0;
    const int N = 48;
    const float GOLDEN = 2.39996323;
    // Per-pixel rotation of the sample spiral turns ring artefacts into
    // fine grain that matches the page's grain overlay.
    float jitter = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    for (int i = 0; i < N; i++) {
      float fi = float(i) + 0.5;
      float r = sqrt(fi / float(N)) * maxR;
      float a = fi * GOLDEN + jitter;
      vec2 o = vec2(cos(a), sin(a)) * r;
      vec2 suv = vUv + o * texel;
      float sc = cocAt(suv);
      float w = smoothstep(r - 1.0, r + 1.0, max(sc, cc));
      acc += texture2D(tColor, suv) * w;
      wsum += w;
    }
    vec4 c = acc / wsum;
  #else
    vec4 c = centre;
  #endif
    float alpha = c.a;
    gl_FragColor = vec4(c.rgb / max(alpha, 1e-4), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
  }
`;

function createDof() {
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: 4,
    depthTexture: new THREE.DepthTexture(1, 1),
  });
  const uniforms = {
      tColor: { value: target.texture },
      tDepth: { value: target.depthTexture },
      texel: { value: new THREE.Vector2(1, 1) },
      cameraNear: { value: CORRIDOR_CAMERA.near },
      cameraFar: { value: CORRIDOR_CAMERA.far },
      maxR: { value: MAX_BLUR_PX },
      focusNear: { value: FOCUS_NEAR },
      focusFar: { value: FOCUS_FAR },
  };
  const makeMaterial = (defines) =>
    new THREE.ShaderMaterial({
      vertexShader: DOF_VERT,
      fragmentShader: DOF_FRAG,
      uniforms,
      defines,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
  // Plain copy for the whole canvas; the blur only runs inside scissor
  // rects around tiles that are actually out of focus.
  const copy = makeMaterial({});
  const blur = makeMaterial({ DOF_BLUR: '' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copy);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { target, uniforms, copy, blur, mesh, scene, camera, w: 0, h: 0 };
}

function disposeDof(r) {
  r.target.depthTexture?.dispose();
  r.target.dispose();
  r.mesh.geometry.dispose();
  r.copy.dispose();
  r.blur.dispose();
}

// Takes over rendering (priority 1): scene into an MSAA target with depth,
// a full-screen copy to the canvas, then the blur pass scissored to the
// screen rects of out-of-focus tiles. Layout rects already cover every pose
// a tile can take, so the scissor never clips a blurred edge.
function DepthOfField({ items }) {
  const res = useRef(null);
  const regions = useRef([]);

  useEffect(() => {
    const pad = MAX_BLUR_PX + 2;
    regions.current = items
      .filter((it) => DEPTHS[it.rank] < FOCUS_FAR)
      .map(({ rect }) => ({
        x: rect.left - pad,
        y: rect.top - pad,
        w: rect.right - rect.left + pad * 2,
        h: rect.bottom - rect.top + pad * 2,
      }));
  }, [items]);

  useEffect(() => {
    const r = createDof();
    res.current = r;
    return () => {
      res.current = null;
      disposeDof(r);
    };
  }, []);

  useFrame((state) => {
    const r = res.current;
    if (!r) return;
    const { gl, scene, camera, size, viewport } = state;
    const w = Math.max(1, Math.round(size.width * viewport.dpr));
    const h = Math.max(1, Math.round(size.height * viewport.dpr));
    if (w !== r.w || h !== r.h) {
      r.w = w;
      r.h = h;
      r.target.setSize(w, h);
      r.uniforms.texel.value.set(1 / w, 1 / h);
      r.uniforms.maxR.value = MAX_BLUR_PX * viewport.dpr;
    }
    gl.setRenderTarget(r.target);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    r.mesh.material = r.copy;
    gl.render(r.scene, r.camera);
    if (regions.current.length) {
      const autoClear = gl.autoClear;
      gl.autoClear = false;
      r.mesh.material = r.blur;
      gl.setScissorTest(true);
      for (const g of regions.current) {
        gl.setScissor(g.x, size.height - g.y - g.h, g.w, g.h);
        gl.render(r.scene, r.camera);
      }
      gl.setScissorTest(false);
      gl.autoClear = autoClear;
    }
  }, 1);

  return null;
}

function Tiles({ items, motion, parallax }) {
  const groups = useRef([]);
  const pointer = useRef({ x: 0, y: 0 });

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

    items.forEach((it, i) => {
      const g = groups.current[i];
      if (!g) return;
      const ph = i * 1.7;
      const bob = motion ? Math.sin(t * 0.45 + ph) * FLOAT.amp * it.scale : 0;
      const sway = motion ? FLOAT.sway : 0;
      g.position.set(it.position[0], it.position[1] + bob, it.position[2]);
      g.rotation.set(
        it.rotation[0] + Math.sin(t * 0.33 + ph) * sway * 0.6,
        it.rotation[1] + Math.sin(t * 0.27 + ph * 1.3) * sway,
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

export default function SkillsCorridor({ protectRef, onModeChange, reducedMotion }) {
  const stageRef = useRef(null);
  const [layout, setLayout] = useState({ mode: 'none', items: [], parallax: false });
  const [inView, setInView] = useState(false);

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
      const col = relRect(column, host);
      // Protect the column's content, not the band padding reserved above it.
      col.top += parseFloat(getComputedStyle(column).paddingTop) || 0;
      const ox = stage.offsetLeft;
      const oy = stage.offsetTop;
      const next = computeCorridorLayout({
        width: stage.clientWidth,
        height: stage.clientHeight,
        protect: {
          left: col.left - ox,
          top: col.top - oy,
          right: col.right - ox,
          bottom: col.bottom - oy,
        },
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
    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [protectRef, motion, parallax]);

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
    return () => io.disconnect();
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
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NeutralToneMapping;
          }}
          style={{ pointerEvents: 'none' }}
        >
          <Environment />
          <Lights />
          <Tiles items={layout.items} motion={motion} parallax={layout.parallax} />
          <DepthOfField items={layout.items} />
          <Invalidator deps={layout} />
        </Canvas>
      )}
    </div>
  );
}
