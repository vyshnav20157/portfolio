import { useEffect } from 'react'

// Fades a section in as the one above leaves, and out again as the next arrives.
// Sets --seen from 0 to 1 on the element.
export function useSeen(ref) {
  useEffect(() => {
    const el = ref.current
    const update = () => {
      const h = window.innerHeight
      const { top, bottom } = el.getBoundingClientRect()
      const seen = Math.min(1, Math.max(0, Math.min((h * 0.8 - top) / (h * 0.4), (bottom - h * 0.12) / (h * 0.33))))
      el.style.setProperty('--seen', seen.toFixed(3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [ref])
}
