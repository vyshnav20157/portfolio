// Asks the chatbot everyday questions and checks which reply it picks.
// Run with: npm test
import { readFileSync } from 'node:fs'
import { createMatcher, SURE } from '../src/lib/replies.js'

const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)))
const replies = read('../src/data/replies.json')
const match = createMatcher(replies)
const groups = read('./questions.json')
let failed = 0

for (const [group, questions] of Object.entries(groups)) {
  let right = 0
  let unsure = 0
  const wrong = []
  for (const [question, want] of questions) {
    const [top] = match(question)
    const got = top && top.score >= SURE ? top.reply.id : null
    const wants = [want].flat()
    if (wants.includes(got)) right++
    else if (got === null) {
      unsure++
      wrong.push(`  no answer: "${question}" wanted ${wants.join(' or ')}, closest ${top?.reply.id} ${top?.score.toFixed(2)}`)
    } else wrong.push(`  WRONG: "${question}" got ${got} ${top.score.toFixed(2)}, wanted ${wants.join(' or ')}`)
  }
  const bad = questions.length - right - unsure
  failed += bad
  console.log(`${group}: ${right}/${questions.length} right, ${unsure} offered close questions instead, ${bad} wrong`)
  wrong.forEach((w) => console.log(w))
}

const ids = new Set(replies.map((r) => r.id))
const broken = replies.flatMap((r) => r.next.filter((n) => !ids.has(n)).map((n) => `${r.id} -> ${n}`))
const brain = [read('../src/data/brain-nodes.json'), read('../src/data/skills.json')]
const asks = [...new Set(JSON.stringify(brain).match(/"ask":"[^"]+"/g).map((s) => s.slice(7, -1)))]
const lost = asks.filter((q) => !(match(q)[0]?.score >= SURE))
if (broken.length) console.log('Follow-ups that point nowhere:', broken)
if (lost.length) console.log('Questions asked by the brain with no reply:', lost)
process.exit(failed || broken.length || lost.length ? 1 : 0)
