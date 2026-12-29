import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import brain from '../data/brain-nodes.json'
import site from '../data/site.json'
import { ArrowIcon, CloseIcon } from '../components/Icons'

const byCategory = Object.fromEntries(brain.categories.map((c) => [c.id, c]))

function useDrag(stage) {
  const last = useRef(null)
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
    onPointerUp: () => {
      last.current = null
      stage?.dragEnd()
    },
    onPointerCancel: () => {
      last.current = null
      stage?.dragEnd()
    },
  }
}

function Card({ node, category, onStep, onClose, onAsk }) {
  return (
    <article
      className="animate-[rise_400ms_var(--ease-out-soft)] rounded-2xl border border-rust bg-night/85 p-5 backdrop-blur-md sm:p-6"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.7rem]">{node.title}</h2>
        <button onClick={onClose} className="-m-2 p-2 text-ash hover:text-bone" aria-label="Close this thought">
          <CloseIcon width={18} height={18} />
        </button>
      </div>
      <p className="mt-1 flex items-center gap-2 text-sm text-ash">
        <span className="h-2 w-2 rounded-full" style={{ background: category.color }} aria-hidden />
        {category.lobe === 'Cerebellum' ? 'Cerebellum' : `${category.lobe} lobe`}
      </p>
      <p className="mt-3 text-[16px] text-bone/90">{node.body}</p>
      <div className="mt-4 flex items-center justify-between gap-4">
        {node.ask ? (
          <button onClick={() => onAsk(node.ask)} className="text-sm font-medium text-ember hover:text-bone">
            Ask my bot more
          </button>
        ) : (
          <span />
        )}
        <button
          onClick={onStep}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-bone hover:text-ember"
        >
          Next thought
          <ArrowIcon width={15} height={15} />
        </button>
      </div>
    </article>
  )
}

