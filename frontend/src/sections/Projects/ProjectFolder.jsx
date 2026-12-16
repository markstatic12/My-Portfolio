import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame';
import { journeyStore, useJourney } from '../../scene3d/journeyStore';
import { buildFolderPath, tweenTabX } from './folderPath';
import './ProjectFolder.css';

const TAB_WIDTH = 100;
const TAB_HEIGHT = 34;

function padNum(index) {
  return String(index + 1).padStart(2, '0');
}

function getPrefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function ProjectSheetContent({ project, isSwapping, reducedMotion, animKey }) {
  const [hoveredThumb, setHoveredThumb] = useState(null);
  const [selectedThumb, setSelectedThumb] = useState(0);

  const slots = useMemo(() => {
    const imgs = Array.isArray(project.images) ? project.images.slice(0, 4) : [];
    if (imgs.length === 0 && project.preview?.src) {
      imgs.push(project.preview);
    }
    const targetCount = Math.max(3, imgs.length);
    return Array.from({ length: Math.min(4, targetCount) }, (_, idx) => imgs[idx] ?? null);
  }, [project.images, project.preview]);

  const activeSlotIndex = hoveredThumb !== null ? hoveredThumb : selectedThumb;
  const activeImage = slots[activeSlotIndex] ?? null;

  const decisions = useMemo(() => {
    if (!Array.isArray(project.decisions)) return [];
    return project.decisions.slice(0, 3);
  }, [project.decisions]);

  const stack = useMemo(() => {
    if (!Array.isArray(project.stack)) return [];
    return project.stack;
  }, [project.stack]);

  return (
    <div
      key={animKey}
      className={`pf-sheet-grid${isSwapping && !reducedMotion ? ' pf-sheet-grid--stagger' : ''}`}
    >
      <div className="pf-sheet-media pf-stagger-image">
        <SelectionFrame className="pf-selection-frame">
          <div className="pf-screenshot-box">
            {activeImage?.src ? (
              <img
                className="pf-screenshot-img"
                src={activeImage.src}
                alt={activeImage.alt || `${project.title} screenshot`}
                width={1280}
                height={720}
                loading="lazy"
              />
            ) : (
              <div className="pf-screenshot-missing" role="status">
                <span className="pf-screenshot-missing__tag">Content needed: screenshot</span>
              </div>
            )}
          </div>
        </SelectionFrame>

        <div className="pf-filmstrip" role="group" aria-label={`${project.title} screenshots`}>
          {slots.map((img, idx) => {
            const isSlotActive = activeSlotIndex === idx;
            const slotNum = String(idx + 1).padStart(2, '0');
            return (
              <button
                key={`${project.id}-slot-${idx}`}
                type="button"
                className={`pf-thumb${isSlotActive ? ' is-active' : ''}${img?.src ? '' : ' is-placeholder'}`}
                onClick={() => setSelectedThumb(idx)}
                onMouseEnter={() => setHoveredThumb(idx)}
                onMouseLeave={() => setHoveredThumb(null)}
                onFocus={() => setHoveredThumb(idx)}
                onBlur={() => setHoveredThumb(null)}
                aria-label={
                  img?.src
                    ? `Preview screenshot ${idx + 1} for ${project.title}`
                    : `Screenshot slot ${idx + 1} placeholder for ${project.title}`
                }
              >
                {img?.src ? (
                  <img
                    src={img.src}
                    alt=""
                    width={160}
                    height={90}
                    loading="lazy"
                  />
                ) : (
                  <span className="pf-thumb-placeholder">
                    <span className="pf-thumb-placeholder__num">{slotNum}</span>
                    <span className="pf-thumb-placeholder__label">Screenshot</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pf-sheet-info">
        <h3 className="pf-title pf-stagger-title">{project.title}</h3>

        {project.summary && (
          <p className="pf-summary pf-stagger-meta">{project.summary}</p>
        )}

        <dl className="pf-meta pf-stagger-meta">
          {project.problem && (
            <div className="pf-meta-row">
              <dt>Problem</dt>
              <dd>{project.problem}</dd>
            </div>
          )}
          {project.role && (
            <div className="pf-meta-row">
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
          )}
          {decisions.length > 0 && (
            <div className="pf-meta-row">
              <dt>Key decisions</dt>
              <dd>
                <ul className="pf-decisions">
                  {decisions.map((d) => (
                    <li key={d.title} title={d.reason ? `${d.title}: ${d.reason}` : d.title}>
                      {d.title}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {project.outcome && (
            <div className="pf-meta-row">
              <dt>Outcome</dt>
              <dd>{project.outcome}</dd>
            </div>
          )}
        </dl>

        {stack.length > 0 && (
          <ul className="pf-stack pf-stagger-chips" aria-label="Technology stack">
            {stack.map((tech) => (
              <li key={tech} className="pf-chip">
                {tech}
              </li>
            ))}
          </ul>
        )}

        {(project.links?.live || project.links?.repo) && (
          <div className="pf-links pf-stagger-links">
            {project.links.live && (
              <a
                className="pf-btn pf-btn--primary"
                href={project.links.live}
                target="_blank"
                rel="noreferrer"
              >
                <span>View project</span>
                <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </a>
            )}
            {project.links.repo && (
              <a
                className="pf-btn pf-btn--secondary"
                href={project.links.repo}
                target="_blank"
                rel="noreferrer"
              >
                <Code2 size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Repo</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectFolder({ projects }) {
  const { projectIndex, projectsActive } = useJourney();
  const safeCount = projects.length;
  const activeIndex = Math.max(0, Math.min(safeCount - 1, projectIndex));

  const baseId = useId();
  const folderRef = useRef(null);
  const stripRef = useRef(null);
  const tabRefs = useRef([]);
  const tweenCancelRef = useRef(null);
  const swapTimersRef = useRef([]);
  const swipeStartRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const [focusedTab, setFocusedTab] = useState(null);
  const [size, setSize] = useState({ width: 1080, height: 520 });
  const [tabX, setTabX] = useState(24);
  const [isTweening, setIsTweening] = useState(false);
  const [overflow, setOverflow] = useState({ has: false, left: false, right: false });

  // Outgoing / incoming sheet swap state
  const [displayedIndex, setDisplayedIndex] = useState(activeIndex);
  const [outgoingIndex, setOutgoingIndex] = useState(null);
  const [incomingPhase, setIncomingPhase] = useState('idle'); // 'idle' | 'entering'
  const [swapCount, setSwapCount] = useState(0);

  const reducedMotion = getPrefersReducedMotion();
  const effectiveFocusedTab = focusedTab ?? activeIndex;

  useEffect(() => {
    journeyStore.setProjectCount(safeCount);
  }, [safeCount]);

  // Measure folder box dimensions
  useEffect(() => {
    const el = folderRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measure overflow & edge fade state
  const syncOverflow = useCallback(() => {
    const strip = stripRef.current;
    if (!strip || safeCount <= 1) {
      setOverflow({ has: false, left: false, right: false });
      return;
    }
    const has = strip.scrollWidth > strip.clientWidth + 2;
    const left = has && strip.scrollLeft > 2;
    const right = has && strip.scrollLeft < strip.scrollWidth - strip.clientWidth - 2;
    setOverflow({ has, left, right });
  }, [safeCount]);

  useEffect(() => {
    syncOverflow();
    window.addEventListener('resize', syncOverflow, { passive: true });
    return () => window.removeEventListener('resize', syncOverflow);
  }, [syncOverflow, safeCount, size.width]);

  // Compute exact tabX relative to folderRef left edge
  const measureTabX = useCallback((idx) => {
    const folder = folderRef.current;
    const btn = tabRefs.current[idx];
    if (!folder || !btn) return 24 + idx * (TAB_WIDTH + 8);
    const fRect = folder.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    return bRect.left - fRect.left;
  }, []);

  // Scroll active tab into view (centered when possible)
  useEffect(() => {
    const strip = stripRef.current;
    const btn = tabRefs.current[activeIndex];
    if (!strip || !btn || safeCount <= 1) return;

    const targetLeft = btn.offsetLeft - (strip.clientWidth - btn.offsetWidth) / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex, safeCount, reducedMotion]);

  // Keep SVG notch locked during horizontal strip scroll when not actively tweening
  const handleStripScroll = useCallback(() => {
    syncOverflow();
    if (!isTweening) {
      setTabX(measureTabX(activeIndex));
    }
  }, [syncOverflow, isTweening, measureTabX, activeIndex]);

  // Glide notch on activeIndex change
  const prevIndexRef = useRef(activeIndex);
  const tabXRef = useRef(tabX);
  useEffect(() => {
    tabXRef.current = tabX;
  }, [tabX]);

  useEffect(() => {
    const targetX = measureTabX(activeIndex);

    if (prevIndexRef.current === activeIndex || reducedMotion) {
      prevIndexRef.current = activeIndex;
      const raf = requestAnimationFrame(() => {
        setTabX(targetX);
        setIsTweening(false);
      });
      return () => cancelAnimationFrame(raf);
    }
    prevIndexRef.current = activeIndex;

    tweenCancelRef.current?.();
    const startX = tabXRef.current;
    const raf = requestAnimationFrame(() => {
      setIsTweening(true);
      tweenCancelRef.current = tweenTabX({
        from: startX,
        to: targetX,
        duration: 420,
        onUpdate: (val) => setTabX(val),
        onComplete: () => {
          setTabX(measureTabX(activeIndex));
          setIsTweening(false);
        },
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      tweenCancelRef.current?.();
    };
  }, [activeIndex, size.width, safeCount, reducedMotion, measureTabX]);

  // Sheet swap (~700ms): outgoing slides down (240ms), incoming rises (320ms) with 80ms overlap
  useEffect(() => {
    if (displayedIndex === activeIndex) return undefined;

    swapTimersRef.current.forEach((id) => window.clearTimeout(id));
    swapTimersRef.current = [];

    if (reducedMotion) {
      const oldIdx = displayedIndex;
      const raf = requestAnimationFrame(() => {
        setOutgoingIndex(oldIdx);
        setDisplayedIndex(activeIndex);
        setIncomingPhase('entering');
        setSwapCount((c) => c + 1);
      });
      const t = window.setTimeout(() => {
        setOutgoingIndex(null);
        setIncomingPhase('idle');
      }, 130);
      swapTimersRef.current = [t];
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(t);
      };
    }

    const oldIdx = displayedIndex;
    const raf = requestAnimationFrame(() => {
      setOutgoingIndex(oldIdx);
    });

    // 80ms overlap: outgoing is 240ms, so incoming begins at 160ms
    const tIn = window.setTimeout(() => {
      setDisplayedIndex(activeIndex);
      setIncomingPhase('entering');
      setSwapCount((c) => c + 1);
    }, 160);

    const tOutDone = window.setTimeout(() => {
      setOutgoingIndex(null);
    }, 260);

    const tAllDone = window.setTimeout(() => {
      setIncomingPhase('idle');
    }, 700);

    swapTimersRef.current = [tIn, tOutDone, tAllDone];
    return () => {
      cancelAnimationFrame(raf);
      swapTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [activeIndex, displayedIndex, reducedMotion]);

  const selectProject = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(safeCount - 1, index));
      setFocusedTab(null);
      journeyStore.setProjectIndex(clamped);
      const slug = projects[clamped]?.id;
      if (slug && typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#projects/${slug}`);
      }
    },
    [safeCount, projects],
  );

  // Roving tabindex + keyboard navigation (Left/Right/Home/End move focus; Enter/Space activates)
  const handleTabKeyDown = (e, idx) => {
    let nextFocus = null;
    if (e.key === 'ArrowRight') {
      nextFocus = (idx + 1) % safeCount;
    } else if (e.key === 'ArrowLeft') {
      nextFocus = (idx - 1 + safeCount) % safeCount;
    } else if (e.key === 'Home') {
      nextFocus = 0;
    } else if (e.key === 'End') {
      nextFocus = safeCount - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectProject(idx);
      return;
    }

    if (nextFocus !== null) {
      e.preventDefault();
      setFocusedTab(nextFocus);
      tabRefs.current[nextFocus]?.focus();
    }
  };

  // Drag-to-scroll on overflowing tab strip
  const onStripPointerDown = (e) => {
    const strip = stripRef.current;
    if (!strip || !overflow.has) return;
    if (e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: strip.scrollLeft,
      moved: false,
    };
  };

  const onStripPointerMove = (e) => {
    const drag = dragStateRef.current;
    const strip = stripRef.current;
    if (!drag.active || !strip) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 4) drag.moved = true;
    strip.scrollLeft = drag.scrollLeft - dx;
  };

  const onStripPointerUp = () => {
    dragStateRef.current.active = false;
  };

  // Phone swipe left/right on sheet
  const onSheetTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onSheetTouchEnd = (e) => {
    if (!swipeStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
    const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && activeIndex < safeCount - 1) {
        selectProject(activeIndex + 1);
      } else if (dx > 0 && activeIndex > 0) {
        selectProject(activeIndex - 1);
      }
    }
  };

  const svgPath = useMemo(
    () =>
      buildFolderPath({
        width: size.width,
        height: size.height,
        tabX,
        tabW: TAB_WIDTH,
        tabH: TAB_HEIGHT,
        radius: 20,
      }),
    [size.width, size.height, tabX],
  );

  const displayedProject = projects[displayedIndex] ?? projects[0];
  const outgoingProject = outgoingIndex !== null ? projects[outgoingIndex] : null;
  const activeProject = projects[activeIndex] ?? projects[0];

  if (!activeProject) return null;

  const activeTabId = `${baseId}-tab-${activeIndex}`;
  const panelId = `${baseId}-panel`;

  return (
    <div
      ref={folderRef}
      className={`pf${projectsActive ? ' is-entered' : ''}${isTweening ? ' is-animating' : ''}`}
      data-animating={isTweening || incomingPhase !== 'idle' ? 'true' : 'false'}
    >
      {/* Decorative SVG folder body + double-edge hairline + subtle static grain */}
      <svg
        className="pf__body-svg"
        viewBox={`0 0 ${Math.max(160, Math.round(size.width))} ${Math.max(TAB_HEIGHT + 80, Math.round(size.height))}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="pf__body-path" d={svgPath} />
        <line
          className="pf__double-edge"
          x1="1"
          y1={TAB_HEIGHT + 14}
          x2={Math.max(159, Math.round(size.width) - 1)}
          y2={TAB_HEIGHT + 14}
        />
      </svg>

      {/* Top tab bar */}
      <div className={`pf__tabbar${overflow.has ? ' is-overflowing' : ''}`}>
        {overflow.has && (
          <button
            type="button"
            className={`pf__scroll-btn pf__scroll-btn--left${overflow.left ? '' : ' is-disabled'}`}
            onClick={() => stripRef.current?.scrollBy({ left: -220, behavior: reducedMotion ? 'auto' : 'smooth' })}
            disabled={!overflow.left}
            aria-label="Scroll project tabs left"
          >
            <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        )}

        <div
          ref={stripRef}
          className={`pf__tabs-strip${overflow.left ? ' fade-left' : ''}${overflow.right ? ' fade-right' : ''}`}
          role="tablist"
          aria-label="Projects"
          onScroll={handleStripScroll}
          onPointerDown={onStripPointerDown}
          onPointerMove={onStripPointerMove}
          onPointerUp={onStripPointerUp}
          onPointerCancel={onStripPointerUp}
        >
          {projects.map((project, idx) => {
            const num = padNum(idx);
            const isSelected = idx === activeIndex;
            const tabId = `${baseId}-tab-${idx}`;
            return (
              <button
                key={`${project.id}-${idx}`}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                aria-label={`Project ${num}: ${project.title}`}
                tabIndex={effectiveFocusedTab === idx ? 0 : -1}
                className={`pf__tab${isSelected ? ' is-active' : ''}`}
                style={{ '--tab-stagger': `${idx * 30}ms` }}
                onClick={() => {
                  if (dragStateRef.current.moved) {
                    dragStateRef.current.moved = false;
                    return;
                  }
                  selectProject(idx);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="pf__tab-num">{num}</span>
                <span className="pf__tab-tooltip" role="tooltip">
                  {project.title}
                </span>
              </button>
            );
          })}
        </div>

        {overflow.has && (
          <button
            type="button"
            className={`pf__scroll-btn pf__scroll-btn--right${overflow.right ? '' : ' is-disabled'}`}
            onClick={() => stripRef.current?.scrollBy({ left: 220, behavior: reducedMotion ? 'auto' : 'smooth' })}
            disabled={!overflow.right}
            aria-label="Scroll project tabs right"
          >
            <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Sheet stage */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="pf__stage"
        onTouchStart={onSheetTouchStart}
        onTouchEnd={onSheetTouchEnd}
      >
        {outgoingProject && (
          <div className="pf__sheet pf__sheet--outgoing" aria-hidden="true">
            <ProjectSheetContent
              project={outgoingProject}
              isSwapping={false}
              reducedMotion={reducedMotion}
              animKey={`out-${outgoingProject.id}`}
            />
          </div>
        )}

        <div className={`pf__sheet${incomingPhase === 'entering' ? ' pf__sheet--incoming' : ''}`}>
          <ProjectSheetContent
            project={displayedProject}
            isSwapping={incomingPhase === 'entering'}
            reducedMotion={reducedMotion}
            animKey={`in-${displayedProject.id}-${swapCount}`}
          />
        </div>
      </div>
    </div>
  );
}
