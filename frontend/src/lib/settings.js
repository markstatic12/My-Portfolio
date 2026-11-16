export const SETTINGS_STORAGE_KEY = 'portfolio-settings'

export const ACCENT_PRESETS = [
  {
    id: 'violet',
    label: 'Violet',
    swatchDark: '#a78bfa',
    swatchLight: '#5b35d6',
    contrastDark: '7.18:1',
    contrastLight: '7.13:1',
  },
  {
    id: 'cyan',
    label: 'Cyan',
    swatchDark: '#38bdf8',
    swatchLight: '#0369a1',
    contrastDark: '9.49:1',
    contrastLight: '5.37:1',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatchDark: '#34d399',
    swatchLight: '#047857',
    contrastDark: '10.76:1',
    contrastLight: '5.02:1',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatchDark: '#fbbf24',
    swatchLight: '#92400e',
    contrastDark: '12.26:1',
    contrastLight: '6.93:1',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatchDark: '#818cf8',
    swatchLight: '#3730a3',
    contrastDark: '6.55:1',
    contrastLight: '9.87:1',
  },
]

export const VALID_ACCENTS = new Set(ACCENT_PRESETS.map((p) => p.id))
export const VALID_MOTIONS = new Set(['system', 'reduced', 'off'])

export const DEFAULT_SETTINGS = {
  accent: 'violet',
  crosshairEnabled: true,
  crosshairThickness: 1.5,
  crosshairGap: 6,
  motion: 'system',
}

let memoryFallback = { ...DEFAULT_SETTINGS }

function clampNumber(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

export function sanitizeSettings(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS }
  return {
    accent: VALID_ACCENTS.has(raw.accent) ? raw.accent : DEFAULT_SETTINGS.accent,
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
  }
}

export function loadSettings() {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return { ...memoryFallback }
    return sanitizeSettings(JSON.parse(raw))
  } catch {
    return { ...memoryFallback }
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
  root.dataset.accent = settings.accent
  root.dataset.motion = settings.motion
  root.style.setProperty('--crosshair-thickness', `${settings.crosshairThickness}px`)
  root.style.setProperty('--crosshair-gap', `${settings.crosshairGap}px`)
}
