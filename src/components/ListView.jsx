import { filled } from '../lib/content'

export default function ListView({ projects, accentFor, onOpen }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => {
        const accent = accentFor(p.id)
        const result = filled(p.result)
        return (
          <li key={p.id}>
            <button
              onClick={() => onOpen(p.id)}
              className="group flex h-full w-full flex-col rounded-xl border border-white/10 bg-white/[0.03] p-5 text-left transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-white/[0.06] hover:shadow-[0_0_32px_-10px_var(--accent)]"
              style={{ '--accent': accent }}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45 transition-colors duration-300 group-hover:text-[var(--accent)]">
                {p.object}
              </span>
              <span className="mt-2 font-serif text-xl leading-snug text-white">{p.title}</span>
              {result && (
                <span className="mt-3 font-mono text-sm" style={{ color: accent }}>
                  {result}
                </span>
              )}
              <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {p.stack.slice(0, 3).map((s) => (
                  <span key={s} className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[11px] text-white/55">
                    {s}
                  </span>
                ))}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
