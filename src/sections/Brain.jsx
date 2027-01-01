import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import brain from '../data/brain-nodes.json'
import skills from '../data/skills.json'
import site from '../data/site.json'
import ShowMe from '../components/ShowMe'
import ThoughtCard from '../components/ThoughtCard'

const byCategory = Object.fromEntries(brain.categories.map((c) => [c.id, c]))
const modeOf = (n) => (n.category === 'projects' || n.category === 'skills' ? n.category : 'brain')
const MODES = [
  { id: 'projects', label: 'Projects', hint: 'Click a project to see what it draws on.' },
  { id: 'skills', label: 'Skills', hint: "Click a skill to see what's under it." },
  { id: 'brain', label: 'Pick my brain', hint: 'Drag to turn it. Click a glowing node to look inside.' },
]

function useDrag(stage) {
  const last = useRef(null)
  const end = () => {
    last.current = null
    stage?.dragEnd()
  }
  return {
    onPointerDown: (e) => {
      if (!stage || e.button > 0) return
      last.current = { x: e.clientX, y: e.clientY, t: performance.now() }
      e.currentTarget.setPointerCapture(e.pointerId)
      stage.dragStart()
    },
    onPointerMove: (e) => {
      if (!last.current) return
      const t = performance.now()
      const touch = e.pointerType === 'touch'
      // On touch, up and down belong to the page, so only sideways turns it.
      stage.drag(e.clientX - last.current.x, touch ? 0 : e.clientY - last.current.y, (t - last.current.t) / 1000)
      last.current = { x: e.clientX, y: e.clientY, t }
    },
    onPointerUp: end,
    onPointerCancel: end,
  }
}

const headers = skills.map((g) => g.header)

// The nodes of one category.
function NodeList({ nodes, picked, onPick, roomy = false, className = '' }) {
  return (
    <ul className={`flex flex-wrap ${roomy ? 'gap-x-5' : 'gap-x-4 short:gap-x-3'} ${className}`}>
      {nodes.map((n) => (
        <li key={n.id}>
          <button
            onClick={() => onPick(n)}
            aria-pressed={picked === n.id}
            className={`py-1 text-left text-[15px] underline-offset-4 hover:text-bone hover:underline ${roomy ? 'lg:py-0.5 short:block short:py-0 short:text-sm' : 'lg:py-px lg:text-sm short:block short:py-0 short:text-[13px] short:leading-[1.45]'} ${
              picked === n.id ? 'text-bone underline' : 'text-ash'
            }`}
          >
            {n.title}
          </button>
        </li>
      ))}
    </ul>
  )
}

const colored = (ids = [], nodes) =>
  ids
    .map((id) => nodes.find((n) => n.id === id))
    .filter(Boolean)
    .map((n) => ({ ...n, color: byCategory[n.category].color }))

