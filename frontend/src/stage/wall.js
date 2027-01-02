// The screen wall: pieces the size of keycaps that leave the keyboard, lock
// into one screen and turn over, a wave at a time, to show the next picture.
import { DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector2, Vector3, Color } from 'three'
import { keys } from '../data/keyboard'
import { clamp01, ease, mix } from './loop'

export const COLS = 12
export const LINES = 6
export const RADIUS = 8.6

// A point of the curved screen, `out` in front of it.
export const bend = (v, x, y, out) => {
  const a = x / RADIUS
  return v.set(Math.sin(a) * (RADIUS - out), y, RADIUS - Math.cos(a) * (RADIUS - out))
}

// The same for a loose piece, which also turns to follow the curve.
export const place = (object, x, y, out) => {
  bend(object.position, x, y, out)
  object.rotation.set(0, -x / RADIUS, 0)
}

export function createWall(piece, width) {
  const n = COLS * LINES
  const cw = width / COLS
  const ch = (width * 9) / 16 / LINES
  const geometry = piece.clone()
  const info = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('aInfo', info)
  const uniforms = {
    uFront: { value: null },
    uFitFront: { value: new Vector2(1, 1) },
    uTone: { value: new Color() },
  }
  const material = new MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.34, envMapIntensity: 0.6 })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aInfo; varying vec3 vInfo; varying vec2 vAt; varying float vSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = aInfo; vAt = vec2(position.x + 0.5, 0.5 - position.z); vSide = normal.y;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uFront; uniform vec2 uFitFront; uniform vec3 uTone;
        varying vec3 vInfo; varying vec2 vAt; varying float vSide;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float face = smoothstep(0.55, 0.8, abs(vSide));
        vec2 at = vSide > 0.0 ? vAt : vec2(vAt.x, 1.0 - vAt.y);
        at = (vInfo.xy + at) / vec2(${COLS}.0, ${LINES}.0);
        vec3 pic = texture2D(uFront, (at - vec2(0.0, 1.0)) * uFitFront + vec2(0.0, 1.0)).rgb;
        totalEmissiveRadiance += pow(pic, vec3(2.2)) * face * vInfo.z * 0.92;
        totalEmissiveRadiance += uTone * (1.0 - face) * vInfo.z * 0.5;
        diffuseColor.rgb *= 1.0 - face * vInfo.z * 0.8;`)
  }
  const mesh = new InstancedMesh(geometry, material, n)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false

  // Every piece starts as one of the keys nearest its column.
  const parts = Array.from({ length: n }, (_, i) => {
    const c = i % COLS
    const l = Math.floor(i / COLS)
    const hx = (c / (COLS - 1) - 0.5) * 13.5
    const hz = 2 - (l / (LINES - 1)) * 4
    const home = keys.reduce((a, k) => (Math.hypot(k.x - hx, k.z - hz) < Math.hypot(a.x - hx, a.z - hz) ? k : a))
    const rnd = (s) => (Math.sin(i * 12.9898 + s * 78.233) * 43758.5453) % 1
    return { c, l, home, x: (c - (COLS - 1) / 2) * cw, y: (l - (LINES - 1) / 2) * ch, r: [rnd(1), rnd(2), rnd(3)] }
  })

  const matrix = new Matrix4()
  const q = new Quaternion()
  const flat = new Quaternion()
  const up = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0))
  const facing = new Quaternion()
  const spin = new Quaternion()
  const curl = new Quaternion()
  const e = new Euler()
  const at = new Vector3()
  const to = new Vector3()
  const side = new Vector3()
  const size = new Vector3()
  const foot = (-LINES / 2) * ch

  // Six ways from the keys to the screen, one for each project. Each gets the
  // tile, its eased progress k, and leaves the position in `at`.
  const ways = {
    // Thrown up in an arc, tumbling.
    toss(p, k, { arc, dir }) {
      at.y += arc * (1.1 + Math.abs(p.r[2]) * 1.9)
      at.z += arc * (1.3 + Math.abs(p.r[1]) * 2.2)
      at.x += arc * dir * (1.2 + p.r[0] * 1.4)
      spin.setFromEuler(e.set(arc * (2.2 + p.r[0] * 2), arc * p.r[1] * 2.4, arc * dir * (1.5 + p.r[2])))
    },
    // Drawn into a whirl that closes on the screen.
    whirl(p, k, { arc, dir, i }) {
      const a = dir * k * 8 + i * 0.38
      const r = arc * (3.6 + p.l * 0.35)
      at.x += Math.cos(a) * r
      at.z += Math.sin(a) * r * 0.8 + arc
      at.y += arc * (p.l - 2) * 0.35
      spin.setFromEuler(e.set(0, -a * arc * 0.9, arc * 1.2))
    },
    // Lifted off the board as one sheet that curls up like a page.
    page(p, k, { holder }) {
      const a = (1 - k) * (Math.PI / 2)
      const y = p.y - foot + ch * 0.5
      side.set(p.x * mix(1.45, 1, k), foot + y * Math.cos(a) * 1 - (1 - k) * 2.4, y * Math.sin(a) * -1.1 + (1 - k) * 2.6)
      at.copy(side).applyMatrix4(holder.matrixWorld)
      at.y = Math.max(at.y, 0.72)
      spin.setFromEuler(e.set(0, 0, 0))
    },
    // A globe that spins over the keys, then unrolls.
    globe(p, k, { dir, holder }) {
      const on = Math.min(1, k * 2)
      const off = Math.max(0, k * 2 - 1)
      const a = (p.c / COLS) * Math.PI * 2 + k * 5 * dir
      const b = ((p.l + 0.5) / LINES - 0.5) * Math.PI
      side.set(Math.cos(a) * Math.cos(b) * 2.1, Math.sin(b) * 2.1, Math.sin(a) * Math.cos(b) * 2.1).add(holder.position)
      if (off > 0) at.copy(side).lerp(to, off * off * (3 - 2 * off))
      else at.set(p.home.x, 0.42, p.home.z).lerp(side, on * on * (3 - 2 * on))
      const s = 1 - off
      spin.setFromEuler(e.set(b * on * s, (Math.PI / 2 - a) * on * s, 0))
    },
    // A flock: in from over the city in one long curve, wings beating, then
    // they land. They leave up and away over the other shoulder.
    flock(p, k, { dir, falling }) {
      const rest = 1 - k
      const away = rest * rest
      at.copy(to)
      at.x += dir * (falling ? 1 : -1) * (Math.sin(rest * 2.4) * 9 + away * 5) + p.r[0] * rest * 1.6
      at.y += Math.sin(rest * Math.PI * 1.15) * 2.6 + away * (falling ? 7 : 3.4) + p.r[1] * rest * 1.5
      at.z += falling ? away * 7 : -away * 30
      const wings = Math.min(1, rest * 3)
      const beat = Math.sin(k * 34 + p.r[2] * 6)
      at.y += beat * wings * 0.16
      spin.setFromEuler(e.set(-wings * 0.5, wings * dir * 0.45, beat * wings * 0.85))
    },
    // Falling out of the sky, lowest row first.
    rain(p, k) {
      const rest = 1 - k
      at.copy(to)
      at.y += rest * (13 + Math.abs(p.r[0]) * 5)
      at.z += rest * p.r[1] * 5
      spin.setFromEuler(e.set(rest * p.r[2] * 9, 0, rest * p.r[0] * 6))
    },
  }

  return {
    mesh,
    uniforms,
    // gather: 0 on the keyboard, 1 locked in the wall. dir: which way they
    // swing. falling: they are leaving.
    update(group, gather, dir, falling, way) {
      mesh.visible = gather > 0.001
      if (!mesh.visible) return
      parts.forEach((p, i) => {
        const wave = falling ? 1 - p.l / (LINES - 1) : p.l / (LINES - 1)
        const late = (dir > 0 ? p.c : COLS - 1 - p.c) / (COLS - 1)
        const t =
          way === 'page'
            ? clamp01(gather * 1.5 - wave * 0.42)
            : way === 'rain'
              ? clamp01(gather * 2 - wave * 0.75 - Math.abs(p.r[0]) * 0.25)
              : way === 'globe'
                ? clamp01(gather * 1.3 - late * 0.12 - Math.abs(p.r[0]) * 0.18)
                : clamp01(gather * 1.9 - late * 0.5 - wave * 0.25 - Math.abs(p.r[0]) * 0.15)
        const k = way === 'globe' ? t : way === 'rain' ? 1 - (1 - t) ** 3 : ease(t)
        // The screen is curved towards the viewer.
        bend(to, p.x, p.y, 0).applyMatrix4(group.matrixWorld)
        at.set(p.home.x + p.r[1] * 0.2, 0.42, p.home.z).lerp(to, k)
        const arc = Math.sin(Math.PI * k)
        ways[way](p, k, { arc, dir, i, falling, holder: group })
        facing.copy(group.quaternion).multiply(curl.setFromEuler(e.set(0, -p.x / RADIUS, 0))).multiply(up)
        q.copy(flat).slerp(facing, way === 'rain' || way === 'flock' ? 1 : way === 'globe' ? Math.min(1, k * 2) : k)
        q.multiply(spin)
        const big = way === 'rain' ? 1 : way === 'flock' ? Math.min(1, k * 6) : way === 'globe' ? Math.min(1, k * 2) * 0.9 + 0.1 : k
        size.set(mix(0.72, cw, big), mix(0.5, cw, big), mix(0.72, ch, big))
        matrix.compose(at, q, size)
        mesh.setMatrixAt(i, matrix)
        info.setXYZ(i, p.c, p.l, clamp01(k * 1.5 - 0.25))
      })
      mesh.instanceMatrix.needsUpdate = info.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
