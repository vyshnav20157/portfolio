import { useEffect, useRef } from 'react'
import journey from '../data/journey.json'
import { filled } from '../lib/content'
import { India, Qatar, Uk } from '../components/Dioramas'
import Traveller from '../components/Traveller'
import { ArrowIcon } from '../components/Icons'

const SCENES = { qatar: Qatar, india: India, uk: Uk }
const SKY = {
  qatar: 'linear-gradient(to top, #ff7a55 0%, #c12a45 24%, #6a1230aa 50%, transparent 82%)',
  india: 'linear-gradient(to top, #ffae5c 0%, #e2553c 24%, #7d1f2eaa 50%, transparent 82%)',
  uk: 'linear-gradient(to top, #d0607c 0%, #7a2348 26%, #3d1230aa 52%, transparent 82%)',
}

// Everything below is measured in screens of scrolling.
const LEAD = 0.35 // the title, before the walk starts
const EDGE = 0.12 // walking in, before the first text
const PART = 0.36 // one piece of text
const PAN = 0.55 // one country sliding into the next
const APART = 1.16 // how far apart the countries stand, so their edges overlap
const FROM = 0.05
const TO = 0.9
const END = 0.76 // where the walk stops for good

const stops = journey.stops.map((s) => ({ ...s, parts: s.parts.filter((p) => filled(p.title) && filled(p.body)) }))
let total = LEAD
for (const s of stops) {
  s.start = total
  s.length = EDGE + s.parts.length * PART
  s.parts.forEach((p, k) => {
    p.start = s.start + EDGE + k * PART
    p.slot = s.parts.length > 1 ? k / (s.parts.length - 1) : 0
  })
  total += s.length + PAN
}
total -= PAN - 0.12

