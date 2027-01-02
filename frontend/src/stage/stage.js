// The whole page is one camera move over one keyboard. This file says where
// the camera is, how the keys glow and what the wall shows at every point of
// the scroll. One unit is one key.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RectAreaLight,
  Scene,
  ShaderMaterial,
  Vector3,
  VideoTexture,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { certificates } from '../data/certificatesContent'
import { NAME, keyAt, keys, skillKey } from '../data/keyboard'
import { work } from '../data/light'
import { toolGroups } from '../data/toolsContent'
import { createBoard } from './board'
import { bus } from './bus'
import { createCity } from './city'
import { createFinish } from './finish'
import { curve } from './glide'
import { clamp01, ease, easeOut, frame, mix, onFrame, pageTop, smooth, span } from './loop'
import { Picture, dropPictures, picture } from './picture'
import { click, lock as lockSound } from './sound'
import { createSpill } from './spill'
import { HOLD } from './timing'
import { RADIUS, createWall, place } from './wall'

const EMBER = new Color('#ff5210')
const WALL_W = 7.3
const WALL_AT = new Vector3(0, 3.5, -1.2)
const SWING = [-0.34, 0.3, -0.26, 0.34, -0.28, 0.24]
const WAYS = ['toss', 'whirl', 'page', 'globe', 'flock', 'rain']
// The opening, in seconds: keys land, then the name is typed.
const LAND = 0.75
const TYPE = 1.85
const BEAT = 0.115
const CODES = { ' ': 'Space', '.': 'Period', ',': 'Comma', '/': 'Slash', '-': 'Minus' }

// A studio for the keys to reflect: one long soft light and two small ones.
function studio(renderer) {
  const s = new Scene()
  const panel = (w, h, x, y, z, color, power) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(22, 2.2, 0, 9, -9, '#ffe9dc', 3.2)
  panel(5, 9, -14, 4, 2, '#ff7a3c', 1.1)
  panel(4, 9, 14, 5, 0, '#a9c8ff', 0.7)
  panel(30, 30, 0, -12, 0, '#050506', 1)
  const make = new PMREMGenerator(renderer)
  const map = make.fromScene(s, 0.015).texture
  make.dispose()
  return map
}

