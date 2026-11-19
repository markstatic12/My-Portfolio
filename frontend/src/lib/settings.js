export const SETTINGS_STORAGE_KEY = 'portfolio-settings'

export const VALID_MOTIONS = new Set(['system', 'reduced', 'off'])
export const VALID_SCROLL_MODES = new Set(['round', 'standard'])

export function getDefaultScrollExperience() {
  if (typeof window === 'undefined') return 'round'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = Boolean(
    typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData
  )
  return reduced || saveData ? 'standard' : 'round'
}

export const DEFAULT_SETTINGS = {
  crosshairEnabled: true,
  crosshairThickness: 1.5,
  crosshairGap: 6,
  motion: 'system',
  muted: false,
  volume: 0.55,
  scrollExperience: 'round',
}

let memoryFallback = null

function clampNumber(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

export function sanitizeSettings(raw) {
  const baseScroll = getDefaultScrollExperience()
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS, scrollExperience: baseScroll }
  }
  return {
    crosshairEnabled:
      typeof raw.crosshairEnabled === 'boolean'
        ? raw.crosshairEnabled
        : DEFAULT_SETTINGS.crosshairEnabled,
    crosshairThickness: clampNumber(
      raw.crosshairThickness,
      1,
      4,
      DEFAULT_SETTINGS.crosshairThickness
    ),
    crosshairGap: Math.round(
      clampNumber(raw.crosshairGap, 2, 14, DEFAULT_SETTINGS.crosshairGap)
    ),
    motion: VALID_MOTIONS.has(raw.motion) ? raw.motion : DEFAULT_SETTINGS.motion,
    muted: typeof raw.muted === 'boolean' ? raw.muted : DEFAULT_SETTINGS.muted,
    volume: clampNumber(raw.volume, 0, 1, DEFAULT_SETTINGS.volume),
    scrollExperience: VALID_SCROLL_MODES.has(raw.scrollExperience)
      ? raw.scrollExperience
      : baseScroll,
  }
}

export function loadSettings() {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) {
      return memoryFallback ?? sanitizeSettings(null)
    }
    return sanitizeSettings(JSON.parse(raw))
  } catch {
    return memoryFallback ?? sanitizeSettings(null)
  }
}

export function saveSettings(settings) {
  const clean = sanitizeSettings(settings)
  memoryFallback = clean
  if (typeof window === 'undefined') return clean
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean))
  } catch {
    // In-memory fallback already updated
  }
  return clean
}

export function applySettingsToRoot(settings) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.motion = settings.motion
  root.style.setProperty('--crosshair-thickness', `${settings.crosshairThickness}px`)
  root.style.setProperty('--crosshair-gap', `${settings.crosshairGap}px`)
}
