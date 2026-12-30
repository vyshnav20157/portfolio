import site from '../data/site.json'
import { asset, filled } from '../lib/content'
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons'

const sections = [
  { href: '#top', label: 'Brain' },
  { href: '#ask', label: 'Ask my bot' },
  { href: '#journey', label: 'About me' },
]

function Socials({ className = '' }) {
  const github = filled(site.github)
  const linkedin = filled(site.linkedin)
  const icon = 'p-2 rounded-full text-ash hover:text-ember transition-colors duration-300'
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

// The one button a recruiter with a minute to spare should not miss.
function FactsLink({ className = '' }) {
  return (
    <a
      href={asset('facts.html')}
      className={`inline-flex items-center whitespace-nowrap rounded-full bg-ember px-4 py-2 text-sm font-semibold text-night transition-colors duration-300 hover:bg-bone ${className}`}
    >
      Hiring? Just the facts
    </a>
  )
}

function CvLink({ className = '' }) {
  return (
    <a
      href={asset(site.cv)}
      download
      className={`inline-flex items-center gap-1.5 rounded-full border border-rust px-3.5 py-1.5 text-sm font-medium text-bone hover:border-bone transition-colors duration-300 ${className}`}
    >
      <DownloadIcon width={16} height={16} />
      CV
    </a>
  )
}

export default function Nav({ onProjects }) {
  return (
    <>
      <header className="after fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-night from-55% to-transparent">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
          <a href="#top" className="font-serif text-lg tracking-tight">
            {site.name}
          </a>
          <div className="hidden items-center gap-6 md:flex">
            <a href="#top" onClick={onProjects} className="text-sm text-ash hover:text-bone transition-colors duration-300">
              Projects
            </a>
            {sections.map((s) => (
              <a key={s.href} href={s.href} className="text-sm text-ash hover:text-bone transition-colors duration-300">
                {s.label}
              </a>
            ))}
            <Socials className="hidden lg:flex" />
            <CvLink />
            <FactsLink />
          </div>
          <FactsLink className="md:hidden" />
        </nav>
      </header>

      <nav
        className="after fixed inset-x-0 bottom-0 z-40 border-t border-rust bg-night/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Sections"
      >
        <div className="flex items-center justify-around px-2 py-1.5 text-sm">
          <a href="#top" onClick={onProjects} className="px-2 py-2 text-ash">
            Projects
          </a>
          {sections.slice(1).map((s) => (
            <a key={s.href} href={s.href} className="px-2 py-2 text-ash">
              {s.label}
            </a>
          ))}
          <Socials className="-mr-1" />
        </div>
      </nav>
    </>
  )
}
