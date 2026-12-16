// Lazy-loaded wrapper: the 3D code (three + R3F) is only downloaded on Home, only when
// WebGL exists, and renders only while the section is on screen.
//
// Controlling the hands (the scene is versatile):
//   1. Scroll (default): the Home section scrolling away drives progress 0..1 through
//      `keyframes` (ready -> handsUp). Pass your own keyframes to change the story.
//   2. A decision / event: pass `pose="presenting"` (or any pose object), or use the ref:
//        const scene = useRef();   <HomeScene ref={scene} />
//        scene.current.setPose('handsUp');   scene.current.clearPose();  // back to scroll
import { Component, forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './HomeScene.css';

const RobotLaptopScene = lazy(() => import('./RobotLaptopScene.jsx'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('3D scene disabled:', err); }
  render() { return this.state.failed ? null : this.props.children; }
}

const HomeScene = forwardRef(function HomeScene(
  { modelUrl, hands = 'human', tone = 0x8d5a3b, pose, keyframes, scrollTarget, onRig, interactive = true },
  ref,
) {
  const el = useRef(null);
  const progressRef = useRef(0);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [supported] = useState(hasWebGL);
  const [reduced, setReduced] = useState(false);
  const [override, setOverride] = useState(null);

  useImperativeHandle(ref, () => ({
    setPose: (p) => setOverride(p),
    clearPose: () => setOverride(null),
    get progress() { return progressRef.current; },
  }), []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Scroll progress across Home -> About: 0 at top of Home, 1 at About, then fades out past About.
  useEffect(() => {
    const target = scrollTarget || window;
    let raf = 0;
    const update = () => {
      raf = 0;
      const section = el.current?.parentElement;
      if (!section) return;
      const r = section.getBoundingClientRect();
      const span = Math.max(1, r.height);
      progressRef.current = Math.min(1, Math.max(0, -r.top / span));

      const aboutEl = document.getElementById('about');
      let fade = 1;
      if (aboutEl) {
        const ar = aboutEl.getBoundingClientRect();
        if (ar.top < 0) {
          fade = Math.min(1, Math.max(0, 1 + ar.top / Math.max(1, ar.height * 0.45)));
        }
      } else {
        fade = Math.min(1, Math.max(0, 1 + (r.top + r.height) / Math.max(1, r.height * 0.45)));
      }
      el.current?.style.setProperty('--scene-fade', fade.toFixed(3));
      setVisible(fade > 0.02);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    target.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { target.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [scrollTarget]);

  const activePose = override ?? pose;

  return (
    <div ref={el} className={`home-scene${ready ? ' is-ready' : ''}`} aria-hidden="true">
      {supported && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <RobotLaptopScene
              active={visible} reduced={reduced} modelUrl={modelUrl}
              hands={hands} tone={tone} pose={activePose} progressRef={progressRef}
              keyframes={keyframes} onRig={onRig} interactive={interactive} onReady={() => setReady(true)}
            />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
});

export default HomeScene;
