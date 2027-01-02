// The finish: the scene is drawn in high range, its brightest light spreads
// into a soft glow, and a fine grain keeps the dark from banding.
import { DepthTexture, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three'

const vertex = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'

const down = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform vec2 uStep; uniform float uFirst; varying vec2 vUv;
vec3 take(vec2 o){ vec3 c = texture2D(uTex, vUv + o * uStep).rgb;
  if (uFirst > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.85, 1.9, l); c = min(c, vec3(9.0)); }
  return c; }
void main(){
  vec3 c = take(vec2(0.0)) * 4.0 + take(vec2(-1.,-1.)) + take(vec2(1.,-1.)) + take(vec2(-1.,1.)) + take(vec2(1.,1.));
  gl_FragColor = vec4(c / 8.0, 1.0);
}`

const up = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform sampler2D uAdd; uniform vec2 uStep; uniform float uKeep; varying vec2 vUv;
vec3 t(vec2 o){ return texture2D(uTex, vUv + o * uStep).rgb; }
void main(){
  vec3 c = t(vec2(-2.,0.)) + t(vec2(2.,0.)) + t(vec2(0.,-2.)) + t(vec2(0.,2.));
  c += (t(vec2(-1.,1.)) + t(vec2(1.,1.)) + t(vec2(-1.,-1.)) + t(vec2(1.,-1.))) * 2.0;
  gl_FragColor = vec4(c / 12.0 * uKeep + texture2D(uAdd, vUv).rgb, 1.0);
}`

const last = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform sampler2D uSoft; uniform vec2 uPix; uniform sampler2D uGlow; uniform float uTime; uniform float uFade; uniform float uSplit; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 o = (vUv - 0.5) * uSplit;
  vec3 c = texture2D(uTex, vUv).rgb;
  if (uSplit > 0.0002) { c.r = texture2D(uTex, vUv + o).r; c.b = texture2D(uTex, vUv - o).b; }
  vec4 soft = (texture2D(uSoft, vUv + uPix * vec2(1.3, 0.6)) + texture2D(uSoft, vUv + uPix * vec2(-0.6, 1.3)) + texture2D(uSoft, vUv + uPix * vec2(-1.3, -0.6)) + texture2D(uSoft, vUv + uPix * vec2(0.6, -1.3))) * 0.25;
  c = mix(c, soft.rgb, soft.a);
  c += texture2D(uGlow, vUv).rgb * 0.42;
  // Deep blacks: the darkest tones go down, the rest stays.
  float l = max(c.r, max(c.g, c.b));
  c *= mix(0.32, 1.0, smoothstep(0.0, 0.11, l));
  c *= uFade;
  // True colours up to 0.8, then a soft shoulder.
  vec3 x = max(c - 0.8, 0.0);
  c = min(c, 0.8) + 0.2 * (1.0 - exp(-x / 0.45));
  c = pow(c, vec3(1.0 / 2.2));
  c += (hash(vUv * 917.0 + fract(uTime)) - 0.5) * 0.018;
  gl_FragColor = vec4(c, 1.0);
}`

// The lens: what is away from the focus distance falls out of focus.
const lens = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform sampler2D uDepth; uniform vec2 uStep; uniform vec2 uRange; uniform float uFocus; uniform float uAperture; uniform float uMax; uniform float uDistant; varying vec2 vUv;
float dist(vec2 uv){ float z = texture2D(uDepth, uv).r; return uRange.x * uRange.y / (uRange.y - z * (uRange.y - uRange.x)); }
float blur(float d){ float s = d > uFocus ? uDistant : 1.0; return clamp(uAperture * s * abs(d - uFocus) / d, 0.0, uMax); }
void main(){
  float here = dist(vUv);
  float own = blur(here);
  vec3 sum = texture2D(uTex, vUv).rgb; float total = 1.0; float near = 0.0;
  float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
  for (int i = 1; i < TAPS; i++) {
    float r = sqrt((float(i) - 0.5) / float(TAPS)) * uMax;
    a += 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uStep;
    float d = dist(uv);
    float b = blur(d);
    if (d > here) b = min(b, own * 1.5);
    float w = smoothstep(r - 1.5, r + 1.5, b);
    sum += min(texture2D(uTex, uv).rgb, vec3(6.0)) * w; total += w;
    if (d < here - 0.3) near += w;
  }
  gl_FragColor = vec4(sum / total, max(smoothstep(0.8, 3.2, own), clamp(near / float(TAPS) * 3.0, 0.0, 1.0)));
}`

