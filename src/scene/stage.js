import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Quaternion,
  Matrix4,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three'
import * as glsl from './shaders'
import { along, CITIES, toVector } from './geo'

const EMBER = new Color('#ff5147')
const PALE = new Color('#ffd9cf')
const LOBES = { Frontal: 0, Occipital: 1, Temporal: 2, Parietal: 3, Cerebellum: 4 }
const LEGS = [
  [CITIES.doha, CITIES.delhi, 0.16],
  [CITIES.delhi, CITIES.guildford, 0.3],
]
const FOV = 28
const DISTANCE = 7

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const mix = (a, b, t) => a + (b - a) * t
// Same feel at any frame rate.
const ease = (now, to, rate, dt) => mix(to, now, Math.exp(-rate * dt))
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Same millimetre space as the brain scan: right, forward, up.
const fromScan = ([x, y, z]) => new Vector3(x / 80, (z - 3) / 80, -(y + 20) / 80)

function buildShell(data) {
  const { block, position, shade, lobe, face, stemFace } = data
  const count = position.length / 3
  const points = new Float32Array(position.length)
  for (let i = 0; i < position.length; i++) points[i] = position[i] / 20000

  // The hemispheres and the cerebellum share one triangle list.
  const index = new Uint16Array(face.length * 3 + stemFace.length)
  const ab = new Vector3(), ac = new Vector3(), a = new Vector3(), mid = new Vector3()
  const at = (v, i) => v.set(points[i * 3], points[i * 3 + 1], points[i * 3 + 2])
  for (let b = 0; b < 3; b++) {
    const base = b * block
    // Signed volume says whether this copy is wound inside out.
    let volume = 0
    mid.set(0, 0, 0)
    for (let i = 0; i < block; i += 64) mid.add(at(a, base + i))
    mid.divideScalar(Math.ceil(block / 64))
    for (let i = 0; i < face.length; i += 3) {
      at(a, base + face[i])
      at(ab, base + face[i + 1]).sub(a)
      at(ac, base + face[i + 2]).sub(a)
      volume += a.sub(mid).dot(ab.cross(ac))
    }
    const flip = volume < 0
    for (let i = 0; i < face.length; i += 3) {
      const o = b * face.length + i
      index[o] = base + face[i]
      index[o + 1] = base + face[i + (flip ? 2 : 1)]
      index[o + 2] = base + face[i + (flip ? 1 : 2)]
    }
  }
  stemFace.forEach((v, i) => (index[face.length * 3 + i] = 3 * block + v))

  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(points, 3))
  g.setAttribute('aShade', new BufferAttribute(shade, 1, true))
  g.setAttribute('aLobe', new Float32BufferAttribute(Float32Array.from(lobe), 1))
  g.setIndex(new BufferAttribute(index, 1))
  g.computeVertexNormals()
  return { geometry: g, points, count }
}

function buildNodes(data, points) {
  const { node, edge, lobe, globe } = data
  const n = node.length
  const pos = new Float32Array(n * 3)
  const lobes = new Float32Array(n)
  const rand = new Float32Array(n)
  const home = new Float32Array(n * 3)
  let seed = 7
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = points[node[i] * 3 + k]
      home[i * 3 + k] = globe[i * 3 + k] / 32000
    }
    lobes[i] = lobe[node[i]]
    seed = (seed * 16807) % 2147483647
    rand[i] = seed / 2147483647
  }
  const make = () => {
    const g = new BufferGeometry()
    g.setAttribute('position', position)
    g.setAttribute('aGlobe', aGlobe)
    g.setAttribute('aLobe', aLobe)
    g.setAttribute('aRand', aRand)
    return g
  }
  const position = new BufferAttribute(pos, 3)
  const aGlobe = new BufferAttribute(home, 3)
  const aLobe = new BufferAttribute(lobes, 1)
  const aRand = new BufferAttribute(rand, 1)
  const lines = make()
  lines.setIndex(new BufferAttribute(edge, 1))
  return { dots: make(), lines, pos }
}

