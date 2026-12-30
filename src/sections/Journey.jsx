import { useEffect, useMemo, useRef } from 'react'
import journey from '../data/journey.json'
import { filled } from '../lib/content'
import { along, CITIES, kilometres, toLatLon } from '../scene/geo'
import { India, Qatar, Uk } from '../components/Dioramas'
import Traveller from '../components/Traveller'
import { ArrowIcon } from '../components/Icons'

const SCENES = { qatar: Qatar, india: India, uk: Uk }
const GLOW = {
  qatar: 'linear-gradient(to top, #ff7a55 0%, #c12a45 22%, #6a1230aa 48%, transparent 78%)',
  india: 'linear-gradient(to top, #ffae5c 0%, #e2553c 22%, #7d1f2eaa 48%, transparent 78%)',
  uk: 'linear-gradient(to top, #d0607c 0%, #7a2348 24%, #3d1230aa 50%, transparent 78%)',
}

const stops = journey.stops.map((s) => ({ ...s, parts: s.parts.filter((p) => filled(p.title) && filled(p.body)) }))
const legs = stops.slice(1).map((to, i) => ({
  from: stops[i],
  to,
  km: Math.round(kilometres(CITIES[stops[i].city], CITIES[to.city]) / 10) * 10,
}))

const clamp = (v) => Math.min(1, Math.max(0, v))
// The figure walks on by itself in this long, so nobody has to scroll it along.
const WALK = 1500
const THROW = 800
const smooth = (t) => t * t * (3 - 2 * t)

function Arrival({ stop, refs }) {
  const Diorama = SCENES[stop.id]
  return (
    <div ref={refs} className="relative h-[125svh]" id={stop.id}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0" style={{ background: GLOW[stop.id], opacity: 'var(--in, 0)' }} aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-[3.6rem] bg-night md:hidden" aria-hidden />
        <Diorama />
        <Traveller
          stop={stop.id}
          className={`absolute bottom-[calc(3.5rem+2.6svh)] h-[21svh] w-auto md:bottom-[3.2svh] md:h-[23svh] ${stop.id}`}
          style={{ left: 'calc(-14% + var(--walk, 0) * 60%)' }}
        />
        <header className="relative mx-auto max-w-7xl px-5 pt-24 sm:px-8 lg:pt-[13svh]" style={{ opacity: 'var(--in, 0)' }}>
          <h3 className="text-[clamp(3.2rem,9.5vw,8.5rem)] leading-[0.95] tracking-[-0.035em] [text-shadow:0_2px_40px_#12070880]">
            {stop.country}
          </h3>
          <p className="mt-3 text-lg text-bone sm:text-xl">{stop.line}</p>
          <p className="text-ash">{stop.years}</p>
        </header>
      </div>
    </div>
  )
}