export default function Brain({ nodes, stage, listeners, onAsk }) {
  const [lobe, setLobe] = useState(null)
  const [picked, setPicked] = useState(null)
  const hubs = useRef({})
  const layer = useRef(null)
  const drag = useDrag(stage)
  const categories = useMemo(() => brain.categories.filter((c) => nodes.some((n) => n.category === c.id)), [nodes])
  const node = nodes.find((n) => n.id === picked)

  useEffect(() => {
    if (!stage) return
    const c = byCategory[node ? node.category : lobe]
    stage.focus(
      c ? { lobe: c.lobe, color: c.color, id: node?.id, ids: nodes.filter((n) => n.category === c.id).map((n) => n.id) } : {},
    )
  }, [stage, lobe, node, nodes])

  // Runs every frame, so it writes styles directly instead of through React.
  useEffect(() => {
    const place = (f) => {
      if (layer.current) layer.current.style.visibility = f.hubs.length ? 'visible' : 'hidden'
      for (const h of f.hubs) {
        const el = hubs.current[h.id]
        if (!el) continue
        const seen = Math.min(1, Math.max(0, (h.front - 0.05) * 4)) * (f.ready ? 1 - f.morph * 5 : 0)
        el.style.transform = `translate(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px)`
        el.style.opacity = seen.toFixed(2)
        el.style.pointerEvents = seen > 0.4 ? 'auto' : 'none'
        el.dataset.side = h.x > window.innerWidth - 210 ? 'left' : 'right'
      }
    }
    const set = listeners.current
    set.add(place)
    return () => set.delete(place)
  }, [listeners])

  const pick = useCallback((n) => {
    setLobe(n.category)
    setPicked(n.id)
  }, [])
  const clear = () => {
    setPicked(null)
    setLobe(null)
  }
  const step = () => pick(nodes[(nodes.indexOf(node) + 1) % nodes.length])
  const toggleLobe = (id) => {
    const closing = lobe === id
    setPicked(null)
    setLobe(closing ? null : id)
  }

  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col overflow-hidden"
      aria-labelledby="name"
      onKeyDown={(e) => e.key === 'Escape' && clear()}
    >
      <div className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing" {...drag} />
      <div ref={layer} className="pointer-events-none absolute inset-0" aria-hidden="true">
        {nodes.map((n) => (
          <button
            key={n.id}
            ref={(el) => {
              hubs.current[n.id] = el
            }}
            tabIndex={-1}
            className="hub"
            data-on={picked === n.id}
            data-near={lobe === n.category}
            style={{ '--c': byCategory[n.category].color }}
            onClick={() => pick(n)}
          >
            <span>{n.title}</span>
          </button>
        ))}
      </div>

      <div className="pointer-events-none relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 pb-24 pt-24 sm:px-8 md:pb-10 lg:justify-center lg:pt-20">
        <header className="max-w-xl">
          <h1 id="name" className="wake text-[clamp(2.9rem,7vw,5.9rem)] tracking-[-0.03em]">
            {site.name}
          </h1>
          <p className="wake mt-3 text-ash sm:text-lg" style={{ '--i': 1 }}>
            {site.title}
          </p>
        </header>

        <div className="lg:mt-12">
          <div className="wake pointer-events-auto max-w-sm" style={{ '--i': 3 }}>
            <p className="hidden font-serif text-2xl font-light lg:block">Pick my brain</p>
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-3 lg:block lg:overflow-visible lg:px-0">
              {categories.map((c) => {
                const open = lobe === c.id
                return (
                  <li key={c.id} className="shrink-0 lg:border-t lg:border-rust lg:last:border-b">
                    <button
                      onClick={(e) => {
                        toggleLobe(c.id)
                        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
                      }}
                      aria-expanded={open}
                      className={`flex items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2 text-[15px] transition-colors duration-300 lg:w-full lg:rounded-none lg:border-0 lg:px-0 lg:py-3 lg:text-base ${
                        open
                          ? 'border-bone bg-bone text-night lg:bg-transparent lg:text-bone'
                          : 'border-rust bg-night/70 text-ash hover:text-bone lg:bg-transparent'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
                      {c.label}
                    </button>
                    {open && (
                      <ul className="hidden animate-[fade-in_400ms_ease-out] flex-wrap gap-x-4 gap-y-1 pb-3 pl-5 lg:flex">
                        {nodes
                          .filter((n) => n.category === c.id)
                          .map((n) => (
                            <li key={n.id}>
                              <button
                                onClick={() => pick(n)}
                                aria-pressed={picked === n.id}
                                className={`py-0.5 text-[15px] underline-offset-4 hover:text-bone hover:underline ${
                                  picked === n.id ? 'text-bone underline' : 'text-ash'
                                }`}
                              >
                                {n.title}
                              </button>
                            </li>
                          ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Phones get the chosen thought right under the chips. */}
          <div className="pointer-events-auto mt-3 min-h-[11.5rem] lg:hidden">
            {node ? (
              <Card key={node.id} node={node} category={byCategory[node.category]} onStep={step} onClose={clear} onAsk={onAsk} />
            ) : lobe ? (
              <ul className="flex flex-wrap gap-2 pt-1">
                {nodes
                  .filter((n) => n.category === lobe)
                  .map((n) => (
                    <li key={n.id}>
                      <button onClick={() => pick(n)} className="rounded-full bg-coal px-3.5 py-2 text-[15px] text-bone">
                        {n.title}
                      </button>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="wake pt-2 text-[15px] text-ash" style={{ '--i': 5 }}>
                Pick my brain. Swipe it to turn it, tap a glowing node to read a thought.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-10 right-8 hidden w-[22rem] lg:block xl:right-[max(2rem,calc(50vw-38rem))]">
        {node ? (
          <div className="pointer-events-auto">
            <Card key={node.id} node={node} category={byCategory[node.category]} onStep={step} onClose={clear} onAsk={onAsk} />
          </div>
        ) : (
          <p className="wake whitespace-nowrap text-right text-[15px] text-ash" style={{ '--i': 6 }}>
            Drag to turn it. Click a glowing node to read a thought.
          </p>
        )}
      </div>
    </section>
  )
}