function buildPlane() {
  const g = new BufferGeometry()
  // A folded paper dart, nose towards +z.
  const nose = [0, 0, 1.1], l = [-0.75, 0.12, -0.8], r = [0.75, 0.12, -0.8], keel = [0, -0.28, -0.7], c = [0, 0.05, -0.7]
  g.setAttribute('position', new Float32BufferAttribute([nose, l, c, nose, c, r, nose, c, keel].flat(), 3))
  g.setAttribute('color', new Float32BufferAttribute(
    [1, 0.93, 0.9, 1, 0.93, 0.9, 1, 0.93, 0.9, 0.95, 0.72, 0.68, 0.95, 0.72, 0.68, 0.95, 0.72, 0.68, 0.7, 0.2, 0.2, 0.7, 0.2, 0.2, 0.7, 0.2, 0.2], 3))
  return new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, transparent: true }))
}

export function createStage(canvas, data, { reduced = false, hubs = [], onFrame } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 40)
  camera.position.z = DISTANCE

  const brain = new Group()
  const globe = new Group()
  scene.add(brain, globe)

  const { geometry: shellGeometry, points } = buildShell(data)
  const { dots, lines, pos } = buildNodes(data, points)

  const lobeUniforms = {
    uLobe: { value: -1 },
    uLobeAmount: { value: 0 },
    uLobeColor: { value: new Color(EMBER) },
  }
  const shell = new Mesh(
    shellGeometry,
    new ShaderMaterial({
      vertexShader: glsl.shellVertex,
      fragmentShader: glsl.shellFragment,
      uniforms: { ...lobeUniforms, uOpacity: { value: 0 } },
      transparent: true,
    }),
  )
  // Depth first, so the folds behind never show through while it fades.
  const mask = new Mesh(shellGeometry, new MeshBasicMaterial({ colorWrite: false }))
  mask.renderOrder = -1
  brain.add(mask, shell)

  const sea = new Mesh(
    new SphereGeometry(0.985, 72, 48),
    new ShaderMaterial({
      vertexShader: glsl.seaVertex,
      fragmentShader: glsl.seaFragment,
      uniforms: { uOpacity: { value: 0 } },
      transparent: true,
    }),
  )
  globe.add(sea)

  const uniforms = {
    ...lobeUniforms,
    uBrain: { value: brain.matrixWorld },
    uGlobe: { value: globe.matrixWorld },
    uMorph: { value: 0 },
    uReveal: { value: 0 },
    uSwirl: { value: reduced ? 0 : 1 },
    uFireA: { value: new Vector4(0, 0, 0, 99) },
    uFireB: { value: new Vector4(0, 0, 0, 99) },
    uFireColor: { value: new Color(EMBER) },
    uBase: { value: new Color('#ff6a5c') },
    uHot: { value: PALE },
    uSize: { value: 20 },
    uTime: { value: 0 },
  }
  const mesh = (vertexShader, fragmentShader) =>
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false })
  const dotCloud = new Points(dots, mesh(glsl.nodeVertex, glsl.nodeFragment))
  const web = new LineSegments(lines, mesh(glsl.lineVertex, glsl.lineFragment))
  dotCloud.frustumCulled = web.frustumCulled = false
  web.renderOrder = 1
  dotCloud.renderOrder = 2
  scene.add(web, dotCloud)

  const routes = LEGS.map(([from, to, height]) => {
    const curve = new CatmullRomCurve3(
      Array.from({ length: 49 }, (_, i) => {
        const t = i / 48
        return new Vector3(...along(from, to, t)).multiplyScalar(1.004 + height * Math.sin(Math.PI * t))
      }),
    )
    const line = new Mesh(
      new TubeGeometry(curve, 120, 0.0045, 6),
      new ShaderMaterial({
        vertexShader: glsl.routeVertex,
        fragmentShader: glsl.routeFragment,
        uniforms: { uProgress: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: PALE } },
        transparent: true,
        depthWrite: false,
      }),
    )
    line.renderOrder = 3
    globe.add(line)
    return { curve, line }
  })
  const plane = buildPlane()
  plane.renderOrder = 4
  plane.visible = false
  globe.add(plane)

  // Snap each thought to the closest real node.
  const anchors = hubs.map((h) => {
    const want = fromScan(h.at)
    const best = new Vector3()
    const p = new Vector3()
    let least = Infinity
    for (let i = 0; i < pos.length; i += 3) {
      const d = p.set(pos[i], pos[i + 1], pos[i + 2]).distanceToSquared(want)
      if (d < least) {
        least = d
        best.copy(p)
      }
    }
    return { id: h.id, point: best, dir: best.clone().sub(new Vector3(0, -0.1, 0)).normalize() }
  })
  const cities = Object.entries(CITIES).map(([id, c]) => {
    const dir = new Vector3(...toVector(c))
    return { id, dir, point: dir.clone().multiplyScalar(1.006) }
  })

  const REST = { yaw: 1.05, pitch: 0.16 }
  const view = { yaw: REST.yaw + (reduced ? 0 : 1.3), pitch: REST.pitch, spin: 0, cruise: -0.09, aim: null, dragging: false, touched: false }
  const now = { morph: 0, lat: 20, lon: 60, zoom: 1, x: 0, y: 0, settle: reduced ? 1 : 0, lift: 0 }
  let journey = { morph: 0, lat: 20, lon: 60, zoom: 1, x: 0, y: 0, leg: -1, t: 0 }
  let lobeTarget = 0
  let liftTarget = 0
  let revealing = false
  let width = 1, height = 1
  let running = false
  let raf = 0
  let last = 0
  let nextSpark = 3

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    width = w
    height = h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    uniforms.uSize.value = Math.max(13, Math.min(w, h) * 0.021) * renderer.getPixelRatio()
    if (!running) draw(0)
  }

  // Where the brain rests: right of the text on wide screens, under it on phones.
  function brainPlace() {
    const worldH = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360)
    const worldW = worldH * (width / height)
    const wide = width >= 1024
    const size = wide ? Math.min(worldH * 0.35, worldW * 0.235) : Math.min(worldW * 0.40, worldH * 0.225)
    return { worldH, worldW, size, x: wide ? worldW * 0.19 : 0, y: wide ? 0 : worldH * 0.06, lift: worldH * (wide ? 0.09 : 0.05), dodge: wide ? worldW * 0.08 : 0 }
  }

  const v = new Vector3()
  const facing = new Vector3()
  const q = new Quaternion()
  const m4 = new Matrix4()
  const project = (group, a) => {
    v.copy(a.point).applyMatrix4(group.matrixWorld)
    facing.copy(a.dir).applyQuaternion(group.quaternion)
    const front = facing.dot(v.clone().sub(camera.position).normalize().negate())
    v.project(camera)
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, front }
  }

  function draw(dt) {
    const u = uniforms
    u.uTime.value += dt
    u.uFireA.value.w += dt
    u.uFireB.value.w += dt

    if (revealing) u.uReveal.value = Math.min(1, u.uReveal.value + dt / (reduced ? 0.01 : 2.1))
    const born = u.uReveal.value
    if (born > 0.45) now.settle = ease(now.settle, 1, 3.2, dt)

    // Turning the brain.
    if (view.aim) {
      view.yaw += wrap(view.aim.yaw - view.yaw) * (1 - Math.exp(-4 * dt))
      view.pitch = ease(view.pitch, view.aim.pitch, 4, dt)
    } else if (!view.dragging) {
      view.yaw += view.spin * dt
      view.spin = ease(view.spin, reduced || view.touched ? 0 : view.cruise, view.touched ? 2.2 : 1.4, dt)
      if (!view.touched) view.pitch = ease(view.pitch, REST.pitch, 1.5, dt)
    }

    // Scroll is the clock for the journey, smoothed so wheel steps don't show.
    const rate = reduced ? 60 : 7
    for (const k of ['morph', 'lat', 'lon', 'zoom', 'x', 'y']) now[k] = ease(now[k], journey[k], rate, dt)
    if (now.morph < 0.0005) now.morph = 0

    now.lift = ease(now.lift, liftTarget, 4, dt)
    const place = brainPlace()
    const bx = mix(0, place.x, now.settle) - place.dodge * now.lift
    const by = mix(0, place.y, now.settle) + place.lift * now.lift
    brain.position.set(bx, by, 0)
    brain.scale.setScalar(place.size * (1 - 0.1 * now.morph) * (1 - 0.14 * now.lift))
    brain.rotation.set(view.pitch, view.yaw, 0, 'XYZ')
    globe.position.set(now.x * place.worldW, now.y * place.worldH, 0)
    globe.scale.setScalar(Math.min(place.worldH * 0.36, place.worldW * 0.42) * now.zoom)
    globe.rotation.set((now.lat * Math.PI) / 180, (-now.lon * Math.PI) / 180, 0, 'XYZ')
    scene.updateMatrixWorld()

    u.uMorph.value = now.morph
    u.uLobeAmount.value = ease(u.uLobeAmount.value, lobeTarget, 5, dt)
    const body = clamp((born - 0.68) / 0.32, 0, 1) * (1 - clamp(now.morph / 0.4, 0, 1))
    shell.material.uniforms.uOpacity.value = body
    shell.visible = mask.visible = body > 0.002
    const earth = clamp((now.morph - 0.55) / 0.4, 0, 1)
    sea.material.uniforms.uOpacity.value = earth
    sea.visible = earth > 0.002

    routes.forEach(({ line, curve }, i) => {
      const flown = journey.leg > i ? 1 : journey.leg === i ? journey.t : 0
      const seen = journey.leg >= i ? earth : 0
      line.visible = seen > 0.01
      line.material.uniforms.uProgress.value = flown
      line.material.uniforms.uOpacity.value = journey.leg > i ? seen * 0.45 : seen
      if (journey.leg === i) {
        const t = clamp(flown, 0.001, 0.999)
        curve.getPoint(t, plane.position)
        const ahead = curve.getTangent(t).normalize()
        const up = plane.position.clone().normalize()
        const side = new Vector3().crossVectors(up, ahead).normalize()
        plane.quaternion.copy(q.setFromRotationMatrix(m4.makeBasis(side, new Vector3().crossVectors(ahead, side), ahead)))
        const land = Math.min(1, Math.min(t, 1 - t) * 14)
        plane.scale.setScalar(0.062 * land / Math.sqrt(now.zoom))
        plane.visible = earth > 0.5 && t > 0.002 && t < 0.998
      }
    })
    if (journey.leg < 0 || journey.leg >= routes.length) plane.visible = false

    // Idle sparks, so the mesh feels alive before anyone touches it.
    if (!reduced && born >= 1 && now.morph === 0 && u.uTime.value > nextSpark) {
      const i = Math.floor(Math.random() * (pos.length / 3)) * 3
      u.uFireB.value.set(pos[i], pos[i + 1], pos[i + 2], 0)
      nextSpark = u.uTime.value + 3.5 + Math.random() * 3
    }

    renderer.render(scene, camera)
    onFrame?.({
      ready: born >= 0.95,
      morph: now.morph,
      hubs: now.morph < 0.2 ? anchors.map((a) => ({ id: a.id, ...project(brain, a) })) : [],
      cities: earth > 0.3 ? cities.map((c) => ({ id: c.id, ...project(globe, c) })) : [],
    })
  }

  function loop(t) {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    draw(dt)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  renderer.compile(scene, camera)

  const api = {
    reveal() {
      revealing = true
    },
    run(on) {
      if (on === running) return
      running = on
      cancelAnimationFrame(raf)
      if (on) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    },
    setJourney(next) {
      journey = next
    },
    dragStart() {
      view.dragging = view.touched = true
      view.aim = null
      view.spin = 0
    },
    drag(dx, dy, dt) {
      const k = 3.4 / Math.min(width, height)
      view.yaw += dx * k
      view.pitch = clamp(view.pitch + dy * k, -0.9, 1.1)
      view.spin = clamp((dx * k) / Math.max(dt, 0.008), -5, 5)
    },
    dragEnd() {
      view.dragging = false
    },
    // Highlight a lobe and turn it to face the visitor.
    focus({ lobe, color, id, ids, tour }) {
      view.cruise = tour ? -0.15 : -0.09
      if (!lobe) {
        lobeTarget = liftTarget = 0
        view.aim = null
        if (tour) view.touched = false // spread all over, so bring them past one by one
        return
      }
      lobeUniforms.uLobe.value = LOBES[lobe]
      lobeUniforms.uLobeColor.value.set(color)
      lobeTarget = 1
      liftTarget = id ? 1 : 0 // make room for the card
      const picked = anchors.filter((a) => (id ? a.id === id : ids.includes(a.id)))
      const d = picked.reduce((s, a) => s.add(a.dir), new Vector3())
      if (!id && Math.hypot(d.x, d.z) < 0.4 * picked.length) d.copy(picked[0].dir)
      const flat = Math.hypot(d.x, d.z)
      view.touched = true
      view.aim = { yaw: -Math.atan2(d.x, d.z) + (id ? 0.25 : 0), pitch: clamp(Math.atan2(d.y, flat) * 0.7, -0.75, 0.8) }
      if (id && !reduced) {
        uniforms.uFireColor.value.set(color)
        uniforms.uFireA.value.set(picked[0].point.x, picked[0].point.y, picked[0].point.z, 0)
      }
    },
    dispose() {
      api.run(false)
      observer.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
    },
  }
  return api
}
