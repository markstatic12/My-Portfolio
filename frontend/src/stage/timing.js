// How long each project's screen stays up, in screens of scrolling. It has the
// page to itself: nothing else replaces it until the visitor scrolls on.
export const HOLD = 2
const LENGTH = HOLD + 0.5

export const starts = (projects) => projects.map((_, i) => 0.4 + i * LENGTH)
export const total = (projects) => starts(projects).at(-1) + HOLD + 0.4
