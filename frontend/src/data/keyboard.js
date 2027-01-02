// The keyboard: a 60% layout, one row per line. Each key is
// [legend, KeyboardEvent.code, width]; width is 1 when left out.
const ROWS = [
  [['`', 'Backquote'], ['1', 'Digit1'], ['2', 'Digit2'], ['3', 'Digit3'], ['4', 'Digit4'], ['5', 'Digit5'], ['6', 'Digit6'], ['7', 'Digit7'], ['8', 'Digit8'], ['9', 'Digit9'], ['0', 'Digit0'], ['-', 'Minus'], ['=', 'Equal'], ['Back', 'Backspace', 2]],
  [['Tab', 'Tab', 1.5], ['Q', 'KeyQ'], ['W', 'KeyW'], ['E', 'KeyE'], ['R', 'KeyR'], ['T', 'KeyT'], ['Y', 'KeyY'], ['U', 'KeyU'], ['I', 'KeyI'], ['O', 'KeyO'], ['P', 'KeyP'], ['[', 'BracketLeft'], [']', 'BracketRight'], ['\\', 'Backslash', 1.5]],
  [['Caps', 'CapsLock', 1.75], ['A', 'KeyA'], ['S', 'KeyS'], ['D', 'KeyD'], ['F', 'KeyF'], ['G', 'KeyG'], ['H', 'KeyH'], ['J', 'KeyJ'], ['K', 'KeyK'], ['L', 'KeyL'], [';', 'Semicolon'], ["'", 'Quote'], ['Enter', 'Enter', 2.25]],
  [['Shift', 'ShiftLeft', 2.25], ['Z', 'KeyZ'], ['X', 'KeyX'], ['C', 'KeyC'], ['V', 'KeyV'], ['B', 'KeyB'], ['N', 'KeyN'], ['M', 'KeyM'], [',', 'Comma'], ['.', 'Period'], ['/', 'Slash'], ['Shift', 'ShiftRight', 2.75]],
  [['Ctrl', 'ControlLeft', 1.25], ['Win', 'MetaLeft', 1.25], ['Alt', 'AltLeft', 1.25], ['', 'Space', 6.25], ['Alt', 'AltRight', 1.25], ['Fn', 'Fn', 1.25], ['Menu', 'ContextMenu', 1.25], ['Ctrl', 'ControlRight', 1.25]],
]

// Where each skill sits. Every group gets its own stretch of keys.
const SKILL_KEYS = {
  interfaces: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'],
  design: ['KeyI', 'KeyO', 'KeyP'],
  behind: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ'],
  connected: ['KeyK', 'KeyL', 'Semicolon'],
}

export const keys = ROWS.flatMap((row, r) => {
  let x = -7.5
  return row.map(([legend, code, width = 1]) => {
    const key = { legend, code, width, x: x + width / 2, z: r - 2 }
    x += width
    return key
  })
})

export const keyAt = Object.fromEntries(keys.map((k, i) => [k.code, i]))

export const skillKey = (groupId, i) => keyAt[SKILL_KEYS[groupId][i]]

// The opening types this.
export const NAME = ['M', 'A', 'R', 'K', 'A', 'N', 'T', 'O', 'N'].map((c) => keyAt[`Key${c}`])