export default function Brain({ canvasRef, nodes, stage, listeners, opened, onAsk }) {
  const [mode, setMode] = useState('brain')
  const [group, setGroup] = useState(null)
  const [picked, setPicked] = useState(null)
  const [header, setHeader] = useState(headers[0]) // phones show one group of skills at a time
  const [cameFrom, setCameFrom] = useState(null) // the thought that led to this one
  const [showing, setShowing] = useState(false)
  const hubs = useRef({})
  const layer = useRef(null)
  const drag = useDrag(stage)
  const corner = useRef(null)
  const options = useRef(null)
  const root = useRef(null)
  const name = useRef(null)

  const node = nodes.find((n) => n.id === picked)
  const linked = useMemo(() => colored(node?.links, nodes), [node, nodes])
  const leads = useMemo(() => colored(node?.leads, nodes), [node, nodes])
  const [origin] = useMemo(() => colored(cameFrom ? [cameFrom] : [], nodes), [cameFrom, nodes])
  const shown = useMemo(() => [...nodes.filter((n) => modeOf(n) === mode), ...linked], [nodes, mode, linked])
  const categories = brain.categories.filter((c) => c.id !== 'projects' && c.id !== 'skills' && nodes.some((n) => n.category === c.id))

  useEffect(() => {
    if (!stage) return
    const c = byCategory[node?.category ?? group]
    if (node) {
      // The card covers a corner of the brain, or its lower edge on phones.
      const wide = corner.current.offsetParent
      const { left, top } = (wide ? corner : options).current.getBoundingClientRect()
      const avoid = { left: wide ? left : -Infinity, top: top - layer.current.getBoundingClientRect().top }
      stage.focus({ id: node.id, color: c.color, links: linked.map(({ id, color }) => ({ id, color })), from: origin, avoid })
    }
    else if (c?.lobe) stage.focus({ lobe: c.lobe, color: c.color, ids: nodes.filter((n) => n.category === c.id).map((n) => n.id) })
    else stage.focus({ tour: Boolean(c) || mode !== 'brain' })
  }, [stage, mode, group, node, linked, origin, nodes])

  // Scrolling on fades the brain, its nodes and the text together as they move up.
  useEffect(() => {
    const el = root.current
    const update = () => {
      const h = window.innerHeight
      const past = window.scrollY - Math.max(0, el.offsetHeight - h)
      const away = Math.min(1, Math.max(0, past / (h * 0.6)))
      el.style.setProperty('--away', away.toFixed(3))
      stage?.setFade(Math.min(1, away * 1.3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [stage])

  // Where the name starts before it moves into place: the middle of its side.
  useLayoutEffect(() => {
    const el = name.current
    const measure = () => {
      const h = window.innerHeight
      const wide = window.innerWidth >= 1024
      const scale = wide ? 1.22 : 1.12
      const box = el.offsetParent
      const middle = el.offsetTop + el.offsetHeight / 2
      const x = wide ? 0 : (box.offsetWidth - el.offsetWidth * scale) / 2 - el.offsetLeft
      el.style.setProperty('--from-x', `${x.toFixed(1)}px`)
      el.style.setProperty('--from-y', `${(wide ? h / 2 - middle : h * 0.02).toFixed(1)}px`)
      el.style.setProperty('--from-scale', scale)
    }
    measure()
    document.fonts.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Runs every frame, so it writes styles directly instead of through React.
  useEffect(() => {
    const widths = new Map()
    const place = (f) => {
      if (layer.current) layer.current.style.visibility = f.hubs.length ? 'visible' : 'hidden'
      const labels = []
      // On phones the options can cover the lower edge of the brain.
      const panel = window.innerWidth < 1024 ? options.current.getBoundingClientRect().top - layer.current.getBoundingClientRect().top - 8 : Infinity
      for (const h of f.hubs) {
        const el = hubs.current[h.id]
        if (!el) continue
        const seen = Math.min(1, Math.max(0, (h.front - 0.05) * 4)) * (f.ready ? 1 - f.fade : 0) * h.reached * (h.y > panel ? 0 : 1)
        const left = h.x > window.innerWidth - 210
        el.style.transform = `translate(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px)`
        el.style.opacity = (seen * (el.dataset.dim === 'true' ? 0.35 : 1)).toFixed(2)
        el.style.pointerEvents = seen > 0.4 ? 'auto' : 'none'
        el.dataset.side = left ? 'left' : 'right'
        if (el.dataset.near !== 'true') continue
        if (!widths.has(h.id)) widths.set(h.id, el.firstChild.offsetWidth + 14)
        const w = widths.get(h.id)
        labels.push({ el, seen, on: el.dataset.on === 'true', front: h.front, x: left ? h.x - 12 - w : h.x + 12, y: h.y - 10, w })
      }
      // Two labels never sit on top of each other. The nearer node keeps its name.
      const kept = []
      labels.sort((a, b) => b.on - a.on || b.front - a.front)
      for (const l of labels) {
        const free = l.seen > 0.3 && kept.every((k) => l.x > k.x + k.w || k.x > l.x + l.w || Math.abs(l.y - k.y) > 19)
        l.el.dataset.hush = !free
        if (free) kept.push(l)
      }
    }
    const set = listeners.current
    set.add(place)
    return () => set.delete(place)
  }, [listeners])

  const pick = (n, from = null) => {
    setCameFrom(from)
    setMode(modeOf(n))
    setGroup(n.category)
    setPicked(n.id)
    if (n.category === 'skills') setHeader(n.group)
  }
  const choose = (id) => {
    setMode(id)
    setGroup(null)
    setPicked(null)
  }
  const clear = () => {
    if (picked) setPicked(null)
    else setGroup(null)
  }
  const toggleGroup = (id) => {
    setPicked(null)
    setGroup(group === id ? null : id)
  }

  // The chatbot can open a project in here from further down the page.
  useEffect(() => {
    if (!opened) return
    setMode(opened.mode)
    setGroup(opened.id ? 'projects' : null)
    setPicked(opened.id ?? null)
    setCameFrom(null)
  }, [opened])

  const card = node && (
    <ThoughtCard
      key={node.id}
      node={node}
      category={byCategory[node.category]}
      linked={linked}
      onPick={(n) => pick(n)}
      leads={leads}
      onFollow={(n) => pick(n, node.id)}
      onShow={() => setShowing(true)}
      onClose={() => setPicked(null)}
      onAsk={onAsk}
    />
  )
  const projects = nodes.filter((n) => n.category === 'projects')
  const inGroup = nodes.filter((n) => (mode === 'skills' ? n.group === header : n.category === (mode === 'projects' ? 'projects' : group)))

  return (
    <section
      ref={root}
      id="top"
      className="relative flex min-h-svh flex-col overflow-clip"
      aria-labelledby="name"
      onKeyDown={(e) => e.key === 'Escape' && clear()}
    >
      <div className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing" {...drag} />
      {/* The brain holds still while the section is taller than the screen, then scrolls away with the text. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="sticky top-0 h-lvh">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div ref={layer} className="after absolute inset-0">
            {shown.map((n) => {
              const isLinked = linked.some((l) => l.id === n.id) || origin?.id === n.id
              return (
                <button
                  key={n.id}
                  ref={(el) => {
                    hubs.current[n.id] = el
                  }}
                  tabIndex={-1}
                  className="hub"
                  data-on={picked === n.id}
                  data-near={picked === n.id || isLinked || (linked.length || origin ? false : mode !== 'brain' || group === n.category)}
                  data-dim={linked.length > 0 || origin ? picked !== n.id && !isLinked : group !== null && group !== n.category}
                  style={{ '--c': byCategory[n.category].color }}
                  onClick={() => pick(n)}
                >
                  <span>{n.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div style={{ opacity: 'calc(1 - var(--away, 0) * 1.3)' }} className="pointer-events-none relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 pb-[4.75rem] pt-20 sm:px-8 md:pb-8 lg:justify-center lg:pt-16 short:pb-4 short:pt-14">
        <header className="max-w-xl">
          <h1 ref={name} id="name" className="name-alone w-fit text-[clamp(2.9rem,7vw,5.9rem)] tracking-[-0.03em] short:text-[3.4rem]">
            {site.name}
          </h1>
          <p className="wake mt-3 text-ash sm:text-lg lg:mt-5 short:mt-3 short:text-base" style={{ '--i': 1 }}>
            {site.title}
          </p>
        </header>

        <div className="lg:mt-9 short:mt-7">
          <div ref={options} className={`wake pointer-events-auto max-w-[26rem] ${mode === 'skills' ? 'lg:max-w-[33rem]' : 'lg:max-w-[30rem]'}`} style={{ '--i': 3 }}>
            <div className="flex gap-5 sm:gap-7" role="group" aria-label="What to look at in the brain">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => choose(m.id)}
                  aria-pressed={mode === m.id}
                  className={`border-b-2 whitespace-nowrap pb-1.5 font-serif text-[clamp(1.25rem,5.6vw,1.5rem)] font-light transition-colors duration-300 ${
                    mode === m.id ? 'border-ember text-bone' : 'border-transparent text-ash hover:text-bone'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === 'projects' ? (
              <ul className="mt-3 hidden max-w-[26rem] lg:block">
                {projects.map((n) => (
                  <li key={n.id} className="border-t border-rust last:border-b">
                    <button
                      onClick={() => pick(n)}
                      aria-pressed={picked === n.id}
                      className={`flex w-full items-center gap-2.5 py-2.5 text-left transition-colors duration-300 hover:text-bone short:py-1.5 ${
                        picked === n.id ? 'text-bone' : 'text-ash'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-transform duration-300 ${picked === n.id ? 'scale-150' : ''}`}
                        style={{ background: byCategory.projects.color }}
                        aria-hidden
                      />
                      {n.title}
                    </button>
                  </li>
                ))}
              </ul>
            ) : mode === 'skills' ? (
              <>
                <dl className="mt-3 hidden lg:block">
                  {headers.map((h) => (
                    <div key={h} className="grid grid-cols-[6rem_1fr] gap-x-4 border-t border-rust py-2.5 last:border-b short:py-2">
                      <dt className="font-serif text-lg font-light leading-6 short:text-[17px]">{h}</dt>
                      <dd>
                        <NodeList roomy nodes={nodes.filter((n) => n.group === h)} picked={picked} onPick={(n) => pick(n)} />
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className={`-mx-5 mt-3 gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:hidden ${picked ? 'hidden' : 'flex'}`}>
                  {headers.map((h) => (
                    <button
                      key={h}
                      onClick={(e) => {
                        setPicked(null)
                        setHeader(h)
                        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
                      }}
                      aria-pressed={header === h}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[15px] transition-colors duration-300 ${
                        header === h ? 'border-bone bg-bone text-night' : 'border-rust bg-night/70 text-ash'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
                {categories.map((c) => {
                  const open = group === c.id
                  return (
                    <li key={c.id} className="shrink-0 lg:border-t lg:border-rust lg:last:border-b">
                      <button
                        onClick={(e) => {
                          toggleGroup(c.id)
                          e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
                        }}
                        aria-expanded={open}
                        className={`flex items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2 text-[15px] transition-colors duration-300 lg:w-full lg:rounded-none lg:border-0 lg:px-0 lg:py-2 lg:text-base short:py-1 ${
                          open
                            ? 'border-bone bg-bone text-night lg:bg-transparent lg:text-bone'
                            : 'border-rust bg-night/70 text-ash hover:text-bone lg:bg-transparent'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
                        {c.label}
                      </button>
                      {open && (
                        <NodeList
                          nodes={inGroup}
                          picked={picked}
                          onPick={(n) => pick(n)}
                          className="hidden animate-[fade-in_400ms_ease-out] pb-2.5 pl-5 lg:flex short:pb-1"
                        />
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Phones get the chosen node right under the options. */}
          <div className="pointer-events-auto mt-3 min-h-[7.5rem] lg:hidden">
            {card ||
              (inGroup.length ? (
                <NodeList
                  nodes={inGroup}
                  picked={picked}
                  onPick={(n) => pick(n)}
                  className="max-h-[11rem] overflow-y-auto [scrollbar-color:var(--color-rust)_transparent] [scrollbar-width:thin]"
                />
              ) : (
                <p className="wake pt-1 text-[15px] text-ash" style={{ '--i': 5 }}>
                  Swipe the brain to turn it, tap a glowing node to look inside.
                </p>
              ))}
          </div>
        </div>
      </div>

      <div ref={corner} style={{ opacity: 'calc(1 - var(--away, 0) * 1.3)' }} className="pointer-events-none absolute bottom-10 right-8 hidden w-[23rem] lg:block xl:right-[max(2rem,calc(50vw-38rem))] short:bottom-5">
        {card ? (
          <div className="pointer-events-auto">{card}</div>
        ) : (
          <p className="wake flex justify-end whitespace-nowrap text-[15px] text-ash" style={{ '--i': 6 }}>
            {MODES.find((m) => m.id === mode).hint}
          </p>
        )}
      </div>

      {showing && node && <ShowMe node={node} color={byCategory[node.category].color} onClose={() => setShowing(false)} />}
    </section>
  )
}
