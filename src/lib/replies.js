// Rule-based answers. Every reply lists a few ways of asking for it, and a
// question goes to the reply whose wording it is closest to. A reply can also list
// topics: single words that point to it on their own. No model, no network.

const FILLER = new Set(
  ('a an the and or but of to in on at for with from by as is am are was were be been do does did can could will would ' +
    'should have has had i you your yours yourself me my we us it its this that these those there so just please really ' +
    'about any some tell show give let know s re ve ll m t d vyshnav vyshnavs him his he she they their not if then also ever whats ur abt u any much like used moment up')
    .split(' '),
)

// These only say what kind of question it is, never what it is about.
const ASKING = new Set('what who where when why how which'.split(' '))

// Words that mean the same thing here.
const SAME = {}
const same = (to, words) => words.split(' ').forEach((w) => (SAME[w] = to))
same('job', 'jobs role roles position positions vacancy opportunity opportunities employment career')
same('work', 'worked works working')
same('study', 'studied studies studying')
same('education', 'academic academics qualification qualifications')
same('university', 'uni college')
same('masters', 'msc master postgraduate')
same('undergraduate', 'btech bachelors bachelor undergrad')
same('thesis', 'dissertation')
same('paper', 'papers publication publications publish published article')
same('cv', 'resume resumes')
same('contact', 'reach')
same('email', 'mail emails')
same('project', 'projects')
same('build', 'built make made making create created creating builds')
same('live', 'living lives based located location reside')
same('hobby', 'hobbies interests pastimes')
same('favourite', 'favorite fave')
same('colour', 'color colors colours')
same('best', 'strongest top greatest coolest')
same('hard', 'hardest toughest tough difficult')
same('challenge', 'challenges challenging')
same('movie', 'film films movies')
same('game', 'games gaming gamer')
same('tv', 'television show shows series')
same('salary', 'pay paid compensation wage wages')
same('travel', 'travelled traveled travelling traveling trip trips visited')
same('website', 'site webpage page')
same('chatbot', 'bot')
same('llm', 'llms')
same('visa', 'sponsorship sponsor')
same('relocate', 'relocation relocating move moving moved')
same('book', 'books')
same('language', 'languages')
same('skill', 'skills')
same('photo', 'photos pictures photography')
same('photo', 'picture')
same('win', 'won winning')
same('hire', 'hiring recruit employ')
same('grow', 'grew')
same('begin', 'start starting')
same('company', 'companies employer employers firm')
same('hi', 'hello hey heya')
same('ai', 'artificial')

// Asking the bot to do a task, rather than about me.
const CHORE = /^(please |can you |could you )?(write|translate|solve|calculate|book|order|generate|summari[sz]e this)\b/

const clean = (text) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const words = (text) => clean(text).split(' ').filter(Boolean)
const trim = (w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)
const root = (w) => SAME[w] ?? SAME[trim(w)] ?? trim(w)

// True when two words are one typo apart: a letter added, dropped, changed or swapped.
function oneTypo(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  let x = a.length
  let y = b.length
  while (x > i && y > i && a[x - 1] === b[y - 1]) {
    x--
    y--
  }
  if (x - i <= 1 && y - i <= 1) return true
  return x - i === 2 && y - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]
}

const TOPIC = 0.64
export const SURE = 0.62
export const CLOSE = 0.34

export function createMatcher(replies) {
  const exact = new Map()
  const entries = []
  const topics = new Map()
  for (const reply of replies) {
    reply.topics?.forEach((t) => topics.set(root(t), reply))
    for (const way of [reply.q, ...reply.ways]) {
      if (!exact.has(clean(way))) exact.set(clean(way), reply)
      const all = new Set(words(way).map(root))
      const key = new Set([...all].filter((w) => !FILLER.has(w)))
      if ([...key].some((w) => !ASKING.has(w))) entries.push({ reply, key })
    }
  }

  // A word used by few replies says more than one used by many.
  const uses = new Map()
  for (const { reply, key } of entries) {
    for (const w of key) {
      if (!uses.has(w)) uses.set(w, new Set())
      uses.get(w).add(reply.id)
    }
  }
  const known = [...new Set([...uses.keys(), ...topics.keys()])]
  const weight = (w) => Math.log(1 + replies.length / (uses.get(w)?.size ?? 1))

  function read(question) {
    return new Set(
      words(question)
        .filter((w) => !FILLER.has(w))
        .map((w) => {
          const r = root(w)
          if (uses.has(r) || topics.has(r) || FILLER.has(r) || w.length < 6) return r
          const near = known.find((k) => k.length > 3 && oneTypo(r, k)) ?? Object.keys(SAME).find((k) => k.length > 4 && oneTypo(w, k))
          return near ? root(near) : r
        })
        .filter((w) => !FILLER.has(w)),
    )
  }

  // Returns the replies closest to the question, best first, scored 0 to 1.
  return function match(question) {
    const hit = exact.get(clean(question))
    if (hit) return [{ reply: hit, score: 1 }]

    if (CHORE.test(clean(question))) return []

    const asked = read(question)
    if (![...asked].some((w) => !ASKING.has(w))) return []
    const sum = (set) => [...set].reduce((t, w) => t + weight(w), 0)
    const total = sum(asked)
    const best = new Map()
    for (const { reply, key } of entries) {
      const shared = [...key].filter((w) => asked.has(w))
      if (!shared.length) continue
      const score = (2 * sum(shared)) / (total + sum(key))
      if (score > (best.get(reply)?.score ?? 0)) best.set(reply, { reply, score })
    }
    // A topic word lifts its reply over the line, but a closer wording still wins.
    for (const w of asked) {
      const reply = topics.get(w)
      if (!reply) continue
      const score = best.get(reply)?.score ?? 0
      best.set(reply, { reply, score: Math.max(score, TOPIC + score / 10) })
    }
    return [...best.values()].sort((a, b) => b.score - a.score)
  }
}
