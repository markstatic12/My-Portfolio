// Scroll INTO the laptop, then hand off directly to the live DesignCanvas.
// Reduced motion or no WebGL: renders Home and the sections as normal stacked pages.
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import GradientASCII from '../components/GradientASCII.jsx';
import { recordPointer } from '../components/LimeCursor/limeCursor.js';
import { buildLights, buildRig, CAMERA, clonePose, dampPose, POSES } from './buildRig.js';
import StudioEnvironment from './StudioEnvironment.jsx';
import { Journey } from './journeyPath.js';
import { journeyStore } from './journeyStore.js';
import { FLOW_ORDER } from './canvasLayout.js';
import DesignCanvas from './DesignCanvas.jsx';
import './LaptopJourney.css';

const clamp01 = (x) => Math.min(1, Math.max(0, x));

function detectMode() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'fallback';
    const c = document.createElement('canvas');
    return c.getContext('webgl2') || c.getContext('webgl') ? 'journey' : 'fallback';
  } catch {
    return 'fallback';
  }
}

function EntryScene({ journey, progressRef, homeRef, atmosRef, onEnteredChange, hands, tone }) {
  const rig = useMemo(() => buildRig({ hands, tone }), [hands, tone]);
  const lights = useMemo(
    () => buildLights({ lime: hands === 'human' && tone !== 'black' ? 0.35 : 1 }),
    [hands, tone],
  );
  const world = useRef(null);
  const pose = useRef(clonePose(POSES.ready));
  const smoothP = useRef(0);
  const lastEntered = useRef(false);

  useEffect(() => () => rig.dispose(), [rig]);

  useFrame((state, dt) => {
    smoothP.current = THREE.MathUtils.damp(smoothP.current, progressRef.current, 7, Math.min(dt, 0.05));
    const p = smoothP.current;
    const st = journey.stateAt(p);

    const cam = state.camera;
    const vw = state.size.width;
    const vh = state.size.height;
    if (Math.abs(st.viewShiftX) > 1e-4) {
      cam.setViewOffset(vw, vh, st.viewShiftX * vw, 0, vw, vh);
    } else if (cam.view?.enabled) {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();
    cam.position.copy(st.camera.pos);
    cam.up.copy(st.camera.up);
    cam.lookAt(st.camera.target);

    world.current.position.x = st.offsetX;
    dampPose(pose.current, st.pose, 8, Math.min(dt, 0.05));
    rig.apply(pose.current, state.clock.elapsedTime);

    if (homeRef.current) {
      homeRef.current.style.opacity = st.homeOpacity.toFixed(3);
      homeRef.current.style.transform = `translate3d(${(-60 * (1 - st.homeOpacity)).toFixed(1)}px,0,0)`;
      homeRef.current.style.pointerEvents = st.homeOpacity > 0.5 ? 'auto' : 'none';
      homeRef.current.style.visibility = st.homeOpacity > 0.01 ? 'visible' : 'hidden';
    }
    if (atmosRef.current) atmosRef.current.style.opacity = st.homeOpacity.toFixed(3);
    document.documentElement.style.setProperty('--journey', p.toFixed(4));

    if (lastEntered.current !== st.entered) {
      lastEntered.current = st.entered;
      onEnteredChange(st.entered);
    }
  });

  return (
    <>
      <StudioEnvironment />
      <primitive object={lights} />
      <group ref={world}>
        <primitive object={rig.group} />
      </group>
    </>
  );
}

export default function LaptopJourney({
  windows,
  home,
  hands = 'human',
  tone = 0x8d5a3b,
  scrollScreens = 2.6,
}) {
  const [mode] = useState(detectMode);
  const [aspect, setAspect] = useState(() => window.innerWidth / window.innerHeight);
  const [enteredLaptop, setEnteredLaptop] = useState(false);
  const wrapRef = useRef(null);
  const homeRef = useRef(null);
  const atmosRef = useRef(null);
  const progressRef = useRef(0);
  const pendingFocusRef = useRef(null);

  const journey = useMemo(() => new Journey(aspect), [aspect]);

  useEffect(() => {
    const onMove = (e) => recordPointer(e.clientX, e.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    if (!enteredLaptop) {
      document.documentElement.style.overflow = '';
      return undefined;
    }
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [enteredLaptop]);

  useEffect(() => {
    if (mode !== 'journey') return undefined;
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const a = window.innerWidth / window.innerHeight;
        setAspect((prev) => (Math.abs(a - prev) / prev > 0.06 ? a : prev));
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'journey') {
      journeyStore.setState({ mode: 'fallback', ready: true, activeIndex: 0 });
      return undefined;
    }

    journeyStore.setState({ mode: enteredLaptop ? 'overview' : 'journey', ready: true });

    let raf = 0;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const max = Math.max(1, r.height - window.innerHeight);
      const p = clamp01(-r.top / max);
      progressRef.current = p;

      if (p < 0.96 && enteredLaptop) {
        setEnteredLaptop(false);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    const scrollToEdge = (edge) => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const top = wrap.getBoundingClientRect().top + window.scrollY;
      const max = Math.max(1, wrap.offsetHeight - window.innerHeight);
      window.scrollTo({ top: edge === 0 ? top : top + max, behavior: 'smooth' });
    };

    const unregister = journeyStore._register({
      goTo(i) {
        if (i <= 0) {
          pendingFocusRef.current = null;
          document.documentElement.style.overflow = '';
          setEnteredLaptop(false);
          journeyStore.setState({ activeIndex: 0, focusedId: null, selectedId: null, mode: 'journey' });
          scrollToEdge(0);
          try {
            history.replaceState(null, '', '#home');
          } catch {
            // ignore
          }
          return;
        }
        const targetId = FLOW_ORDER[i - 1] ?? 'about';
        if (enteredLaptop) {
          journeyStore.setState({ focusedId: targetId, selectedId: targetId, activeIndex: i, mode: 'focused' });
        } else {
          pendingFocusRef.current = targetId;
          scrollToEdge(1);
        }
      },
      focus(id) {
        if (enteredLaptop) {
          const idx = FLOW_ORDER.indexOf(id);
          journeyStore.setState({
            focusedId: id,
            selectedId: id,
            activeIndex: idx >= 0 ? idx + 1 : journeyStore.getState().activeIndex,
            mode: 'focused',
          });
        } else {
          pendingFocusRef.current = id;
          scrollToEdge(1);
        }
      },
      overview() {
        journeyStore.setState({ focusedId: null, mode: 'overview' });
      },
    });

    const hashId = window.location.hash.replace('#', '');
    if (FLOW_ORDER.includes(hashId)) {
      pendingFocusRef.current = hashId;
      requestAnimationFrame(() => scrollToEdge(1));
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      unregister();
    };
  }, [mode, enteredLaptop]);

  const handleEnteredChange = (nextEntered) => {
    setEnteredLaptop(nextEntered);
    if (nextEntered) {
      const pending = pendingFocusRef.current;
      pendingFocusRef.current = null;
      if (pending) {
        const idx = FLOW_ORDER.indexOf(pending);
        journeyStore.setState({
          entered: true,
          mode: 'focused',
          focusedId: pending,
          selectedId: pending,
          activeIndex: idx >= 0 ? idx + 1 : 1,
        });
      } else {
        journeyStore.setState({
          entered: true,
          mode: 'overview',
          focusedId: null,
          activeIndex: 1,
        });
      }
    } else {
      journeyStore.setState({
        entered: false,
        mode: 'journey',
        focusedId: null,
        selectedId: null,
        activeIndex: 0,
      });
    }
  };

  if (mode === 'fallback') {
    return (
      <div className="journey-fallback">
        <section id="home">{home}</section>
        {windows.map((w) => (
          <section key={w.id} id={w.id} aria-label={w.title}>
            {w.content}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="journey" style={{ height: `${scrollScreens * 100}vh` }}>
      <div className="journey__stage">
        <div ref={atmosRef} className="journey__atmos" aria-hidden="true">
          <GradientASCII
            className="home__ascii-bg"
            aria-hidden="true"
            colors={['#0a0a0a', '#0f1a05', '#2a4707', '#2a4707', '#c8ff00']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={18}
            density={0.8}
            glyphOpacity={0.5}
            glow={0.08}
            depthOfField={0}
            flicker={0.2}
            softness={0.5}
            scale={1}
            flow={0.8}
            speed={1.8}
            gradientOpacity={0.22}
            grain={0.06}
            variation={0}
            mouseInteraction
            scrambleRadius={0.1}
            clickEffect="wave"
            intro
            lightMode={false}
          />
        </div>
        <div
          className="journey__canvas"
          aria-hidden="true"
          style={{ visibility: enteredLaptop ? 'hidden' : 'visible' }}
        >
          <Canvas
            dpr={[1, 1.75]}
            frameloop={enteredLaptop ? 'never' : 'always'}
            camera={{ position: CAMERA.position, fov: CAMERA.fov, near: 0.05, far: 80 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
            }}
            shadows
            onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          >
            <EntryScene
              journey={journey}
              progressRef={progressRef}
              homeRef={homeRef}
              atmosRef={atmosRef}
              onEnteredChange={handleEnteredChange}
              hands={hands}
              tone={tone}
            />
          </Canvas>
        </div>
        <div ref={homeRef} className="journey__home">
          {home}
        </div>
        {!enteredLaptop && (
          <button type="button" className="journey__skip" onClick={() => journeyStore.goTo(1)}>
            Skip animation
          </button>
        )}
        {enteredLaptop && <DesignCanvas windows={windows} />}
      </div>
    </div>
  );
}
