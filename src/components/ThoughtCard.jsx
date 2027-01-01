import { CloseIcon } from './Icons'
import { hasMore } from './ShowMe'

function Related({ label, nodes, onPick }) {
  if (!nodes.length) return null
  return (
    <div className="mt-3 text-sm">
      <p className="text-ash">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
        {nodes.map((n) => (
          <li key={n.id}>
            <button onClick={() => onPick(n)} className="inline-flex items-center gap-1.5 py-0.5 underline-offset-4 hover:underline">
              <span className="h-2 w-2 rounded-full" style={{ background: n.color }} aria-hidden />
              {n.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ThoughtCard({ node, category, linked, leads, onPick, onFollow, onShow, onClose, onAsk }) {
  const lobe = node.lobe ?? category.lobe
  const where = node.group ?? (!lobe || lobe === 'Cerebellum' ? (lobe ?? category.label) : `${lobe} lobe`)
  return (
    <article
      className="animate-[rise_400ms_var(--ease-out-soft)] rounded-2xl border border-rust bg-night/85 p-5 backdrop-blur-md sm:p-6"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.7rem]">{node.title}</h2>
        <button onClick={onClose} className="-m-2 p-2 text-ash hover:text-bone" aria-label="Close this card">
          <CloseIcon width={18} height={18} />
        </button>
      </div>
      <p className="mt-1 flex items-start gap-2 text-sm text-ash">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: category.color }} aria-hidden />
        {where + (node.why ? `, ${node.why}` : '')}
      </p>
      {node.items && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {node.items.map((i) => (
            <li key={i} className="rounded-full border border-rust bg-coal px-3 py-0.5 text-[15px]">
              {i}
            </li>
          ))}
        </ul>
      )}
      {node.body && <p className="mt-3 text-[16px] text-bone/90">{node.body}</p>}
      <Related label={node.category === 'skills' ? 'Used in' : 'Draws on'} nodes={linked} onPick={onPick} />
      <Related label="Which makes me think of" nodes={leads} onPick={onFollow} />
      <div className="mt-4 flex items-center justify-between gap-4">
        {node.ask ? (
          <button onClick={() => onAsk(node.ask)} className="text-sm font-medium text-ember hover:text-bone">
            Ask my bot more
          </button>
        ) : (
          <span />
        )}
        {category.show && hasMore(node) && (
          <button
            onClick={onShow}
            className="rounded-full bg-bone px-4 py-1.5 text-sm font-medium text-night transition-colors duration-300 hover:bg-ember"
          >
            Show me
          </button>
        )}
      </div>
    </article>
  )
}
