// The world around the keyboard: a night city whose towers are keys. Streets
// glow between them, some wear a lit letter, and every key press sends a wave
// of light through the whole place. Its shape changes along the page.
import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector4,
} from 'three'
import { keys } from '../data/keyboard'

const STEP = 1.75
const WAVES = 5

// A tower: a tapered body, a sloped lip, a flat top. y counts the level.
function tower() {
  const rings = [
    [0.74, 0],
    [0.64, 1],
    [0.53, 2],
  ]
  const at = []
  const normal = []
  const quad = (a, b, c, d, n) => {
    ;[a, b, c, a, c, d].forEach((p) => at.push(...p))
    for (let i = 0; i < 6; i++) normal.push(...n)
  }
  const corner = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ]
  const sides = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ]
  for (let r = 0; r < 2; r++)
    for (let s = 0; s < 4; s++) {
      if (s === 2) continue
      const [w0, y0] = rings[r]
      const [w1, y1] = rings[r + 1]
      const a = corner[s]
      const b = corner[(s + 1) % 4]
      quad([a[0] * w0, y0, a[1] * w0], [b[0] * w0, y0, b[1] * w0], [b[0] * w1, y1, b[1] * w1], [a[0] * w1, y1, a[1] * w1], sides[s])
    }
  const w = rings[2][0]
  quad([-w, 2, w], [w, 2, w], [w, 2, -w], [-w, 2, -w], [0, 1, 0])
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  return g
}

const light = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uPower; uniform float uShow; uniform sampler2D uScreen; uniform vec4 uWaves[${WAVES}]; uniform float uFlash;
float wave(vec2 p){ float g = 0.0;
  for (int i = 0; i < ${WAVES}; i++) { float t = uWaves[i].z; if (t < 0.0 || t > 2.6) continue;
    float d = distance(p, uWaves[i].xy) - t * 19.0; float f = 1.0 - t / 2.6; g += exp(-d * d * 0.1) * f * uWaves[i].w; }
  return g; }
