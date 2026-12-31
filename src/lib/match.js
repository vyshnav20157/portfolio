import table from '../data/match.json'
import projects from '../data/projects.json'
import site from '../data/site.json'

// The bot gives only the role and dates for the startup job.
const datesOnly = ['ai-engineer']
const work = [
  ...site.experience.map((j) => ({ id: j.id, title: `${j.role}, ${j.place}`, result: datesOnly.includes(j.id) ? j.years : j.result, job: true })),
  ...projects,
]

// Reads a job description for things my notes can back up. It only ever lists
// what matches, and it all happens in the browser.
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
const oneOf = (terms, flags) => terms.length && new RegExp(`(?<![\\w+#])(?:${terms.map(escape).join('|')})(?![\\w+#])`, flags)
// Terms written with capitals only match as written, so "REST" isn't "the rest".
const cased = (t) => t !== t.toLowerCase()
const skills = table.map((s) => ({
  ...s,
  patterns: [oneOf(s.terms.filter((t) => !cased(t)), 'gi'), oneOf(s.terms.filter(cased), 'g')].filter(Boolean),
}))
const count = (text, patterns) => patterns.reduce((n, p) => n + (text.match(p)?.length ?? 0), 0)

export function matchJob(text) {
  const found = skills
    .map((s) => ({ ...s, hits: count(text, s.patterns) }))
    .filter((s) => s.hits)
    // What the advert repeats matters most to it. Broad words matter least.
    .map((s) => ({ ...s, weight: (s.broad ? 0.5 : 2) + Math.min(s.hits - 1, 3) * (s.broad ? 0.1 : 0.4) }))
    .sort((a, b) => b.weight - a.weight)

  // Teamwork alone is not a match, every advert asks for it.
  if (found.every((s) => s.soft)) return { skills: [], projects: [] }

  const ranked = work
    .map((p) => {
      const why = found.filter((s) => s.in.includes(p.id))
      return { project: p, why, score: why.reduce((sum, s) => sum + s.weight / Math.sqrt(s.in.length), 0) }
    })
    .filter((r) => r.why.some((s) => !s.broad))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return { skills: found.map((s) => s.name), projects: ranked.map((r) => ({ id: r.project.id, job: r.project.job, title: r.project.title, result: r.project.result, why: r.why.slice(0, 3).map((s) => s.name) })) }
}

export const looksLikeJob = (text) => text.trim().split(/\s+/).length >= 12
