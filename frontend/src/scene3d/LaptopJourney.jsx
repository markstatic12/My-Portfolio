// Scroll INTO the laptop, then hand off to the site on its screen
// (LaptopSite: Projects and Experience). Leaving that site at the bottom
// scrolls on into the exit stretch, back out to Contact in the room.
// Reduced motion or no WebGL: renders Home and the sections as normal stacked pages.
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import GradientASCII from '../components/GradientASCII.jsx';
import { recordPointer } from '../components/LimeCursor/limeCursor.js';
import { travelingFrame } from '../components/TravelingFrame/travelingFrameStore.js';
import { buildLights, buildRig, CAMERA, clonePose, dampPose, POSES } from './buildRig.js';
import StudioEnvironment from './StudioEnvironment.jsx';
import { Journey } from './journeyPath.js';
import { journeyStore } from './journeyStore.js';
import { FLOW_ORDER } from './canvasLayout.js';
import LaptopSite from '../sections/LaptopSite/LaptopSite.jsx';
import CityScene from './CityScene.jsx';
import {
  ABOUT_P,
  CITY_SCROLL_SCREENS,
  EXIT_SCREENS,
  EXPOSURE,
  getCachedCityMeta,
  loadCityMeta,
  SKILLS_P,
} from './cityJourney.js';
import './LaptopJourney.css';

const clamp01 = (x) => Math.min(1, Math.max(0, x));

