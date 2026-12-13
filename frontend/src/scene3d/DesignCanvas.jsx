import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Briefcase, CodeXml, Folder, Mail, User } from 'lucide-react';
import LimeCursorIcon from '../components/LimeCursor/LimeCursorIcon.jsx';
import {
  getLastPointer,
  LIME_CURSOR_DEFAULT,
  LIME_CURSOR_POINTER,
  recordPointer,
} from '../components/LimeCursor/limeCursor.js';
import { travelingFrame } from '../components/TravelingFrame/travelingFrameStore.js';
import { projects as realProjects } from '../data/projectsContent.js';
import { journeyStore, useJourney } from './journeyStore.js';
import './DesignCanvas.css';

const SECTION_ICONS = {
  about: User,
  skills: CodeXml,
  projects: Folder,
  experience: Briefcase,
  contact: Mail,
};

// Per-section beat machine for the traveling selection frame. Each entry
// defines scroll-progress thresholds within that section: at 0..split the
// frame sits on `first`, from split..handoff on `second`, beyond handoff it
// jumps to the next section's lead element. The About section has two in-
// section beats (portrait -> phrase); every other section just holds its
// lead and hands off at the tail.
const FRAME_BEATS = {
  about: {
    first: { selector: '#about .about__portrait-frame', showGuides: false },
    split: 0.38,
    second: { selector: '#about .about__phrase', showGuides: true },
    handoff: 0.82,
  },
  skills: { first: { selector: '#skills .highlighter-label' }, handoff: 0.82 },
  projects: { first: { selector: '#projects .highlighter-label' }, handoff: 0.86 },
  experience: { first: { selector: '#experience .highlighter-label' }, handoff: 0.86 },
  contact: { first: { selector: '#contact .highlighter-label' }, handoff: 1 },
};

let handoffPlayed = false;

