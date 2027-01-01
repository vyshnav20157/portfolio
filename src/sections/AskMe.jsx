import { useCallback, useEffect, useRef, useState } from 'react'
import site from '../data/site.json'
import chat from '../data/chat.json'
import replies from '../data/replies.json'
import { asset, filled } from '../lib/content'
import { CLOSE, SURE, createMatcher } from '../lib/replies'
import { looksLikeJob, matchJob } from '../lib/match'
import Host from '../components/Host'
import { SendIcon } from '../components/Icons'

const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()
const usable = replies.filter((r) => filled(r.a))
const byId = new Map(usable.map((r) => [r.id, r]))
const questions = (ids) => ids.map((id) => byId.get(id)?.q).filter(Boolean)
const suggested = usable.filter((r) => r.suggested).map((r) => r.q)
const match = createMatcher(usable)
const THINK = 650

const fallback = `I don't have an answer for that yet. You can ask me directly at ${site.email}.`

function answer(question) {
  const found = match(question)
  if (found[0]?.score >= SURE) return { text: found[0].reply.a, next: questions(found[0].reply.next) }

  // Not sure enough to answer, so offer the nearest questions instead of guessing.
  const close = found.filter((f) => f.score >= CLOSE && f.reply.chip !== false).slice(0, 3)
  if (close.length) return { text: "I'm not sure I got that. Did you mean one of these?", next: close.map((f) => f.reply.q), lost: true, choices: true }
  return { text: fallback, next: questions(chat.unknown), lost: true }
}

// Asks the AI, and falls back to the written replies if it can't answer.
async function askAI(question, messages) {
  const written = answer(question)
  const history = messages
    .slice(1)
    .filter((m) => m.text && !m.match)
    .slice(-4)
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.slice(0, 500), history }),
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) throw new Error(res.status)
    return { text: (await res.json()).answer, next: written.choices ? [] : written.next }
  } catch {
    return { ...written, text: `The AI is busy right now, so here's my written answer.\n\n${written.text}` }
  }
}

function readJob(text) {
  if (!looksLikeJob(text)) {
    return { text: 'That looks a bit short for a job description. Paste the whole advert and I can match it properly.', lost: true }
  }
  const match = matchJob(text)
  if (!match.skills.length) {
    return { text: `I couldn't find anything in my notes that matches this one. You can always ask me at ${site.email}.`, next: questions(chat.unknown), lost: true }
  }
  return { match, next: ['What are you looking for next?', 'How can I contact you?'] }
}

function Match({ match, onProject }) {
  const link = 'font-medium underline decoration-ember underline-offset-4 hover:text-ember'
  return (
    <div className="space-y-4">
      <p>Here is what lines up with this role.</p>
      {match.projects.length > 0 && (
        <ul className="space-y-3">
          {match.projects.map((p) => (
            <li key={p.id} className="border-l-2 border-ember pl-3">
              {p.job ? (
                <p className="font-medium">{p.title}</p>
              ) : (
                <button onClick={() => onProject(p.id)} className={`text-left ${link}`}>
                  {p.title}
                </button>
              )}
              <p className="mt-0.5">{p.result}</p>
              <p className="text-sm text-ash">Shows {p.why.join(', ')}</p>
            </li>
          ))}
        </ul>
      )}
      <div>
        <p className="text-sm text-ash">Skills you asked for that I have</p>
        <p className="mt-0.5">{match.skills.join(', ')}</p>
      </div>
      <p>I'm open to relocating anywhere. In the UK, I can work full-time for two years without sponsorship, on the Graduate visa.</p>
      <p className="flex flex-wrap gap-x-5 gap-y-1">
        <a href={`mailto:${site.email}`} className={link}>
          Email me
        </a>
        <a href={asset(site.cv)} download className={link}>
          Download my CV
        </a>
        <a href={asset('facts.html')} className={link}>
          The one-page version
        </a>
      </p>
      <p className="text-sm text-ash">If something in the advert isn't listed here, it isn't in my notes. Ask me about it.</p>
    </div>
  )
}

function Bubble({ role, text, match, onProject }) {
  const mine = role === 'user'
  return (
    <li className={`flex animate-[rise_350ms_var(--ease-out-soft)] ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] ${
          mine ? 'rounded-br-sm bg-maroon text-bone' : 'rounded-bl-sm bg-rust/60 text-bone'
        }`}
      >
        {match ? <Match match={match} onProject={onProject} /> : mine && text.length > 260 ? `${text.slice(0, 240).trim()}…` : text}
      </div>
    </li>
  )
}

