// The keyboard in the scene. Every key can sink, glow and change its legend
// on its own; the plate under the keys carries their light between them.
import {
  CanvasTexture,
  Color,
  DataTexture,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RGBAFormat,
  ShaderMaterial,
  UnsignedByteType,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { keys, skillKey } from '../data/keyboard'
import { toolGroups } from '../data/toolsContent'

const COLS = 10
const LINES = 8
const CELL = 192
const GX = 64
const GZ = 24

function legends(anisotropy, text) {
  const c = document.createElement('canvas')
  c.width = COLS * CELL
  c.height = LINES * CELL
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  keys.forEach((key, i) => {
    const words = text(key, i)
    if (!words) return
    const long = Math.max(...words.map((w) => w.length))
    let size = words[0].length === 1 ? 96 : 50
    const font = (s) => `600 ${s}px "Archivo Variable", sans-serif`
    g.font = font(size)
    while (size > 14 && Math.max(...words.map((w) => g.measureText(w).width)) > CELL * 0.86) g.font = font((size -= 2))
    const x = ((i % COLS) + 0.5) * CELL
    const y = (Math.floor(i / COLS) + 0.5) * CELL
    words.forEach((w, n) => g.fillText(w, x, y + (n - (words.length - 1) / 2) * size * 1.08 + (long === 1 ? 4 : 0)))
  })
  const tex = new CanvasTexture(c)
  tex.anisotropy = anisotropy
  return tex
}

// A real cap is scooped like a slice of a cylinder, left to right, and leans
// a little front to back, so light slides across it.
function scoop(geometry, width) {
  const at = geometry.attributes.position
  const normal = geometry.attributes.normal
  for (let i = 0; i < at.count; i++) {
    if (normal.getY(i) < 0.9 || at.getY(i) < 0.53) continue
    const x = (-0.17 * at.getX(i)) / (width / 2)
    const z = 0.2 * at.getZ(i) + 0.05
    const l = Math.hypot(x, 1, z)
    normal.setXYZ(i, x / l, 1 / l, z / l)
  }
}

const glowPlate = {
  vertex: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragment: /* glsl */ `
    uniform sampler2D uGlow; uniform float uOpen; varying vec2 vUv;
    void main(){ vec3 g = pow(texture2D(uGlow, vUv).rgb, vec3(1.6)); gl_FragColor = vec4(vec3(0.0015) + g * 2.6 * uOpen, 1.0); }`,
}

export function createBoard(models, anisotropy) {
  const group = new Group()
  const tools = {}
  toolGroups.forEach((g) => g.tools.forEach((t, i) => (tools[skillKey(g.id, i)] = t.name)))
  const plain = legends(anisotropy, (k) => k.legend && [k.legend])
  const named = legends(anisotropy, (k, i) => tools[i]?.split(' '))

  const shared = { uPlain: { value: plain }, uNamed: { value: named }, uLegend: { value: 0.3 } }
  const material = new MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.36, metalness: 0, envMapIntensity: 0.55 })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aGlow; attribute vec3 aTint; attribute vec2 aCell;
        varying vec3 vGlow; varying vec3 vTint; varying vec2 vCell; varying vec3 vLocal; varying float vFace;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGlow = aGlow; vTint = aTint; vCell = aCell; vLocal = position; vFace = normal.y;`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uPlain; uniform sampler2D uNamed; uniform float uLegend;
        varying vec3 vGlow; varying vec3 vTint; varying vec2 vCell; varying vec3 vLocal; varying float vFace;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float rise = clamp(vLocal.y / 0.62, 0.0, 1.0);
        diffuseColor.rgb = vTint * mix(0.25, 1.0, smoothstep(0.0, 0.9, rise));
        vec2 lp = vec2(vLocal.x, -vLocal.z) / 0.74 + 0.5;
        float ink = 0.0;
        if (vFace > 0.7 && rise > 0.8 && lp.x > 0.0 && lp.x < 1.0 && lp.y > 0.0 && lp.y < 1.0) {
          vec2 cell = vec2(mod(vCell.x, ${COLS}.0), ${LINES - 1}.0 - floor(vCell.x / ${COLS}.0));
          vec2 at = (cell + lp) / vec2(${COLS}.0, ${LINES}.0);
          ink = mix(texture2D(uPlain, at).r, texture2D(uNamed, at).r, vCell.y);
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5), ink * 0.12);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float low = pow(1.0 - rise, 2.4);
        totalEmissiveRadiance += vGlow * low * 1.5;
        totalEmissiveRadiance += ink * (vec3(uLegend * 0.3) + vGlow * 1.7);`)
  }

  const meshes = {}
  const glow = new Float32Array(keys.length * 3)
  const state = keys.map((k) => {
    const m = (meshes[k.width] ??= { list: [] })
    const s = { ...k, mesh: m, slot: m.list.length, press: 0, speed: 0, held: 0, named: 0, lift: 0, up: 0, hot: 0, x: k.x, y: 0, rx: 0, rz: 0 }
    m.list.push(s)
    return s
  })
  Object.entries(meshes).forEach(([w, m]) => {
    const geometry = models[`key_${w.replace('.', '_')}`].clone()
    scoop(geometry, Number(w))
    const n = m.list.length
    m.glow = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage)
    m.tint = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage)
    m.cell = new InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(DynamicDrawUsage)
    geometry.setAttribute('aGlow', m.glow)
    geometry.setAttribute('aTint', m.tint)
    geometry.setAttribute('aCell', m.cell)
    m.mesh = new InstancedMesh(geometry, material, n)
    m.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    m.mesh.frustumCulled = false
    group.add(m.mesh)
  })
  const dark = new Color(0x060607)
  const grey = new Color(0x0e0e10)
  state.forEach((s, i) => {
    const c = s.width === 1 || s.code === 'Space' ? dark : grey
    s.tint = c.clone()
    s.mesh.tint.setXYZ(s.slot, c.r, c.g, c.b)
    s.mesh.cell.setXY(s.slot, i, 0)
  })

  const field = new Uint8Array(GX * GZ * 4)
  const glowMap = new DataTexture(field, GX, GZ, RGBAFormat, UnsignedByteType)
  glowMap.minFilter = glowMap.magFilter = LinearFilter
  const plate = new Mesh(
    new PlaneGeometry(16, 6),
    new ShaderMaterial({ vertexShader: glowPlate.vertex, fragmentShader: glowPlate.fragment, uniforms: { uGlow: { value: glowMap }, uOpen: { value: 1 } } }),
  )
  plate.rotation.x = -Math.PI / 2
  plate.position.y = 0.012
  plate.scale.set(15.1 / 16, 5.1 / 6, 1)
  group.add(plate)

  const frameMat = new MeshStandardMaterial({ color: 0x08080a, roughness: 0.5, metalness: 0.5, envMapIntensity: 0.5 })
  const body = new Mesh(new RoundedBoxGeometry(15.9, 0.7, 5.9, 5, 0.24), frameMat)
  body.position.y = -0.35
  group.add(body)
  const edge = (w, d, x, z) => {
    const m = new Mesh(new RoundedBoxGeometry(w, 0.34, d, 3, 0.08), frameMat)
    m.position.set(x, 0.05, z)
    group.add(m)
  }
  edge(15.9, 0.34, 0, 2.78)
  edge(15.9, 0.34, 0, -2.78)
  edge(0.34, 5.6, 7.78, 0)
  edge(0.34, 5.6, -7.78, 0)

  // Cells of the plate under each key, worked out once.
  const cells = Array.from({ length: GX * GZ }, (_, n) => {
    const x = (((n % GX) + 0.5) / GX) * 15.1 - 7.55
    const z = 2.55 - ((Math.floor(n / GX) + 0.5) / GZ) * 5.1
    let best = 0
    let d = 99
    keys.forEach((k, i) => {
      const e = Math.max(Math.abs(x - k.x) - k.width / 2, 0) + Math.max(Math.abs(z - k.z) - 0.5, 0)
      if (e < d) {
        d = e
        best = i
      }
    })
    return best
  })

  const dummy = new Object3D()
  return {
    group,
    state,
    glow,
    legends: plain,
    // With the keys off, the plate alone would be a floodlight.
    setPlate: (x) => (plate.material.uniforms.uOpen.value = x),
    setLegend: (x) => (shared.uLegend.value = x),
    press: (i, force = 1) => {
      if (state[i]) state[i].speed += 7.5 * force
    },
    update(dt) {
      const step = Math.min(dt, 0.033)
      state.forEach((s, i) => {
        // A springy switch: down quickly, back with a small bounce.
        const pull = (s.held ? 1 : 0) - s.press
        s.speed += (pull * 420 - s.speed * 26) * step
        s.press += s.speed * step
        dummy.position.set(s.x, s.y + s.lift - Math.max(-0.2, s.press) * 0.2, s.z)
        dummy.rotation.set(s.rx, 0, s.rz)
        dummy.updateMatrix()
        s.mesh.mesh.setMatrixAt(s.slot, dummy.matrix)
        s.mesh.glow.setXYZ(s.slot, glow[i * 3], glow[i * 3 + 1], glow[i * 3 + 2])
        s.mesh.cell.setXY(s.slot, i, s.named)
      })
      Object.values(meshes).forEach((m) => {
        m.mesh.instanceMatrix.needsUpdate = m.glow.needsUpdate = m.cell.needsUpdate = true
      })
      for (let n = 0; n < cells.length; n++) {
        const k = cells[n] * 3
        for (let c = 0; c < 3; c++) field[n * 4 + c] = Math.min(255, 255 * Math.pow(Math.max(0, glow[k + c]) * 0.55, 1 / 1.6))
        field[n * 4 + 3] = 255
      }
      glowMap.needsUpdate = true
    },
    dispose() {
      ;[plain, named, glowMap].forEach((t) => t.dispose())
    },
  }
}
