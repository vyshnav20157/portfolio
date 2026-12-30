import { CatmullRomCurve3, Color, Group, Mesh, ShaderMaterial, TubeGeometry, Vector3 } from 'three'
import { signalFragment, signalVertex } from './shaders'

const SPEED = 1.7 // brain widths a second, near enough
const LONGEST = 1.7 // seconds, however far apart two nodes are
const HOT = new Color('#fff1e8')

// The mesh as a road network. The hemispheres and the cerebellum are separate
// pieces, so short bridges join them where they come closest.
function buildRoads(pos, edge, shade) {
  const n = pos.length / 3
  const near = Array.from({ length: n }, () => [])
  const gap = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2])
  // Folds hide a path, so it prefers the ridges.
  const join = (a, b, extra = 1) => {
    const cost = gap(a, b) * extra * (1 + 0.9 * (1 - (shade[a] + shade[b]) / 2))
    near[a].push(b, cost)
    near[b].push(a, cost)
  }
  for (let i = 0; i < edge.length; i += 2) join(edge[i], edge[i + 1])

  const piece = new Int32Array(n).fill(-1)
  const pieces = []
  for (let s = 0; s < n; s++) {
    if (piece[s] >= 0) continue
    const members = [s]
    piece[s] = pieces.length
    for (let k = 0; k < members.length; k++) {
      const list = near[members[k]]
      for (let j = 0; j < list.length; j += 2) {
        if (piece[list[j]] < 0) {
          piece[list[j]] = pieces.length
          members.push(list[j])
        }
      }
    }
    pieces.push(members)
  }
  for (let a = 0; a < pieces.length; a++) {
    for (let b = a + 1; b < pieces.length; b++) {
      const pairs = pieces[a].filter((_, i) => i % 3 === 0).map((i) => {
        let best = -1, least = Infinity
        for (const j of pieces[b]) {
          const d = gap(i, j)
          if (d < least) {
            least = d
            best = j
          }
        }
        return [i, best, least]
      })
      pairs.sort((x, y) => x[2] - y[2])
      // All along where they meet, so a path can cross at the top instead of
      // diving down between the halves.
      pairs.filter(([, , d], i) => i < 40 || d < 0.15).forEach(([i, j]) => join(i, j, 1.2))
    }
  }
  return near
}

// Shortest way from one node to every other (Dijkstra with a small heap).
function explore(near, start) {
  const cost = new Float64Array(near.length).fill(Infinity)
  const from = new Int32Array(near.length).fill(-1)
  const heap = [[0, start]]
  cost[start] = 0
  while (heap.length) {
    const [c, i] = heap[0]
    const tail = heap.pop()
    if (heap.length) {
      let k = 0
      for (;;) {
        let m = 2 * k + 1
        if (m >= heap.length) break
        if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++
        if (heap[m][0] >= tail[0]) break
        heap[k] = heap[m]
        k = m
      }
      heap[k] = tail
    }
    if (c > cost[i]) continue
    const list = near[i]
    for (let j = 0; j < list.length; j += 2) {
      const next = c + list[j + 1]
      if (next >= cost[list[j]]) continue
      cost[list[j]] = next
      from[list[j]] = i
      let k = heap.push([next, list[j]]) - 1
      while (k > 0) {
        const up = (k - 1) >> 1
        if (heap[up][0] <= heap[k][0]) break
        ;[heap[up], heap[k]] = [heap[k], heap[up]]
        k = up
      }
    }
  }
  return from
}

// Signals that run along the mesh from one node to the ones it is linked to,
// and leave the path lit behind them.
export function createSignals({ pos, edge, shade, reduced }) {
  const near = buildRoads(pos, edge, shade)
  const group = new Group()
  let live = []
  let clock = 0
  let speed = SPEED

  const clear = () => {
    group.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    group.clear()
    live = []
  }

  return {
    group,
    clear,
    show(start, links, color) {
      clear()
      clock = reduced ? 99 : -0.15
      const from = explore(near, start)
      for (const link of links) {
        const path = [link.index]
        while (path[0] !== start && from[path[0]] >= 0) path.unshift(from[path[0]])
        if (path.length < 2) continue
        const curve = new CatmullRomCurve3(
          path.map((i) => {
            const p = new Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
            return p.addScaledVector(p.clone().normalize(), 0.026)
          }),
          false,
          'centripetal',
        )
        const length = curve.getLength()
        const uniforms = {
          uLength: { value: length },
          uHead: { value: 0 },
          uClock: { value: 0 },
          uOpacity: { value: 1 },
          uFrom: { value: new Color(color) },
          uTo: { value: new Color(link.color) },
          uHot: { value: HOT },
          uFlow: { value: reduced ? 0 : 1 },
        }
        const add = (radius, strength, through) => {
          const tube = new Mesh(
            new TubeGeometry(curve, path.length * 5, radius, 6),
            new ShaderMaterial({
              vertexShader: signalVertex,
              fragmentShader: signalFragment,
              uniforms: { ...uniforms, uStrength: { value: strength } },
              transparent: true,
              depthWrite: false,
              depthTest: !through,
            }),
          )
          tube.frustumCulled = false
          tube.renderOrder = 1.5
          group.add(tube)
        }
        add(0.006, 0.38, true) // a hint of it through the brain
        add(0.021, 0.2, false)
        add(0.0075, 1, false)
        live.push({ id: link.id, length, uniforms })
      }
      speed = Math.max(SPEED, ...live.map((s) => s.length / LONGEST))
    },
    update(dt, opacity) {
      clock += dt
      group.visible = opacity > 0.01
      for (const s of live) {
        s.uniforms.uHead.value = Math.max(0, clock * speed)
        s.uniforms.uClock.value = clock
        s.uniforms.uOpacity.value = opacity
      }
    },
    // How far a linked node has woken up, 0 to 1.
    reached(id) {
      const s = live.find((l) => l.id === id)
      return s ? Math.min(1, Math.max(0, (clock * speed - s.length) * 5)) : 1
    },
  }
}
