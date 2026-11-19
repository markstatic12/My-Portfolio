import { aboutStory } from './aboutContent'
import { contractGoals } from './goalsContent'
import { projectEpisodes } from './projectsContent'
import { skillGroups } from './skillsContent'

export const MAP_WORLD_DESKTOP = { widthVw: 260, heightVh: 360 }
export const MAP_WORLD_MOBILE = { widthVw: 180, heightVh: 360 }

export const MAP_SCROLL_DESKTOP_VH = 650
export const MAP_SCROLL_MOBILE_VH = 520

export const CAMERA_SMOOTHING_RATE = 7.5

export const MAP_ROUTE_DESKTOP = [
  [50, 50],
  [50, 120],
  [130, 120],
  [200, 190],
  [200, 260],
  [140, 300],
]

export function getMapWorld(isMobile) {
  return isMobile ? MAP_WORLD_MOBILE : MAP_WORLD_DESKTOP
}

export function getMapScrollVh(isMobile) {
  return isMobile ? MAP_SCROLL_MOBILE_VH : MAP_SCROLL_DESKTOP_VH
}

export function projectPoint(point, isMobile) {
  const [x, y] = point
  return isMobile ? [50 + (x - 50) * 0.6, y] : [x, y]
}

export function getMapRoute(isMobile) {
  return MAP_ROUTE_DESKTOP.map((pt) => projectPoint(pt, isMobile))
}

/**
 * Builds arc-length-parameterized samples along a corner-rounded polyline.
 */
export function buildSmoothedRouteSamples(points, cornerRadius = 22, totalSamples = 240) {
  if (points.length < 2) return points.map((p, i) => ({ x: p[0], y: p[1], t: i }))

  const rawPts = []
  rawPts.push(points[0])

  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    const next = points[i + 1]

    const v1x = prev[0] - curr[0]
    const v1y = prev[1] - curr[1]
    const len1 = Math.hypot(v1x, v1y) || 1

    const v2x = next[0] - curr[0]
    const v2y = next[1] - curr[1]
    const len2 = Math.hypot(v2x, v2y) || 1

    const r = Math.min(cornerRadius, len1 * 0.42, len2 * 0.42)
    const pIn = [curr[0] + (v1x / len1) * r, curr[1] + (v1y / len1) * r]
    const pOut = [curr[0] + (v2x / len2) * r, curr[1] + (v2y / len2) * r]

    const arcSteps = 12
    for (let s = 0; s <= arcSteps; s += 1) {
      const u = s / arcSteps
      const inv = 1 - u
      const bx = inv * inv * pIn[0] + 2 * inv * u * curr[0] + u * u * pOut[0]
      const by = inv * inv * pIn[1] + 2 * inv * u * curr[1] + u * u * pOut[1]
      rawPts.push([bx, by])
    }
  }

  rawPts.push(points[points.length - 1])

  // Subdivide into dense uniform arc-length samples
  const cumLen = [0]
  for (let i = 1; i < rawPts.length; i += 1) {
    const d = Math.hypot(rawPts[i][0] - rawPts[i - 1][0], rawPts[i][1] - rawPts[i - 1][1])
    cumLen.push(cumLen[i - 1] + d)
  }
  const totalLen = cumLen[cumLen.length - 1] || 1

  const samples = []
  let seg = 0
  for (let i = 0; i <= totalSamples; i += 1) {
    const targetDist = (i / totalSamples) * totalLen
    while (seg < cumLen.length - 2 && cumLen[seg + 1] < targetDist) {
      seg += 1
    }
    const segStart = cumLen[seg]
    const segEnd = cumLen[seg + 1]
    const ratio = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0
    const x = rawPts[seg][0] + (rawPts[seg + 1][0] - rawPts[seg][0]) * ratio
    const y = rawPts[seg][1] + (rawPts[seg + 1][1] - rawPts[seg][1]) * ratio
    samples.push({ x, y, t: i / totalSamples })
  }

  return samples
}

export function evaluateRoute(samples, progress) {
  if (!samples.length) return [50, 50]
  const clamped = Math.max(0, Math.min(1, progress))
  const exact = clamped * (samples.length - 1)
  const idx = Math.floor(exact)
  const nextIdx = Math.min(samples.length - 1, idx + 1)
  const frac = exact - idx
  const a = samples[idx]
  const b = samples[nextIdx]
  return [a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac]
}

export function findClosestRouteProgress(samples, targetPoint) {
  if (!samples.length) return 0
  let bestDist = Infinity
  let bestT = 0
  const [tx, ty] = targetPoint
  for (let i = 0; i < samples.length; i += 1) {
    const dx = samples[i].x - tx
    const dy = samples[i].y - ty
    const d = dx * dx + dy * dy
    if (d < bestDist) {
      bestDist = d
      bestT = samples[i].t
    }
  }
  return bestT
}

const publishedEpisodes = projectEpisodes.filter((ep) => ep.status === 'published')
const publishedGoals = contractGoals.filter((g) => g.status === 'published')

function buildMatchCards() {
  if (publishedEpisodes.length === 0) return []
  return publishedEpisodes.map((ep, index) => {
    const baseT = publishedEpisodes.length === 1 ? 0 : index / publishedEpisodes.length
    const baseX = 130 + 70 * (0.25 + baseT * 0.5)
    const baseY = 120 + 70 * (0.25 + baseT * 0.5)
    const side = index % 2 === 0 ? 1 : -1
    const coords = index === 0 ? [182, 136] : [baseX + side * 16, baseY - side * 14]
    return {
      id: `match-${ep.slug}`,
      kind: 'match',
      episodeSlug: ep.slug,
      stack: ep.stack,
      hash: index === 0 ? '#matches' : `#episode-${ep.slug}`,
      navLabel: index === 0 ? 'Projects' : null,
      tag: ep.episodeLabel,
      title: ep.title,
      summary: ep.summary,
      desktopCoords: coords,
      hasModal: true,
    }
  })
}

export const MAP_CARDS_DESKTOP = [
  {
    id: 'about',
    kind: 'about',
    hash: '#about',
    navLabel: 'About',
    tag: 'Player card',
    title: 'About',
    summary: aboutStory[0],
    desktopCoords: [64, 90],
    hasModal: true,
  },
  {
    id: 'armory',
    kind: 'armory',
    hash: '#armory',
    navLabel: 'Skills',
    tag: 'Loadout',
    title: 'Armory',
    summary: `${skillGroups.map((g) => g.title).join(', ')} — core frontend, design, and backend stack.`,
    desktopCoords: [92, 104],
    hasModal: true,
  },
  ...buildMatchCards(),
  {
    id: 'contracts',
    kind: 'contracts',
    hash: '#contracts',
    navLabel: 'Goals',
    tag: 'Contracts',
    title: 'Contracts',
    summary: publishedGoals[0]?.detail ?? 'Active engineering and internship goals.',
    desktopCoords: [184, 226],
    hasModal: true,
  },
  {
    id: 'party-invite',
    kind: 'contact',
    hash: '#contact',
    navLabel: 'Contact',
    tag: 'Party invite',
    title: 'Contact',
    summary: 'Open for frontend and UI/UX internship opportunities.',
    desktopCoords: [158, 262],
    hasModal: false,
  },
]

export function getMapCards(isMobile) {
  const route = getMapRoute(isMobile)
  const samples = buildSmoothedRouteSamples(route)
  return MAP_CARDS_DESKTOP.map((card) => {
    const coords = projectPoint(card.desktopCoords, isMobile)
    const progress = findClosestRouteProgress(samples, coords)
    return {
      ...card,
      coords,
      progress,
    }
  })
}
