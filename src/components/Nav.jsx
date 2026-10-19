import site from '../data/site.json'
import { asset, filled } from '../lib/content'
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons'

const sections = [
  { href: '#projects', label: 'Projects' },
  { href: '#brain', label: 'Brain' },
  { href: '#about', label: 'About' },
]

function Socials({ className = '' }) {
  const github = filled(site.github)
  const linkedin = filled(site.linkedin)
  const icon = 'p-2 rounded-full text-stone hover:text-olive transition-colors duration-300'
  return (
    <div className={`flex items-center ${className}`}>
      {github && (
        <a href={github} className={icon} aria-label="GitHub" target="_blank" rel="noreferrer">
          <GitHubIcon />
        </a>
      )}
      {linkedin && (
        <a href={linkedin} className={icon} aria-label="LinkedIn" target="_blank" rel="noreferrer">
          <LinkedInIcon />
        </a>
      )}
      <a href={`mailto:${site.email}`} className={icon} aria-label="Email">
        <MailIcon />
      </a>
    </div>
  )
}

function CvLink({ className = '' }) {
  return (
    <a
      href={asset(site.cv)}
      download
      className={`inline-flex items-center gap-1.5 rounded-full bg-olive px-4 py-1.5 text-sm font-medium text-ivory hover:bg-ink transition-colors duration-300 ${className}`}
    >
      <DownloadIcon width={16} height={16} />
      CV
    </a>
  )
}

export default function Nav() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-sand/60 bg-ivory/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Main">
          <a href="#top" className="font-serif text-lg font-semibold tracking-tight">
            {site.name}
          </a>
          <div className="hidden items-center gap-6 md:flex">
            {sections.map((s) => (
              <a key={s.href} href={s.href} className="text-sm text-stone hover:text-ink transition-colors duration-300">
                {s.label}
              </a>
            ))}
            <a href={asset('facts.html')} className="text-sm text-stone underline decoration-sand underline-offset-4 hover:text-ink">
              Just the facts
            </a>
            <Socials />
            <CvLink />
          </div>
          <CvLink className="md:hidden" />
        </nav>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-ivory/95 backdrop-blur md:hidden"
        aria-label="Sections"
      >
        <div className="flex items-center justify-around px-2 py-1.5 text-sm">
          {sections.map((s) => (
            <a key={s.href} href={s.href} className="px-2 py-2 text-stone">
              {s.label}
            </a>
          ))}
          <a href={asset('facts.html')} className="px-2 py-2 text-stone">
            Facts
          </a>
          <Socials className="-mr-1" />
        </div>
      </nav>
    </>
  )
}
