import site from '../data/site.json'

export default function Footer() {
  return (
    <footer className="border-t border-sand bg-ivory pb-20 md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 text-sm text-stone sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-serif text-base text-ink">{site.name}</span>
          {' · '}
          <a href={`mailto:${site.email}`} className="hover:text-olive">
            {site.email}
          </a>
          {' · '}
          {site.location}
        </p>
        <p>I designed and built this site and its chatbot myself.</p>
      </div>
    </footer>
  )
}
