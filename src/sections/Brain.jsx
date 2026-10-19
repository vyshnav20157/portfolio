import { useState } from 'react'
import brain from '../data/brain-nodes.json'
import { filled } from '../lib/content'
import NodeCard from '../components/NodeCard'

const nodes = brain.nodes.filter((n) => filled(n.title) && filled(n.body))
const categories = brain.categories.filter((c) => nodes.some((n) => n.category === c.id))
const byId = Object.fromEntries(brain.categories.map((c) => [c.id, c]))

export default function Brain({ onOpenProject }) {
  const [active, setActive] = useState(null)
  const shown = active ? nodes.filter((n) => n.category === active) : nodes

  return (
    <section id="brain" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="brain-title">
      <h2 id="brain-title" className="text-4xl sm:text-5xl">
        Pick my brain
      </h2>
      <p className="mt-3 max-w-xl text-stone">
        How I think, what I'm good at and what I do when I'm not training models.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          onClick={() => setActive(null)}
          aria-pressed={active === null}
          className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-300 ${
            active === null ? 'border-ink bg-ink text-ivory' : 'border-sand text-stone hover:border-stone'
          }`}
        >
          Everything
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(active === c.id ? null : c.id)}
            aria-pressed={active === c.id}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-300 ${
              active === c.id ? 'border-ink bg-ink text-ivory' : 'border-sand text-stone hover:border-stone'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: c.color }} aria-hidden />
            {c.label}
          </button>
        ))}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((n) => (
          <li key={n.id} className="animate-[fade-in_400ms_ease-out]">
            <NodeCard node={n} category={byId[n.category]} onOpenProject={onOpenProject} />
          </li>
        ))}
      </ul>
    </section>
  )
}
