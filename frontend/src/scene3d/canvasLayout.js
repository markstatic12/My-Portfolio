import { projects } from '../data/projectsContent';

export const FLOW_ORDER = ['about', 'skills', 'projects', 'experience', 'contact'];

export const ARTBOARDS = [
  {
    id: 'about',
    sectionIndex: 1,
    label: 'About',
    x: 0,
    y: 0,
    w: 1280,
    h: 800,
    layout: { direction: 'Row', gap: '48px', padding: '40px' },
    fill: { token: '--bg', hex: '#0a0a0a' },
    typography: ['Satoshi', 'Geist Mono'],
  },
  {
    id: 'skills',
    sectionIndex: 2,
    label: 'Skills',
    x: 1360,
    y: 120,
    w: 1280,
    h: 720,
    layout: { direction: 'Column', gap: '24px', padding: '40px' },
    fill: { token: '--bg', hex: '#0a0a0a' },
    typography: ['Satoshi', 'Geist Mono'],
  },
  {
    id: 'projects',
    sectionIndex: 3,
    label: 'Projects',
    x: 80,
    y: 960,
    w: 1040,
    h: 700,
    layout: { direction: 'Column', gap: '20px', padding: '40px' },
    fill: { token: '--bg', hex: '#0a0a0a' },
    typography: ['Satoshi', 'Geist Mono'],
    children: projects.map((p, idx) => ({
      id: `case-${p.id}`,
      projectId: p.id,
      parentId: 'projects',
      sectionIndex: 3,
      label: p.title,
      x: 1200 + idx * 1120,
      y: 1040,
      w: 1040,
      h: 700,
      layout: { direction: 'Column', gap: '16px', padding: '32px' },
      fill: { token: '--surface', hex: '#121212' },
      typography: ['Satoshi', 'Geist Mono'],
    })),
  },
  {
    id: 'experience',
    sectionIndex: 4,
    label: 'Experience',
    x: 2720,
    y: -140,
    w: 720,
    h: 1100,
    layout: { direction: 'Column', gap: '24px', padding: '40px' },
    fill: { token: '--bg', hex: '#0a0a0a' },
    typography: ['Satoshi', 'Geist Mono'],
  },
  {
    id: 'contact',
    sectionIndex: 5,
    label: 'Contact',
    x: 2480,
    y: 1160,
    w: 800,
    h: 520,
    layout: { direction: 'Column', gap: '24px', padding: '40px' },
    fill: { token: '--text', hex: '#ffffff' },
    typography: ['Satoshi', 'Geist Mono'],
  },
];

export const ALL_FRAMES = ARTBOARDS.flatMap((board) =>
  board.children ? [board, ...board.children] : [board]
);

export function getFrameById(id) {
  return ALL_FRAMES.find((f) => f.id === id) ?? null;
}

export function getCanvasBounds() {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const f of ALL_FRAMES) {
    minX = Math.min(minX, f.x);
    minY = Math.min(minY, f.y);
    maxX = Math.max(maxX, f.x + f.w);
    maxY = Math.max(maxY, f.y + f.h);
  }
  return { x: minX, y: minY, minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

export function fitRectInSafeArea(rect, safe, maxScale = 1) {
  const k = Math.min(maxScale, safe.w / rect.w, safe.h / rect.h);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    cx,
    cy,
    k,
    tx: safe.cx - cx * k,
    ty: safe.cy - cy * k,
  };
}

export function cameraToTransform(cam, safe) {
  return {
    ...cam,
    tx: safe.cx - cam.cx * cam.k,
    ty: safe.cy - cam.cy * cam.k,
  };
}

// Curved flow connectors joining About -> Skills -> Projects -> Experience -> Contact
// routed around artboards so lines stay clear.
export function getFlowConnectors() {
  const about = getFrameById('about');
  const skills = getFrameById('skills');
  const projectsFrame = getFrameById('projects');
  const experience = getFrameById('experience');
  const contact = getFrameById('contact');
  if (!about || !skills || !projectsFrame || !experience || !contact) return [];

  return [
    {
      id: 'about-skills',
      d: `M ${about.x + about.w} ${about.y + about.h * 0.52} C ${about.x + about.w + 45} ${about.y + about.h * 0.52}, ${skills.x - 45} ${skills.y + skills.h * 0.45}, ${skills.x} ${skills.y + skills.h * 0.45}`,
    },
    {
      id: 'skills-projects',
      d: `M ${skills.x + skills.w * 0.25} ${skills.y + skills.h} C ${skills.x + skills.w * 0.15} ${skills.y + skills.h + 110}, ${projectsFrame.x + projectsFrame.w * 0.65} ${projectsFrame.y - 90}, ${projectsFrame.x + projectsFrame.w * 0.5} ${projectsFrame.y}`,
    },
    {
      id: 'projects-experience',
      d: `M ${projectsFrame.x + projectsFrame.w} ${projectsFrame.y + 80} C ${projectsFrame.x + projectsFrame.w + 480} ${projectsFrame.y + 60}, ${experience.x - 180} ${experience.y + experience.h * 0.78}, ${experience.x} ${experience.y + experience.h * 0.72}`,
    },
    {
      id: 'experience-contact',
      d: `M ${experience.x + experience.w * 0.45} ${experience.y + experience.h} C ${experience.x + experience.w * 0.45} ${experience.y + experience.h + 100}, ${contact.x + contact.w * 0.5} ${contact.y - 100}, ${contact.x + contact.w * 0.5} ${contact.y}`,
    },
  ];
}
