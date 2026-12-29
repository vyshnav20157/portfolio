import site from '../data/site.json'
import { asset } from '../lib/content'

export default function Footer() {
  return (
    <footer className="relative border-t border-rust bg-night pb-20 md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-10 text-sm text-ash sm:px-8 md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-serif text-base text-bone">{site.name}</span>
          {' · '}
          <a href={`mailto:${site.email}`} className="hover:text-ember">
            {site.email}
          </a>
          {' · '}
          {site.location}
        </p>
        <p>
          I designed and built this site and its chatbot myself. The brain is a real scan average, from{' '}
          <a href={asset('models/LICENSE.txt')} className="underline decoration-rust underline-offset-4 hover:text-ember">
            FreeSurfer
          </a>
          .
        </p>
      </div>
    </footer>
  )
}
