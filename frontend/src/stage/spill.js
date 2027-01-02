// The picture does not stop at the edge of its screen. It is read as 16 by 9
// colours a few times a second; those light the keys, the city, and a cloud of
// loose pixels around the screen.
import {
  BoxGeometry,
  Color,
  DataTexture,
  DynamicDrawUsage,
  FloatType,
  InstancedMesh,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three'

const W = 16
const H = 9

export function createSpill(renderer, width, place, small) {
  const now = new Float32Array(W * H * 4)
  const goal = new Float32Array(W * H * 4)
  const texture = new DataTexture(now, W, H, RGBAFormat, FloatType)
  texture.minFilter = texture.magFilter = LinearFilter
  let wait = 0
  let from = null
  let busy = false

  // The graphics chip shrinks the picture and hands the 144 colours back when
  // it is ready, so reading a video never holds up a frame.
  const shrunk = new WebGLRenderTarget(W, H, { depthBuffer: false })
  const raw = new Uint8Array(W * H * 4)
  const scene = new Scene()
  const eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uTex: { value: null } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D uTex; varying vec2 vUv;
        void main(){ vec3 c = vec3(0.0); for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) c += texture2D(uTex, vUv + (vec2(float(x), float(y)) - 1.5) / vec2(${W * 4}.0, ${H * 4}.0)).rgb;
          gl_FragColor = vec4(c / 16.0, 1.0); }`,
    }),
  )
  quad.frustumCulled = false
  scene.add(quad)

  const read = (source, tone) => {
    busy = true
    quad.material.uniforms.uTex.value = source
    renderer.setRenderTarget(shrunk)
    renderer.render(scene, eye)
    renderer.setRenderTarget(null)
    renderer
      .readRenderTargetPixelsAsync(shrunk, 0, 0, W, H, raw)
      .then(() => {
        for (let i = 0; i < raw.length; i += 4) {
          const r = (raw[i] / 255) ** 2.2
          const g = (raw[i + 1] / 255) ** 2.2
          const b = (raw[i + 2] / 255) ** 2.2
          const grey = (r + g + b) / 3
          // Richer than the picture itself, and always with some of the project.
          const add = 0.14 + grey * 0.3
          goal[i] = Math.max(0, grey + (r - grey) * 1.7) * 0.62 + tone[0] * add
          goal[i + 1] = Math.max(0, grey + (g - grey) * 1.7) * 0.62 + tone[1] * add
          goal[i + 2] = Math.max(0, grey + (b - grey) * 1.7) * 0.62 + tone[2] * add
          goal[i + 3] = 1
        }
      })
      .catch(() => {})
      .finally(() => (busy = false))
  }

  const high = (width * 9) / 16
  const cell = width / 24
  const count = small ? 90 : 190
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), count)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.visible = false
  const rnd = (i, s) => Math.abs(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453) % 1
  const bits = Array.from({ length: count }, (_, i) => {
    // Somewhere on the edge, then outwards; thinner the further it gets.
    const away = cell * (0.7 + rnd(i, 1) ** 2.2 * 8)
    const along = rnd(i, 2) * (width * 2 + high * 1.6)
    let x
    let y
    if (along < width * 2) {
      x = (along % width) - width / 2
      y = (along < width ? 1 : -1) * (high / 2 + away)
    } else {
      const s = along - width * 2
      const right = s < high
      x = right ? width / 2 + away : -width / 2 - away * 0.45
      y = ((right ? s : (s - high) / 0.6) / high - 0.5) * high
    }
    x = (Math.round(x / cell - 0.5) + 0.5) * cell
    y = (Math.round(y / cell - 0.5) + 0.5) * cell
    const u = Math.min(W - 1, Math.max(0, Math.round((x / width + 0.5) * W - 0.5)))
    const v = Math.min(H - 1, Math.max(0, Math.round((y / high + 0.5) * H - 0.5)))
    return { x, y, at: (v * W + u) * 4, far: Math.min(1, away / (cell * 8)), r: rnd(i, 3), s: rnd(i, 4) }
  })
  const dummy = new Object3D()
  const color = new Color()

  return {
    mesh,
    texture,
    now,
    // The colour at a point of the picture, 0 to 1 both ways, from below.
    at(u, v) {
      return (Math.min(H - 1, Math.max(0, Math.floor(v * H))) * W + Math.min(W - 1, Math.max(0, Math.floor(u * W)))) * 4
    },
    update(source, moving, tone, holder, show, t, dt) {
      wait -= dt
      if (source && !busy && (source !== from || (moving && wait <= 0))) {
        read(source, tone)
        from = source
        wait = 0.07
      }
      const k = 1 - Math.exp(-Math.max(dt, 0.008) * 7)
      for (let i = 0; i < now.length; i++) now[i] += (goal[i] - now[i]) * k
      texture.needsUpdate = true
      mesh.visible = show > 0.01
      if (!mesh.visible) return
      bits.forEach((b, i) => {
        const on = Math.min(1, Math.max(0, show * 2.2 - b.far - b.s * 0.25))
        const beat = Math.sin(t * (0.5 + b.r * 0.9) + b.s * 30)
        place(dummy, b.x, b.y, 0.1 + beat * 0.12 + b.far * (b.r - 0.35) * 2.6 + (1 - on) * 3)
        dummy.quaternion.premultiply(holder.quaternion)
        dummy.position.applyMatrix4(holder.matrixWorld)
        dummy.scale.setScalar(cell * 0.9 * on * (1 - b.far * 0.62) * (0.86 + beat * 0.14))
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        const a = (1.25 - b.far * 0.95) * (0.75 + beat * 0.25)
        mesh.setColorAt(i, color.setRGB(now[b.at] * a, now[b.at + 1] * a, now[b.at + 2] * a))
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    },
    dispose() {
      texture.dispose()
      shrunk.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