function Part({ part }) {
  const when = filled(part.when)
  return (
    <li id={part.id} className="grid gap-x-10 gap-y-2 border-t border-rust py-8 sm:grid-cols-[8.5rem_1fr] sm:py-10">
      <div className="text-[15px] text-ash">
        <p className="text-ember">{part.label}</p>
        {when && <p className="mt-0.5">{when}</p>}
      </div>
      <div>
        <h4 className="font-serif text-2xl font-light leading-tight sm:text-3xl">{part.title}</h4>
        <p className="mt-3 max-w-[60ch] text-ash">{part.body}</p>
        {part.link && (
          <a
            href={part.link.url}
            {...(part.link.url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-bone underline decoration-ember underline-offset-4 hover:text-ember"
          >
            {part.link.label}
            <ArrowIcon width={15} height={15} />
          </a>
        )}
      </div>
    </li>
  )
}

function Chapter({ stop, refs, last }) {
  return (
    <div
      ref={refs}
      className="relative"
      style={{ background: last ? '#120708' : 'linear-gradient(to bottom, #120708 calc(100% - 9rem), transparent)' }}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-36 pt-16 sm:px-8 lg:grid-cols-[1fr_2.1fr] lg:pt-24">
        <p className="font-serif text-3xl font-light leading-tight lg:sticky lg:top-28 lg:self-start lg:text-4xl">
          {stop.heading}
        </p>
        <ul className="border-b border-rust">
          {stop.parts.map((p) => (
            <Part key={p.id} part={p} />
          ))}
        </ul>
      </div>
    </div>
  )
}

function Flight({ leg, refs, kmRef }) {
  return (
    <div ref={refs} className="relative h-[160svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-between overflow-hidden px-5 pb-24 pt-24 text-center [text-shadow:0_0_10px_#120708,0_0_4px_#120708] sm:px-8 md:pb-12">
        <p className="font-serif text-2xl font-light sm:text-3xl" style={{ opacity: 'var(--show, 0)' }}>
          {leg.from.country} to {leg.to.id === 'uk' ? 'the UK' : leg.to.country}
        </p>
        <p className="tabular-nums text-ash" style={{ opacity: 'var(--show, 0)' }}>
          <span ref={kmRef} className="text-bone">
            0
          </span>{' '}
          of {leg.km.toLocaleString('en-GB')} km, by paper plane
        </p>
      </div>
    </div>
  )
}

export default function Journey({ stage, listeners, reduced }) {
  const root = useRef(null)
  const intro = useRef(null)
  const arrivals = useRef([])
  const chapters = useRef([])
  const flights = useRef([])
  const km = useRef([])
  const pins = useRef({})
  const pinLayer = useRef(null)
  const cityNames = useMemo(() => Object.fromEntries(stops.map((s) => [s.city, s.id === 'uk' ? 'Guildford' : s.id === 'india' ? 'Delhi' : 'Doha'])), [])

  useEffect(() => {
    let raf = 0
    let last = 0
    const eased = {}
    const walked = {}
    const set = (el, name, value) => el.style.setProperty(name, value.toFixed(4))

    // Where the globe should be for each stretch of the page.
    const update = () => {
      raf = 0
      const h = window.innerHeight
      const wide = window.innerWidth >= 1024
      const top = (el) => el.getBoundingClientRect().top
      let moving = false
      const time = performance.now()
      const dt = Math.min(50, time - last)
      last = time
      const glide = (key, target) => {
        const from = eased[key] ?? target
        const next = reduced || Math.abs(target - from) < 0.0008 ? target : from + (target - from) * 0.16
        eased[key] = next
        if (next !== target) moving = true
        return next
      }

      const introTop = top(intro.current)
      const view = {
        morph: smooth(clamp(1 - (introTop - h * 0.1) / (h * 0.75))),
        lat: 24,
        lon: 48,
        zoom: 1,
        x: wide ? 0.2 : 0,
        y: wide ? 0 : -0.17,
        leg: -1,
        t: 0,
      }
      const towards = (next, t) => {
        for (const k of ['lat', 'lon', 'zoom', 'x', 'y']) view[k] += (next[k] - view[k]) * smooth(clamp(t))
      }

      arrivals.current.forEach((el, i) => {
        const y = top(el)
        const city = CITIES[stops[i].city]
        // The globe hangs behind the skyline like a second, larger sun.
        const spot = { ...city, lat: city.lat - 6, zoom: 1.12, x: wide ? 0.2 : 0.1, y: wide ? 0.1 : 0.03 }
        if (y < h) towards(spot, (h - y) / h)
        if (y < h && i > 0) {
          view.leg = i - 0.5 // the last leg is flown, the next isn't drawn yet
          view.t = 0
        }
        const inn = glide(`in${i}`, smooth(clamp((h * 0.9 - y) / (h * 0.7))))
        let ms = walked[i] ?? 0
        if (y > h) ms = 0
        else if (y < h * 0.45 && ms < WALK + THROW) {
          ms = reduced ? WALK + THROW : ms + dt
          moving = true
        }
        walked[i] = ms
        const walk = clamp(ms / WALK)
        set(el, '--in', inn)
        set(el, '--walk', walk)
        set(el, '--step', Math.sin(walk * Math.PI * 6))
        set(el, '--throw', clamp((ms - WALK) / THROW))
        el.dataset.there = walk === 1

        const flight = flights.current[i]
        if (!flight) return
        const fy = top(flight)
        if (fy < h) {
          const from = CITIES[stops[i].city]
          const to = CITIES[stops[i + 1].city]
          // Take off while the scene is still sliding in.
          const run = clamp((h * 0.3 - fy) / (flight.offsetHeight - h * 0.7))
          const t = smooth(clamp((run - 0.06) / 0.86))
          const here = toLatLon(along(from, to, t))
          const span = i === 0 ? 1.5 : 1.12
          towards({ ...here, zoom: span, x: 0, y: 0 }, (h - fy) / h)
          view.leg = i
          view.t = t
          km.current[i].textContent = (Math.round((t * legs[i].km) / 10) * 10).toLocaleString('en-GB')
          set(flight, '--show', clamp((h * 0.35 - fy) / (h * 0.35)))
        }
      })

      if (stage) {
        stage.setJourney(view)
        // Nothing to draw while a chapter or the chat covers the whole screen.
        const covered = chapters.current.some((el, i) => {
          const b = el.getBoundingClientRect()
          return b.top <= 0 && (b.bottom - (i < 2 ? 150 : 0) >= h || i === 2)
        })
        stage.run(!covered)
      }
      if (moving) raf = requestAnimationFrame(update)
    }
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [stage, reduced])

  // City names ride on the globe.
  useEffect(() => {
    const place = (f) => {
      if (pinLayer.current) pinLayer.current.style.visibility = f.cities.length ? 'visible' : 'hidden'
      for (const c of f.cities) {
        const el = pins.current[c.id]
        el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
        el.style.opacity = Math.min(1, Math.max(0, (c.front - 0.15) * 5)).toFixed(2)
      }
    }
    const all = listeners.current
    all.add(place)
    return () => all.delete(place)
  }, [listeners])

  return (
    <section id="journey" ref={root} className="relative" aria-labelledby="journey-title">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div ref={pinLayer} className="sticky top-0 h-svh overflow-hidden" style={{ visibility: 'hidden' }}>
          {Object.entries(cityNames).map(([id, name]) => (
            <div
              key={id}
              ref={(el) => {
                pins.current[id] = el
              }}
              className="absolute left-0 top-0 opacity-0"
            >
              <span className="absolute -left-[5px] -top-[5px] h-2.5 w-2.5 rounded-full bg-ember shadow-[0_0_0_4px_#ff514733,0_0_18px_4px_#ff514788]" />
              <span className="absolute left-3.5 top-0 -translate-y-1/2 text-sm font-medium [text-shadow:0_0_8px_#120708,0_0_3px_#120708]">{name}</span>
            </div>
          ))}
        </div>
      </div>

      <div ref={intro} className="relative h-[130svh]">
        <div className="sticky top-0 mx-auto flex h-svh max-w-7xl flex-col px-5 pt-24 sm:px-8 lg:justify-center lg:pt-0">
          <h2 id="journey-title" className="max-w-xl text-[clamp(2.7rem,6.5vw,5.6rem)] tracking-[-0.03em]">
            {journey.intro.title}
          </h2>
          <p className="mt-5 max-w-sm text-ash sm:text-lg">{journey.intro.body}</p>
        </div>
      </div>

      {stops.map((s, i) => (
        <div key={s.id}>
          <Arrival
            stop={s}
            refs={(el) => {
              arrivals.current[i] = el
            }}
          />
          <Chapter
            stop={s}
            last={i === stops.length - 1}
            refs={(el) => {
              chapters.current[i] = el
            }}
          />
          {legs[i] && (
            <Flight
              leg={legs[i]}
              kmRef={(el) => {
                km.current[i] = el
              }}
              refs={(el) => {
                flights.current[i] = el
              }}
            />
          )}
        </div>
      ))}
    </section>
  )
}
