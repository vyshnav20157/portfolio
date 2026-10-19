import { useEffect, useMemo, useRef, useState } from 'react'
import site from '../data/site.json'
import chat from '../data/chat.json'
import kb from '../data/kb.json'
import { filled } from '../lib/content'
import { buildIndex, search } from '../lib/retrieve'
import { SendIcon } from '../components/Icons'

const suggested = chat.suggested.filter((s) => filled(s.a))
const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()
const MIN_SCORE = 1.2

const fallback = `I haven't told my bot about that yet. You can ask me directly at ${site.email}.`

function answer(index, question) {
  const canned = suggested.find((s) => normalise(s.q) === normalise(question))
  if (canned) return { text: canned.a }

  const [top] = search(index, question, 1)
  if (!top || top.score < MIN_SCORE) return { text: fallback }
  return { text: top.chunk.text, source: top.chunk.title }
}

function Bubble({ role, text, source }) {
  const mine = role === 'user'
  return (
    <li className={`flex animate-[fade-in_300ms_ease-out] ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] ${
          mine ? 'rounded-br-sm bg-olive text-ivory' : 'rounded-bl-sm border border-sand bg-ivory'
        }`}
      >
        {text}
        {source && <span className="mt-1.5 block text-xs text-stone">From my notes on: {source}</span>}
      </div>
    </li>
  )
}

function Chat() {
  const index = useMemo(() => buildIndex(kb.chunks), [])
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi, I'm Vyshnav's bot. Ask me about my projects, studies or what I'm looking for next." },
  ])
  const [input, setInput] = useState('')
  const logRef = useRef(null)

  useEffect(() => {
    const log = logRef.current
    log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const ask = (q) => {
    const question = q.trim()
    if (!question) return
    setMessages((m) => [...m, { role: 'user', text: question }, { role: 'bot', ...answer(index, question) }])
    setInput('')
  }

  return (
    <div className="flex h-[32rem] flex-col rounded-2xl border border-sand bg-eggshell/70">
      <ul ref={logRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite" aria-label="Conversation">
        {messages.map((m, i) => (
          <Bubble key={i} {...m} />
        ))}
      </ul>

      <div className="border-t border-sand p-3 sm:p-4">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {suggested.map((s) => (
            <button
              key={s.q}
              onClick={() => ask(s.q)}
              className="shrink-0 rounded-full border border-sand bg-ivory px-3 py-1 text-sm text-stone hover:border-olive hover:text-olive transition-colors duration-300"
            >
              {s.q}
            </button>
          ))}
        </div>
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
            className="min-w-0 flex-1 rounded-full border border-sand bg-ivory px-4 py-2 text-[15px] placeholder:text-stone/70 focus:border-olive focus:outline-none"
          />
          <button type="submit" className="rounded-full bg-olive p-2.5 text-ivory hover:bg-ink" aria-label="Send">
            <SendIcon width={18} height={18} />
          </button>
        </form>
        <p className="mt-2 text-xs text-stone">Runs in your browser. Can be wrong, the CV is the source of truth.</p>
      </div>
    </div>
  )
}

export default function AboutChat() {
  const lookingFor = filled(site.lookingFor)

  return (
    <section id="about" className="border-t border-sand" aria-labelledby="about-title">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 id="about-title" className="text-4xl sm:text-5xl">
            About me
          </h2>
          <p className="mt-5 text-stone">{site.bio}</p>
          {lookingFor && <p className="mt-4 text-stone">{lookingFor}</p>}
          <p className="mt-6 text-stone">
            Or skip the reading and ask my bot. It only knows what I've written down for it.
          </p>
        </div>
        <Chat />
      </div>
    </section>
  )
}
