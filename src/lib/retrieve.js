// Keyword retrieval over the knowledge base, using BM25. This is the
// retrieval-only mode from the plan: no model download, works on any device.
// When kb.json carries vectors and the embedding model is loaded, semantic
// search can replace this without touching the chat UI.

const STOPWORDS = new Set(
  ('a an and are as at be been but by can could did do does for from get got had has have how i in is it its ' +
    'just know like love me more most much my of on or really so some than that the their them then there ' +
    'think this to up use used very was were what when where which who why will with would you your yours about tell any')
    .split(' '),
)

// Keyword search can't see that "grow up" and "grew up" mean the same thing,
// so questions are expanded with a few likely paraphrases before searching.
const SYNONYMS = {
  grow: 'grew childhood',
  childhood: 'grew qatar',
  born: 'grew qatar',
  contact: 'reach email',
  hire: 'looking role reach',
  job: 'looking role',
  role: 'looking',
  available: 'looking start',
  paper: 'article aiware',
  publish: 'article aiware',
  published: 'article aiware',
  publication: 'article aiware',
  publications: 'article aiware',
  research: 'article thesis',
  multimodal: 'thesis trace',
  thesis: 'trace',
  sarcasm: 'thesis nlp hub',
  study: 'education btech msc',
  studied: 'education btech msc',
  university: 'education btech msc',
  degree: 'education btech msc',
  fun: 'interests hobbies',
  hobby: 'interests hobbies',
  free: 'interests hobbies',
  medical: 'retinal',
  eye: 'retinal',
  car: 'vehicle',
  cars: 'vehicle',
  chatbot: 'bot site built',
  website: 'site built',
}

export function expand(query) {
  const extra = query
    .toLowerCase()
    .split(/\W+/)
    .map((w) => SYNONYMS[w])
    .filter(Boolean)
  return [query, ...extra].join(' ')
}

export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t && !STOPWORDS.has(t))
    .map((t) => (t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t))
}

export function buildIndex(chunks) {
  const docs = chunks.map((c) => {
    // Titles count twice, they're the strongest hint of what a chunk covers.
    const tokens = tokenize(`${c.title} ${c.title} ${c.text}`)
    const tf = new Map()
    tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1))
    return { chunk: c, tf, length: tokens.length }
  })
  const df = new Map()
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)))
  const avgLength = docs.reduce((s, d) => s + d.length, 0) / (docs.length || 1)
  return { docs, df, avgLength }
}

export function search(index, query, k = 3) {
  const { docs, df, avgLength } = index
  const terms = [...new Set(tokenize(expand(query)))]
  const N = docs.length
  const k1 = 1.2
  const b = 0.75

  return docs
    .map((d) => {
      let score = 0
      for (const t of terms) {
        const f = d.tf.get(t)
        if (!f) continue
        const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5))
        score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.length) / avgLength)))
      }
      return { chunk: d.chunk, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}