const clamp = (v) => Math.min(1, Math.max(0, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

function Part({ part, refs, onFocus }) {
  const when = filled(part.when)
  return (
    <li
      ref={refs}
      onFocus={onFocus}
      className="absolute inset-x-5 top-[12.5rem] opacity-0 [text-shadow:0_0_18px_#120708,0_0_5px_#120708b0] sm:inset-x-8 sm:max-w-[34rem] lg:left-[calc(36%+var(--slot)*(62%-30rem))] lg:right-auto lg:top-[15svh] lg:w-[30rem] short:top-[13svh]"
      style={{ '--slot': part.slot }}
    >
      <p className="text-[15px]">
        <span className="font-medium text-[#ff8a7a]">{part.label}</span>
        {when && <span className="ml-3 text-bone/75">{when}</span>}
      </p>
      <h4 className="mt-1.5 text-balance font-serif text-[1.65rem] font-light leading-[1.15] lg:text-[2.3rem] short:text-[1.9rem]">{part.title}</h4>
      <p className="mt-3 text-[16px] leading-[1.55] text-bone/90 short:mt-2">{part.body}</p>
      {part.link && (
        <a
          href={part.link.url}
          {...(part.link.url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
          className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-medium text-bone underline decoration-ember decoration-2 underline-offset-4 hover:text-ember short:mt-2"
        >
          {part.link.label}
          <ArrowIcon width={15} height={15} />
        </a>
      )}
    </li>
  )
}

// One long walk. The page scrolls down, the world goes past sideways: the figure
// crosses a country from left to right, then the next one slides in around them.
export default function Journey({ reduced }) {
  const root = useRef(null)
  const screen = useRef(null)
  const intro = useRef(null)
  const walker = useRef(null)
  const refs = useRef({})
  const keep = (key) => (el) => {
    refs.current[key] = el
  }

  useEffect(() => {
    let raf = 0
    let last = 0
    let at = null // where the walk is, trailing the scroll a little
    let world = null
    let stride = 0
    let alive = true

    const place = (enter, width, height, dt) => {
      // Where the camera is, and how far the figure is across the screen.
      let camera = 0
      let x = mix(-0.12, FROM, clamp(at / LEAD))
      let here = 0
      const pans = []
      stops.forEach((s, i) => {
        const t = clamp((at - s.start) / s.length)
        const final = i === stops.length - 1
        if (at >= s.start) x = mix(FROM, final ? END : TO, t)
        const raw = final ? 0 : clamp((at - s.start - s.length) / PAN)
        const p = reduced ? Math.round(raw) : smooth(raw)
        pans.push({ raw, p })
        camera += p * APART
        if (p > 0 && p < 1) x = mix(TO, FROM, p)
        if (p > 0.5) here = i + 1
        refs.current[`scene${i}`].style.setProperty('--drift', t.toFixed(4))
      })

      stops.forEach((s, i) => {
        const el = refs.current[`scene${i}`]
        const offset = i * APART - camera
        const near = Math.abs(offset) < 1.15
        el.style.visibility = near && enter > 0 ? 'visible' : 'hidden'
        el.style.transform = `translate3d(${(offset * width).toFixed(1)}px, 0, 0)`
        el.dataset.edges = near && offset !== 0
        el.style.setProperty('--in', i === 0 ? enter.toFixed(4) : 1)

        const before = i === 0 ? clamp((at - LEAD * 0.75) / (LEAD * 0.4)) : clamp((pans[i - 1].raw - 0.6) / 0.35)
        const after = clamp(1 - pans[i].raw / 0.35)
        refs.current[`sky${i}`].style.opacity = i === 0 ? enter : pans[i - 1].p
        const head = refs.current[`head${i}`]
        head.style.opacity = before * after
        head.style.transform = `translateX(${((1 - before) * 40 - (1 - after) * 40).toFixed(1)}px)`

        s.parts.forEach((part, k) => {
          const closing = i === stops.length - 1 && k === s.parts.length - 1
          const inn = clamp((at - part.start) / 0.055)
          const out = closing ? 1 : clamp((part.start + PART - at) / 0.045)
          const li = refs.current[part.id]
          li.style.opacity = inn * out
          li.style.transform = `translateX(${((1 - smooth(inn)) * 36 - (1 - smooth(out)) * 36).toFixed(1)}px)`
          li.style.pointerEvents = inn * out > 0.6 ? 'auto' : 'none'
          li.style.zIndex = inn * out > 0.6 ? 1 : 0
        })
        refs.current[`look${i}`].style.opacity = i === here ? 1 : 0
      })
      const title = clamp(1 - (at - LEAD * 0.45) / (LEAD * 0.4))
      intro.current.style.opacity = title * enter
      intro.current.style.transform = `translateX(${((title - 1) * 40).toFixed(1)}px)`

      // Legs follow the ground covered, and come to rest when the scrolling does.
      const now = (camera + x) * width
      const moved = world === null ? 0 : now - world
      world = now
      const pace = clamp(Math.abs(moved) / Math.max(dt, 0.001) / 60)
      stride += (pace - stride) * (1 - Math.exp(-9 * dt))
      if (stride < 0.01) stride = 0
      const step = Math.sin((now / (height * 0.2)) * Math.PI * 2) * stride
      const el = walker.current
      if (Math.abs(moved) > 0.4) el.style.setProperty('--dir', moved > 0 ? 1 : -1)
      el.style.transform = `translate3d(${(x * width).toFixed(1)}px, ${(-Math.abs(step) * height * 0.006).toFixed(1)}px, 0)`
      el.style.setProperty('--step', step.toFixed(3))
      el.style.opacity = enter
      const there = at > total - 0.2
      el.dataset.there = there
      if (there) el.style.setProperty('--dir', 1)
    }

    const update = (time) => {
      raf = 0
      const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016)
      last = time
      const height = screen.current.offsetHeight
      const box = root.current.getBoundingClientRect()
      const enter = clamp((window.innerHeight * 0.92 - box.top) / (window.innerHeight * 0.8))
      const target = Math.min(total, Math.max(0, -box.top / height))
      // Wheel steps are smoothed out. A jump from the menu goes straight there.
      if (at === null || reduced || Math.abs(target - at) > 1.6) at = target
      else at += (target - at) * (1 - Math.exp(-9 * dt))
      if (Math.abs(target - at) < 0.0006) at = target
      place(smooth(enter), screen.current.offsetWidth, height, dt)
      if (at !== target || stride > 0) raf = requestAnimationFrame(update)
      else last = 0
    }
    const ask = () => {
      if (!raf && alive) raf = requestAnimationFrame(update)
    }
    const resized = () => {
      world = null
      ask()
    }
    ask()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', resized)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', resized)
    }
  }, [reduced])

  // Browsers stutter the first time they draw a scene like this. While the landing
  // screen is idle, draw it all once, too faint to see, so the walk starts smooth.
  useEffect(() => {
    let timer
    let settled = false
    const el = screen.current
    const rest = () => {
      delete el.dataset.warm
    }
    const warm = () => {
      if (!document.documentElement.classList.contains('arrived')) {
        timer = setTimeout(warm, 400)
      } else if (!settled) {
        settled = true
        timer = setTimeout(warm, 2600) // once everything has faded in
      } else if (window.scrollY < 10) {
        el.dataset.warm = 'half'
        timer = setTimeout(() => {
          if (el.dataset.warm) el.dataset.warm = 'full'
          timer = setTimeout(rest, 700)
        }, 700)
        window.addEventListener('scroll', rest, { once: true, passive: true })
      }
    }
    timer = setTimeout(warm, 3500)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', rest)
      rest()
    }
  }, [])

  // Tabbing to a link walks to where it can be seen.
  const show = (part) => {
    const top = root.current.getBoundingClientRect().top + window.scrollY
    const y = top + (part.start + PART * 0.45) * screen.current.offsetHeight
    if (Math.abs(y - window.scrollY) > screen.current.offsetHeight * PART * 0.5) window.scrollTo(0, y)
  }

  return (
    <section
      id="journey"
      ref={root}
      className="relative"
      style={{ height: `${((total + 1) * 100).toFixed(1)}svh` }}
      aria-labelledby="journey-title"
    >
      {stops.map((s) => (
        <span key={s.id} id={s.id} className="absolute" style={{ top: `${((s.start + EDGE + 0.1) * 100).toFixed(1)}svh` }} />
      ))}
      <div ref={screen} className="walk sticky top-0 h-svh overflow-hidden">
        {stops.map((s, i) => (
          <div key={s.id} ref={keep(`sky${i}`)} className="absolute inset-0 opacity-0" style={{ background: SKY[s.id] }} aria-hidden />
        ))}
        {/* The ground never stops, so there is something to walk on between countries. */}
        <div className="absolute inset-x-0 bottom-0 h-[calc(3.5rem+2svh)] bg-night md:h-[2.4svh]" aria-hidden />
        {stops.map((s, i) => {
          const Diorama = SCENES[s.id]
          return (
            <div key={s.id} ref={keep(`scene${i}`)} className="scene absolute inset-y-0 -left-[15%] w-[130%]" style={{ visibility: 'hidden' }}>
              <Diorama />
            </div>
          )
        })}

        <div
          ref={walker}
          className="absolute bottom-[calc(3.5rem+1.2svh)] left-0 h-[21svh] opacity-0 md:bottom-[1.4svh] md:h-[24svh]"
          aria-hidden
        >
          <div className="relative h-full transition-transform duration-300 ease-out" style={{ transform: 'scaleX(var(--dir, 1))' }}>
            {stops.map((s, i) => (
              <div key={s.id} ref={keep(`look${i}`)} className="absolute bottom-0 left-0 h-full -translate-x-1/2 transition-opacity duration-300">
                <Traveller stop={s.id} className="h-full w-auto max-w-none" />
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto h-full max-w-7xl">
          <header ref={intro} className="absolute inset-x-5 top-24 opacity-0 sm:inset-x-8 lg:top-[17svh]">
            <h2 id="journey-title" className="max-w-xl text-[clamp(2.7rem,6.5vw,5.6rem)] tracking-[-0.03em]">
              {journey.intro.title}
            </h2>
            <p className="mt-4 max-w-sm text-bone/85 sm:text-lg">{journey.intro.body}</p>
          </header>
          {stops.map((s, i) => (
            <div key={s.id}>
              <header ref={keep(`head${i}`)} className="absolute inset-x-5 top-20 opacity-0 sm:inset-x-8 lg:top-[15svh] lg:w-[30%] short:top-[13svh]">
                <h3 className="text-[2.7rem] leading-[0.98] tracking-[-0.03em] lg:text-[clamp(3rem,5vw,4.8rem)]">{s.country}</h3>
                <p className="mt-1.5 text-bone/75 lg:mt-3">{s.years}</p>
                <p className="mt-0.5 font-serif text-xl font-light lg:mt-4 lg:text-2xl">{s.heading}</p>
              </header>
              <ul>
                {s.parts.map((p) => (
                  <Part key={p.id} part={p} refs={keep(p.id)} onFocus={() => show(p)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
