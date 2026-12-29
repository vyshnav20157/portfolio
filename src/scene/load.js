import { asset } from '../lib/content'

const TYPES = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array }

function unpack(buffer) {
  const headLength = new DataView(buffer).getUint32(0, true)
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headLength)))
  const base = 4 + headLength
  const out = { block: head.block }
  for (const [name, [type, offset, size]] of Object.entries(head.arrays)) {
    out[name] = new TYPES[type](buffer, base + offset, size)
  }
  return out
}

async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  // Content-Length is the compressed size, so the known size is the fallback.
  const total = Number(res.headers.get('content-length')) || 500000
  const reader = res.body.getReader()
  const parts = []
  let got = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    got += value.length
    onProgress(Math.min(1, got / total))
  }
  return new Blob(parts).arrayBuffer()
}

// Everything the splash screen waits for: the 3D code, the mesh and the fonts.
export async function loadScene(onProgress) {
  const done = { code: 0, mesh: 0, fonts: 0 }
  const report = () => onProgress(done.code * 0.35 + done.mesh * 0.5 + done.fonts * 0.15)
  const [{ createStage }, buffer] = await Promise.all([
    import('./stage').then((m) => {
      done.code = 1
      report()
      return m
    }),
    fetchWithProgress(asset('models/scene.bin'), (p) => {
      done.mesh = p
      report()
    }),
    document.fonts.ready.then(() => {
      done.fonts = 1
      report()
    }),
  ])
  return { createStage, data: unpack(buffer) }
}
