// Lazy-loaded wrapper: the 3D code (three + R3F) is only downloaded on Home, only when
// WebGL exists, and renders only while the section is on screen.
import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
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

export default function HomeScene({ modelUrl }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [supported] = useState(hasWebGL);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`home-scene${ready ? ' is-ready' : ''}`} aria-hidden="true">
      {supported && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <RobotLaptopScene active={visible} reduced={reduced} modelUrl={modelUrl} onReady={() => setReady(true)} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
