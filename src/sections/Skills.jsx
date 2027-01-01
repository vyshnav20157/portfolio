import { useRef, useState } from 'react'
import brain from '../data/brain-nodes.json'
import groups from '../data/skills.json'
import { PlusIcon } from '../components/Icons'
import { useSeen } from '../lib/seen'

const all = groups.flatMap((g) => g.skills.map((s) => s.id))
const projects = Object.fromEntries(brain.nodes.filter((n) => n.category === 'projects').map((n) => [n.id, n.title]))

function Skill({ skill, open, onToggle, onProject }) {
  const panel = `skill-${skill.id}`
  return (
    <li>
      <h4>
        <button
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panel}
          className="group flex w-full items-start justify-between gap-4 py-2 text-left text-[17px] font-medium transition-colors duration-300 hover:text-ember"
        >
          {skill.title}
          <PlusIcon
            width={18}
            height={18}
            className={`mt-1 shrink-0 text-ash transition-transform duration-300 group-hover:text-ember ${open ? 'rotate-45' : ''}`}
          />
        </button>
      </h4>
      <div
        id={panel}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2.5 pb-5 pr-8">
            {skill.items && (
              <ul className="flex flex-wrap gap-1.5">
                {skill.items.map((i) => (
                  <li key={i} className="rounded-full border border-rust bg-coal px-3 py-0.5 text-[15px]">
                    {i}
                  </li>
                ))}
              </ul>
            )}
            {skill.note && <p className="text-[15px] text-ash">{skill.note}</p>}
            {skill.used && (
              <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-ash">
                Used in
                {skill.used.map((id) => (
                  <button
                    key={id}
                    onClick={() => onProject(id)}
                    className="text-bone underline decoration-ember underline-offset-4 hover:text-ember"
                  >
                    {projects[id]}
                  </button>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

export default function Skills({ onProject }) {
  const [open, setOpen] = useState(() => new Set())
  const root = useRef(null)
  useSeen(root)
  const everything = open.size === all.length

  const toggle = (id) =>
    setOpen((was) => {
      const now = new Set(was)
      if (!now.delete(id)) now.add(id)
      return now
    })

  return (
    <section ref={root} id="skills" className="relative" aria-labelledby="skills-title">
      <div style={{ opacity: 'var(--seen, 1)' }} className="mx-auto max-w-7xl px-5 pb-20 pt-24 sm:px-8 short:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-10 lg:pb-12 short:pb-8">
          <div>
            <h2 id="skills-title" className="text-[clamp(2.4rem,5vw,4.2rem)]">
              Skills
            </h2>
            <p className="mt-4 max-w-md text-ash sm:text-lg short:mt-3 short:text-base">Open one to see what's behind it.</p>
          </div>
          <button
            onClick={() => setOpen(new Set(everything ? [] : all))}
            className="rounded-full border border-rust px-5 py-2 text-[15px] font-medium transition-colors duration-300 hover:border-bone"
          >
            {everything ? 'Close them all' : 'Open them all'}
          </button>
        </div>
        {groups.map((g) => (
          <div key={g.header} className="grid gap-x-10 gap-y-3 border-t border-rust py-8 lg:grid-cols-[15rem_1fr] lg:py-10 short:py-8">
            <h3 className="text-[1.7rem]">{g.header}</h3>
            <ul className="grid items-start gap-x-12 sm:grid-cols-2 xl:grid-cols-3">
              {g.skills.map((s) => (
                <Skill key={s.id} skill={s} open={open.has(s.id)} onToggle={() => toggle(s.id)} onProject={onProject} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
