import { ArrowIcon } from './Icons'

export default function NodeCard({ node, category, onOpenProject }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-sand bg-eggshell/60 p-5">
      <p className="flex items-center gap-2 text-xs text-stone">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: category.color }} aria-hidden />
        {category.lobe} · {category.label}
      </p>
      <h3 className="mt-3 text-xl">{node.title}</h3>
      <p className="mt-1.5 text-[15px] text-stone">{node.body}</p>
      {node.project && onOpenProject && (
        <button
          onClick={() => onOpenProject(node.project)}
          className="mt-auto inline-flex items-center gap-1 self-start pt-4 text-sm font-medium text-olive hover:text-ink"
        >
          See the project
          <ArrowIcon width={15} height={15} />
        </button>
      )}
    </article>
  )
}
