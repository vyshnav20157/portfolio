import { useEffect, useState } from 'react'

// Content still marked TODO is treated as missing, so unfinished text never
// reaches the live site. Fill it in under src/data and it appears.
export function filled(value) {
  if (!value || typeof value !== 'string') return null
  return value.includes('TODO') ? null : value
}

// Public files need the base path when the site is served from a subfolder
// (GitHub Pages project sites).
export function asset(path) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setReduced(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return reduced
}