const chip =
  'shrink-0 rounded-full border border-rust px-3.5 py-1.5 text-left text-sm text-ash transition-colors duration-300 hover:border-ember hover:text-bone'
const field =
  'min-w-0 flex-1 border border-rust bg-night px-4 py-2.5 text-base text-bone placeholder:text-ash focus:border-ember focus:outline-none'

function Chat({ question, setPose, onProject }) {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi, I'm Vyshnav's bot. Ask me about my projects, studies or what I'm looking for next." },
  ])
  const [thinking, setThinking] = useState(false)
  const [hiring, setHiring] = useState(false)
  const [input, setInput] = useState('')
  const [pasting, setPasting] = useState(true)
  const [ai, setAi] = useState(false)
  const latestRun = useRef(0)
  const log = useRef(messages)
  log.current = messages
  // Read through a ref so switching it never asks the last question again.
  const aiOn = useRef(ai)
  aiOn.current = ai
  const logRef = useRef(null)
  const timers = useRef([])

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      latestRun.current = -1
    },
    [],
  )
  useEffect(() => {
    // A long match should be read from its top, not its end.
    const log = logRef.current
    const last = log.lastElementChild
    const tall = messages.at(-1).match
    log.scrollTo({ top: tall ? last.offsetTop - 12 : log.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking])

  const ask = useCallback(
    (q, job) => {
      const text = q.trim()
      if (!text) return
      const isJob = job || text.split(/\s+/).length > 45
      const run = ++latestRun.current
      timers.current.forEach(clearTimeout)
      setInput('')
      setThinking(true)
      setPose(isJob ? 'read' : 'think')

      const show = (reply) => {
        if (run !== latestRun.current) return
        setThinking(false)
        setMessages((m) => m.map((x) => ({ ...x, pending: false })))
        setPose(reply.lost ? 'shrug' : 'give')
        timers.current = [setTimeout(() => setPose('idle'), THINK + 3200)]
      }

      if (aiOn.current && !isJob) {
        const before = log.current
        setMessages((m) => [...m, { role: 'user', text }])
        askAI(text, before).then((reply) => {
          if (run !== latestRun.current) return
          setMessages((m) => [...m, { role: 'bot', ...reply }])
          show(reply)
        })
        return
      }

      const reply = isJob ? readJob(text) : answer(text)
      setPasting(Boolean(reply.lost))
      setMessages((m) => [...m, { role: 'user', text }, { role: 'bot', pending: true, ...reply }])
      timers.current = [setTimeout(() => show(reply), isJob ? THINK * 2 : THINK)]
    },
    [setPose],
  )

  // A thought picked on the brain can be carried down here as a question.
  useEffect(() => {
    if (!question) return
    setHiring(false)
    ask(question.q)
    document.getElementById('chat').scrollIntoView({ block: 'end' })
  }, [question, ask])

  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => normalise(m.text)))
  const latest = messages.at(-1)
  const next = asked.size
    ? [...(latest.next ?? []), ...suggested].filter((q, i, all) => !asked.has(normalise(q)) && all.indexOf(q) === i).slice(0, latest.choices ? 3 : 2)
    : []

  return (
    <div id="chat" className="flex h-[min(38rem,68svh)] scroll-mb-16 lg:h-[min(38rem,82svh)] lg:scroll-mb-8 flex-col overflow-hidden rounded-3xl border border-rust bg-coal">
      <div className="flex gap-1 border-b border-rust p-2" role="group" aria-label="Chat mode">
        {[
          [false, 'Ask me anything'],
          [true, 'Recruiter mode'],
        ].map(([value, label]) => (
          <button
            key={label}
            onClick={() => {
              setHiring(value)
              setInput('')
              setPasting(true)
              setPose(value ? 'hello' : 'idle')
            }}
            aria-pressed={hiring === value}
            className={`flex-1 rounded-2xl px-3 py-2 text-[15px] font-medium transition-colors duration-300 ${
              hiring === value ? 'bg-rust text-bone' : 'text-ash hover:text-bone'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ul ref={logRef} className="relative flex-1 space-y-3 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-label="Conversation">
        {messages.map((m, i) => !m.pending && <Bubble key={i} {...m} onProject={onProject} />)}
        {thinking && (
          <li className="flex gap-1.5 px-2 py-3" aria-label="Thinking">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 animate-[twinkle_900ms_ease-in-out_infinite] rounded-full bg-ash" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </li>
        )}
        {!thinking && !hiring && next.length > 0 && (
          <li className="flex animate-[fade-in_500ms_ease-out_250ms_backwards] flex-wrap gap-2 pt-1" aria-label="You could ask next">
            {next.map((q) => (
              <button key={q} onClick={() => ask(q)} className={chip}>
                {q}
              </button>
            ))}
          </li>
        )}
      </ul>

      <div className="border-t border-rust p-3 sm:p-4">
        {hiring && !pasting ? (
          <button
            onClick={() => setPasting(true)}
            className="w-full rounded-full border border-rust px-5 py-2 text-[15px] font-medium transition-colors duration-300 hover:border-bone"
          >
            Match another job description
          </button>
        ) : hiring ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask(input, true)
            }}
          >
            <label htmlFor="job-input" className="text-[15px]">
              Paste a job description to see which of my projects and skills match it.
            </label>
            <textarea
              id="job-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={3}
              placeholder="Paste the advert here…"
              className={`${field} mt-2 block w-full resize-none rounded-2xl`}
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setInput(chat.exampleJob)} className="text-sm text-ash underline underline-offset-4 hover:text-bone">
                Try an example
              </button>
              <button type="submit" className="rounded-full bg-ember px-5 py-2 text-[15px] font-medium text-night transition-colors duration-300 hover:bg-bone">
                Find matches
              </button>
            </div>
          </form>
        ) : (
          <>
            {!asked.size && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-color:var(--color-rust)_transparent] [scrollbar-width:thin]">
                {suggested.map((s) => (
                  <button key={s} onClick={() => ask(s)} className={chip}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
              className="flex gap-2"
            >
              <label htmlFor="chat-input" className="sr-only">
                Ask a question
              </label>
              <input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything…"
                autoComplete="off"
                className={`${field} rounded-full`}
              />
              <button type="submit" className="rounded-full bg-ember p-3 text-night transition-colors duration-300 hover:bg-bone" aria-label="Send">
                <SendIcon width={18} height={18} />
              </button>
            </form>
          </>
        )}
        {__AI__ && !hiring && (
          <label className="mt-2.5 flex w-fit cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} className="h-4 w-4 accent-ember" />
            Let an AI answer
          </label>
        )}
        <p className="mt-2 text-xs text-ash">
          {hiring
            ? 'The advert stays in your browser.'
            : ai
              ? 'Your messages go to Groq, an AI service in the US. It can get things wrong, the CV is the source of truth.'
              : 'Runs in your browser. Can be wrong, the CV is the source of truth.'}
        </p>
      </div>
    </div>
  )
}

export default function AskMe({ question, onProject }) {
  const [pose, setPose] = useState('idle')
  const root = useRef(null)

  // Fades in as the brain fades out, and out again as the sun sets on Doha.
  useEffect(() => {
    const el = root.current
    const update = () => {
      const h = window.innerHeight
      const { top, bottom } = el.getBoundingClientRect()
      const seen = Math.min(1, Math.max(0, Math.min((h * 0.8 - top) / (h * 0.4), (bottom - h * 0.12) / (h * 0.33))))
      el.style.setProperty('--seen', seen.toFixed(3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section ref={root} id="ask" className="relative" aria-labelledby="ask-title">
      <div style={{ opacity: 'var(--seen, 1)' }} className="mx-auto grid max-w-7xl gap-x-10 px-5 pb-24 pt-24 sm:px-8 lg:min-h-svh lg:grid-cols-[1fr_1.3fr] lg:content-center lg:gap-x-16 lg:pb-12 lg:pt-20 short:pb-6 short:pt-[4.5rem]">
        <div className="flex flex-col">
          <h2 id="ask-title" className="text-[clamp(2.4rem,5vw,4.2rem)]">
            Ask my bot
          </h2>
          <p className="mt-5 max-w-sm text-ash sm:text-lg short:mt-3 short:text-base">
            Ask about my life, my work or anything I've built, and it answers for me. It only knows what I've written down for it.
          </p>
          {/* Stands on the chat box on phones, and beside it on wide screens. */}
          <Host pose={pose} className="-mt-2 mr-10 h-24 self-end lg:mr-6 lg:mt-auto lg:h-[clamp(8rem,calc(24svh-2.5rem),13rem)] lg:pt-4 short:h-32" />
        </div>
        <Chat question={question} setPose={setPose} onProject={onProject} />
      </div>
    </section>
  )
}
