'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import './ScrollExpand.css';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const ScrollExpand = ({
  src = '',
  mediaNode = null,
  frameAccents = null,
  mediaType = 'image',
  poster = '',
  alt = '',
  title = '',
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 0,
  endRadius = 0,
  mediaZoom = 1.15,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  useWindowScroll = false,
  enabled = true,
  children,
  className = '',
  style,
  ...rest
}) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const titleRef = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);
  const cardVisibleRef = useRef(false);

  const propsRef = useRef({
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
    hasMediaNode: Boolean(mediaNode),
  });

  useLayoutEffect(() => {
    propsRef.current = {
      startWidth,
      startHeight,
      startRadius,
      endRadius,
      mediaZoom,
      scrollDistance,
      holdDistance,
      smoothing,
      overlayScrim,
      useWindowScroll,
      enabled,
      hasMediaNode: Boolean(mediaNode),
    };
  }, [
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
    mediaNode,
  ]);

  const applyProgress = useCallback((p) => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!stage || !frame || !media) return;
    const c = propsRef.current;

    const e = smoothstep(0, 1, p);

    const w = c.startWidth + (100 - c.startWidth) * e;
    const h = c.startHeight + (100 - c.startHeight) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = c.startRadius + (c.endRadius - c.startRadius) * e;

    stage.style.setProperty('--se-ix', `${ix.toFixed(3)}%`);
    stage.style.setProperty('--se-iy', `${iy.toFixed(3)}%`);
    stage.style.setProperty('--se-accent-opacity', `${(1 - smoothstep(0, 0.32, p)).toFixed(4)}`);

    if (r <= 0.1) {
      const cut = (1 - e) * 16;
      if (e >= 0.999) {
        frame.style.clipPath = 'none';
      } else {
        const left = `${ix.toFixed(3)}%`;
        const right = `${(100 - ix).toFixed(3)}%`;
        const top = `${iy.toFixed(3)}%`;
        const bottom = `${(100 - iy).toFixed(3)}%`;
        const cPx = `${cut.toFixed(2)}px`;
        frame.style.clipPath = `polygon(${left} calc(${top} + ${cPx}), calc(${left} + ${cPx}) ${top}, calc(${right} - ${cPx}) ${top}, ${right} calc(${top} + ${cPx}), ${right} calc(${bottom} - ${cPx}), calc(${right} - ${cPx}) ${bottom}, calc(${left} + ${cPx}) ${bottom}, ${left} calc(${bottom} - ${cPx}))`;
      }
    } else {
      frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;
    }

    media.style.transform = `scale(${(c.mediaZoom + (1 - c.mediaZoom) * e).toFixed(4)})`;
    if (c.hasMediaNode) {
      media.style.opacity = `${(1 - smoothstep(0.96, 1, p)).toFixed(4)}`;
    } else {
      media.style.opacity = '1';
    }

    if (scrimRef.current) scrimRef.current.style.opacity = `${(c.overlayScrim * e).toFixed(4)}`;

    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, p);
      titleRef.current.style.opacity = `${(1 - out).toFixed(4)}`;
      titleRef.current.style.transform = `translate3d(0, ${(-28 * out).toFixed(2)}px, 0) scale(${(1 + 0.06 * out).toFixed(4)})`;
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p);
      hintRef.current.style.opacity = `${(1 - gone).toFixed(4)}`;
      hintRef.current.style.transform = `translate3d(0, ${(8 * gone).toFixed(2)}px, 0)`;
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, p);
      overlayRef.current.style.opacity = `${inn.toFixed(4)}`;
      overlayRef.current.style.transform = `translate3d(0, ${(18 * (1 - inn)).toFixed(2)}px, 0)`;

      const nextCardVisible = p >= 0.85;
      if (nextCardVisible !== cardVisibleRef.current) {
        cardVisibleRef.current = nextCardVisible;
        overlayRef.current.dataset.cardVisible = nextCardVisible ? 'true' : 'false';
      }
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!root || !track || !stage || !frame || !media) return undefined;

    if (!enabled) {
      stage.style.height = '';
      track.style.height = '';
      frame.style.clipPath = 'none';
      media.style.transform = 'none';
      media.style.opacity = mediaNode ? '0' : '1';
      if (scrimRef.current) scrimRef.current.style.opacity = `${overlayScrim}`;
      if (titleRef.current) {
        titleRef.current.style.opacity = '0';
        titleRef.current.style.transform = 'none';
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = '0';
        hintRef.current.style.transform = 'none';
      }
      if (overlayRef.current) {
        overlayRef.current.style.opacity = '1';
        overlayRef.current.style.transform = 'none';
        overlayRef.current.dataset.cardVisible = 'true';
      }
      cardVisibleRef.current = true;
      return undefined;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    const measure = () => {
      const c = propsRef.current;
      stageH = c.useWindowScroll ? stage.clientHeight || window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`);
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const c = propsRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [applyProgress, enabled, mediaNode, overlayScrim, useWindowScroll]);

  const media = mediaNode ? (
    <div ref={mediaRef} className="scroll-expand__media scroll-expand__media--node">
      {mediaNode}
    </div>
  ) : mediaType === 'video' ? (
    <video
      ref={mediaRef}
      className="scroll-expand__media"
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
    />
  ) : (
    <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
  );

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${useWindowScroll ? '' : 'scroll-expand--scroller'} ${
        enabled ? '' : 'scroll-expand--static'
      } ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="scroll-expand__track">
        <div ref={stageRef} className="scroll-expand__stage">
          <div ref={frameRef} className="scroll-expand__frame">
            {media}
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {children ? (
              <div ref={overlayRef} className="scroll-expand__overlay">
                {children}
              </div>
            ) : null}
          </div>
          {enabled && frameAccents}
          {enabled && title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {enabled && scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ScrollExpand;
