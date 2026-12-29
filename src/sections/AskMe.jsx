import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
    <li className={`flex animate-[rise_350ms_var(--ease-out-soft)] ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] ${
          mine ? 'rounded-br-sm bg-maroon text-bone' : 'rounded-bl-sm bg-rust/60 text-bone'
        }`}
      >
        {text}
        {source && <span className="mt-1.5 block text-xs text-ash">From my notes on: {source}</span>}
      </div>
    </li>
  )
}

function Chat({ question }) {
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

  const ask = useCallback(
    (q) => {
      const text = q.trim()
      if (!text) return
      setMessages((m) => [...m, { role: 'user', text }, { role: 'bot', ...answer(index, text) }])
      setInput('')
    },
    [index],
  )

  // A thought picked on the brain can be carried down here as a question.
  useEffect(() => {
    if (!question) return
    ask(question.q)
    document.getElementById('chat').scrollIntoView({ block: 'center' })
  }, [question, ask])

  return (
    <div id="chat" className="flex h-[min(36rem,80svh)] flex-col overflow-hidden rounded-3xl border border-rust bg-coal">
      <ul ref={logRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-label="Conversation">
        {messages.map((m, i) => (
          <Bubble key={i} {...m} />
        ))}
      </ul>

      <div className="border-t border-rust p-3 sm:p-4">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-color:var(--color-rust)_transparent] [scrollbar-width:thin]">
          {suggested.map((s) => (
            <button
              key={s.q}
              onClick={() => ask(s.q)}
              className="shrink-0 rounded-full border border-rust px-3.5 py-1.5 text-sm text-ash transition-colors duration-300 hover:border-ember hover:text-bone"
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
            className="min-w-0 flex-1 rounded-full border border-rust bg-night px-4 py-2.5 text-base text-bone placeholder:text-ash focus:border-ember focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-ember p-3 text-night transition-colors duration-300 hover:bg-bone"
            aria-label="Send"
          >
            <SendIcon width={18} height={18} />
          </button>
        </form>
        <p className="mt-2 text-xs text-ash">Runs in your browser. Can be wrong, the CV is the source of truth.</p>
      </div>
    </div>
  )
}

export default function AskMe({ question }) {
  return (
    <section id="ask" className="relative scroll-mt-0 bg-night" aria-labelledby="ask-title">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-28 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h2 id="ask-title" className="text-[clamp(2.4rem,5vw,4.2rem)]">
            Ask my bot
          </h2>
          <p className="mt-5 max-w-md text-ash">{site.bio}</p>
          <p className="mt-4 max-w-md text-ash">
            Or skip the reading and ask. It only knows what I've written down for it.
          </p>
        </div>
        <Chat question={question} />
      </div>
    </section>
  )
}