export async function createStage(canvas) {
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  const small = window.innerWidth < 800
  renderer.setClearColor(0x000000, 1)
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 120)
  const finish = createFinish(renderer, { taps: small ? 14 : 20, samples: 4 })
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  RectAreaLightUniformsLib.init()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.55

  const [gltf] = await Promise.all([
    new GLTFLoader().loadAsync('/stage/keyboard.glb'),
    document.fonts.load('600 60px "Archivo Variable"', 'ABC').catch(() => {}),
  ])
  const models = {}
  const offsets = {}
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return
    models[o.name] = o.geometry
    offsets[o.name] = o.position.x
  })
  const board = createBoard(models, anisotropy)
  scene.add(board.group)
  const city = createCity(board.legends, small)
  scene.add(city.group)

  // --- The name ---
  // Bone white, lit from below by the keys.
  const bone = new MeshStandardMaterial({ color: 0xd8d4cf, roughness: 0.5, envMapIntensity: 0.5 })
  const under = { uUnder: { value: new Color() } }
  bone.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, under)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vH; varying float vFront;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = (modelMatrix * vec4(position, 1.0)).y; vFront = normal.z;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uUnder; varying float vH; varying float vFront;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float front = smoothstep(0.5, 0.95, vFront);
        float up = exp(-max(vH - 0.35, 0.0) * 1.7);
        totalEmissiveRadiance += front * (vec3(0.8, 0.775, 0.75) * mix(1.0, 0.05, up) + uUnder * up * 0.95);`)
  }
  const letters = NAME.map((_, i) => {
    const m = new Mesh(models[`letter_${i}`], bone)
    scene.add(m)
    return { m, x: offsets[`letter_${i}`], second: i > 3 }
  })

  // --- The dark behind: one soft glow low on the horizon ---
  const sky = new Mesh(
    new PlaneGeometry(150, 70),
    new ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: { uColor: { value: new Color() }, uPower: { value: 1 }, uAt: { value: new Vector3() } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: /* glsl */ `varying vec2 vP; uniform vec3 uColor; uniform float uPower; uniform vec3 uAt;
        void main(){ vec2 p = (vP - uAt.xy) / vec2(44.0, 8.5); float d = dot(p, p);
          float g = exp(-d * 1.1) * 0.16 + exp(-d * 5.0) * 0.55;
          gl_FragColor = vec4(uColor * g * uPower + vec3(0.0016, 0.0016, 0.002), 1.0); }`,
    }),
  )
  sky.position.set(0, 3, -52)
  sky.renderOrder = -10
  scene.add(sky)

  // --- Lights ---
  // One broad light does two jobs: the glow from behind the keyboard, and the
  // shine of the screen wall on the keys while a project is up.
  const glow = new RectAreaLight(0xffffff, 0, 16, 3)
  const BEHIND = { at: new Vector3(0, 2.4, -7.5), to: new Vector3(0, 0.4, 1) }
  const wallLight = { color: new Color(), at: new Vector3(), to: new Vector3() }
  const fill = new DirectionalLight(0xfff1e6, 0)
  fill.position.set(-3, 9, 9)
  scene.add(glow, fill)

  // --- Sparks in the air ---
  const count = small ? 70 : 150
  const dust = new Float32Array(count * 3)
  for (let i = 0; i < count * 3; i++) dust[i] = Math.abs((Math.sin(i * 91.7) * 43758.5) % 1)
  const dustGeo = new BufferGeometry()
  dustGeo.setAttribute('position', new BufferAttribute(dust, 3))
  const sparks = new Points(
    dustGeo,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new Color() }, uSize: { value: 1 } },
      vertexShader: /* glsl */ `uniform float uTime; uniform float uSize; varying float vA;
        void main(){ float t = fract(position.y + uTime * (0.012 + position.x * 0.02));
          vec3 p = vec3((position.x - 0.5) * 20.0 + sin(uTime * 0.3 + position.z * 30.0) * 0.5, t * 7.0 - 0.2, (position.z - 0.55) * 12.0);
          vec4 v = viewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.5, t) * (0.35 + 0.65 * abs(sin(uTime * 0.8 + position.x * 40.0)));
          gl_Position = projectionMatrix * v; gl_PointSize = uSize * (1.2 + position.z * 2.2) * 10.0 / max(1.0, -v.z); }`,
      fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor * smoothstep(0.5, 0.0, d) * vA * 1.6, 1.0); }',
    }),
  )
  sparks.frustumCulled = false
  scene.add(sparks)

  // --- Projects ---
  const video = document.createElement('video')
  Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none' })
  const film = new VideoTexture(video)
  film.minFilter = film.magFilter = LinearFilter
  film.generateMipmaps = false
  const walls = [0, 1].map(() => {
    const wall = createWall(models.piece, WALL_W)
    const holder = new Group()
    scene.add(holder, wall.mesh)
    const face = new Picture(null, { width: WALL_W * 0.997, height: ((WALL_W * 9) / 16) * 0.997, radius: 0.05 })
    face.position.z = (WALL_W / 12) * 0.17 + 0.03
    face.u.uBend.value = RADIUS
    face.renderOrder = 5
    face.visible = false
    holder.add(face)
    return { ...wall, holder, face }
  })
  const spill = createSpill(renderer, WALL_W, place, small)
  scene.add(spill.mesh)
  city.uniforms.uScreen.value = spill.texture
  const sets = work.map((project, k) => ({
    project,
    k,
    light: new Color(project.light),
    still: project.pitch?.poster ?? project.preview.src,
    tone: new Color(project.light).toArray(),
    entry: null,
  }))
  const load = (set) => (set.entry ??= picture(set.still, anisotropy))
  load(sets[0])

  let playing = null
  let wait = 0
  const play = (set) => {
    const id = set?.project.pitch ? set.project.id : null
    if (playing === id) return
    playing = id
    wait = 0
    video.pause()
    // Nothing may still point at the old film once its source is gone.
    walls.forEach((w) => {
      const still = w.face.u.uMap.value
      if (w.uniforms.uFront.value === film) w.uniforms.uFront.value = still
      w.face.u.uVideo.value = still
    })
    if (id) video.src = set.project.pitch.video
  }

  // --- Certificates ---
  const papers = certificates
    .filter((c) => !c.placeholder)
    .map((c) => {
      const entry = { src: c.image, got: null }
      const mesh = new Picture(null, { width: 3.3, height: 3.3 * (1236 / 1600), radius: 0.05, light: EMBER })
      mesh.visible = false
      mesh.renderOrder = 4
      scene.add(mesh)
      return { mesh, entry }
    })

  // --- Where each part of the page sits ---
  const at = {}
  let quality = 1
  const measure = () => {
    const H = window.innerHeight
    for (const name of ['lines', 'work', 'skills', 'certificates', 'about', 'contact']) {
      const el = document.querySelector(`[data-scene="${name}"]`)
      if (el) at[name] = { top: pageTop(el), h: el.offsetHeight }
    }
    document.querySelectorAll('[data-project]').forEach((el, i) => (sets[i].start = at.work.top + Number(el.dataset.project) * H))
    const w = document.documentElement.clientWidth
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6)
    const k = Math.min(1, Math.sqrt(((small ? 1.3e6 : 2.9e6) * quality) / (w * canvas.clientHeight * dpr * dpr))) * dpr
    const pw = Math.round(w * k)
    const ph = Math.round(canvas.clientHeight * k)
    renderer.setSize(pw, ph, false)
    finish.resize(pw, ph)
    camera.aspect = pw / ph
    sparks.material.uniforms.uSize.value = ph / 900
    route = plan().sort((a, b) => a.y - b.y)
    glide = curve(route, channels)
  }

  // --- The camera's route ---
  // p: position, l: what it looks at, f: field of view, d: focus distance,
  // b: how strongly the rest blurs, c: colour, g: key glow, s: sky glow,
  // w: light from behind.
  let route = []
  const last = keys[keyAt.Enter]
  const centre = (group) => {
    const list = group.tools.map((_, i) => keys[skillKey(group.id, i)])
    return [list.reduce((a, k) => a + k.x, 0) / list.length, list[0].z]
  }
  function plan() {
    const H = window.innerHeight
    const phone = document.documentElement.clientWidth < 800
    const r = []
    // v: the city's shape (hills, waves, bars), m: searchlights, n: its light.
    const add = (y, p, l, more) => r.push({ y, p, l, f: phone ? 52 : 32, d: 10, b: 14, c: EMBER, g: 0.3, s: 0.7, w: 5, v: [1, 0, 0], m: 0.1, n: 1, ...more })
    const hero = phone
      ? { p: [0, 4.7, 9.4], l: [0, 1.5, -3], f: 52, d: 13.4 }
      : { p: [0, 4.3, 10.1], l: [0, 1.9, -2.4], f: 34, d: 13.6 }
    add(0, hero.p, hero.l, { f: hero.f, d: hero.d, g: 0.6, s: 1, w: 1.3, b: 22, v: [1, 0, 0], m: 0.16 })
    add(H * 0.12, hero.p, hero.l, { f: hero.f, d: hero.d, g: 0.6, s: 1, w: 1.3, b: 22, v: [1, 0, 0], m: 0.16 })
    const a = at.lines.top
    add(a - H * 0.1, [-8.6, 3.1, 7.6], [-1.6, 1.25, -2.2], { d: 9.5, g: 0.75, s: 0.45, w: 1.9, b: 20, f: phone ? 50 : 34, v: [0.7, 0.9, 0], m: 0.05 })
    add(a + at.lines.h - H * 1.35, [2.6, 2.1, 8.4], [0.2, 1.5, -2.4], { d: 9.5, g: 0.75, s: 0.45, w: 1.9, b: 20, f: phone ? 50 : 34, v: [0.5, 1.3, 0], m: 0.05 })
    sets.forEach((s, k) => {
      const swing = SWING[k]
      const end = s.start + H * HOLD
      const shot = (turn, dist) => {
        const ang = swing + turn
        const shift = phone ? 0 : -2.35
        const x = Math.cos(ang) * shift
        const z = -Math.sin(ang) * shift
        return [
          [x + Math.sin(ang) * dist, phone ? 3.3 : 3.5, WALL_AT.z + z + Math.cos(ang) * dist],
          [x, phone ? 1.75 : 2.75, WALL_AT.z + z],
        ]
      }
      const dist = phone ? 14.4 : 14.9
      const look = { c: s.light, g: 0.34, s: 0.34, w: 1.2, d: dist, b: 24, f: phone ? 57 : 32, v: [0.35, 0, 1], m: 0.05, n: 0.7 }
      if (k > 0) {
        const side = Math.sign(swing)
        add(s.start - H * 0.3, [side * 3.4, 2.1, 8.2], [side * -1.2, 1.5, -1.5], { ...look, g: 0.8, s: 0.6, d: 9, b: 18, v: [0.6, 0.6, 0.6], m: 0.14, n: 1.2 })
      }
      const [p0, l0] = shot(0.07 * Math.sign(-swing), dist)
      add(s.start + H * 0.12, p0, l0, look)
      const [p1, l1] = shot(-0.1 * Math.sign(-swing), dist - 0.5)
      add(end, p1, l1, { ...look, d: dist - 0.5 })
    })
    const sk = at.skills.top
    // Up over the roofs before coming down on the keys.
    add(sk - H * 0.5, [0, 11, 15], [0, 0, -9], { d: 18, g: 0.5, s: 0.8, w: 1.2, b: 10, f: phone ? 54 : 38, v: [0.8, 1, 0], m: 0.16, n: 1.3 })
    const part = (at.skills.h - H) / toolGroups.length
    toolGroups.forEach((group, i) => {
      const [x, z] = centre(group)
      const wide = group.tools.length > 4
      const shift = phone ? 0 : wide ? -2.6 : -1.8
      const up = phone ? (wide ? 9.4 : 5.4) : wide ? 7.3 : 4.9
      const view = [[x + shift, up, z + up * 0.66 + (phone ? 0.6 : 0)], [x + shift, 0.5, z + (phone ? 1.5 : 0.15)], { d: up * 1.16, b: 12, g: 0.1, s: 0.05, w: 2, f: phone ? 48 : 34 }]
      add(sk + part * i + H * (i ? 0.16 : -0.1), ...view)
      add(sk + part * (i + 1) - H * 0.16, ...view)
    })
    const ce = at.certificates.top
    add(ce - H * 0.5, [9, 7.5, 11], [-2, 1.2, -9], { d: 16, g: 0.5, s: 0.8, w: 1.2, b: 12, f: phone ? 54 : 36, v: [1, 0.7, 0], m: 0.16, n: 1.3 })
    add(ce - H * 0.1, phone ? [0, 4.4, 11.3] : [0.8, 3.7, 9.9], phone ? [0, 2.0, -3] : [0, 1.75, -3], { d: phone ? 14.6 : 13.5, g: 0.55, s: 0.75, w: 1.2, b: 20, f: phone ? 52 : 34, v: [1.2, 0, 0], m: 0.12 })
    add(ce + at.certificates.h - H * 1.05, phone ? [0, 4.2, 10.9] : [-0.8, 3.5, 9.5], phone ? [0, 2.0, -3] : [0, 1.75, -3], { d: phone ? 14.2 : 13.1, g: 0.55, s: 0.75, w: 1.2, b: 20, f: phone ? 52 : 34, v: [1.2, 0, 0], m: 0.12 })
    const ab = at.about.top
    add(ab, [-10.2, 3.5, 4.8], [-2.2, 0.4, -2.2], { d: 8.5, g: 0.62, s: 0.4, w: 1.5, b: 24, f: 38, v: [0.5, 1.5, 0], m: 0.06 })
    add(ab + at.about.h - H, [-7.6, 3.2, 7.2], [-0.6, 0.5, -2.2], { d: 9.5, g: 0.55, s: 0.4, w: 1.5, b: 24, f: 38, v: [0.5, 1.5, 0], m: 0.06 })
    const co = at.contact.top + at.contact.h - H
    add(co - H * 0.62, [-7, 9, 13], [1, 0.4, -9], { d: 17, g: 0.5, s: 0.9, w: 1.2, b: 10, f: phone ? 54 : 38, v: [1.3, 0.8, 0], m: 0.2, n: 1.4 })
    if (phone) add(co, [last.x - 0.1, 5.2, last.z + 4.3], [last.x - 0.1, 1.75, last.z + 0.1], { d: 5.2, g: 0.28, s: 0.3, w: 1.3, b: 16, f: 46, v: [1.3, 0, 0], m: 0.1 })
    else add(co, [last.x - 2.9, 3.0, last.z + 5.0], [last.x - 1.75, 0.95, last.z - 0.2], { d: 5.6, g: 0.28, s: 0.5, w: 1.3, b: 18, f: 34, v: [1.3, 0, 0], m: 0.16 })
    return r
  }

  const view = { p: new Vector3(), l: new Vector3(), v: new Vector3(), c: new Color() }
  const va = new Vector3()
  const SINGLE = ['f', 'd', 'b', 'g', 's', 'w', 'm', 'n']
  const channels = [0, 1, 2].flatMap((i) => [(r) => r.p[i], (r) => r.l[i], (r) => r.v[i]]).concat(SINGLE.map((n) => (r) => r[n]))
  let glide = null
  function follow(y) {
    const { i, t, out } = glide(y)
    view.p.set(out[0], out[3], out[6])
    view.l.set(out[1], out[4], out[7])
    view.v.set(out[2], out[5], out[8])
    SINGLE.forEach((n, k) => (view[n] = out[9 + k]))
    // One colour goes down before the next comes up, so they never mix to mud.
    const a = route[i]
    const b = route[i + 1]
    const turn = a.c === b.c ? 0 : span(t, 0.3, 0.7)
    view.c.copy(turn < 0.5 ? a.c : b.c)
    const dim = 1 - 0.92 * Math.sin(Math.PI * turn)
    for (const n of ['g', 's', 'w', 'm', 'n']) view[n] *= dim
  }

  // --- Light that runs out from a key ---
  const rings = []
  const tint = new Color()
  const ring = (x, z, force = 1) => {
    rings.push({ x, z, t: 0, force })
    if (rings.length > 9) rings.shift()
  }
  const strike = (i, force = 1) => {
    if (!keys[i]) return
    board.press(i, force * 1.35)
    ring(keys[i].x, keys[i].z, force)
  }

  const onKey = (e) => {
    if (document.querySelector('dialog[open]')) return
    const i = keyAt[e.code]
    if (i === undefined) return
    board.state[i].held = e.type === 'keydown' ? 1 : 0
    if (e.type === 'keydown' && !e.repeat) {
      ring(keys[i].x, keys[i].z, 1.5)
      click()
    }
  }
  const ray = new Vector3()
  const keyUnder = (e) => {
    ray.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2, 0.5).unproject(camera).sub(camera.position)
    const t = (0.55 - camera.position.y) / ray.y
    if (!(t > 0)) return -1
    const x = camera.position.x + ray.x * t
    const z = camera.position.z + ray.z * t
    return keys.findIndex((k) => Math.abs(x - k.x) < k.width / 2 && Math.abs(z - k.z) < 0.5)
  }
  const onTap = (e) => {
    if (e.target.closest('a, button, dialog, video, input')) return
    const i = keyUnder(e)
    if (i < 0) return
    strike(i, 1.4)
    click()
  }
  // The keys under the pointer lift towards it.
  const pointer = { clientX: -1, clientY: -1, at: -1 }
  const onMove = (e) => {
    pointer.clientX = e.clientX
    pointer.clientY = e.clientY
  }
  const hovers = window.matchMedia('(hover: hover)').matches
  if (hovers) window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKey)
  window.addEventListener('pointerdown', onTap)

  const state = { clock: -1, typed: 0, locked: -1, group: -1, speed: 0, y: 0, lit: 0, flash: 0, show: 0, holder: null }

  // The name rises as it is typed. Scrolling sends it past the camera.
  function name(y, phone) {
    const H = frame.h
    const go = span(y, H * 0.06, at.lines.top - H * 0.12)
    const t = state.clock
    while (!frame.paused && state.typed < NAME.length && t > TYPE + state.typed * BEAT) strike(NAME[state.typed++], 0.9)
    const s = phone ? Math.min(2.5, 4.35 * camera.aspect) : 3.15
    letters.forEach((l, i) => {
      const k = frame.paused ? 1 : easeOut(span(t, TYPE + 0.04 + i * BEAT, TYPE + 0.95 + i * BEAT))
      const late = ((i * 5) % 9) / 9
      const out = clamp01(go * 1.55 - late * 0.55)
      const fly = out * out * (1.6 - 0.6 * out)
      const x = (-1.33 + l.x) * s
      const base = l.second ? 0.3 : 0.3 + 0.64 * s
      l.m.visible = k > 0 && out < 1
      l.m.scale.setScalar(s)
      l.m.position.set(x * (1 + fly * 1.5) - fly * 2.4, mix(-3.6, base, k) + fly * (l.second ? 1.2 : 3.4), (l.second ? -3.5 : -4.1) + fly * 17)
      l.m.rotation.set(mix(-1.1, 0, k) - fly * (1.2 + late * 1.6), mix(0.5, 0, k) * (i % 2 ? 1 : -1) + frame.px * 0.02 + fly * (i % 2 ? 1.1 : -1.3), fly * (late - 0.5) * 1.8)
    })
  }

  // How the keys themselves stand: falling into place, adrift, in a swell, or
  // bowing around Enter.
  let adrift = 0
  function pose(y) {
    const H = frame.h
    const t = frame.t
    const lines = at.lines
    const float = smooth(span(y, lines.top - H * 0.75, lines.top + H * 0.15)) * (1 - smooth(span(y, lines.top + lines.h - H * 1.5, lines.top + lines.h - H * 0.95)))
    const swell = smooth(span(y, at.about.top - H * 0.9, at.about.top - H * 0.1)) * (1 - smooth(span(y, at.about.top + at.about.h - H * 1.2, at.about.top + at.about.h - H * 0.5)))
    const bow = smooth(span(y, at.contact.top - H * 0.2, at.contact.top + at.contact.h - H * 1.05))
    const near = hovers && !frame.paused && state.clock > TYPE ? keyUnder(pointer) : -1
    pointer.at = near
    board.state.forEach((s, i) => {
      const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
      const q = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1
      let up = 0
      s.rx = s.rz = 0
      s.x = keys[i].x
      if (state.clock < LAND + 1.3 && !frame.paused) {
        const land = LAND + Math.hypot(s.x, s.z * 1.5) * 0.085 + r * 0.12
        const p = span(state.clock, land - 0.6, land)
        up += 24 * (1 - p * p) + (p <= 0 ? 60 : 0)
        s.rx = (1 - p) * (r - 0.5) * 7
        s.rz = (1 - p) * (q - 0.5) * 7
        if (p >= 1 && !s.down) {
          s.down = true
          board.press(i, 1.1)
          if (i % 6 === 0) ring(s.x, s.z, 0.45)
        }
      }
      if (float > 0) {
        up += float * (0.25 + r * r * 2.5 + Math.sin(t * 0.7 + q * 9) * 0.1)
        s.x += float * (q - 0.5) * 0.5
        s.rx += float * Math.sin(t * 0.33 + r * 20 + y * 0.0012) * 0.5
        s.rz += float * Math.sin(t * 0.27 + q * 20 + y * 0.001) * 0.5
      }
      if (swell > 0) {
        const a = s.x * 0.62 - t * 1.15 + s.z * 0.45 - y * 0.0025
        up += swell * (Math.sin(a) * 0.34 + 0.2)
        s.rz += swell * Math.cos(a) * 0.2
      }
      if (bow > 0) up += i === keyAt.Enter ? bow * 0.4 : -bow * Math.max(0, 0.34 - Math.hypot(s.x - last.x, s.z - last.z) * 0.02)
      // While the legends change, each cap jumps and turns over once.
      const half = Math.sin(Math.PI * clamp01(s.named))
      if (half > 0.01) {
        up += half * (0.55 + r * 0.5)
        s.rx += s.named * Math.PI * 2
      }
      if (near >= 0 && float < 0.3) up += Math.exp(-((s.x - keys[near].x) ** 2 + (s.z - keys[near].z) ** 2) * 1.1) * 0.16
      s.y = up
    })
    const landed = frame.paused ? 1 : span(state.clock, LAND, LAND + 1)
    adrift = float
    board.setPlate((0.35 + 0.65 * landed) * (1 - float * 0.85))
  }

  function projects(y) {
    const H = frame.h
    let on = null
    let lit = 0
    let show = null
    let soon = null
    walls.forEach((w) => (w.used = false))
    sets.forEach((set) => {
      const u = (y - set.start) / H
      if (u < -1.8 || u > HOLD + 0.5) return
      load(set)
      // The next film starts loading well before its screen appears.
      if (u < 0) soon ??= set
      const gather = clamp01(Math.min(span(u, -0.52, 0.1), 1 - span(u, HOLD, HOLD + 0.48)))
      if (gather <= 0) return
      const wall = walls[set.k % 2]
      wall.used = true
      const swing = SWING[set.k]
      wall.holder.position.copy(WALL_AT)
      wall.holder.position.y += Math.sin(frame.t * 0.5) * 0.03
      wall.holder.rotation.set(frame.py * 0.025, swing * 0.72 + frame.px * 0.05, 0)
      wall.holder.updateMatrixWorld()
      const here = set.entry
      const wide = here.ready ? here.tex.image.width / here.tex.image.height / (16 / 9) : 1
      wall.uniforms.uFront.value = here.tex
      wall.uniforms.uFitFront.value.set(wide > 1 ? 1 / wide : 1, wide < 1 ? wide : 1)
      wall.uniforms.uTone.value.copy(set.light)

      const shut = gather >= 1
      const filmed = playing === set.project.id && video.readyState >= 2 && video.videoWidth > 0
      if (filmed) {
        wall.uniforms.uFront.value = film
        wall.uniforms.uFitFront.value.set(1, 1)
      }
      const f = wall.face
      f.u.uMap.value = here.tex
      f.u.uCut.value.set(0, 0, wide > 1 ? 1 / wide : 1, 1)
      f.u.uVideo.value = filmed ? film : here.tex
      f.u.uWipe.value = filmed ? 1 : 0
      f.u.uLight.value = set.light
      f.u.uDim.value = 0.95
      f.u.uProgress.value = filmed && video.duration ? video.currentTime / video.duration : 0
      // Once it has locked, the seams close over the picture.
      f.alpha = shut && (here.ready || filmed) ? 1 : 0
      wall.update(wall.holder, gather, Math.sign(-swing), u > 1, WAYS[set.k % WAYS.length])
      if (gather > 0.06 && u < HOLD + 0.3 && (!on || gather > lit)) {
        on = set
        lit = gather
        show = { set, wall, source: filmed ? film : here.ready ? here.tex : null, moving: filmed, gather }
      }
      wallLight.color.setRGB(spill.now[spill.at(0.5, 0.5)], spill.now[spill.at(0.5, 0.5) + 1], spill.now[spill.at(0.5, 0.5) + 2]).lerp(set.light, 0.35)
      wallLight.at.copy(wall.holder.position)
      wallLight.to.set(view.p.x * 0.6, -2.4, 9)
      const lock = gather >= 1 ? set.k : -1
      if (lock >= 0 && state.locked !== lock) {
        state.locked = lock
        ring(0, -1.5, 1.6)
        lockSound()
      }
    })
    walls.forEach((w) => {
      if (w.used) return
      w.mesh.visible = false
      w.face.visible = false
    })
    state.lit += (lit - state.lit) * (1 - Math.exp(-Math.max(frame.dt, 0.008) * 6))
    play(on ?? soon)
    const target = show ? smooth(span(show.gather, 0.5, 1)) : 0
    state.show += (target - state.show) * (1 - Math.exp(-Math.max(frame.dt, 0.008) * 6))
    if (show) state.holder = show.wall.holder
    if (state.holder) spill.update(show?.source, show?.moving, show?.set.tone ?? [0, 0, 0], state.holder, state.show, frame.t, frame.dt)
    wait += frame.dt
    if (on && playing && !frame.paused && video.paused && wait > 0.2) video.play().catch(() => {})
    if (frame.paused && !video.paused) video.pause()
  }

  function skills(y) {
    const H = frame.h
    const inside = y > at.skills.top - H * 0.45 && y < at.skills.top + at.skills.h - H * 0.6
    const part = (at.skills.h - H) / toolGroups.length
    const now = inside ? Math.min(toolGroups.length - 1, Math.max(0, Math.floor((y - at.skills.top) / part))) : -1
    const pace = 1 - Math.exp(-Math.max(frame.dt, 0.008) * 7)
    board.state.forEach((s, i) => {
      const want = inside ? 1 : 0
      const before = s.named
      s.named += (want - s.named) * (1 - Math.exp(-Math.max(frame.dt, 0.008) * (3 + ((i * 7) % 11) * 0.5)))
      if ((before - 0.5) * (s.named - 0.5) < 0) board.press(i, 0.7)
      s.up = 0
    })
    if (now >= 0)
      toolGroups[now].tools.forEach((_, i) => {
        const key = skillKey(toolGroups[now].id, i)
        board.state[key].up = bus.tool === key ? 0.5 : 0.24
      })
    board.state.forEach((s) => (s.lift += (s.up - s.lift) * pace))
    if (state.group !== now) {
      state.group = now
      if (now >= 0) toolGroups[now].tools.forEach((_, i) => board.press(skillKey(toolGroups[now].id, i), 0.8))
    }
    return inside
  }

  function papersShow(y, phone) {
    const H = frame.h
    const u = (y - at.certificates.top) / H
    const end = at.certificates.h / H - 1
    papers.forEach((p, i) => {
      if (u < -1.5 || u > end + 0.8) {
        p.mesh.visible = false
        return
      }
      if (!p.entry.got) {
        p.entry.got = picture(p.entry.src, anisotropy)
        p.mesh.u.uMap.value = p.entry.got.tex
      }
      if (phone) {
        // One at a time on a narrow screen.
        const each = (end + 0.2) / papers.length
        const k = easeOut(span(u, each * i - 0.35, each * i + 0.05))
        const out = i === papers.length - 1 ? ease(span(u, end + 0.1, end + 0.6)) : ease(span(u, each * (i + 1) - 0.35, each * (i + 1)))
        p.mesh.position.set(out * -7 + Math.sin((1 - k) * 3) * 6, 3.5 + Math.sin(Math.PI * k) * 2, -3.6 - (1 - k) * 30)
        p.mesh.rotation.set(0, (1 - k) * 8 - out * 1.5, (1 - k) * 0.6)
        p.mesh.scale.set(5.2, 5.2 * (1236 / 1600), 1)
      } else {
        const k = easeOut(span(u, -0.55 + i * 0.14, 0.3 + i * 0.14))
        const out = ease(span(u, end - 0.05 + i * 0.08, end + 0.5 + i * 0.08))
        const x = (i - (papers.length - 1) / 2) * 3.75
        // In from over the roofs, turning; out over your shoulder.
        const a = (1 - k) * 2.4
        p.mesh.position.set(x + Math.sin(a + i) * (1 - k) * 11 + out * x * 1.6, 2.55 + Math.sin(Math.PI * k) * 2.6 + (1 - k) * 2 + out * 2.2, -3.6 + Math.abs(i - 1) * 0.5 - (1 - k) * 36 + out * out * 15)
        p.mesh.rotation.set(0.02 - out * 0.5, -x * 0.07 + (1 - k) * 9 + frame.px * 0.06 + out * x * 0.25, (1 - k) * 0.9)
      }
      p.mesh.u.uDim.value = 1.2
      p.mesh.u.uEdge.value = 0.3
      p.mesh.alpha = p.entry.got.ready && u > -0.9 ? 1 : 0
    })
  }

  const white = new Color(1, 1, 1)
  function glows(y, naming) {
    const H = frame.h
    const t = frame.t
    const dt = frame.dt
    rings.forEach((r) => (r.t += dt))
    while (rings.length && rings[0].t > 2.6) rings.shift()
    const enter = span(y, at.contact.top - H * 0.4, at.contact.top + at.contact.h - H * 1.1)
    const typed = state.clock >= 0 ? state.typed : 0
    const wake = frame.paused ? 1 : span(state.clock, 0, 0.8)
    keys.forEach((k, i) => {
      const s = board.state[i]
      let a = view.g * wake * (0.72 + 0.28 * Math.sin(k.x * 0.55 - t * 0.7 + k.z * 0.9))
      let hot = 0
      rings.forEach((r) => {
        if (r.t > 1.5) return
        const d = Math.hypot(k.x - r.x, k.z - r.z) - r.t * 9
        hot += Math.exp(-d * d * 0.55) * (1 - r.t / 1.5) ** 2 * r.force
      })
      if (y < H * 0.9 && NAME.indexOf(i) >= 0 && NAME.indexOf(i) < typed) a += 0.85 * (1 - span(y, 0, H * 0.8))
      if (naming) a += s.up > 0 ? (s.up > 0.4 ? 1.5 : 0.55) : 0
      if (i === keyAt.Enter && enter > 0) a = mix(a, 1.9 + Math.sin(t * 2.1) * 0.4, enter)
      if (adrift > 0) a *= 1 - adrift * 0.5
      if (pointer.at >= 0) a += Math.exp(-((k.x - keys[pointer.at].x) ** 2 + (k.z - keys[pointer.at].z) ** 2) * 0.9) * 0.7
      s.hot *= Math.exp(-dt * 3.4)
      a += Math.min(1.5, hot * 1.1) + state.flash + s.hot * 1.5 + Math.max(0, s.press) * 0.9
      // Hotter light runs towards the lighter neighbour of its own colour.
      const heat = Math.min(0.8, hot * 0.3 + Math.max(0, a - 0.8) * 0.3)
      tint.copy(view.c)
      tint.r = mix(tint.r, Math.sqrt(tint.r), heat)
      tint.g = mix(tint.g, Math.sqrt(tint.g), heat)
      tint.b = mix(tint.b, Math.sqrt(tint.b), heat)
      // Under a project the keys carry the picture, mirrored as in water.
      const px = state.show > 0.01 ? spill.at(k.x / 15 + 0.5, (k.z + 2.4) / 5.4) : 0
      const m = state.show * 0.85
      board.glow[i * 3] = mix(tint.r * a, spill.now[px] * 0.8 + tint.r * (hot * 0.5 + s.hot * 2), m)
      board.glow[i * 3 + 1] = mix(tint.g * a, spill.now[px + 1] * 0.8 + tint.g * (hot * 0.5 + s.hot * 2), m)
      board.glow[i * 3 + 2] = mix(tint.b * a, spill.now[px + 2] * 0.8 + tint.b * (hot * 0.5 + s.hot * 2), m)
    })
    board.setLegend(naming ? 0.5 : 0.3)
  }

  // A slow machine gets a softer picture, never a slower one.
  const pace = { sum: 0, n: 0 }
  const keepPace = () => {
    if (state.clock < 0.3 || frame.dt <= 0 || frame.dt > 0.2) return
    pace.sum += frame.dt
    if (++pace.n < 30) return
    const mean = pace.sum / pace.n
    pace.sum = pace.n = 0
    if (mean > 0.021 && quality > 0.24) {
      const pixels = canvas.width * canvas.height
      quality = Math.max(0.24, Math.min(quality, pixels / (small ? 1.3e6 : 2.9e6)) * Math.max(0.55, 0.0165 / mean))
      measure()
    }
  }

  const draw = () => {
    const y = frame.y
    const phone = frame.w < 800
    // Scrolling early hurries the opening along.
    if (state.clock >= 0) state.clock += frame.dt * (y > frame.h * 0.15 ? 3 : 1)
    if (document.hidden) return
    keepPace()
    state.speed += (Math.abs(y - state.y) / frame.h - state.speed) * 0.15
    state.y = y
    follow(y)
    // The first seconds: a dive from above the city down to the keyboard.
    const start = frame.paused ? 0 : 1 - ease(span(state.clock, 0.1, TYPE + 0.9))
    if (start > 0) {
      const high = start * start
      view.p.set(mix(view.p.x, 0, start), mix(view.p.y, 31, high), mix(view.p.z, 7, high))
      view.l.lerp(va.set(0, -1, phone ? -3 : -5), start)
      view.d = view.p.distanceTo(view.l)
      view.f = mix(view.f, phone ? 60 : 44, start)
      view.b *= 1 - start
    }
    const sway = phone ? 0.3 : 1
    camera.position.set(view.p.x + frame.px * 0.38 * sway, view.p.y - frame.py * 0.2 * sway, view.p.z)
    camera.fov = view.f
    // Keep the scene's width on tall or narrow windows.
    if (!phone && camera.aspect < 1.55) camera.fov = 2 * Math.atan(Math.tan((view.f * Math.PI) / 360) * (1.55 / camera.aspect)) * (180 / Math.PI)
    camera.lookAt(view.l)
    if (start > 0) camera.rotateZ(start * 0.55)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    name(y, phone)
    projects(y)
    const naming = skills(y)
    pose(y)
    papersShow(y, phone)
    glows(y, naming)
    board.update(Math.max(frame.dt, frame.paused ? 0.016 : 0))

    sky.material.uniforms.uColor.value.copy(view.c)
    under.uUnder.value.copy(view.c)
    const wake = frame.paused ? 1 : span(state.clock, 0.1, 2.2)
    sky.material.uniforms.uPower.value = view.s * smooth(wake)
    sky.material.uniforms.uAt.value.set(view.l.x * 2, 1.6, 0)
    state.flash *= Math.exp(-Math.max(frame.dt, 0.008) * 2.2)
    const cu = city.uniforms
    cu.uColor.value.copy(view.c)
    cu.uFog.value.copy(view.c).multiplyScalar(0.034 * view.s * smooth(wake))
    cu.uRise.value = frame.paused ? 1 : span(state.clock, 0, 2)
    cu.uPower.value = view.n * (frame.paused ? 1 : span(state.clock, 0, 0.5))
    cu.uShape.value.set(view.v.x, view.v.y, view.v.z, 1)
    cu.uShow.value = state.show * 0.9
    cu.uFlash.value = state.flash
    city.update(frame.t, view.m * smooth(wake) * 2.2)
    city.waves(rings)
    const on = smooth(state.lit)
    glow.color.copy(view.c).lerp(white, 0.04).lerp(wallLight.color, on)
    glow.intensity = mix(view.w, 5, on) * smooth(wake)
    glow.position.copy(BEHIND.at).lerp(wallLight.at, on)
    glow.width = mix(16, WALL_W, on)
    glow.height = mix(3, (WALL_W * 9) / 16, on)
    glow.lookAt(va.copy(BEHIND.to).lerp(wallLight.to, on))
    fill.intensity = 0.16 * smooth(wake)
    sparks.material.uniforms.uTime.value = frame.t
    sparks.material.uniforms.uColor.value.copy(view.c)
    finish.lens.uFocus.value = view.d
    finish.lens.uAperture.value = view.b * (finish.lens.uMax.value / 17)
    finish.uniforms.uTime.value = frame.t
    finish.uniforms.uSplit.value = Math.min(0.006, state.speed * 0.07)
    finish.render(scene, camera)
  }

  measure()
  const watch = new ResizeObserver(measure)
  watch.observe(document.body)
  window.addEventListener('resize', measure)
  let ended = false
  const stop = onFrame(draw)
  // Text on the page types on these keys.
  bus.type = (char) => {
    const i = keyAt[CODES[char] ?? `Key${char.toUpperCase()}`]
    if (i === undefined) return
    board.press(i, 1.25)
    board.state[i].hot = 1
    click(0.3)
  }
  bus.strike = (i) => {
    strike(i, 1.3)
    click()
  }
  // The last press: Enter goes down and the whole city answers.
  bus.finale = () => {
    strike(keyAt.Enter, 2.4)
    state.flash = 1.3
    lockSound()
  }

  return {
    ready: load(sets[0]).done,
    // Compiles every shader and uploads the first pictures before anything is
    // seen, so nothing stutters the first time it appears.
    async warm() {
      const hidden = []
      scene.traverse((o) => {
        if (o.visible) return
        hidden.push(o)
        o.visible = true
      })
      finish.render(scene, camera)
      hidden.forEach((o) => (o.visible = false))
      await load(sets[0]).done
      if (sets[0].entry.ready) renderer.initTexture(sets[0].entry.tex)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    },
    enter() {
      state.clock = 0
      // The rest arrives one picture at a time while the opening is read.
      const queue = sets.map((s) => s.still).concat(papers.map((p) => p.entry.src))
      const next = async () => {
        const src = queue.shift()
        if (!src || ended) return
        const entry = picture(src, anisotropy)
        await entry.done
        if (ended) return
        if (entry.ready) renderer.initTexture(entry.tex)
        window.setTimeout(next, 260)
      }
      window.setTimeout(next, 3600)
    },
    dispose() {
      ended = true
      stop()
      bus.strike = () => {}
      bus.type = () => {}
      bus.finale = () => {}
      spill.dispose()
      watch.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      window.removeEventListener('pointerdown', onTap)
      window.removeEventListener('pointermove', onMove)
      video.pause()
      video.removeAttribute('src')
      video.load()
      film.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      board.dispose()
      dropPictures()
      finish.dispose()
      renderer.dispose()
    },
  }
}
