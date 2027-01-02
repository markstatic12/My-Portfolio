---
name: portfolio-design-system
description: Use when adding, editing, or reviewing any visual element in this portfolio: color, type, spacing, or CSS. Covers the one-light color rules, the typeface, and keycap shapes.
---

# Design system

All values live in `frontend/src/styles/tokens.css`.

## Color
- Night: `--night`, `--night-2`, `--raised`, `--line`, `--text`, `--soft`.
- `--ember`: the site's one light. Used for the email button, glows, and the scene.
- `--light`: the current project's color, set on a project, its key, and its case. Ink text sits on it, so it must hold 4.5:1 against `--ink`.
- An opened case is read on `--page` with `--page-soft` and `--page-line`.
- Two colors never blend in the scene: one goes dark before the next comes up.

## Type
Archivo only. Display is wide (`font-stretch` 118 to 125%, weight 560 to 620, tight tracking). Text is normal width. Nothing under 15px, except the small legends on drawn keys. No small capitals, no section numbers.

## Shape
- Buttons are keycaps (`.button`): `--radius`, a darker side, and they travel down.
- Text that runs over the keys gets a soft dark gradient behind it, never a box.

## Shared classes
`.button`, `.button--light`, `.button--ember`, `.text-link` in `base.css`; `.follow` and `<Typed>` in `components/Words`.