vec3 lamp(vec2 p, float up){
  vec3 v = texture2D(uScreen, vec2(clamp(p.x / 46.0 + 0.5, 0.03, 0.97), clamp(up, 0.05, 0.95))).rgb;
  return mix(uColor, v, uShow); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`

export function createCity(legends, small) {
  const group = new Group()
  const uniforms = {
    uColor: { value: new Color() },
    uFog: { value: new Color() },
    uTime: { value: 0 },
    uPower: { value: 0 },
    uRise: { value: 0 },
    uShape: { value: new Vector4(1, 0, 0, 1) },
    uShow: { value: 0 },
    uScreen: { value: null },
    uFlash: { value: 0 },
    uLegends: { value: legends },
    uWaves: { value: Array.from({ length: WAVES }, () => new Vector4(0, 0, -1, 0)) },
  }

  const letters = keys.map((k, i) => (/^[A-Z]$/.test(k.legend) ? i : -1)).filter((i) => i >= 0)
  const spots = []
  const wide = small ? 15 : 25
  const deep = small ? 20 : 27
  for (let r = -6; r < deep; r++)
    for (let c = -wide; c <= wide; c++) {
      const x = c * STEP
      const z = -7.5 - r * STEP
      if (z > -6 && Math.abs(x) < 12) continue
      const n = Math.abs(Math.sin(c * 127.1 + r * 311.7) * 43758.5453) % 1
      const m = Math.abs(Math.sin(c * 269.5 + r * 183.3) * 43758.5453) % 1
      spots.push([x, z, n, m < 0.3 ? letters[Math.floor(m * 86) % letters.length] : -1])
    }
  // Near ones first, so the far ones hide behind them for free.
  spots.sort((a, b) => b[1] - a[1])
  const geometry = tower()
  geometry.setAttribute('aAt', new InstancedBufferAttribute(new Float32Array(spots.flat()), 4))
  geometry.instanceCount = spots.length

  const towers = new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 aAt; uniform float uRise; uniform vec4 uShape;
        varying vec3 vN; varying vec2 vFace; varying float vUp; varying float vTall; varying float vLevel; varying vec4 vAt; varying float vFar; varying float vWave;
        ${light}
        void main(){
          vec2 p = aAt.xy; float r = aAt.z; float side = abs(p.x); float deep = clamp((-p.y - 6.0) / 40.0, 0.0, 1.0);
          float h = 0.5 + r * r * r * 3.4 * uShape.w;
          h += uShape.x * (pow(side / 15.0, 1.7) * 1.9 + deep * (0.7 + r * r * 3.6));
          h += uShape.y * (sin(p.x * 0.21 + uTime * 0.55 + p.y * 0.16) * 0.5 + 0.5) * 3.4;
          float col = floor(p.x / 3.5 + 0.5);
          h += uShape.z * (sin(col * 1.7 + uTime * 1.9) * 0.5 + 0.5) * (sin(col * 0.83 - uTime * 1.3) * 0.5 + 0.5) * 6.0 * (0.5 + 0.5 * r);
          // Low in front of the keyboard, so the city opens behind the name.
          h *= mix(0.3, 1.0, smoothstep(4.0, 17.0, length(vec2(p.x * 0.75, p.y + 3.0))));
          vWave = wave(p);
          float up = smoothstep(0.0, 1.0, clamp(uRise * 2.2 - length(p) * 0.022, 0.0, 1.0));
          h = max(0.05, h * up + vWave * 0.7);
          float y = position.y < 0.5 ? 0.0 : position.y < 1.5 ? max(0.02, h - 0.14) : h;
          vec4 w = vec4(p.x + position.x, y - 0.7, p.y + position.z, 1.0);
          vec4 v = viewMatrix * w;
          vN = normal; vFace = vec2(abs(normal.x) > 0.5 ? position.z : position.x, y); vUp = y; vTall = h; vLevel = position.y; vAt = aAt; vFar = -v.z;
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uFog; uniform sampler2D uLegends;
        varying vec3 vN; varying vec2 vFace; varying float vUp; varying float vTall; varying float vLevel; varying vec4 vAt; varying float vFar; varying float vWave;
        ${light}
        void main(){
          vec3 c = lamp(vAt.xy, vUp / 9.0 + 0.1);
          vec3 hot = mix(c, sqrt(c), 0.45);
          float front = step(0.5, vN.z); float flank = step(0.5, abs(vN.x)); float top = step(0.5, vN.y);
          float foot = exp(-vUp * 1.15) * (front + flank * 0.8);
          float lip = smoothstep(1.02, 1.1, vLevel) * (1.0 - top) * 0.15 * smoothstep(50.0, 14.0, vFar);
          // Lit windows, fewer and softer with distance.
          vec2 cell = vec2(floor((vFace.x + 0.75) * 5.33), floor(vUp * 4.0));
          vec2 in1 = fract(vec2((vFace.x + 0.75) * 5.33, vUp * 4.0));
          float win = step(0.9, hash(cell + vAt.xy * 3.1)) * step(0.22, in1.x) * step(in1.x, 0.78) * step(0.3, in1.y) * step(in1.y, 0.74);
          win *= step(vLevel, 0.985) * (1.0 - top) * step(0.5, vUp) * smoothstep(48.0, 16.0, vFar) * (0.5 + 0.5 * sin(uTime * 0.4 + hash(cell + vAt.zz) * 40.0));
          float sign = 0.0;
          if (vAt.w > -0.5 && front > 0.5 && vTall > 1.3) {
            vec2 s = vec2(vFace.x / 1.05 + 0.5, (vUp - (vTall - 1.3)) / 1.05);
            if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0) {
              vec2 k = vec2(mod(vAt.w, 10.0), 7.0 - floor(vAt.w / 10.0));
              sign = texture2D(uLegends, (k + s) / vec2(10.0, 8.0)).r * (0.35 + 0.65 * smoothstep(-0.2, 0.5, sin(uTime * (0.25 + vAt.z * 0.5) + vAt.z * 60.0)));
            }
          }
          vec3 o = c * (foot * 0.42 + lip + 0.006) + hot * (win * 0.75 + sign * 1.5);
          o += hot * (vWave + uFlash) * (foot * 0.85 + lip * 2.4 + sign * 2.0 + 0.1 + top * 0.25);
          o *= uPower;
          float fog = 1.0 - exp(-max(vFar - 9.0, 0.0) * 0.026);
          gl_FragColor = vec4(mix(o + vec3(0.0012), uFog, fog), 1.0);
        }`,
    }),
  )
  towers.frustumCulled = false
  group.add(towers)

  const ground = new Mesh(
    new PlaneGeometry(wide * 2 * STEP + 10, 70),
    new ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 vP; varying float vFar; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; vec4 v = viewMatrix * w; vFar = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: /* glsl */ `
        uniform vec3 uFog; uniform float uRise; varying vec2 vP; varying float vFar;
        ${light}
        float lane(float a, float along, float dir){
          float k = a / ${STEP.toFixed(2)} + 0.5; float d = abs(fract(k) - 0.5) * 2.0; float id = floor(k);
          float speed = (0.05 + hash(vec2(id, 3.0)) * 0.09) * dir;
          float car = smoothstep(0.88, 1.0, fract(along * 0.055 + uTime * speed + hash(vec2(id, 7.0))));
          return smoothstep(0.34, 0.0, 1.0 - d) * (0.08 + car * 1.5); }
        void main(){
          vec2 p = vP; vec3 c = lamp(p, 0.25);
          float s = lane(p.x + ${(STEP / 2).toFixed(3)}, p.y, 1.0) + lane(p.y + 7.5 + ${(STEP / 2).toFixed(3)}, p.x, -1.0) * 0.7;
          // The keyboard stands on a dark square of its own.
          float square = smoothstep(0.0, 1.2, max(abs(p.x) - 8.3, max(-p.y - 3.3, 0.0)));
          vec2 q = max(abs(p) - vec2(7.9, 2.95), 0.0);
          float halo = exp(-length(q) * 1.1) * 0.12;
          vec3 o = mix(c, sqrt(c), 0.4) * (s * square * uRise + wave(p) * 0.3 * square) + c * halo;
          o *= uPower;
          float fog = 1.0 - exp(-max(vFar - 9.0, 0.0) * 0.026);
          gl_FragColor = vec4(mix(o, uFog, fog * square), 1.0);
        }`,
    }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.72, -19)
  group.add(ground)

  // Searchlights over the roofs.
  const beamUniforms = { uColor: uniforms.uColor, uBeam: { value: 0 } }
  const beamGeometry = new PlaneGeometry(1, 1)
  beamGeometry.translate(0, 0.5, 0)
  const beamMaterial = new ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.x *= mix(0.12, 1.0, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uBeam; varying vec2 vUv; void main(){ float a = 1.0 - abs(vUv.x - 0.5) * 2.0; gl_FragColor = vec4(mix(uColor, sqrt(uColor), 0.3) * a * a * pow(1.0 - vUv.y, 1.4) * uBeam, 1.0); }',
  })
  const beams = [-19, -9.5, -3, 6, 13, 22].map((x, i) => {
    const m = new Mesh(beamGeometry, beamMaterial)
    m.position.set(x, 0, -21 - (i % 3) * 6)
    m.scale.set(4.6, 30, 1)
    group.add(m)
    return m
  })

  return {
    group,
    uniforms,
    update(t, beam) {
      uniforms.uTime.value = t
      beamUniforms.uBeam.value = beam
      beams.forEach((b, i) => {
        b.visible = beam > 0.002
        b.rotation.z = Math.sin(t * (0.13 + i * 0.017) + i * 1.9) * 0.42
      })
    },
    waves(rings) {
      uniforms.uWaves.value.forEach((w, i) => {
        const r = rings[rings.length - 1 - i]
        if (r) w.set(r.x, r.z, r.t, r.force)
        else w.z = -1
      })
    },
  }
}
