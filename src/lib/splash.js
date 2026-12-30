// Drives the splash that index.html paints, where a neuron grows into the
// outline of the brain. It stays up while the 3D code, the
// mesh and the fonts load, and never longer than CAP even on a bad connection.
const CAP = 9000
const SEEN = 'splash-seen'

function seenBefore() {
  try {
    const seen = sessionStorage.getItem(SEEN)
    sessionStorage.setItem(SEEN, '1')
    return Boolean(seen)
  } catch {
    return false
  }
}

export function createSplash() {
  const el = document.getElementById('splash')
  const count = document.getElementById('splash-count')
  // Long enough to read once, then out of the way for the rest of the visit.
  const floor = seenBefore() ? 0 : 2300
  const started = performance.now()
  let finished = false
  let real = 0
  let onAwake

  const awake = new Promise((resolve) => (onAwake = resolve))
  const finish = () => {
    if (finished) return
    finished = true
    el?.classList.add('done')
    document.documentElement.classList.remove('asleep')
    document.documentElement.classList.add('awake')
    setTimeout(() => el?.remove(), 1200)
    // A shared link like /#journey should still land where it points.
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    onAwake()
  }
  setTimeout(finish, CAP)

  // Shows the slower of real progress and the floor, so it never sits at 100%.
  const tick = () => {
    if (finished || !el) return
    const p = floor ? Math.min(real, (performance.now() - started) / floor) : real
    if (window.__splash) window.__splash.p = p
    count.textContent = `${Math.round(p * 100)}%`
    requestAnimationFrame(tick)
  }
  tick()

  return {
    awake,
    progress(p) {
      real = p
    },
    done() {
      // The last branches need a moment to join up after the loading is done.
      setTimeout(finish, Math.max(0, floor - (performance.now() - started)) + 350)
    },
  }
}
