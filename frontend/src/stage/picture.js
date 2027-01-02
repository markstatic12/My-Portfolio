// One piece of a real screen in the scene: a whole page, or a box cut out
// of it. Rounded corners, a slight curve, an edge that can light up, and a
// wipe from the still to the video.
import { Color, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, Texture, Vector2, Vector4 } from 'three'

const plane = new PlaneGeometry(1, 1, 28, 1)

const vertex = /* glsl */ `
uniform float uBend;
uniform vec2 uSize;
varying vec2 vUv;
varying float vNear;
void main() {
  vUv = uv;
  vec3 p = position;
  if (uBend > 0.0) {
    float a = p.x * uSize.x / uBend;
    p.x = sin(a) * uBend / uSize.x;
    p.z += uBend * (1.0 - cos(a));
  }
  vec4 v = modelViewMatrix * vec4(p, 1.0);
  vNear = -v.z;
  gl_Position = projectionMatrix * v;
}`

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform sampler2D uVideo;
uniform vec4 uCut;
uniform vec2 uSize;
uniform float uRadius;
uniform float uAlpha;
uniform float uDim;
uniform float uWipe;
uniform float uEdge;
uniform vec3 uLight;
uniform float uVideoAspect;
uniform float uProgress;
varying vec2 vUv;
varying float vNear;
vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = abs(p) - uSize * 0.5 + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float aa = fwidth(d) + 1e-5;
  float a = smoothstep(aa, -aa, d) * uAlpha * smoothstep(0.6, 2.4, vNear);
  if (a < 0.003) discard;
  vec3 c = linear(texture2D(uMap, uCut.xy + vUv * uCut.zw).rgb);
  if (uWipe > 0.0) {
    vec2 v = vUv;
    float own = uSize.x / uSize.y;
    if (own > uVideoAspect) v.y = (v.y - 0.5) * uVideoAspect / own + 0.5;
    else v.x = (v.x - 0.5) * own / uVideoAspect + 0.5;
    float line = uWipe * 1.3 - 0.15;
    float on = smoothstep(line + 0.01, line - 0.01, vUv.x + (vUv.y - 0.5) * 0.12);
    c = mix(c, linear(texture2D(uVideo, v).rgb), on);
    float beam = exp(-pow((vUv.x + (vUv.y - 0.5) * 0.12 - line) * 46.0, 2.0));
    c += uLight * beam * 0.9;
  }
  // How far the pitch is, as a line of light along the foot.
  if (uProgress > 0.0) {
    float foot = smoothstep(0.016, 0.011, vUv.y);
    c = mix(c, mix(vec3(0.02), uLight * 1.5, step(vUv.x, uProgress)), foot);
  }
  c *= uDim;
  float rim = smoothstep(-aa * 2.5 - 0.012, 0.0, d);
  c += uLight * rim * uEdge;
  gl_FragColor = vec4(c, a);
}`

export class Picture extends Mesh {
  constructor(texture, { cut = [0, 0, 1, 1], width = 1, height = 1, radius = 0.012, light = new Color(1, 1, 1) } = {}) {
    super(
      plane,
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: true,
        depthTest: true,
        side: 2,
        uniforms: {
          uMap: { value: texture },
          uVideo: { value: null },
          uCut: { value: new Vector4(cut[0], 1 - cut[1] - cut[3], cut[2], cut[3]) },
          uSize: { value: new Vector2(width, height) },
          uRadius: { value: radius },
          uAlpha: { value: 1 },
          uDim: { value: 1 },
          uWipe: { value: 0 },
          uEdge: { value: 0 },
          uBend: { value: 0 },
          uLight: { value: light },
          uVideoAspect: { value: 16 / 9 },
          uProgress: { value: 0 },
        },
      }),
    )
    this.scale.set(width, height, 1)
    this.u = this.material.uniforms
  }

  set alpha(a) {
    this.u.uAlpha.value = a
    this.visible = a > 0.004
  }
}

const cache = new Map()

// Textures are fetched when they are first asked for, and only once.
export function picture(src, anisotropy = 4) {
  if (cache.has(src)) return cache.get(src)
  const tex = new Texture()
  tex.minFilter = LinearMipmapLinearFilter
  tex.magFilter = LinearFilter
  tex.anisotropy = anisotropy
  const entry = { tex, ready: false, done: null }
  const img = new Image()
  img.src = src
  entry.done = img
    .decode()
    .then(() => {
      tex.image = img
      tex.needsUpdate = true
      entry.ready = true
    })
    .catch(() => {})
  cache.set(src, entry)
  return entry
}

export function dropPictures() {
  cache.forEach((e) => e.tex.dispose())
  cache.clear()
}