const LEVELS = 5

export function createFinish(renderer, { taps, samples }) {
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new Mesh(new PlaneGeometry(2, 2))
  quad.frustumCulled = false
  scene.add(quad)
  const pass = (fragmentShader, uniforms) =>
    new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const mDown = pass(down, { uTex: { value: null }, uStep: { value: new Vector2() }, uFirst: { value: 0 } })
  const mUp = pass(up, { uTex: { value: null }, uAdd: { value: null }, uStep: { value: new Vector2() }, uKeep: { value: 0.9 } })
  const mLast = pass(last, { uTex: { value: null }, uSoft: { value: null }, uPix: { value: new Vector2() }, uGlow: { value: null }, uTime: { value: 0 }, uFade: { value: 1 }, uSplit: { value: 0 } })
  const mLens = pass(lens.replaceAll('TAPS', String(taps)), {
    uTex: { value: null },
    uDepth: { value: null },
    uStep: { value: new Vector2() },
    uRange: { value: new Vector2(0.1, 120) },
    uFocus: { value: 10 },
    uAperture: { value: 10 },
    uMax: { value: 16 },
    uDistant: { value: 0.3 },
  })
  const target = (more) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...more })
  const main = target({ samples, depthBuffer: true, depthTexture: new DepthTexture(4, 4) })
  const soft = target()
  const downs = Array.from({ length: LEVELS }, () => target())
  const ups = Array.from({ length: LEVELS - 1 }, () => target())

  const draw = (material, to) => {
    quad.material = material
    renderer.setRenderTarget(to)
    renderer.render(scene, camera)
  }

  return {
    uniforms: mLast.uniforms,
    lens: mLens.uniforms,
    resize(w, h) {
      main.setSize(w, h)
      soft.setSize(w >> 1, h >> 1)
      mLens.uniforms.uMax.value = (h / 900) * 17
      downs.forEach((d, i) => d.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))
      ups.forEach((d, i) => d.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))
    },
    render(world, eye) {
      renderer.setRenderTarget(main)
      renderer.render(world, eye)
      mLens.uniforms.uTex.value = main.texture
      mLens.uniforms.uDepth.value = main.depthTexture
      mLens.uniforms.uStep.value.set(1 / main.width, 1 / main.height)
      mLens.uniforms.uRange.value.set(eye.near, eye.far)
      draw(mLens, soft)
      let from = soft
      downs.forEach((to, i) => {
        mDown.uniforms.uTex.value = from.texture
        mDown.uniforms.uStep.value.set(1 / from.width, 1 / from.height)
        mDown.uniforms.uFirst.value = i === 0 ? 1 : 0
        draw(mDown, to)
        from = to
      })
      for (let i = LEVELS - 2; i >= 0; i--) {
        mUp.uniforms.uTex.value = from.texture
        mUp.uniforms.uAdd.value = downs[i].texture
        mUp.uniforms.uStep.value.set(0.5 / from.width, 0.5 / from.height)
        draw(mUp, ups[i])
        from = ups[i]
      }
      mLast.uniforms.uTex.value = main.texture
      mLast.uniforms.uSoft.value = soft.texture
      mLast.uniforms.uPix.value.set(1 / soft.width, 1 / soft.height)
      mLast.uniforms.uGlow.value = from.texture
      draw(mLast, null)
    },
    dispose() {
      ;[main, soft, ...downs, ...ups].forEach((t) => t.dispose())
      ;[mDown, mUp, mLast, mLens].forEach((m) => m.dispose())
      quad.geometry.dispose()
    },
  }
}