// Section indices (SECTIONS in data/profile.js): 0 Home, 1 About, and
// 2 Skills live in the 3D journey; 3 Projects and 4 Experience are on the
// laptop's screen (FLOW_ORDER); 5 Contact is back in the room.
const ABOUT_INDEX = 1;
const SKILLS_INDEX = 2;
const FIRST_WINDOW_INDEX = 3;
const CONTACT_INDEX = 5;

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
  const pose = useRef(clonePose(POSES.typing));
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
  about,
  skills,
  contact,
  fallbackTail,
  hands = 'human',
  tone = 0x8d5a3b,
  scrollScreens = 2.6,
  // 'city': the Blender journey (street, window, room, laptop).
  // 'laptop': the original laptop-and-hands scene.
  scene = 'city',
  coverActive = false,
}) {
  const [mode] = useState(detectMode);
  const [aspect, setAspect] = useState(() => window.innerWidth / window.innerHeight);
  const [enteredLaptop, setEnteredLaptop] = useState(false);
  const wrapRef = useRef(null);
  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const skillsRef = useRef(null);
  const contactRef = useRef(null);
  const exitRef = useRef(0);
  const cameFromExitRef = useRef(false);
  const contactUpRef = useRef(false);
  const lastScrolledRef = useRef(null);
  const navUntilRef = useRef(0);
  const holdUntilRef = useRef(0);
  const navTargetRef = useRef(null);
  const [laptopStart, setLaptopStart] = useState('top');
  const atmosRef = useRef(null);
  const progressRef = useRef(0);
  const pendingFocusRef = useRef(null);
  const aboutUpRef = useRef(false);
  const skillsUpRef = useRef(false);

  const journey = useMemo(() => new Journey(aspect), [aspect]);
  const isCity = scene === 'city';
  const [cityMeta, setCityMeta] = useState(() => getCachedCityMeta());
  const [cityReady, setCityReady] = useState(false);
  const handleCityReady = useCallback(() => {
    setCityReady(true);
    journeyStore.setState({ cityReady: true });
  }, []);

  useEffect(() => {
    if (!isCity || mode !== 'journey' || cityMeta) return undefined;
    let alive = true;
    loadCityMeta()
      .then((m) => {
        if (alive) setCityMeta(m);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isCity, mode, cityMeta]);

  useEffect(() => {
    const onMove = (e) => recordPointer(e.clientX, e.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    travelingFrame.hide(true);
    if (!enteredLaptop && !coverActive) {
      document.documentElement.style.overflow = '';
      return undefined;
    }
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [enteredLaptop, coverActive]);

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
      journeyStore.setState({ mode: 'fallback', ready: true, cityReady: true, activeIndex: 0 });
      return undefined;
    }

    journeyStore.setState({
      mode: enteredLaptop ? 'overview' : 'journey',
      ready: true,
    });

    // The page is the way in (inMax) plus, in the city, the way back out
    // to Contact (exitPx).
    const metrics = () => {
      const wrap = wrapRef.current;
      const h = wrap ? wrap.offsetHeight : 0;
      const exitPx = isCity ? (h * EXIT_SCREENS) / (CITY_SCROLL_SCREENS + EXIT_SCREENS) : 0;
      return { inMax: Math.max(1, h - window.innerHeight - exitPx), exitPx };
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const { inMax, exitPx } = metrics();
      let scrolled = -r.top;

      // The laptop screen is a point on the page with the exit stretch right
      // after it, so an ordinary scroll overshoots it. Crossing it (either
      // way) lands on it and goes inside, unless the page is on its way
      // somewhere on purpose (nav, "Continue to contact").
      // After a snap the page holds on the screen until the camera is in,
      // so the rest of the same gesture (wheel momentum) cannot carry it on
      // past the laptop, back to Skills or out to Contact.
      const prev = lastScrolledRef.current;
      const now = performance.now();
      // A deliberate trip ends when it arrives, so scrolling straight back
      // from Contact is handled like any other scroll.
      if (navTargetRef.current != null && Math.abs(scrolled - navTargetRef.current) < 2) {
        navUntilRef.current = 0;
        navTargetRef.current = null;
      }
      if (isCity && prev != null && now > navUntilRef.current) {
        // Any crossing counts: a wheel step coming up from Contact can land
        // just short of the screen, and the next step would carry on to
        // Skills before the camera got in.
        const overshootDown = prev <= inMax + 1 && scrolled > inMax + 1;
        const overshootUp = prev > inMax + 1 && scrolled <= inMax + 1;
        const holding = !enteredLaptop && now < holdUntilRef.current && Math.abs(scrolled - inMax) > 1;
        if (overshootUp) cameFromExitRef.current = true;
        if (overshootDown || overshootUp) holdUntilRef.current = now + 2500;
        if (overshootDown || overshootUp || holding) {
          window.scrollTo({ top: window.scrollY + r.top + inMax, behavior: 'instant' });
          scrolled = inMax;
        }
      }
      lastScrolledRef.current = scrolled;

      const p = clamp01(scrolled / inMax);
      const e = exitPx > 0 ? clamp01((scrolled - inMax) / exitPx) : 0;
      progressRef.current = p;
      exitRef.current = e;
      if (e > 0) cameFromExitRef.current = true;
      else if (p < 0.9) cameFromExitRef.current = false;
      if (enteredLaptop) holdUntilRef.current = 0;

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

    // Scroll the page to a point of the journey (0 = street, 1 = laptop).
    const scrollToEdge = (edge) => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const top = wrap.getBoundingClientRect().top + window.scrollY;
      navUntilRef.current = performance.now() + 2000;
      holdUntilRef.current = 0;
      navTargetRef.current = metrics().inMax * edge;
      window.scrollTo({
        top: top + metrics().inMax * edge,
        behavior: 'smooth',
      });
    };

    // Scroll to a point of the way back out (0 = laptop screen, 1 = Contact).
    const scrollToExit = (e) => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const top = wrap.getBoundingClientRect().top + window.scrollY;
      const { inMax, exitPx } = metrics();
      navUntilRef.current = performance.now() + 2000;
      holdUntilRef.current = 0;
      navTargetRef.current = inMax + exitPx * e;
      window.scrollTo({ top: top + inMax + exitPx * e, behavior: 'smooth' });
    };

    const leaveLaptop = (activeIndex) => {
      pendingFocusRef.current = null;
      document.documentElement.style.overflow = '';
      setEnteredLaptop(false);
      journeyStore.setState({
        activeIndex,
        focusedId: null,
        selectedId: null,
        mode: 'journey',
      });
    };

    const unregister = journeyStore._register({
      goTo(i) {
        if (i === ABOUT_INDEX && isCity) {
          // About is the room, part way along the journey.
          leaveLaptop(ABOUT_INDEX);
          scrollToEdge(ABOUT_P);
          try {
            history.replaceState(null, '', '#about');
          } catch {
            // ignore
          }
          return;
        }
        if (i === SKILLS_INDEX && isCity) {
          // Skills is the over-the-shoulder desk hold before entering the laptop.
          leaveLaptop(SKILLS_INDEX);
          scrollToEdge(SKILLS_P);
          try {
            history.replaceState(null, '', '#skills');
          } catch {
            // ignore
          }
          return;
        }
        if (i === CONTACT_INDEX && isCity) {
          // Contact is back in the room, after leaving the laptop.
          leaveLaptop(CONTACT_INDEX);
          scrollToExit(1);
          try {
            history.replaceState(null, '', '#contact');
          } catch {
            // ignore
          }
          return;
        }
        if (i <= 0) {
          leaveLaptop(0);
          scrollToEdge(0);
          try {
            history.replaceState(null, '', '#home');
          } catch {
            // ignore
          }
          return;
        }
        const windowOffset = Math.min(FLOW_ORDER.length - 1, Math.max(0, i - FIRST_WINDOW_INDEX));
        const targetId = FLOW_ORDER[windowOffset] ?? FLOW_ORDER[0];
        if (enteredLaptop) {
          journeyStore.setState({
            focusedId: targetId,
            selectedId: targetId,
            activeIndex: windowOffset + FIRST_WINDOW_INDEX,
            mode: 'focused',
          });
        } else {
          pendingFocusRef.current = targetId;
          scrollToEdge(1);
        }
      },
      focus(id) {
        if (id === 'about' && isCity) {
          journeyStore.goTo(ABOUT_INDEX);
          return;
        }
        if (id === 'skills' && isCity) {
          journeyStore.goTo(SKILLS_INDEX);
          return;
        }
        if (id === 'contact' && isCity) {
          journeyStore.goTo(CONTACT_INDEX);
          return;
        }
        if (enteredLaptop) {
          const idx = FLOW_ORDER.indexOf(id);
          journeyStore.setState({
            focusedId: id,
            selectedId: id,
            activeIndex: idx >= 0 ? idx + FIRST_WINDOW_INDEX : journeyStore.getState().activeIndex,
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
    if (hashId === 'about' && isCity && !enteredLaptop) {
      requestAnimationFrame(() => scrollToEdge(ABOUT_P));
    } else if (hashId === 'skills' && isCity && !enteredLaptop) {
      requestAnimationFrame(() => scrollToEdge(SKILLS_P));
    } else if (hashId === 'contact' && isCity && !enteredLaptop) {
      requestAnimationFrame(() => scrollToExit(1));
    } else if (FLOW_ORDER.includes(hashId)) {
      pendingFocusRef.current = hashId;
      requestAnimationFrame(() => scrollToEdge(1));
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      unregister();
    };
  }, [mode, enteredLaptop, isCity]);

  const handleEnteredChange = (nextEntered) => {
    setEnteredLaptop(nextEntered);
    if (nextEntered) {
      const pending = pendingFocusRef.current;
      pendingFocusRef.current = null;
      // Coming back up from Contact opens the site at its end.
      setLaptopStart(!pending && cameFromExitRef.current ? 'end' : 'top');
      if (pending) {
        const idx = FLOW_ORDER.indexOf(pending);
        journeyStore.setState({
          entered: true,
          mode: 'focused',
          focusedId: pending,
          selectedId: pending,
          activeIndex: idx >= 0 ? idx + FIRST_WINDOW_INDEX : FIRST_WINDOW_INDEX,
        });
      } else {
        journeyStore.setState({
          entered: true,
          mode: 'overview',
          focusedId: null,
          activeIndex: FIRST_WINDOW_INDEX,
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

  // The room's About and Skills overlays are driven by CityScene from scroll:
  // mark the active section for the rail while the camera is still outside.
  const syncRoomActiveIndex = () => {
    if (journeyStore.getState().mode !== 'journey') return;
    const nextIndex = contactUpRef.current
      ? CONTACT_INDEX
      : skillsUpRef.current
        ? SKILLS_INDEX
        : aboutUpRef.current
          ? ABOUT_INDEX
          : 0;
    journeyStore.setState({ activeIndex: nextIndex });
  };

  const handleAboutChange = (up) => {
    aboutUpRef.current = up;
    syncRoomActiveIndex();
  };

  const handleSkillsChange = (up) => {
    skillsUpRef.current = up;
    syncRoomActiveIndex();
  };

  const handleContactChange = (up) => {
    contactUpRef.current = up;
    syncRoomActiveIndex();
  };

  const exitLaptopTop = useCallback(() => journeyStore.goTo(SKILLS_INDEX), []);
  const exitLaptopBottom = useCallback(() => journeyStore.goTo(CONTACT_INDEX), []);

  if (mode === 'fallback') {
    return (
      <div className="journey-fallback">
        <section id="home">{home}</section>
        {about}
        {skills}
        {windows.map((w) => (
          <section key={w.id} id={w.id} aria-label={w.title}>
            {w.content}
          </section>
        ))}
        {fallbackTail}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`journey${isCity ? ' journey--city' : ''}`}
      style={{ height: `${(isCity ? CITY_SCROLL_SCREENS + EXIT_SCREENS : scrollScreens) * 100}vh` }}
    >
      <div className="journey__stage">
        {!isCity && (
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
              scrambleRadius={0.1}
              clickEffect="wave"
              intro
              lightMode={false}
            />
          </div>
        )}
        <div
          className={`journey__canvas${!isCity || cityReady ? ' is-ready' : ''}`}
          aria-hidden="true"
          style={{ visibility: enteredLaptop ? 'hidden' : 'visible' }}
        >
          <Canvas
            dpr={[1, 1.75]}
            frameloop={enteredLaptop || (coverActive && cityReady) ? 'never' : 'always'}
            camera={{
              position: CAMERA.position,
              fov: CAMERA.fov,
              near: isCity ? 0.02 : 0.05,
              far: isCity ? 600 : 80,
            }}
            gl={{
              antialias: true,
              alpha: !isCity,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: isCity ? EXPOSURE : 1,
            }}
            shadows={!isCity}
            onCreated={({ gl }) => gl.setClearColor(0x000000, isCity ? 1 : 0)}
          >
            {isCity ? (
              cityMeta && (
                <Suspense fallback={null}>
                  <CityScene
                    meta={cityMeta}
                    progressRef={progressRef}
                    homeRef={homeRef}
                    aboutRef={aboutRef}
                    skillsRef={skillsRef}
                    exitRef={exitRef}
                    contactRef={contactRef}
                    onEnteredChange={handleEnteredChange}
                    onAboutChange={handleAboutChange}
                    onSkillsChange={handleSkillsChange}
                    onContactChange={handleContactChange}
                    onReady={handleCityReady}
                  />
                </Suspense>
              )
            ) : (
              <EntryScene
                journey={journey}
                progressRef={progressRef}
                homeRef={homeRef}
                atmosRef={atmosRef}
                onEnteredChange={handleEnteredChange}
                hands={hands}
                tone={tone}
              />
            )}
          </Canvas>
        </div>
        {isCity && !enteredLaptop && <div className="journey__vignette" aria-hidden="true" />}
        <div ref={homeRef} className="journey__home">
          {home}
        </div>
        {isCity && about && !enteredLaptop && (
          <div ref={aboutRef} className="journey__about">
            {about}
          </div>
        )}
        {isCity && skills && !enteredLaptop && (
          <div ref={skillsRef} className="journey__skills">
            {skills}
          </div>
        )}
        {isCity && contact && !enteredLaptop && (
          <div ref={contactRef} className="journey__about journey__contact">
            {contact}
          </div>
        )}
        {enteredLaptop && (
          <LaptopSite startAt={laptopStart} onExitTop={exitLaptopTop} onExitBottom={exitLaptopBottom} />
        )}
      </div>
    </div>
  );
}
