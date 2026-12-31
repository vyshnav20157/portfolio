import { useEffect, useRef } from 'react'
import projects from '../data/projects.json'
import { filled } from '../lib/content'
import { ArrowIcon, CloseIcon } from './Icons'

// Files dropped into src/media/<node id>/ show up here by themselves.
const files = import.meta.glob('../media/*/*.{jpg,jpeg,png,webp,avif,gif,mp4,webm}', {
  eager: true,
  query: '?url',
  import: 'default',
})

function caption(path) {
  const name = path.split('/').pop().replace(/\.\w+$/, '')
  if (/^(img|dsc|pxl|mvimg|vid|screenshot)?[-_\s\d]+$/i.test(name)) return ''
  const words = name.replace(/^\d+[-_\s]+/, '').replace(/[-_]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const media = {}
for (const path of Object.keys(files).sort()) {
  const id = path.split('/').at(-2)
  ;(media[id] ??= []).push({ src: files[path], caption: caption(path), video: /\.(mp4|webm)$/.test(path) })
}
const project = Object.fromEntries(projects.map((p) => [p.id, p]))

export const hasMore = (node) => Boolean(project[node.id] || media[node.id] || __DRAFT__)

function Gallery({ id, title }) {
  const items = media[id]
  if (!items) {
    if (!__DRAFT__ || project[id]) return null
    return (
      <div className="mt-7">
        <ul className="grid gap-3 sm:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i} className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-ash/40 bg-night text-sm text-ash">
              Photo or clip
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ash">
          Nothing here yet. Add files to <code className="text-bone">src/media/{id}</code> and they fill these frames. The live
          site hides this button until then.
        </p>
      </div>
    )
  }
  return (
    <ul className={`mt-7 gap-3 ${items.length > 1 ? 'columns-1 sm:columns-2 lg:columns-3' : ''}`}>
      {items.map((m) => (
        <li key={m.src} className="mb-3 break-inside-avoid">
          <figure>
            {m.video ? (
              <video src={m.src} controls playsInline preload="metadata" className="max-h-[70svh] w-full rounded-lg bg-night" />
            ) : (
              <img src={m.src} alt={m.caption || title} loading="lazy" className="mx-auto max-h-[70svh] w-full rounded-lg object-cover" />
            )}
            {m.caption && <figcaption className="mt-1.5 text-sm text-ash">{m.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  )
}

// One measure per project, so one hue. Every bar starts at zero and says its value.
function Numbers({ numbers, color }) {
  return (
    <figure>
      <figcaption className="text-[15px] text-ash">{numbers.label}</figcaption>
      <dl className="mt-4 space-y-4">
        {numbers.rows.map(([name, value], i) => (
          <div key={name}>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[15px]">{name}</dt>
              <dd className="font-serif text-3xl font-light tabular-nums">{value}</dd>
            </div>
            <div className="mt-1.5 h-2.5 rounded-r bg-rust" aria-hidden>
              <div
                className="h-full origin-left animate-[grow_900ms_var(--ease-out-soft)_backwards] rounded-r"
                style={{ width: `${(value / numbers.max) * 100}%`, background: color, animationDelay: `${150 + i * 120}ms` }}
              />
            </div>
          </div>
        ))}
      </dl>
    </figure>
  )
}

function Project({ p, color }) {
  const links = [
    [p.links.demo, 'Try it live'],
    [p.links.github, 'See the code'],
    [p.links.writeup, 'Read the article'],
  ].filter(([url]) => filled(url))
  const blocks = [
    ['The problem', p.problem],
    ['What I did', p.approach],
    ...(p.skill ? [[`The skill behind it: ${p.skill[0]}`, p.skill[1]]] : []),
  ]
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
      <div className="space-y-8">
        {p.numbers && <Numbers numbers={p.numbers} color={color} />}
        {p.findings && (
          <div>
            <h3 className="text-xl">What came out of it</h3>
            <ul className="mt-3 space-y-2.5 text-[16px] text-ash">
              {p.findings.map((f) => (
                <li key={f} className="border-t border-rust pt-2.5">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}
        {links.length > 0 && (
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map(([url, label]) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium underline decoration-ember underline-offset-4 hover:text-ember"
              >
                {label}
                <ArrowIcon width={15} height={15} />
              </a>
            ))}
          </p>
        )}
      </div>
      <div className="space-y-6">
        {blocks.map(([title, body]) => (
          <div key={title}>
            <h3 className="text-xl">{title}</h3>
            <p className="mt-2 text-[16px] text-ash">{body}</p>
          </div>
        ))}
        <p className="border-t border-rust pt-4 text-[15px] text-ash">Built with {p.stack.join(', ')}</p>
      </div>
    </div>
  )
}

export default function ShowMe({ node, color, onClose }) {
  const ref = useRef(null)
  const p = project[node.id]
  useEffect(() => {
    ref.current.showModal()
    ref.current.querySelector('h2').focus()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      onKeyDown={(e) => e.stopPropagation()} // Escape closes this, not the card behind it
      aria-labelledby="show-title"
      className="m-auto max-h-[88svh] w-[min(64rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain rounded-2xl border border-rust bg-coal text-bone open:animate-[rise_400ms_var(--ease-out-soft)]"
    >
      <div className="p-6 sm:p-10">
        <div className="flex items-start justify-between gap-6">
          <h2 id="show-title" tabIndex={-1} className="outline-none text-3xl sm:text-5xl">
            {p?.title ?? node.title}
          </h2>
          <button onClick={() => ref.current.close()} className="-m-2 p-2 text-ash hover:text-bone" aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        {p ? <Project p={p} color={color} /> : <p className="mt-3 max-w-[60ch] text-ash">{node.body}</p>}
        <Gallery id={node.id} title={p?.title ?? node.title} />
      </div>
    </dialog>
  )
}
