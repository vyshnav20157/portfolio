import { useEffect, useRef } from 'react'
import { filled } from '../lib/content'
import { ArrowIcon, CloseIcon } from './Icons'

const linkLabels = { github: 'GitHub', writeup: 'Write-up', demo: 'Live demo' }

export default function ProjectPanel({ project, accent, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!project) return
    const previous = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [project, onClose])

  if (!project) return null

  const problem = filled(project.problem)
  const approach = filled(project.approach)
  const result = filled(project.result)
  const links = Object.entries(project.links || {}).filter(([, url]) => url)

  return (
    <div className="room fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <div className="animate-[fade-in_300ms_ease-out] absolute inset-0 bg-black/60" onClick={onClose} />
      <aside
        className="animate-[slide-in_450ms_var(--ease-out-soft)] absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto border-l bg-violet p-6 text-white/90 sm:p-8"
        style={{ borderColor: `${accent}55`, boxShadow: `-20px 0 60px -20px ${accent}44` }}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: accent }}>
            {project.object}
          </p>
          <button
            ref={closeRef}
            onClick={onClose}
            className="-m-2 rounded-full p-2 text-white/60 hover:text-white"
            aria-label="Close project"
          >
            <CloseIcon />
          </button>
        </div>

        <h3 id="panel-title" className="mt-3 text-3xl text-white">
          {project.title}
        </h3>

        {result && (
          <p className="mt-5 rounded-lg border px-4 py-3 font-mono text-sm" style={{ borderColor: `${accent}66`, color: accent }}>
            {result}
          </p>
        )}

        {problem && (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-widest text-white/50">Problem</h4>
            <p className="mt-1.5">{problem}</p>
          </div>
        )}

        {approach && (
          <div className="mt-5">
            <h4 className="font-mono text-xs uppercase tracking-widest text-white/50">Approach</h4>
            <p className="mt-1.5">{approach}</p>
          </div>
        )}

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-white/70">
              {s}
            </li>
          ))}
        </ul>

        {links.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {links.map(([kind, url]) => (
              <a
                key={kind}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-violet"
                style={{ background: accent }}
              >
                {linkLabels[kind] || kind}
                <ArrowIcon width={16} height={16} />
              </a>
            ))}
          </div>
        )}
      </aside>
    </div>
  )
}
