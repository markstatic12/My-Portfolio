---
name: portfolio-design-system
description: Use when adding, editing, or reviewing any visual element in this portfolio — colors, typography, spacing, components, or CSS. Covers all design tokens, the lime-on-black palette, signature components, and what NOT to do.
---

# Portfolio design system

## When to use this skill
Any time you touch CSS, add a component, change a color, or review a visual change in this portfolio.

## Token file location
`frontend/src/styles/tokens.css` — the single source of truth. Never set a color, radius, font-family, or duration anywhere else.

## Color tokens (exact values)
```css
--bg:          #0a0a0a   /* canvas; most of the screen */
--surface:     #121212   /* cards */
--surface-2:   #1a1a1a   /* hover / raised */
--line:        rgba(255,255,255,0.08)    /* card borders, dividers */
--line-strong: rgba(255,255,255,0.55)   /* selection frames, dashed */
--text:        #ffffff
--text-muted:  #9a9a9a   /* minimum for readable text — passes AA on --bg */
--text-dim:    #5e5e5e   /* decorative only, never readable copy */
--accent:      #c8ff00   /* neon lime */
--accent-ink:  #0a0a0a   /* text placed ON lime */
--glow:        rgba(255,255,255,0.35)
/* Atmosphere (Home + Contact only): */
--olive-900: #0f1a05
--olive-700: #2a4707
--glass-fill: linear-gradient(145deg,rgba(255,255,255,.20),rgba(255,255,255,.04))
--glass-line: rgba(255,255,255,.18)
```

**Lime budget:** 3–5% of any screen. Use it only for: selection handles, highlighter labels, the cursor mark, focus rings, one hover state per component. Never for body text, large fills, or borders on every card.

## Typography (token names, never font-family in CSS)
```css
--font-display: 'Satoshi', system-ui, sans-serif    /* headings, wordmark */
--font-body:    'Satoshi', system-ui, sans-serif    /* body text */
--font-accent:  'Instrument Serif', Georgia, serif  /* one serif phrase on Home; OvalNotes */
--font-mono:    'Geist Mono', ui-monospace, monospace
```
- Display weight 700–800. Tracking -0.02em on large headings. Gradient fill: white top → `#9a9a9a` bottom.
- Serif italic (`--font-accent`) appears exactly ONCE on Home (the accent phrase), and inside OvalNotes. Never for headings or body.
- Scale tokens: `--text-wordmark: clamp(4rem,14vw,13rem)`, `--text-h2: clamp(1.75rem,3vw,2.5rem)`, `--text-body: clamp(0.875rem,1vw,1rem)`, `--text-label: 0.75rem`.

## Radii (four values, nothing else)
```css
--radius-card:   20px
--radius-tile:   24px   /* GlassTile */
--radius-sheet:  32px   /* Contact white sheet */
--radius-pill:   999px
--radius-handle: 2px    /* selection frame handles */
--radius-label:  3px    /* HighlighterLabel */
```

## Spacing
4px base unit. Section padding: `--space-section: clamp(24px,5vw,64px)`.

## Motion timing (use these; don't invent new values)
```css
--dur-micro:      150ms
--dur-transition: 320ms
--ease-entrance:  cubic-bezier(0.2,0.8,0.2,1)
--ease-toggle:    ease-in-out
```

## Signature components — location and rules

| Component | File | Rule |
|---|---|---|
| SelectionFrame | `src/components/SelectionFrame/` | Use only on the cover and portrait. Never on every card. |
| IdentityGlyph | `src/components/IdentityGlyph/` | The last 'o' of the wordmark. `aria-hidden`; full word via `aria-label` on the parent. |
| GlassCard | `src/components/GlassCard/` | `--glass-fill` background, `--glass-line` border, `backdrop-filter: blur(12px)`. No drop shadows. |
| HighlighterLabel | `src/components/HighlighterLabel/` | Lime bg, `--accent-ink` text, 11–12px bold, `--radius-label`. |
| PillTag | `src/components/PillTag/` | 1px outline pill with optional circular arrow. |
| Rail | `src/components/Rail/` | Footer strip; progress line fills with `--journey` CSS var. |
| OvalNote | `src/components/OvalNote/` | Outlined oval, 12–14px serif italic, slightly rotated. Max 2 per screen. |
| GlassTile | `src/components/GlassTile/` | `--glass-fill` + `--glass-line`. Used in Skills and small tool stack on Home. One lime tile per cluster. |
| Nav | `src/components/Nav/` | Exists but NOT rendered in journey mode. DesignCanvas has its own bottom toolbar. |

## DO / DON'T

**DO:**
- Use `var(--token)` for every color, radius, duration, and font-family.
- Confirm lime stays 3–5% of the screen before finishing any visual change.
- Keep the atmosphere gradient (`--olive-900` → `--olive-700`) only on Home and Contact backgrounds.
- Keep one grain overlay (`App.jsx`'s `.grain-overlay`) — do not add more.

**DON'T:**
- No hardcoded hex, rgba, or px radius outside `tokens.css`.
- No new colors without a written reason.
- No gradient washes beyond the single approved atmosphere on Home/Contact.
- No drop shadows on cards (the design system forbids them).
- No eyebrow label above every heading (small lime labels are for card labels only).
- No emoji anywhere.

## Checklist before finishing any visual change
- [ ] Every color references a `--token`, not a hex literal
- [ ] Lime appears only where it marks something selected, interactive, or labeled
- [ ] No new radii, fonts, or colors introduced without approval
- [ ] `--text-muted` or above for all readable copy
- [ ] Focus rings are 2px `--accent`, 3px offset
- [ ] Touch targets ≥ 44px