export default function DesignCanvas({ windows }) {
  const { focusedId } = useJourney();
  const [booted, setBooted] = useState(false);
  const [activeId, setActiveId] = useState(windows[0]?.id ?? 'about');
  const [clickRings, setClickRings] = useState([]);
  const [handoff, setHandoff] = useState(null);

  const rootRef = useRef(null);
  const scrollRef = useRef(null);
  const toolbarRef = useRef(null);
  const hRulerRef = useRef(null);
  const vRulerRef = useRef(null);

  const activeIndex = useMemo(
    () => Math.max(0, windows.findIndex((w) => w.id === activeId)),
    [windows, activeId],
  );

  // Boot fade + custom cursor CSS variables
  useEffect(() => {
    const root = rootRef.current;
    if (root) {
      root.style.setProperty('--dc-cursor-default', `${LIME_CURSOR_DEFAULT}, auto`);
      root.style.setProperty('--dc-cursor-pointer', `${LIME_CURSOR_POINTER}, pointer`);
    }
    const id = requestAnimationFrame(() => setBooted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Once-only ~1.4s lime cursor entry handoff
  useEffect(() => {
    if (handoffPlayed) return undefined;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const target = getLastPointer();
    if (!finePointer || reduced || !target) return undefined;

    handoffPlayed = true;
    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.5;

    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    const raf1 = requestAnimationFrame(() => {
      setHandoff({ x: startX, y: startY, tag: 'Avzeroo', fading: false });
      const raf2 = requestAnimationFrame(() => {
        setHandoff({ x: target.x, y: target.y, tag: 'Avzeroo', fading: false });
      });
      t1 = window.setTimeout(() => {
        setHandoff({ x: target.x, y: target.y, tag: 'You', fading: false });
      }, 420);
      t2 = window.setTimeout(() => {
        setHandoff((prev) => (prev ? { ...prev, fading: true } : null));
      }, 1050);
      t3 = window.setTimeout(() => {
        setHandoff(null);
      }, 1400);
      return () => cancelAnimationFrame(raf2);
    });

    return () => {
      cancelAnimationFrame(raf1);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const scrollToSection = useCallback((id) => {
    const container = scrollRef.current;
    const target = container?.querySelector(`[data-section-id="${id}"]`);
    if (target) {
      // Lead the scroll with the traveling frame so the dock icons visibly
      // "pull" the selection to the destination section's lead element.
      const beat = FRAME_BEATS[id];
      if (beat) {
        travelingFrame.setDom(beat.first.selector, {
          reason: `dock-${id}`,
          label: 'Mark',
          showCursor: true,
          showGuides: !!beat.first.showGuides,
        });
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    if (!focusedId) return;
    scrollToSection(focusedId);
  }, [focusedId, scrollToSection]);

  // Keys 1..5 jump to sections (ignored while typing in a field)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const num = Number(e.key);
      if (num >= 1 && num <= windows.length) {
        e.preventDefault();
        scrollToSection(windows[num - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [windows, scrollToSection]);

  // Recompute free area (viewport minus bottom toolbar, 48px margin) + dev centering check
  const checkFreeAreaCentering = useCallback((currentId) => {
    const root = rootRef.current;
    const scrollEl = scrollRef.current;
    if (!root || !scrollEl) return;

    const vr = root.getBoundingClientRect();
    const tr = toolbarRef.current?.getBoundingClientRect();

    const safeLeft = 48;
    const safeRight = vr.width - 48;
    const safeTop = 48;
    const safeBottom = (tr ? tr.top - vr.top : vr.height) - 48;
    const freeCenterX = (safeLeft + safeRight) / 2;

    if (import.meta.env.DEV) {
      const activeSec = scrollEl.querySelector(`[data-section-id="${currentId}"] .section-view__inner`);
      if (activeSec) {
        const sr = activeSec.getBoundingClientRect();
        const secCenterX = sr.left - vr.left + sr.width / 2;
        if (Math.abs(secCenterX - freeCenterX) > 1) {
          console.error('DesignCanvas horizontal centering drift (>1px):', {
            section: currentId,
            secCenterX,
            freeCenterX,
            delta: secCenterX - freeCenterX,
            viewport: [vr.width, vr.height],
            safe: { left: safeLeft, right: safeRight, top: safeTop, bottom: safeBottom },
          });
        }
      }
    }
  }, []);

  // Lime position cursors inside the rulers that track pointer x/y like a
  // real design tool. One raf write per pointermove, no re-render.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const hCursor = root.querySelector('.dc-ruler__cursor--h');
    const vCursor = root.querySelector('.dc-ruler__cursor--v');
    if (!hCursor || !vCursor) return undefined;
    let pending = false;
    let lx = 0;
    let ly = 0;
    const flush = () => {
      pending = false;
      hCursor.style.transform = `translate3d(${lx.toFixed(1)}px, 0, 0)`;
      vCursor.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
    };
    const onMove = (e) => {
      lx = e.clientX;
      ly = e.clientY;
      if (!pending) {
        pending = true;
        requestAnimationFrame(flush);
      }
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    return () => root.removeEventListener('pointermove', onMove);
  }, []);

  // Top & left adaptive rulers
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const renderRulers = () => {
      const step = 100;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const scrollTop = container.scrollTop;

      if (hRulerRef.current) {
        const marks = [];
        for (let x = 0; x <= w; x += step) {
          if (x >= 32 && x <= w - 32) {
            marks.push(`<span class="dc-ruler__tick" style="left:${x}px">${x}</span>`);
          }
        }
        hRulerRef.current.innerHTML = marks.join('');
      }

      if (vRulerRef.current) {
        const startY = Math.floor(scrollTop / step) * step;
        const marks = [];
        for (let y = startY; y <= scrollTop + h; y += step) {
          const py = y - scrollTop;
          if (py >= 76 && py <= h - 88) {
            marks.push(`<span class="dc-ruler__tick" style="top:${py}px">${y}</span>`);
          }
        }
        vRulerRef.current.innerHTML = marks.join('');
      }
    };

    renderRulers();
    container.addEventListener('scroll', renderRulers, { passive: true });
    window.addEventListener('resize', renderRulers, { passive: true });
    return () => {
      container.removeEventListener('scroll', renderRulers);
      window.removeEventListener('resize', renderRulers);
    };
  }, []);

  // Reveal sections smoothly on scroll
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const sections = Array.from(container.querySelectorAll('.dc__section'));
    if (!sections.length) return undefined;
    sections[0].classList.add('is-revealed');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sections.forEach((sec) => sec.classList.add('is-revealed'));
      return undefined;
    }

    const revealVisible = () => {
      const cr = container.getBoundingClientRect();
      sections.forEach((sec) => {
        const sr = sec.getBoundingClientRect();
        if (sr.top < cr.bottom && sr.bottom > cr.top) {
          sec.classList.add('is-revealed');
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { root: container, threshold: 0.01 },
    );

    sections.forEach((sec) => io.observe(sec));
    const rafId = requestAnimationFrame(revealVisible);
    container.addEventListener('scroll', revealVisible, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', revealVisible);
      io.disconnect();
    };
  }, [windows]);

  // Handle #projects and #projects/<slug> deep links
  useEffect(() => {
    const applyHash = () => {
      const raw = window.location.hash.replace(/^#/, '');
      if (raw === 'projects' || raw.startsWith('projects/')) {
        const slug = raw.startsWith('projects/') ? raw.slice('projects/'.length) : '';
        const idx = slug ? realProjects.findIndex((p) => p.id === slug) : 0;
        const safeIdx = idx >= 0 ? idx : 0;
        requestAnimationFrame(() => {
          scrollToSection('projects');
          journeyStore.setProjectIndex(safeIdx);
        });
      }
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => {
      window.removeEventListener('hashchange', applyHash);
    };
  }, [scrollToSection]);

  // Track active section, global scroll progress, and centering check
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const sync = () => {
      const sections = Array.from(container.querySelectorAll('[data-section-id]'));
      const top = container.scrollTop + 140;
      let current = windows[0]?.id ?? 'about';
      for (const sec of sections) {
        if (sec.offsetTop <= top) current = sec.dataset.sectionId;
      }
      setActiveId(current);
      journeyStore.setProjectsActive(current === 'projects');
      checkFreeAreaCentering(current);
    };

    container.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
    return () => {
      container.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [windows, checkFreeAreaCentering]);

  // Scroll up at very top exits back out of the laptop
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const onWheel = (e) => {
      if (e.deltaY < -4 && container.scrollTop <= 0) {
        journeyStore.goTo(0);
      }
    };

    container.addEventListener('wheel', onWheel, { passive: true });
    return () => container.removeEventListener('wheel', onWheel);
  }, []);

  // Drive the persistent traveling frame from DC scroll position. The frame
  // is already visible from the 3D laptop screen when we mount; we take over
  // here and keep it pinned to section targets as the user scrolls.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const pickTarget = () => {
      const sections = Array.from(container.querySelectorAll('[data-section-id]'));
      if (!sections.length) return null;
      const scrollTop = container.scrollTop;
      const viewportH = container.clientHeight;
      let current = sections[0];
      let currentIdx = 0;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= scrollTop + viewportH * 0.35) {
          current = sections[i];
          currentIdx = i;
        }
      }
      const sectionTop = current.offsetTop;
      const sectionH = current.offsetHeight;
      // Each section is roughly one viewport tall, so the 0..1 fraction here
      // tracks how far the user has scrolled through this section's own body
      // (not the window position of its bottom).
      const localProgress = Math.min(
        1,
        Math.max(0, (scrollTop - sectionTop) / Math.max(1, sectionH)),
      );
      const id = current.dataset.sectionId;
      const beat = FRAME_BEATS[id];
      if (!beat) return null;

      // Hand off to the next section's lead element toward the tail of this one.
      if (beat.handoff != null && localProgress > beat.handoff) {
        const nextIdx = currentIdx + 1;
        if (nextIdx < sections.length) {
          const nextId = sections[nextIdx].dataset.sectionId;
          const nextBeat = FRAME_BEATS[nextId];
          if (nextBeat) {
            return {
              selector: nextBeat.first.selector,
              showGuides: !!nextBeat.first.showGuides,
            };
          }
        }
      }
      if (beat.second && localProgress > beat.split) {
        return {
          selector: beat.second.selector,
          showGuides: !!beat.second.showGuides,
        };
      }
      return {
        selector: beat.first.selector,
        showGuides: !!beat.first.showGuides,
      };
    };

    const sync = () => {
      const t = pickTarget();
      if (!t) return;
      travelingFrame.setDom(t.selector, {
        reason: t.selector,
        label: 'Mark',
        showCursor: true,
        showGuides: t.showGuides,
      });
    };

    // Give the first section a frame to lay out before taking over from the
    // scene projection, otherwise the measurement can race.
    const raf = requestAnimationFrame(sync);
    container.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      cancelAnimationFrame(raf);
      container.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      travelingFrame.hide();
    };
  }, []);

  const handlePointerDown = (e) => {
    recordPointer(e.clientX, e.clientY);
    if (!window.matchMedia?.('(pointer: fine)').matches) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = `${Date.now()}-${Math.random()}`;
    setClickRings((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
    window.setTimeout(() => {
      setClickRings((prev) => prev.filter((r) => r.id !== id));
    }, 360);
  };

  return (
    <div
      ref={rootRef}
      className={`dc${booted ? ' is-booted' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={(e) => recordPointer(e.clientX, e.clientY)}
    >
      <div className="dc__splash" aria-hidden="true" />
      <div className="dc-ruler dc-ruler--h" aria-hidden="true">
        <div ref={hRulerRef} className="dc-ruler__ticks" />
        <span className="dc-ruler__cursor dc-ruler__cursor--h" />
      </div>
      <div className="dc-ruler dc-ruler--v" aria-hidden="true">
        <div ref={vRulerRef} className="dc-ruler__ticks" />
        <span className="dc-ruler__cursor dc-ruler__cursor--v" />
      </div>

      {/* Main centered scroll stage */}
      <div ref={scrollRef} className="dc__scroll">
        <div className="dc__flow">
          {windows.map((w) => (
            <div key={w.id} data-section-id={w.id} className="dc__section">
              {w.content}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom floating Figma-style glass toolbar */}
      <nav ref={toolbarRef} className="dc__toolbar dc__glass" aria-label="Sections">
        <div className="dc__toolbar-track">
          <div
            className="dc__toolbar-pill"
            style={{ transform: `translateX(${activeIndex * 48}px)` }}
            aria-hidden="true"
          />
          {windows.map((w, idx) => {
            const Icon = SECTION_ICONS[w.id] ?? User;
            const isActive = activeId === w.id;
            const shortcut = idx + 1;
            return (
              <button
                key={w.id}
                type="button"
                className={`dc__toolbar-btn${isActive ? ' is-active' : ''}`}
                aria-label={`${w.title} (shortcut ${shortcut})`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => scrollToSection(w.id)}
              >
                <Icon size={18} strokeWidth={1.75} className="dc__toolbar-icon" aria-hidden="true" />
                <span className="dc__tooltip" role="tooltip">
                  <span>{w.title}</span>
                  <kbd className="dc__tooltip-key">{shortcut}</kbd>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Click pulse rings */}
      {clickRings.map((ring) => (
        <span
          key={ring.id}
          className="dc__click-ring"
          style={{ left: ring.x, top: ring.y }}
          aria-hidden="true"
        />
      ))}

      {/* Once-only entry cursor handoff */}
      {handoff && (
        <div
          className={`dc__handoff${handoff.fading ? ' is-fading' : ''}`}
          style={{ transform: `translate3d(${handoff.x}px, ${handoff.y}px, 0)` }}
          aria-hidden="true"
        >
          <LimeCursorIcon size={24} />
          <span className="dc__handoff-tag">{handoff.tag}</span>
        </div>
      )}
    </div>
  );
}
