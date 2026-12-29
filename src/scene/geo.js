export const CITIES = {
  doha: { lat: 25.2854, lon: 51.531 },
  delhi: { lat: 28.5456, lon: 77.2732 },
  guildford: { lat: 51.2362, lon: -0.5704 },
}

const rad = Math.PI / 180

export function toVector({ lat, lon }) {
  const c = Math.cos(lat * rad)
  return [c * Math.sin(lon * rad), Math.sin(lat * rad), c * Math.cos(lon * rad)]
}

export function toLatLon([x, y, z]) {
  return { lat: Math.asin(y) / rad, lon: Math.atan2(x, z) / rad }
}

// A point part of the way along the shortest path between two places.
export function along(from, to, t) {
  const a = toVector(from)
  const b = toVector(to)
  const w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
  const p = Math.sin((1 - t) * w) / Math.sin(w)
  const q = Math.sin(t * w) / Math.sin(w)
  return a.map((v, i) => v * p + b[i] * q)
}

export function kilometres(from, to) {
  const a = toVector(from)
  const b = toVector(to)
  return 6371 * Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
}
