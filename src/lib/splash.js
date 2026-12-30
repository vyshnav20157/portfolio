// Drives the splash that index.html paints, where a neuron grows into the
// outline of the brain. It stays up while the 3D code, the mesh and the fonts
// load, and never longer than CAP even on a bad connection.
const CAP = 9000
// The name has the screen to itself for a moment before the rest comes in.
const ALONE = 2700
const ALONE_AGAIN = 1700

export function createSplash() {
  const el = document.getElementById('splash')
  const neuron = window.__splash
  const root = document.documentElement
  let finished = false
  let onAwake

  const arrive = () => {
    root.classList.add('arrived')
    for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) window.removeEventListener(e, arrive)
  }
  const awake = new Promise((resolve) => (onAwake = resolve))
  const finish = () => {
    if (finished) return
    finished = true
    el?.classList.add('done')
    root.classList.remove('asleep')
    root.classList.add('awake')
    setTimeout(() => {
      neuron?.stop()
      el?.remove()
    }, 1300)
    // A shared link like /#journey should still land where it points.
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (target || still) arrive()
    else {
      setTimeout(arrive, neuron?.quick ? ALONE_AGAIN : ALONE)
      // Anyone who starts using the page shouldn't have to wait for it.
      for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) window.addEventListener(e, arrive, { passive: true })
    }
    onAwake()
  }
  setTimeout(finish, CAP)

  return {
    awake,
    progress(p) {
      neuron?.load(p)
    },
    // Loading is done, so let the neuron finish growing and hand over.
    done() {
      Promise.resolve(neuron?.grown).then(finish)
    },
  }
}
