import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import site from './data/site.json'
import projects from './data/projects.json'
import { asset, filled } from './lib/content'

// The recruiter fast path: no animation, no 3D, prints cleanly.
function Facts() {
  const pub = site.publication
  const lookingFor = filled(site.lookingFor)
  const github = filled(site.github)
  const linkedin = filled(site.linkedin)

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 print:py-0 [&_h2]:mt-10 [&_h2]:border-b [&_h2]:border-rust [&_h2]:pb-1 [&_h2]:text-2xl">
      <a href={asset('')} className="text-sm text-ash hover:text-ember print:hidden">
        ← Back to the full site
      </a>

      <header className="mt-6">
        <h1 className="text-4xl font-semibold">{site.name}</h1>
        <p className="mt-1 text-lg text-ash">{site.title}</p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="hidden print:inline">{site.email}</span>
          <span>{site.location}</span>
          {github && <a href={github} className="text-ember underline underline-offset-2">GitHub</a>}
          {linkedin && <a href={linkedin} className="text-ember underline underline-offset-2">LinkedIn</a>}
        </p>
        <p className="mt-5 flex flex-wrap gap-3 text-[15px] font-medium print:hidden">
          <a href={`mailto:${site.email}`} className="rounded-full bg-ember px-5 py-2 text-night transition-colors duration-300 hover:bg-bone">
            Email me
          </a>
          <a href={asset(site.cv)} download className="rounded-full border border-rust px-5 py-2 transition-colors duration-300 hover:border-bone">
            Download CV (PDF)
          </a>
        </p>
      </header>

      <h2>Summary</h2>
      <p className="mt-3">{site.bio}</p>
      {lookingFor && <p className="mt-3">{lookingFor}</p>}

      <h2>Experience</h2>
      <ul className="mt-3 space-y-5">
        {site.experience.map((job) => (
          <li key={job.id} className="break-inside-avoid">
            <p>
              <strong className="font-semibold">{job.role}</strong>, {job.place}
              <span className="text-ash"> · {job.years}</span>
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[16px] text-ash marker:text-ember">
              {job.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <dl className="mt-3 space-y-1.5 text-[16px]">
        {site.skills.map(([name, list]) => (
          <div key={name} className="sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
            <dt className="font-semibold">{name}</dt>
            <dd className="text-ash">{list}</dd>
          </div>
        ))}
      </dl>

      <h2>Education</h2>
      <ul className="mt-3 space-y-1">
        {site.education.map((e) => (
          <li key={e.school}>
            <strong className="font-semibold">{e.degree}</strong>, {e.school}
            {filled(e.years) && <span className="text-ash"> · {e.years}</span>}
          </li>
        ))}
      </ul>

      <h2>Research article</h2>
      <p className="mt-3">
        {filled(pub.title) ? <strong className="font-semibold">{pub.title}</strong> : null}
        {filled(pub.title) && '. '}
        {pub.venue}. {pub.summary}{' '}
        {filled(pub.url) && (
          <a href={pub.url} className="text-ember underline underline-offset-2">
            Read it here.
          </a>
        )}
      </p>

      <h2>Projects</h2>
      <ul className="mt-3 space-y-4">
        {/* Work done in a job is under Experience already. */}
        {projects.filter((p) => !p.job).map((p) => {
          const result = filled(p.result)
          const problem = filled(p.problem)
          const github = p.links?.github
          return (
            <li key={p.id} className="break-inside-avoid">
              <strong className="font-semibold">{p.title}</strong>
              {result && <span className="text-ember"> · {result}</span>}
              {problem && <p className="text-[15px] text-ash">{problem}</p>}
              <p className="text-sm text-ash">
                {p.stack.join(', ')}
                {github && (
                  <>
                    {' · '}
                    <a href={github} className="text-ember underline underline-offset-2">
                      Code
                    </a>
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Facts />
  </StrictMode>,
)
